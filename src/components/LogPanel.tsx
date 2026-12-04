import { useEffect, useRef } from 'react';

export interface LogEntry {
  id: number;
  stamp: string;
  kind: 'sys' | 'info' | 'warn' | 'alert';
  text: string;
}

interface Props {
  entries: LogEntry[];
  onClear: () => void;
}

export function LogPanel({ entries, onClear }: Props) {
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [entries.length]);

  return (
    <section className="panel log">
      <div className="panel-head">
        <h2>INVESTIGATION LOG</h2>
        <div className="panel-actions">
          <span className="panel-sub">{entries.length} ENTRIES</span>
          <button className="btn btn-ghost" onClick={onClear}>
            CLEAR LOG
          </button>
        </div>
      </div>
      <div className="log-body">
        {entries.length === 0 && <p className="log-empty">— LOG CLEARED —</p>}
        {entries.map((e) => (
          <p key={e.id} className={`le le-${e.kind}`}>
            <span className="le-stamp">{e.stamp}</span>
            <span className="le-tag">{e.kind === 'sys' ? 'SYS' : e.kind === 'info' ? 'INF' : e.kind === 'warn' ? 'WRN' : 'ALT'}</span>
            <span className="le-text">{e.text}</span>
          </p>
        ))}
        <div ref={endRef} />
      </div>
    </section>
  );
}
