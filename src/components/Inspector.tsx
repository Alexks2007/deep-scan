import type { Track } from './Sonar';
import { fmtM } from '../data';

interface Props {
  track: Track | null;
  scanning: boolean;
}

const sigBars = (s: number) => Math.max(1, Math.round(s * 8));

export function Inspector({ track, scanning }: Props) {
  if (!track) {
    return (
      <section className="panel inspector">
        <div className="panel-head">
          <h2>ANOMALY INSPECTOR</h2>
          <span className="panel-sub">NO CONTACT SELECTED</span>
        </div>
        <div className="inspector-empty">
          <div className="empty-rings">
            <span />
            <span />
            <span />
          </div>
          <p>SELECT A CONTACT ON THE SONAR SCOPE</p>
          <p className="dim">RETURN ANALYSIS REQUIRES TARGET LOCK</p>
        </div>
      </section>
    );
  }
  const d = track.def;
  const closing = track.def.driftRange < 0;
  return (
    <section className={`panel inspector ${d.threat === 'UNDEFINED' ? 'inspector-dread' : ''}`}>
      <div className="panel-head">
        <h2>ANOMALY INSPECTOR</h2>
        <span className="panel-sub">LOCK: {d.id}</span>
      </div>
      <div className="inspector-body">
        <div className="insp-title">
          <span className="insp-id">{d.id}</span>
          <span className="insp-name">“{d.designation}”</span>
          <span className={`threat t-${d.threat.replace(/[^A-Z]/g, '')}`}>{d.threat}</span>
        </div>
        <dl className="insp-grid">
          <div>
            <dt>CLASSIFICATION</dt>
            <dd>{d.classification}</dd>
          </div>
          <div>
            <dt>RANGE</dt>
            <dd>{fmtM(track.range)}</dd>
          </div>
          <div>
            <dt>BEARING</dt>
            <dd>{track.bearing.toFixed(1).padStart(5, '0')}°</dd>
          </div>
          <div>
            <dt>DEPTH REL. HULL</dt>
            <dd>{fmtM(d.depth)}</dd>
          </div>
          <div>
            <dt>EST. MASS</dt>
            <dd>{d.mass}</dd>
          </div>
          <div>
            <dt>TRACK</dt>
            <dd className={closing ? 'val-warn' : ''}>{closing ? 'CLOSING' : 'RECEDING'}</dd>
          </div>
        </dl>
        <div className="sig-block">
          <span className="sig-label">SIGNAL STRENGTH</span>
          <div className="sig-bars">
            {Array.from({ length: 8 }, (_, i) => (
              <span key={i} className={i < sigBars(d.signal) ? 'on' : ''} />
            ))}
          </div>
          <span className="sig-val">{(d.signal * 100).toFixed(0)}%</span>
        </div>
        <p className="insp-desc">{d.desc}</p>
        <p className="insp-foot">
          {scanning ? 'RECONSTRUCTION LIVE — VALUES UPDATE PER SWEEP' : 'SWEEP PAUSED — VALUES HELD'}
        </p>
      </div>
    </section>
  );
}
