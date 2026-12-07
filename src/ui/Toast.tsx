import { useApp } from "@/state/appStore";

export function Toast() {
  const toast = useApp((s) => s.toast);
  if (!toast) return null;
  return (
    <div className={`toast ${toast.tone}`} role="status" aria-live="polite" key={toast.id}>
      {toast.text}
    </div>
  );
}
