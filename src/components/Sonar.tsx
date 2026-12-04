import { useEffect, useRef, useState } from 'react';
import type { ContactDef } from '../data';

export interface Track {
  def: ContactDef;
  range: number;
  bearing: number;
  final?: boolean;
}

interface Props {
  tracks: Track[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  scanning: boolean;
  alert: boolean;
}

const CX = 320;
const CY = 320;
const MAX_RANGE = 5000;
const R_MAX = 300;
const RING_STEP = 1000;

const polar = (range: number, bearing: number) => {
  const r = (range / MAX_RANGE) * R_MAX;
  const a = ((bearing - 90) * Math.PI) / 180;
  return { x: CX + r * Math.cos(a), y: CY + r * Math.sin(a) };
};

export function Sonar({ tracks, selectedId, onSelect, scanning, alert }: Props) {
  const [beam, setBeam] = useState(0);
  const raf = useRef(0);
  const angle = useRef(0);
  const last = useRef(performance.now());

  useEffect(() => {
    const step = (now: number) => {
      const dt = (now - last.current) / 1000;
      last.current = now;
      if (scanning) {
        angle.current = (angle.current + dt * 55) % 360;
        setBeam(angle.current);
      }
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [scanning]);

  const beamWedge = 34;
  const rings = [RING_STEP, 2 * RING_STEP, 3 * RING_STEP, 4 * RING_STEP, 5 * RING_STEP];

  return (
    <div className={`sonar-wrap ${alert ? 'sonar-alert' : ''}`}>
      <div className="sonar-frame">
        <svg viewBox="0 0 640 640" className="sonar-svg" role="img" aria-label="Active sonar display">
          <defs>
            <radialGradient id="scopeGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#0a1f24" />
              <stop offset="100%" stopColor="#03090c" />
            </radialGradient>
            <radialGradient id="wedgeGrad" cx="50%" cy="50%" r="50%">
              <stop offset="30%" stopColor="#5eead4" stopOpacity="0" />
              <stop offset="100%" stopColor="#5eead4" stopOpacity="0.16" />
            </radialGradient>
          </defs>

          {/* scope background */}
          <circle cx={CX} cy={CY} r={R_MAX} fill="url(#scopeGlow)" stroke="#1d3a40" strokeWidth="1" />

          {/* range rings */}
          {rings.map((m) => {
            const r = (m / MAX_RANGE) * R_MAX;
            return (
              <g key={m}>
                <circle cx={CX} cy={CY} r={r} fill="none" stroke="#1a343a" strokeWidth="0.75" />
                <text x={CX + 3} y={CY - r + 12} className="ring-label">
                  {m}m
                </text>
              </g>
            );
          })}

          {/* crosshairs */}
          <line x1={CX} y1={CY - R_MAX} x2={CX} y2={CY + R_MAX} stroke="#17333a" strokeWidth="0.75" />
          <line x1={CX - R_MAX} y1={CY} x2={CX + R_MAX} y2={CY} stroke="#17333a" strokeWidth="0.75" />

          {/* degree ticks */}
          {Array.from({ length: 72 }, (_, i) => {
            const deg = i * 5;
            const a = ((deg - 90) * Math.PI) / 180;
            const major = deg % 30 === 0;
            const r1 = R_MAX - (major ? 12 : 6);
            return (
              <line
                key={deg}
                x1={CX + (R_MAX) * Math.cos(a)}
                y1={CY + (R_MAX) * Math.sin(a)}
                x2={CX + r1 * Math.cos(a)}
                y2={CY + r1 * Math.sin(a)}
                stroke={major ? '#3f6a70' : '#24444b'}
                strokeWidth={major ? 1 : 0.6}
              />
            );
          })}
          {['000', '030', '060', '090', '120', '150', '180', '210', '240', '270', '300', '330'].map((lbl) => {
            const deg = parseInt(lbl);
            const a = ((deg - 90) * Math.PI) / 180;
            const r = R_MAX - 26;
            return (
              <text
                key={lbl}
                x={CX + r * Math.cos(a)}
                y={CY + r * Math.sin(a) + 3}
                textAnchor="middle"
                className="deg-label"
              >
                {lbl}
              </text>
            );
          })}

          {/* rotating sweep wedge */}
          <g transform={`rotate(${beam} ${CX} ${CY})`} style={{ transformOrigin: `${CX}px ${CY}px` }}>
            <path
              d={`M ${CX} ${CY} L ${CX + R_MAX} ${CY - R_MAX * Math.tan((beamWedge / 2) * (Math.PI / 180))} A ${R_MAX} ${R_MAX} 0 0 1 ${CX + R_MAX} ${CY + R_MAX * Math.tan((beamWedge / 2) * (Math.PI / 180))} Z`}
              fill="url(#wedgeGrad)"
            />
            <line x1={CX} y1={CY} x2={CX + R_MAX} y2={CY} stroke="#7fe7d4" strokeWidth="1.5" opacity="0.85" />
            <line
              x1={CX}
              y1={CY}
              x2={CX + R_MAX * Math.cos(beamWedge * (Math.PI / 180))}
              y2={CY + R_MAX * Math.sin(beamWedge * (Math.PI / 180))}
              stroke="#7fe7d4"
              strokeWidth="0.5"
              opacity="0.3"
            />
          </g>

          {/* contacts */}
          {tracks.map((t) => {
            const { x, y } = polar(Math.max(0, Math.min(t.range, MAX_RANGE)), t.bearing);
            const behindBeam = ((beam - t.bearing + 360) % 360) / 360;
            const freshness = behindBeam < 0.5 ? 1 - behindBeam * 2 * 0.6 : 0.4;
            const isFinal = t.final;
            const isSel = t.def.id === selectedId;
            const color = isFinal ? '#ff5f4d' : isSel ? '#ffd166' : '#7fe7d4';
            return (
              <g
                key={t.def.id}
                className="blip-group"
                onClick={() => onSelect(t.def.id)}
                style={{ cursor: 'pointer' }}
              >
                <circle cx={x} cy={y} r={t.def.size * 2.4} fill="transparent" />
                <circle
                  cx={x}
                  cy={y}
                  r={t.def.size}
                  fill={color}
                  fillOpacity={isFinal ? 0.9 : 0.28 + freshness * 0.5}
                  stroke={color}
                  strokeWidth="1.2"
                  className={isFinal ? 'blip-final' : ''}
                />
                <circle cx={x} cy={y} r={t.def.size} fill="none" stroke={color} strokeWidth="0.8" className="blip-ring" />
                <text x={x + t.def.size + 6} y={y + 3} className="blip-label" fill={isFinal ? '#ff5f4d' : undefined}>
                  {isSel ? '▸ ' : ''}
                  {t.def.id}
                </text>
              </g>
            );
          })}

          {/* own vessel */}
          <circle cx={CX} cy={CY} r="4.5" fill="#ffd166" />
          <circle cx={CX} cy={CY} r="9" fill="none" stroke="#ffd166" strokeWidth="0.8" opacity="0.5" />
          <text x={CX + 12} y={CY + 3} className="blip-label own">
            RV ABYSSAL CROWN
          </text>
        </svg>
        <div className={`sweep-veil ${scanning ? '' : 'veil-paused'}`} />
      </div>
      <div className="sonar-caption">
        <span>MODE: ACTIVE SONAR · 12 kHz</span>
        <span>SWEEP: 55°/s</span>
        <span>RANGE: 5,000 m</span>
        <span className={scanning ? 'live-dot' : 'paused-dot'}>{scanning ? '◉ LIVE' : '◌ PAUSED'}</span>
      </div>
    </div>
  );
}
