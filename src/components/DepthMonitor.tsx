import type { Track } from './Sonar';

interface Props {
  depth: number;
  pressure: number;
  temperature: number;
  history: number[];
  tracks: Track[];
  alert: boolean;
}

const SEA_FLOOR = 4890;
const SCALE_TOP = 0;
const SCALE_BOTTOM = 5400;

export function DepthMonitor({ depth, pressure, temperature, history, tracks, alert }: Props) {
  const depthPct = (m: number) => ((m - SCALE_TOP) / (SCALE_BOTTOM - SCALE_TOP)) * 100;
  const min = Math.min(...history) - 4;
  const max = Math.max(...history) + 4;
  const points = history
    .map((v, i) => `${(i / (history.length - 1)) * 100},${100 - ((v - min) / (max - min)) * 100}`)
    .join(' ');

  return (
    <section className="panel depth">
      <div className="panel-head">
        <h2>DEPTH MONITOR</h2>
        <span className="panel-sub">KEEL SENSOR ARRAY</span>
      </div>
      <div className="depth-stats">
        <div className="stat">
          <label>DEPTH</label>
          <span className={alert ? 'val-alert' : 'val-cyan'}>
            {alert ? depth.toLocaleString('en-US', { maximumFractionDigits: 1 }) : depth.toFixed(1)}
            <small> m</small>
          </span>
        </div>
        <div className="stat">
          <label>PRESSURE</label>
          <span>
            {pressure.toFixed(1)}
            <small> MPa</small>
          </span>
        </div>
        <div className="stat">
          <label>WATER TEMP</label>
          <span>
            {temperature.toFixed(2)}
            <small> °C</small>
          </span>
        </div>
      </div>

      <div className="depth-viz">
        {/* vertical gauge */}
        <div className="gauge">
          <div className="gauge-water" style={{ height: `${depthPct(depth)}%` }} />
          <div className="gauge-floor" style={{ bottom: `${100 - depthPct(SEA_FLOOR)}%` }}>
            <span>SEAFLOOR 4,890 m</span>
          </div>
          <div className="gauge-sub" style={{ bottom: `${depthPct(depth)}%` }}>
            <span className="gauge-sub-icon" />
            <span className="gauge-sub-lbl">3,412 m</span>
          </div>
          {[1000, 2000, 3000, 4000, 5000].map((m) => (
            <div key={m} className="gauge-tick" style={{ bottom: `${depthPct(m)}%` }}>
              {m}
            </div>
          ))}
          {tracks.map((t) => (
            <div
              key={t.def.id}
              className={`gauge-contact ${t.final ? 'final-contact' : ''}`}
              style={{ bottom: `${depthPct(3412 - t.def.depth)}%` }}
              title={`${t.def.id} · ${t.def.depth} m`}
            />
          ))}
        </div>
        {/* scrolling depth graph */}
        <div className="depth-graph">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="graph-svg">
            <line x1="0" y1="50" x2="100" y2="50" stroke="#1a343a" strokeWidth="0.4" strokeDasharray="2 2" />
            <polyline points={points} fill="none" stroke={alert ? '#ff5f4d' : '#5eead4'} strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="graph-caption">
            <span>DEPTH / 90 s</span>
            <span>
              {min.toFixed(0)}–{max.toFixed(0)} m
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
