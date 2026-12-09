import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LESSONS, type Lesson } from '@/educational-content/library';
import { REFERENCES } from '@/educational-content/references';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Pill, SectionHeader } from '@/components/ui/Panel';
import { Disclaimer } from '@/components/ui/Disclaimer';
import { useProgress } from '@/stores/progressStore';

function LessonView({ lesson, onBack }: { lesson: Lesson; onBack: () => void }) {
  const done = useProgress((s) => s.data.lessonsCompleted.includes(lesson.id));
  const complete = useProgress((s) => s.completeLesson);
  return (
    <article className="mx-auto max-w-2xl px-5 py-8 pt-16 md:py-12 lg:pt-12">
      <button type="button" onClick={onBack} className="mb-6 text-[13px] text-ink-400 hover:text-white">← Biblioteca</button>
      <div className="flex gap-2"><Pill tone="blue">{lesson.level}</Pill><Pill>{lesson.minutes} min de lectura</Pill></div>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">{lesson.title}</h1>
      <p className="mt-2 text-[16px] text-ink-300">{lesson.summary}</p>
      {lesson.sections.map((s) => (
        <section key={s.heading} className="mt-8">
          <h2 className="text-[18px] font-semibold text-white">{s.heading}</h2>
          <p className="mt-2 text-[15px] leading-[1.75] text-ink-200">{s.body}</p>
        </section>
      ))}
      <div className="glass mt-8 rounded-3xl p-5">
        <p className="eyebrow mb-2">Puntos clave</p>
        <ul className="space-y-1.5 text-[14px] text-ink-100">
          {lesson.keyPoints.map((k) => <li key={k} className="flex gap-2"><Icon name="check" size={16} className="mt-0.5 shrink-0 text-signal-green" />{k}</li>)}
        </ul>
      </div>
      <section className="mt-8">
        <p className="eyebrow mb-2">Referencias</p>
        <ol className="list-decimal space-y-1.5 pl-5 text-[12.5px] text-ink-400">
          {lesson.references.map((r) => REFERENCES[r]).filter((r) => r !== undefined).map((r) => (
            <li key={r.id}>{r.url ? <a className="hover:text-clinical-300" href={r.url} target="_blank" rel="noreferrer">{r.citation}</a> : r.citation}{r.note ? ` ${r.note}` : ''}</li>
          ))}
        </ol>
      </section>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Button variant={done ? 'secondary' : 'primary'} icon="check" disabled={done} onClick={() => complete(lesson.id)}>{done ? 'Lección completada' : 'Marcar como completada'}</Button>
        {lesson.related && <Link to={lesson.related.to} className="text-[14px] text-clinical-300 hover:underline">{lesson.related.label} →</Link>}
      </div>
      <div className="mt-8"><Disclaimer compact /></div>
    </article>
  );
}

export default function LibraryPage() {
  const [open, setOpen] = useState<Lesson | null>(null);
  const done = useProgress((s) => s.data.lessonsCompleted);
  if (open) return <div className="h-full overflow-y-auto"><LessonView lesson={open} onBack={() => setOpen(null)} /></div>;
  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-5xl px-5 py-8 pt-16 md:px-10 md:py-12 lg:pt-12">
        <SectionHeader eyebrow="Biblioteca" title="Fundamentos" subtitle="Lecciones introductorias de redacción original, con referencias a fuentes verificables." />
        <div className="mt-8 grid gap-3 md:grid-cols-2">
          {LESSONS.map((l, i) => (
            <button key={l.id} type="button" onClick={() => setOpen(l)} className="glass flex items-start gap-4 rounded-3xl p-5 text-left transition-colors hover:bg-white/[0.06]">
              <span className="tabular grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-white/[0.06] text-[13px] text-ink-300">{String(i + 1).padStart(2, '0')}</span>
              <span className="min-w-0">
                <span className="flex items-center gap-2 text-[15.5px] font-semibold text-white">{l.title}{done.includes(l.id) && <Icon name="check" size={16} className="text-signal-green" />}</span>
                <span className="mt-1 block text-[13px] leading-relaxed text-ink-300">{l.summary}</span>
                <span className="mt-2 block text-[11.5px] text-ink-500">{l.minutes} min · {l.references.length} referencias</span>
              </span>
            </button>
          ))}
        </div>
        <section className="mt-12">
          <p className="eyebrow mb-3">Todas las referencias</p>
          <ul className="space-y-2 text-[12.5px] text-ink-400">
            {Object.values(REFERENCES).map((r) => (
              <li key={r.id}>{r.url ? <a className="hover:text-clinical-300" href={r.url} target="_blank" rel="noreferrer">{r.citation}</a> : r.citation}</li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
