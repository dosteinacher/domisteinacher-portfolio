'use client';

import { useEffect, useState } from 'react';

/* ─── Data: edit here when the timetable changes ─────────────── */

type Kind = 'lesson' | 'lunch' | 'free' | 'extra';
type Slot = { start: string; end: string; label: string; kind?: Kind };

const SUBJECT_COLORS: Record<string, string> = {
  Physik: '#FF6B35',
  'Physik (Praktika)': '#FF6B35',
  Geo: '#7BC86C',
  Geschichte: '#A8A8A8',
  Italienisch: '#3FB8AF',
  Mathe: '#E5484D',
  Chemie: '#F2A983',
  'Chemie (Praktika)': '#F2A983',
  Deutsch: '#3A86FF',
  Englisch: '#E8D44D',
  Französisch: '#5E9E4A',
  Sport: '#6C8CFF',
  Musik: '#B794F4',
  Bio: '#A3D977',
  Pool: '#C9733A',
  MALU: '#F472B6',
  'Hip-Hop Birsfelden': '#C6F05A',
};

const DAYS: { name: string; short: string; slots: Slot[] }[] = [
  {
    name: 'Montag',
    short: 'Mo',
    slots: [
      { start: '08:00', end: '08:45', label: 'Physik' },
      { start: '08:55', end: '09:40', label: 'Physik' },
      { start: '10:00', end: '10:45', label: 'Italienisch' },
      { start: '10:55', end: '11:40', label: 'Italienisch' },
      { start: '11:50', end: '12:35', label: 'Mittag', kind: 'lunch' },
      { start: '12:45', end: '13:30', label: 'Chemie (Praktika)' },
      { start: '13:40', end: '14:25', label: 'Chemie' },
      { start: '14:35', end: '15:20', label: 'Französisch' },
      { start: '17:20', end: '18:05', label: 'MALU', kind: 'extra' },
    ],
  },
  {
    name: 'Dienstag',
    short: 'Di',
    slots: [
      { start: '08:00', end: '08:45', label: 'Geo' },
      { start: '08:55', end: '09:40', label: 'Geschichte' },
      { start: '10:00', end: '10:45', label: 'Physik' },
      { start: '10:55', end: '11:40', label: 'Physik (Praktika)' },
      { start: '11:50', end: '12:35', label: 'Mittag', kind: 'lunch' },
      { start: '12:45', end: '13:30', label: 'Deutsch' },
      { start: '13:40', end: '14:25', label: 'Englisch' },
      { start: '14:35', end: '15:20', label: 'Englisch' },
      { start: '17:00', end: '18:00', label: 'Hip-Hop Birsfelden', kind: 'extra' },
    ],
  },
  {
    name: 'Mittwoch',
    short: 'Mi',
    slots: [
      { start: '08:00', end: '08:45', label: 'frei', kind: 'free' },
      { start: '08:55', end: '09:40', label: 'Mathe' },
      { start: '10:00', end: '10:45', label: 'Mathe' },
      { start: '10:55', end: '11:40', label: 'Italienisch' },
      { start: '11:50', end: '12:35', label: 'Italienisch' },
      { start: '12:45', end: '13:30', label: 'Mittag', kind: 'lunch' },
      { start: '13:40', end: '14:25', label: 'Englisch' },
      { start: '14:35', end: '15:20', label: 'Chemie' },
      { start: '15:30', end: '16:15', label: 'Sport' },
    ],
  },
  {
    name: 'Donnerstag',
    short: 'Do',
    slots: [
      { start: '08:00', end: '08:45', label: 'Geo' },
      { start: '08:55', end: '09:40', label: 'Geo' },
      { start: '10:00', end: '10:45', label: 'Sport' },
      { start: '10:55', end: '11:40', label: 'Sport' },
      { start: '11:50', end: '12:35', label: 'Mittag', kind: 'lunch' },
      { start: '12:45', end: '13:30', label: 'Mathe' },
      { start: '13:40', end: '14:25', label: 'Deutsch' },
      { start: '14:35', end: '15:20', label: 'Deutsch' },
      { start: '15:30', end: '16:15', label: 'Geschichte' },
    ],
  },
  {
    name: 'Freitag',
    short: 'Fr',
    slots: [
      { start: '08:00', end: '08:45', label: 'Musik' },
      { start: '08:55', end: '09:40', label: 'Musik' },
      { start: '10:00', end: '10:45', label: 'Französisch' },
      { start: '10:55', end: '11:40', label: 'Französisch' },
      { start: '11:50', end: '12:35', label: 'Mittag', kind: 'lunch' },
      { start: '12:45', end: '13:30', label: 'Bio' },
      { start: '13:40', end: '14:25', label: 'Bio' },
      { start: '14:35', end: '15:20', label: 'Pool' },
      { start: '15:30', end: '16:15', label: 'Pool' },
      { start: '16:25', end: '17:10', label: 'Pool' },
      { start: '17:20', end: '18:05', label: 'MALU', kind: 'extra' },
    ],
  },
];

const PERIODS = [
  ['08:00', '08:45'], ['08:55', '09:40'], ['10:00', '10:45'], ['10:55', '11:40'],
  ['11:50', '12:35'], ['12:45', '13:30'], ['13:40', '14:25'], ['14:35', '15:20'],
  ['15:30', '16:15'], ['16:25', '17:10'],
];

/* ─── Helpers ─────────────────────────────────────────────────── */

const toMin = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};

function zurichNow() {
  const parts = new Intl.DateTimeFormat('de-CH', {
    timeZone: 'Europe/Zurich',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  const map: Record<string, number> = { Mo: 0, Di: 1, Mi: 2, Do: 3, Fr: 4, Sa: 5, So: 6 };
  const wd = map[get('weekday').replace('.', '').slice(0, 2)] ?? 0;
  return { day: wd, min: Number(get('hour')) * 60 + Number(get('minute')) };
}

const schoolSlots = (slots: Slot[]) =>
  slots.filter((s) => s.kind !== 'extra' && s.kind !== 'free');

function daySpan(slots: Slot[]) {
  const s = schoolSlots(slots);
  return `${s[0].start} – ${s[s.length - 1].end}`;
}

const colorOf = (label: string) => SUBJECT_COLORS[label] ?? '#8A8A8A';

/* ─── Component ───────────────────────────────────────────────── */

export default function StundenplanContent() {
  const [now, setNow] = useState<{ day: number; min: number } | null>(null);
  const [picked, setSelected] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(zurichNow());
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);

  const selected = picked ?? (now && now.day <= 4 ? now.day : 0);
  const isToday = now !== null && now.day === selected;
  const day = DAYS[selected];
  const current = isToday
    ? day.slots.find((s) => now!.min >= toMin(s.start) && now!.min < toMin(s.end))
    : undefined;
  const next = isToday ? day.slots.find((s) => toMin(s.start) > now!.min) : undefined;

  return (
    <main className="min-h-screen bg-charcoal text-chalk font-body">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 py-10 sm:py-16">
        {/* Header */}
        <p className="text-steel text-sm tracking-[0.2em] uppercase">Klasse M3k</p>
        <h1 className="mt-2 font-display font-extrabold uppercase text-5xl sm:text-7xl leading-none">
          Stundenplan
        </h1>

        {/* Day tabs */}
        <div className="mt-8 grid grid-cols-5 gap-2" role="tablist" aria-label="Wochentag">
          {DAYS.map((d, i) => {
            const active = i === selected;
            const today = now?.day === i;
            return (
              <button
                key={d.name}
                role="tab"
                aria-selected={active}
                onClick={() => setSelected(i)}
                className={`rounded-xl px-2 py-3 text-left transition-colors border ${
                  active
                    ? 'bg-chalk text-charcoal border-chalk'
                    : 'bg-concrete border-white/10 hover:border-white/30'
                }`}
              >
                <span className="flex items-center gap-1.5 font-display font-bold uppercase text-lg sm:text-xl">
                  <span className="sm:hidden">{d.short}</span>
                  <span className="hidden sm:inline">{d.name}</span>
                  {today && (
                    <span
                      className={`h-2 w-2 rounded-full ${active ? 'bg-rust' : 'bg-orange'}`}
                      aria-label="heute"
                    />
                  )}
                </span>
                <span className={`block text-xs sm:text-sm ${active ? 'text-charcoal/70' : 'text-steel'}`}>
                  {daySpan(d.slots)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Now / next banner */}
        {isToday && (current || next) && (
          <div className="mt-4 rounded-2xl bg-concrete border border-white/10 p-5 flex flex-wrap gap-x-10 gap-y-3">
            {current && (
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-orange">Jetzt</p>
                <p className="font-display font-bold uppercase text-2xl">{current.label}</p>
                <p className="text-steel text-sm">bis {current.end}</p>
              </div>
            )}
            {next && (
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-steel">Als Nächstes</p>
                <p className="font-display font-bold uppercase text-2xl">{next.label}</p>
                <p className="text-steel text-sm">ab {next.start}</p>
              </div>
            )}
          </div>
        )}

        {/* Selected day list */}
        <ol className="mt-4 space-y-2">
          {day.slots.map((s) => {
            const live = current === s;
            const past = isToday && now!.min >= toMin(s.end);
            const muted = s.kind === 'lunch' || s.kind === 'free';
            return (
              <li
                key={s.start + s.label}
                className={`flex items-stretch gap-4 rounded-xl border transition-opacity ${
                  live ? 'border-chalk bg-concrete' : 'border-white/10 bg-concrete/60'
                } ${past ? 'opacity-40' : ''} ${s.kind === 'extra' ? 'mt-5' : ''}`}
              >
                <span
                  className="w-1.5 shrink-0 rounded-l-xl"
                  style={{ background: muted ? 'transparent' : colorOf(s.label) }}
                  aria-hidden="true"
                />
                <span className="py-3 w-24 shrink-0 tabular-nums text-sm text-steel">
                  <b className="block text-chalk font-medium">{s.start}</b>
                  {s.end}
                </span>
                <span
                  className={`py-3 self-center font-display uppercase text-xl sm:text-2xl ${
                    muted ? 'text-steel font-semibold' : 'font-bold'
                  }`}
                >
                  {s.label}
                  {s.kind === 'extra' && (
                    <span className="ml-2 align-middle text-[11px] font-body normal-case tracking-wide text-steel">
                      ausserhalb Schule
                    </span>
                  )}
                </span>
                {live && (
                  <span className="ml-auto self-center mr-4 text-xs uppercase tracking-[0.2em] text-orange">
                    läuft
                  </span>
                )}
              </li>
            );
          })}
        </ol>

        {/* Full week grid */}
        <h2 className="mt-16 font-display font-extrabold uppercase text-3xl sm:text-4xl">Ganze Woche</h2>
        <div className="mt-4 overflow-x-auto -mx-5 px-5 sm:mx-0 sm:px-0">
          <table className="w-full min-w-[720px] table-fixed border-separate border-spacing-1 text-sm">
            <thead>
              <tr>
                <th className="w-16" />
                {DAYS.map((d, i) => (
                  <th
                    key={d.name}
                    className={`py-2 font-display uppercase tracking-wide text-base ${
                      now?.day === i ? 'text-orange' : 'text-steel'
                    }`}
                  >
                    {d.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PERIODS.map(([start, end]) => (
                <tr key={start}>
                  <td className="pr-2 text-right text-xs text-steel tabular-nums whitespace-nowrap">
                    <b className="block text-chalk font-medium">{start}</b>
                    {end}
                  </td>
                  {DAYS.map((d) => {
                    const s = d.slots.find((x) => x.start === start && x.kind !== 'extra');
                    if (!s) return <td key={d.name} />;
                    const muted = s.kind === 'lunch' || s.kind === 'free';
                    return (
                      <td
                        key={d.name}
                        className={`h-11 rounded-lg text-center font-semibold ${
                          muted ? 'text-steel border border-dashed border-white/15' : 'text-charcoal'
                        }`}
                        style={muted ? undefined : { background: colorOf(s.label) }}
                      >
                        {s.label}
                      </td>
                    );
                  })}
                </tr>
              ))}
              <tr>
                <td className="pr-2 pt-3 text-right text-xs text-steel">Abends</td>
                {DAYS.map((d) => {
                  const e = d.slots.find((x) => x.kind === 'extra');
                  return (
                    <td key={d.name} className="pt-3">
                      {e && (
                        <div
                          className="rounded-lg px-2 py-2 text-center text-charcoal font-semibold"
                          style={{ background: colorOf(e.label) }}
                        >
                          {e.label}
                          <span className="block text-xs font-normal opacity-80">
                            {e.start} – {e.end}
                          </span>
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
