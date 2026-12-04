import { VESSEL } from '../data';

interface Props {
  clock: string;
  scanning: boolean;
  alert: boolean;
  contactCount: number;
  inspectedCount: number;
  depth: number;
  onPauseToggle: () => void;
  onReset: () => void;
}

export function TopBar({ clock, scanning, alert, contactCount, inspectedCount, depth, onPauseToggle, onReset }: Props) {
  return (
    <header className="topbar">
      <div className="tb-brand">
        <span className="brand-mark" />
        <h1>
          DEEP<span className="brand-sep">//</span>SCAN
        </h1>
        <span className="tb-sub">ANOMALY INVESTIGATION WORKSTATION · STATION 7</span>
      </div>
      <div className="tb-status">
        <div className="tb-cell">
          <label>VESSEL</label>
          <span>{VESSEL}</span>
        </div>
        <div className="tb-cell">
          <label>MISSION CLOCK</label>
          <span className="val-cyan">{clock}</span>
        </div>
        <div className="tb-cell">
          <label>DEPTH</label>
          <span>{depth.toFixed(0)} m</span>
        </div>
        <div className="tb-cell">
          <label>CONTACTS</label>
          <span>
            {contactCount} <em className="dim">/ {inspectedCount} INSPECTED</em>
          </span>
        </div>
        <div className="tb-cell">
          <label>SYSTEM</label>
          <span className={alert ? 'val-alert blink' : scanning ? 'val-green' : 'val-warn'}>
            {alert ? '▲ CONTACT ALERT' : scanning ? 'SWEEP ACTIVE' : 'SWEEP HELD'}
          </span>
        </div>
      </div>
      <div className="tb-controls">
        <button className={`btn ${scanning ? '' : 'btn-amber'}`} onClick={onPauseToggle}>
          {scanning ? '❚❚ HOLD SWEEP' : '▶ RESUME SWEEP'}
        </button>
        <button className="btn btn-ghost" onClick={onReset}>
          ⟲ RESET INVESTIGATION
        </button>
      </div>
    </header>
  );
}
