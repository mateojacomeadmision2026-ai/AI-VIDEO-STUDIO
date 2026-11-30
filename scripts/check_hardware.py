#!/usr/bin/env python3
"""Qwen Voice Studio — verificador de compatibilidad de hardware.

Solo usa la biblioteca estándar de Python: NO instala nada, NO envía datos a
internet. Escribe un informe JSON local (hardware_report.json) y un resumen
legible en la consola.

Uso:
    python scripts/check_hardware.py            # informe + veredicto
    python scripts/check_hardware.py --json     # solo JSON por stdout
"""
from __future__ import annotations

import argparse
import json
import os
import platform
import shutil
import subprocess
import sys
from pathlib import Path

GB = 1024 ** 3

# Memoria aproximada de cada ruta de inferencia local (modelo + códec + margen).
# Valores conservadores; se recalibran con el benchmark real en la Fase 1.
LOCAL_PROFILES = {
    "pytorch_fp32_0.6b": {"ram_gb": 4.5, "note": "Referencia oficial (qwen-tts) en CPU, float32"},
    "gguf_q8_0.6b": {"ram_gb": 2.0, "note": "Talker GGUF Q8 + códec ONNX (comunitario)"},
    "gguf_q4_0.6b": {"ram_gb": 1.4, "note": "Talker GGUF Q4/Q5 + códec ONNX (comunitario)"},
}


def _run(cmd: list[str], timeout: int = 10) -> str:
    try:
        out = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)
        return out.stdout.strip()
    except (OSError, subprocess.SubprocessError):
        return ""


def cpu_info() -> dict:
    info = {
        "model": platform.processor() or "",
        "logical_cores": os.cpu_count() or 0,
        "physical_cores": None,
        "flags": [],
        "arch": platform.machine(),
    }
    system = platform.system()
    if system == "Linux" and Path("/proc/cpuinfo").exists():
        text = Path("/proc/cpuinfo").read_text(errors="ignore")
        cores = set()
        phys = None
        for line in text.splitlines():
            key, _, val = line.partition(":")
            key, val = key.strip(), val.strip()
            if key == "physical id":
                phys = val
            elif key == "core id":
                cores.add((phys, val))
            elif key == "flags" and not info["flags"]:
                info["flags"] = val.split()
        for line in text.splitlines():
            if line.startswith("model name"):
                info["model"] = line.split(":", 1)[1].strip()
                break
        info["physical_cores"] = len(cores) or None
    elif system == "Windows":
        out = _run(["powershell", "-NoProfile", "-Command",
                    "Get-CimInstance Win32_Processor | Select-Object Name,NumberOfCores | ConvertTo-Json"])
        try:
            data = json.loads(out)
            data = data[0] if isinstance(data, list) else data
            info["model"] = data.get("Name", info["model"]).strip()
            info["physical_cores"] = data.get("NumberOfCores")
        except (ValueError, AttributeError):
            pass
    elif system == "Darwin":
        info["model"] = _run(["sysctl", "-n", "machdep.cpu.brand_string"]) or info["model"]
        info["physical_cores"] = int(_run(["sysctl", "-n", "hw.physicalcpu"]) or 0) or None
        info["flags"] = (_run(["sysctl", "-n", "machdep.cpu.features"]) + " " +
                         _run(["sysctl", "-n", "machdep.cpu.leaf7_features"])).lower().split()
    flags = set(info["flags"])
    info["avx2"] = ("avx2" in flags) if flags else None
    info["avx512"] = any(f.startswith("avx512") for f in flags) if flags else None
    info["fma"] = ("fma" in flags) if flags else None
    return info


def memory_info() -> dict:
    total = avail = None
    system = platform.system()
    if system == "Linux" and Path("/proc/meminfo").exists():
        vals = {}
        for line in Path("/proc/meminfo").read_text().splitlines():
            k, _, v = line.partition(":")
            vals[k] = int(v.split()[0]) * 1024
        total, avail = vals.get("MemTotal"), vals.get("MemAvailable")
        swap = vals.get("SwapTotal")
    elif system == "Windows":
        import ctypes

        class MEMSTAT(ctypes.Structure):
            _fields_ = [("dwLength", ctypes.c_ulong), ("dwMemoryLoad", ctypes.c_ulong),
                        ("ullTotalPhys", ctypes.c_ulonglong), ("ullAvailPhys", ctypes.c_ulonglong),
                        ("ullTotalPageFile", ctypes.c_ulonglong), ("ullAvailPageFile", ctypes.c_ulonglong),
                        ("ullTotalVirtual", ctypes.c_ulonglong), ("ullAvailVirtual", ctypes.c_ulonglong),
                        ("ullAvailExtendedVirtual", ctypes.c_ulonglong)]
        st = MEMSTAT()
        st.dwLength = ctypes.sizeof(MEMSTAT)
        ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(st))
        total, avail = st.ullTotalPhys, st.ullAvailPhys
        swap = st.ullTotalPageFile - st.ullTotalPhys
    elif system == "Darwin":
        total = int(_run(["sysctl", "-n", "hw.memsize"]) or 0) or None
        swap = None
    else:
        swap = None
    return {
        "total_gb": round(total / GB, 2) if total else None,
        "available_gb": round(avail / GB, 2) if avail else None,
        "swap_gb": round(swap / GB, 2) if swap else 0,
    }


def gpu_info() -> dict:
    gpus: list[dict] = []
    if shutil.which("nvidia-smi"):
        out = _run(["nvidia-smi", "--query-gpu=name,memory.total", "--format=csv,noheader,nounits"])
        for line in out.splitlines():
            name, _, mem = line.partition(",")
            gpus.append({"vendor": "NVIDIA", "name": name.strip(),
                         "vram_gb": round(float(mem) / 1024, 1) if mem.strip() else None, "cuda": True})
    system = platform.system()
    if system == "Windows":
        out = _run(["powershell", "-NoProfile", "-Command",
                    "Get-CimInstance Win32_VideoController | Select-Object Name | ConvertTo-Json"])
        try:
            data = json.loads(out)
            for d in (data if isinstance(data, list) else [data]):
                n = d.get("Name", "")
                if n and not any(g["name"] == n for g in gpus):
                    gpus.append({"vendor": _vendor(n), "name": n, "vram_gb": None, "cuda": False})
        except ValueError:
            pass
    elif system == "Linux" and shutil.which("lspci"):
        for line in _run(["lspci"]).splitlines():
            if "VGA" in line or "3D controller" in line or "Display" in line:
                n = line.split(":", 2)[-1].strip()
                if not any(g["name"] in n for g in gpus):
                    gpus.append({"vendor": _vendor(n), "name": n, "vram_gb": None, "cuda": False})
    vulkan = bool(shutil.which("vulkaninfo")) and "deviceName" in _run(["vulkaninfo", "--summary"])
    return {"devices": gpus, "vulkan": vulkan,
            "cuda_usable": any(g.get("cuda") and (g.get("vram_gb") or 0) >= 4 for g in gpus)}


def _vendor(name: str) -> str:
    n = name.lower()
    if "nvidia" in n or "geforce" in n or "rtx" in n:
        return "NVIDIA"
    if "amd" in n or "radeon" in n or "ati" in n:
        return "AMD"
    if "intel" in n:
        return "Intel"
    return "?"


def software_info(root: Path) -> dict:
    ffmpeg = shutil.which("ffmpeg")
    ver = _run([ffmpeg, "-version"]).splitlines()[0] if ffmpeg else ""
    disk = shutil.disk_usage(root)
    return {
        "os": f"{platform.system()} {platform.release()}",
        "python": platform.python_version(),
        "python_ok": sys.version_info >= (3, 10),
        "ffmpeg": ver or None,
        "disk_free_gb": round(disk.free / GB, 1),
        "git": bool(shutil.which("git")),
    }


def verdict(cpu: dict, mem: dict, gpu: dict, sw: dict) -> dict:
    total = mem["total_gb"] or 0
    avail = mem["available_gb"] or total * 0.6
    cores = cpu["physical_cores"] or cpu["logical_cores"] or 1
    notes: list[str] = []
    feasible = {}
    for key, prof in LOCAL_PROFILES.items():
        feasible[key] = avail >= prof["ram_gb"] + 0.8  # margen para SO/servidor
    if gpu["cuda_usable"]:
        primary = "pytorch_cuda"
        notes.append("GPU NVIDIA con CUDA disponible: inferencia local rápida.")
    elif feasible["gguf_q8_0.6b"]:
        primary = "gguf_q8_0.6b"
    elif feasible["gguf_q4_0.6b"]:
        primary = "gguf_q4_0.6b"
    elif feasible["pytorch_fp32_0.6b"]:
        primary = "pytorch_fp32_0.6b"
    else:
        primary = None
        notes.append("RAM libre insuficiente para inferencia local; cerrar programas o usar solo nube.")
    if cpu.get("avx2") is False:
        notes.append("CPU sin AVX2: llama.cpp/ONNX serán mucho más lentos.")
    if any(g["vendor"] == "AMD" for g in gpu["devices"]) and not gpu["cuda_usable"]:
        notes.append("GPU AMD integrada: sin CUDA; ROCm no la soporta oficialmente. "
                     "Vulkan (llama.cpp) es experimental y comparte la misma RAM.")
    if total and total <= 8.5:
        notes.append("8 GB totales: ejecutar un fragmento a la vez y cerrar el navegador pesado durante lotes largos.")
    if not sw["ffmpeg"]:
        notes.append("FFmpeg no encontrado: necesario para MP3/MP4 y mezcla (se pedirá permiso para instalarlo).")
    if not sw["python_ok"]:
        notes.append("Python < 3.10: se requiere 3.10–3.12.")
    if sw["disk_free_gb"] < 10:
        notes.append("Menos de 10 GB libres: modelos (~2–5 GB) + audio de documentales largos pueden no caber.")
    # RTF estimado (segundos de cómputo por segundo de audio), muy aproximado,
    # escalado a partir de 4 núcleos Zen2. Se reemplaza con el benchmark real.
    scale = 4 / max(cores, 1)
    rtf = {
        "pytorch_fp32_0.6b": [round(3.0 * scale, 1), round(8.0 * scale, 1)],
        "gguf_q8_0.6b": [round(1.5 * scale, 1), round(4.0 * scale, 1)],
    }
    return {"local_primary": primary, "feasible": feasible, "estimated_rtf_range": rtf, "notes": notes}


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--json", action="store_true", help="imprimir solo JSON")
    ap.add_argument("--out", default="hardware_report.json")
    args = ap.parse_args()
    root = Path.cwd()
    cpu, mem, gpu, sw = cpu_info(), memory_info(), gpu_info(), software_info(root)
    report = {"cpu": cpu | {"flags": None}, "memory": mem, "gpu": gpu, "software": sw}
    report["verdict"] = verdict(cpu, mem, gpu, sw)
    Path(args.out).write_text(json.dumps(report, indent=2, ensure_ascii=False))
    if args.json:
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0
    v = report["verdict"]
    print("Qwen Voice Studio — compatibilidad de hardware\n")
    print(f"  SO:        {sw['os']}   Python {sw['python']}")
    print(f"  CPU:       {cpu['model']}  ({cpu['physical_cores']} núcleos / {cpu['logical_cores']} hilos)"
          f"  AVX2={cpu['avx2']}")
    print(f"  RAM:       {mem['total_gb']} GB total, {mem['available_gb']} GB libres, swap {mem['swap_gb']} GB")
    print(f"  GPU:       {', '.join(g['name'] for g in gpu['devices']) or 'no detectada'}"
          f"   CUDA utilizable={gpu['cuda_usable']}  Vulkan={gpu['vulkan']}")
    print(f"  FFmpeg:    {sw['ffmpeg'] or 'NO'}   Disco libre: {sw['disk_free_gb']} GB\n")
    print(f"  Ruta local recomendada: {v['local_primary'] or 'ninguna (solo nube)'}")
    for k, ok in v["feasible"].items():
        print(f"    {'✔' if ok else '✘'} {k:20s} ~{LOCAL_PROFILES[k]['ram_gb']} GB  {LOCAL_PROFILES[k]['note']}")
    for k, (lo, hi) in v["estimated_rtf_range"].items():
        print(f"    RTF estimado {k}: {lo}–{hi}× (1 min de audio ≈ {lo}–{hi} min de cómputo)")
    if v["notes"]:
        print("\n  Observaciones:")
        for n in v["notes"]:
            print(f"    • {n}")
    print(f"\n  Informe guardado en {args.out} (no se envía a ningún sitio).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
