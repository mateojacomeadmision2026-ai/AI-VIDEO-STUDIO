export function Disclaimer({ compact = false }: { compact?: boolean }) {
  if (compact)
    return (
      <p className="text-xs text-muted">
        Uso exclusivamente educativo. Pacientes ficticios. No es un dispositivo médico ni sustituye el juicio profesional, los protocolos ni la formación clínica supervisada.
      </p>
    );
  return (
    <div className="card p-4 text-sm text-muted">
      <p className="mb-1 font-semibold text-ink">Aviso educativo</p>
      <p>
        PROJECT DIAGNOSIS es un simulador educativo con pacientes ficticios. No es una herramienta diagnóstica ni un dispositivo médico,
        no ofrece recomendaciones para personas reales y no sustituye el juicio profesional, los protocolos institucionales ni la formación
        clínica supervisada. El contenido está pendiente de revisión médica independiente; los valores de referencia son orientativos.
        Ante un problema de salud, consulte a un profesional o a los servicios de emergencia.
      </p>
    </div>
  );
}
