export type Classification =
  | 'BIOLOGIC'
  | 'GEOLOGIC'
  | 'MANMADE / DEBRIS'
  | 'ACOUSTIC PHENOMENON'
  | 'THERMAL'
  | 'UNCLASSIFIED';

export interface ContactDef {
  id: string;
  designation: string;
  classification: Classification;
  threat: 'MINIMAL' | 'LOW' | 'ELEVATED' | 'SEVERE' | 'UNDEFINED';
  depth: number; // meters, negative = below sub
  range: number; // initial horizontal range in meters
  bearing: number; // degrees
  driftBearing: number; // deg/s
  driftRange: number; // m/s (positive = closing)
  signal: number; // 0-1
  size: number; // blip size
  desc: string;
  mass: string;
}

export const VESSEL = 'RV ABYSSAL CROWN · HULL DS-7';

export const CONTACTS: ContactDef[] = [
  {
    id: 'CB-114',
    designation: 'CHATTER MASS',
    classification: 'BIOLOGIC',
    threat: 'ELEVATED',
    depth: -820,
    range: 3100,
    bearing: 42,
    driftBearing: 0.8,
    driftRange: -4,
    signal: 0.78,
    size: 11,
    mass: '≈ 4,900 t (estimated, non-rigid)',
    desc: 'Aggregate of mobile bodies returning a single unified echo. Individuals too small to resolve, but the mass holds a deliberate formation. Vocalisation pattern repeats every 41 seconds — identical to our own hull-ping, delayed by exactly 41 seconds.',
  },
  {
    id: 'GR-072',
    designation: 'TUMOR RIDGE',
    classification: 'GEOLOGIC',
    threat: 'MINIMAL',
    depth: -1910,
    range: 4400,
    bearing: 138,
    driftBearing: -0.3,
    driftRange: 1.5,
    signal: 0.44,
    size: 9,
    mass: '≈ 2.1 Mt (substrate)',
    desc: 'Basalt extrusion with abnormal geometry. Cross-section suggests growth rather than erosion. Ridge has extended 214 m since the 1998 survey. Sonar returns include internal voids that reposition between sweeps.',
  },
  {
    id: 'DV-301',
    designation: 'HULL 7',
    classification: 'MANMADE / DEBRIS',
    threat: 'LOW',
    depth: -2260,
    range: 2200,
    bearing: 256,
    driftBearing: 0.2,
    driftRange: -1,
    signal: 0.91,
    size: 8,
    mass: '≈ 640 t (steel, fragmented)',
    desc: 'Wreck of an unregistered submersible. Hull opens outward, as if from within. Transponder still cycles: battery should have died in 1979. No crew manifest on record, though the galley is laid for six.',
  },
  {
    id: 'AQ-440',
    designation: 'ACOUSTIC SHADOW',
    classification: 'ACOUSTIC PHENOMENON',
    threat: 'SEVERE',
    depth: -640,
    range: 3800,
    bearing: 312,
    driftBearing: -1.1,
    driftRange: -6,
    signal: 0.31,
    size: 13,
    mass: 'NEGATIVE RETURN',
    desc: 'Not an object. A hole in the returns of everything behind it. Approximately 300 m of ocean that reflects nothing, shaped like something swimming. The shadow is 60 m closer than it was during the last board review.',
  },
  {
    id: 'TH-218',
    designation: 'BLACK SMOKER FIELD',
    classification: 'THERMAL',
    threat: 'LOW',
    depth: -2040,
    range: 1600,
    bearing: 196,
    driftBearing: 0,
    driftRange: 0.5,
    signal: 0.66,
    size: 10,
    mass: 'n/a (vent cluster)',
    desc: 'Hydrothermal vent cluster, 31 active chimneys. Plume chemistry is ordinary except for a 0.4% organic compound signature that matches human cerebrospinal fluid, within instrument error.',
  },
];

export const FINAL_CONTACT: ContactDef = {
  id: 'IT-000',
  designation: '[NO DESIGNATION]',
  classification: 'UNCLASSIFIED',
  threat: 'UNDEFINED',
  depth: -9999,
  range: 4900,
  bearing: 218,
  driftBearing: 0,
  driftRange: -120,
  signal: 0.99,
  size: 16,
  mass: 'READING ERROR: LARGER THAN THE SURVEY AREA',
  desc: 'Signal structure does not match any catalogue entry, natural or manmade. Return profile indicates a single body. Return profile indicates several bodies. Return profile indicates one body per sweep, arranged so as to appear single. Recommend: do not illuminate further.',
};

export const FINAL_LINES = [
  'IT-000 — BEARING 218 — RANGE CLOSING',
  'IT-000 — IT IS NOT DECELERATING',
  'IT-000 — HULL STRESS IN DETECTOR 3',
  'IT-000 — DEPTH SENSOR DISAGREES WITH ITSELF',
  'IT-000 — IT IS NOT ON THE SONAR. IT IS BELOW US.',
];

export const MISSION_START = new Date('2024-03-14T02:41:07Z');
const SESSION_START = Date.now();

export function missionClock(): string {
  const elapsed = Date.now() - SESSION_START;
  const d = new Date(MISSION_START.getTime() + elapsed);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())}Z`;
}

export function fmtM(n: number, digits = 0): string {
  return `${n.toLocaleString('en-US', { maximumFractionDigits: digits })} m`;
}
