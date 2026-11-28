"""
Preparación de mallas para MyoLab (Blender >= 3.6).
ADVERTENCIA: script NO ejecutado ni probado en esta entrega (Blender no disponible en el entorno de construcción).
Revisar y probar antes de usar. Ejecutar:
  blender --background modelo.blend --python scripts/blender/prepare_mesh.py -- salida.glb 0.3
Argumentos: ruta de salida .glb, ratio de decimación (0-1].
"""
import sys
import bpy

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
out = argv[0] if argv else "salida.glb"
ratio = float(argv[1]) if len(argv) > 1 else 0.3

for obj in bpy.context.scene.objects:
    if obj.type != "MESH":
        continue
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    if ratio < 1.0:
        mod = obj.modifiers.new(name="Decimate", type="DECIMATE")
        mod.ratio = ratio
        bpy.ops.object.modifier_apply(modifier=mod.name)
    obj.select_set(False)

bpy.ops.export_scene.gltf(
    filepath=out,
    export_format="GLB",
    export_apply=True,
    export_draco_mesh_compression_enable=True,
    export_draco_mesh_compression_level=6,
)
print("Exportado", out)
