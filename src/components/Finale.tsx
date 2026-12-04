import { useEffect, useState } from 'react';

const LINES = [
  'MULTIBEAM RETURN — SOURCE UNRESOLVED',
  'IT-000 PASSED BENEATH THE KEEL AT 04:17:22Z.',
  'NO SONAR CONTACT LOGGED DURING TRANSIT.',
  'HULL CAMERAS RECORDED 0.4 s OF OPEN WATER.',
  'IT WAS NEVER ON THE SONAR.',
  'IT IS BELOW US. IT HAS ALWAYS BEEN BELOW US.',
];

export function Finale({ onClose, onReset }: { onClose: () => void; onReset: () => void }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (n >= LINES.length) return;
    const t = setTimeout(() => setN((v) => v + 1), n === 0 ? 500 : 2100);
    return () => clearTimeout(t);
  }, [n]);

  return (
    <div className="finale">
      <div className="finale-grain" />
      <div className="finale-box">
        {LINES.slice(0, n).map((l, i) => (
          <p key={i} className={i >= 3 ? 'finale-big' : ''}>
            {l}
          </p>
        ))}
        <div className="finale-cmd">
          <span className="finale-msg">“IT IS NOT ON THE SONAR. IT IS BELOW US.”</span>
          <div className="finale-actions">
            <button className="btn" onClick={onClose}>
              RETURN TO SCOPE
            </button>
            <button className="btn btn-ghost" onClick={onReset}>
              RESET INVESTIGATION
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
