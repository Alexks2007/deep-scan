import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CONTACTS, FINAL_CONTACT, missionClock } from './data';
import type { Track } from './components/Sonar';
import { Sonar } from './components/Sonar';
import { Inspector } from './components/Inspector';
import { DepthMonitor } from './components/DepthMonitor';
import { LogPanel } from './components/LogPanel';
import type { LogEntry } from './components/LogPanel';
import { TopBar } from './components/TopBar';
import { Finale } from './components/Finale';

const CORE_IDS = CONTACTS.map((c) => c.id);
const ESCALATE_AT = 3;
const FINAL_CLOSING_RATE = 145; // m/s once triggered

function initialTracks(): Track[] {
  return CONTACTS.map((def) => ({ def, range: def.range, bearing: def.bearing }));
}

export default function App() {
  const [scanning, setScanning] = useState(true);
  const [tracks, setTracks] = useState<Track[]>(initialTracks);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [inspected, setInspected] = useState<Set<string>>(new Set());
  const [logEntries, setLogEntries] = useState<LogEntry[]>([]);
  const [stage, setStage] = useState(0); // 0 normal · 1 closing · 2 finale seen
  const [finaleOpen, setFinaleOpen] = useState(false);
  const [clock, setClock] = useState(missionClock());
  const [depth, setDepth] = useState(3412.4);
  const [history, setHistory] = useState<number[]>(() => Array.from({ length: 90 }, (_, i) => 3412 + 4 * Math.sin(i / 7)));
  const logId = useRef(0);
  const nextThreshold = useRef(0);
  const inspectedRef = useRef<Set<string>>(new Set());

  const alert = stage >= 1;

  const log = useCallback((kind: LogEntry['kind'], text: string) => {
    setLogEntries((ls) => [
      ...ls.slice(-120),
      { id: ++logId.current, stamp: missionClock(), kind, text },
    ]);
  }, []);

  // mission clock
  useEffect(() => {
    const iv = setInterval(() => setClock(missionClock()), 1000);
    return () => clearInterval(iv);
  }, []);

  // initial log
  useEffect(() => {
    log('sys', 'DEEP//SCAN STATION 7 ONLINE — ACTIVE SONAR 12 kHz SWEEP NOMINAL');
    log('sys', 'DIVE PROFILE 3,412 m — SURVEY GRID 7-K — CLEARANCE GRANTED BY DIRECTORATE');
    log('info', '5 UNRESOLVED RETURNS IN SURVEY AREA. INSPECT ALL CONTACTS.');
  }, [log]);

  // track motion
  useEffect(() => {
    if (!scanning) return;
    const iv = setInterval(() => {
      setTracks((prev) =>
        prev.map((t) => {
          const closing = t.final && stage >= 1;
          const dr = closing ? -FINAL_CLOSING_RATE * 0.14 : t.def.driftRange * 0.14;
          const db = t.def.driftBearing * 0.14;
          return {
            ...t,
            range: Math.max(180, Math.min(4950, t.range + dr)),
            bearing: (t.bearing + db + 360) % 360,
          };
        })
      );
    }, 140);
    return () => clearInterval(iv);
  }, [scanning, stage]);

  // final-contact proximity script
  useEffect(() => {
    if (stage !== 1 || !scanning) return;
    const final = tracks.find((t) => t.final);
    if (!final) return;
    const thresholds = [3600, 2400, 1200, 640];
    const messages = [
      'IT-000 CLOSING — RANGE 3,600 m — SPEED INEXPLICABLE',
      'IT-000 RANGE 2,400 m — RETURN PROFILE CONTRADICTORY',
      'IT-000 RANGE 1,200 m — SINKING BELOW OUR DEPTH. RECOMMEND SURFACING.',
      'IT-000 RANGE 640 m — IT IS NOT ON THE SONAR ANY MORE.',
    ];
    if (nextThreshold.current < thresholds.length && final.range <= thresholds[nextThreshold.current]) {
      log('alert', messages[nextThreshold.current]);
      nextThreshold.current++;
    }
    if (final.range <= 560) {
      setStage(2);
      setFinaleOpen(true);
      setTracks((ts) => ts.filter((t) => !t.final));
      log('alert', 'CONTACT LOST — IT-000 BELOW KEEL — DEPTH SENSOR DISAGREES WITH ITSELF');
      log('alert', '“IT IS NOT ON THE SONAR. IT IS BELOW US.”');
    }
  }, [tracks, stage, scanning, log]);

  // depth / pressure / temperature
  useEffect(() => {
    const iv = setInterval(() => {
      setDepth(() => {
        const jitter = Math.sin(Date.now() / 4000) * 1.8 + (Math.random() - 0.5) * (stage >= 1 ? 2.6 : 0.4);
        return 3412.4 + jitter + (stage >= 1 ? (Math.random() - 0.5) * 8 : 0);
      });
      setHistory((h) => [...h.slice(1), 3412.4 + Math.sin(Date.now() / 4000) * 2 + Math.random() * (stage >= 1 ? 6 : 0.6)]);
    }, 1000);
    return () => clearInterval(iv);
  }, [stage]);

  const pressure = useMemo(() => depth * 0.0101 + 0.3, [depth]);
  const temperature = useMemo(() => 1.94 + (alert ? -0.4 * Math.random() : 0) - depth * 0.00003, [depth, alert]);

  const selected = useMemo(() => tracks.find((t) => t.def.id === selectedId) ?? null, [tracks, selectedId]);

  const inspect = useCallback(
    (id: string) => {
      setSelectedId(id);
      const track = tracks.find((t) => t.def.id === id);
      if (!track) return;
      if (id === 'IT-000') {
        log('alert', 'IT-000 INSPECTED — CLASSIFICATION UNCLASSIFIED — SCAN DESCRIPTION INCOMPLETE');
        log('warn', 'INSTRUMENT NOTE: THIS RETURN APPEARS ON THE SCOPE ONLY WHEN NOT BEING WATCHED.');
        return;
      }
      if (!inspectedRef.current.has(id)) {
        inspectedRef.current.add(id);
        setInspected(new Set(inspectedRef.current));
        log('info', `CONTACT ${id} INSPECTED — CLASS: ${track.def.classification} — THREAT ${track.def.threat}`);
        if (inspectedRef.current.size === ESCALATE_AT) {
          setStage(1);
          setTracks((ts) => [...ts, { def: FINAL_CONTACT, range: FINAL_CONTACT.range, bearing: FINAL_CONTACT.bearing, final: true }]);
          log('alert', '▓ UNIDENTIFIED SIGNAL ACQUIRED — IT-000 — BEARING 218 — DESIGNATION REFUSED BY SYSTEM');
          log('warn', 'IT-000 DOES NOT MATCH ANY CATALOGUE ENTRY. IT IS MOVING TOWARD US.');
        }
      }
    },
    [log, tracks]
  );

  const reset = useCallback(() => {
    setScanning(true);
    setTracks(initialTracks());
    setSelectedId(null);
    setInspected(new Set());
    inspectedRef.current = new Set();
    setStage(0);
    setFinaleOpen(false);
    nextThreshold.current = 0;
    setHistory(Array.from({ length: 90 }, (_, i) => 3412 + 4 * Math.sin(i / 7)));
    logId.current = 0;
    setLogEntries([]);
    log('sys', 'INVESTIGATION RESET — ALL CONTACTS RE-ACQUIRED — SWEEP RESUMED');
    log('sys', 'PRIOR EVENT FILE SEALED BY DIRECTORATE. YOU DID NOT SEE WHAT YOU SAW.');
  }, [log]);

  return (
    <div className={`app ${alert ? 'app-alert' : ''} ${stage === 2 ? 'app-dread' : ''}`}>
      <div className="water-light" />
      <TopBar
        clock={clock}
        scanning={scanning}
        alert={alert}
        contactCount={tracks.length}
        inspectedCount={inspected.size}
        depth={depth}
        onPauseToggle={() => {
          setScanning((s) => {
            log('sys', s ? 'SWEEP HELD — SCOPE FROZEN — CONTACTS HELD' : 'SWEEP RESUMED — 55°/s');
            return !s;
          });
        }}
        onReset={reset}
      />
      <main className="grid">
        <div className="col-left">
          <DepthMonitor depth={depth} pressure={pressure} temperature={temperature} history={history} tracks={tracks} alert={alert} />
        </div>
        <div className="col-center">
          <Sonar tracks={tracks} selectedId={selectedId} onSelect={inspect} scanning={scanning} alert={alert} />
        </div>
        <div className="col-right">
          <Inspector track={selected} scanning={scanning} />
          <LogPanel entries={logEntries} onClear={() => setLogEntries([])} />
        </div>
      </main>
      <footer className="footline">
        <span>DEEP//SCAN 7.4.1 · SONAR CONTROL</span>
        <span>GRID 7-K · SURVEY DEPTH BAND 3,400–3,500 m</span>
        <span>{CORE_IDS.length + (stage >= 1 ? 1 : 0)} RETURNS · {inspected.size} INSPECTED</span>
        <span className="blink">▮</span>
      </footer>
      {finaleOpen && <Finale onClose={() => setFinaleOpen(false)} onReset={reset} />}
    </div>
  );
}
