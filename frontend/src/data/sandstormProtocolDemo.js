export const PROTOCOL_SECTIONS = [
  { id: 'forecast', label: 'Forecast', icon: 'pulse' },
  { id: 'alerts', label: 'Alerts', icon: 'warning' },
  { id: 'response', label: 'Response', icon: 'operations' },
  { id: 'safety', label: 'Safety', icon: 'personnel' },
  { id: 'history', label: 'History', icon: 'reports' },
  { id: 'settings', label: 'Settings', icon: 'optimize' },
];

export const REGIONS = [
  'Northern Dunes',
  'Eastern Basin',
  'Southern Ridge',
  'Western Expanse',
  'Central Basin',
];

export const THREAT_LEVELS = ['Critical', 'High', 'Moderate', 'Low'];

export const FORECAST_STATS = [
  { label: 'Current Wind Speed', value: '42 km/h', trend: 'Gusts reaching 58 km/h', icon: 'pulse', tone: 'amber' },
  { label: 'Storm Severity', value: 'HIGH', trend: 'Escalating · level 3 of 4', icon: 'warning', tone: 'red' },
  { label: 'Estimated Storm Arrival', value: '2h 15m', trend: 'Northern Dunes perimeter', icon: 'clock' },
  { label: 'Safety Status', value: 'AT RISK', trend: 'Response readiness required', icon: 'operations', tone: 'red' },
];

export const FORECAST_TIMELINE = [
  { label: 'NOW', wind: 42, dust: 68, visibility: 42 },
  { label: '+1H', wind: 56, dust: 78, visibility: 31 },
  { label: '+2H', wind: 72, dust: 91, visibility: 18 },
  { label: '+3H', wind: 84, dust: 96, visibility: 9 },
  { label: '+4H', wind: 67, dust: 79, visibility: 26 },
];

export const THREAT_ZONES = [
  { region: 'Northern Dunes', severity: 'Critical', risk: 94, arrival: '2h 15m' },
  { region: 'Eastern Basin', severity: 'High', risk: 76, arrival: '3h 40m' },
  { region: 'Central Basin', severity: 'High', risk: 69, arrival: '4h 05m' },
  { region: 'Southern Ridge', severity: 'Moderate', risk: 48, arrival: '6h 20m' },
  { region: 'Western Expanse', severity: 'Low', risk: 22, arrival: 'Beyond 8h' },
];

export const ALERT_RECORDS = [
  {
    id: 'ENV-7421',
    title: 'Severe Sandstorm Approaching',
    region: 'Northern Dunes',
    severity: 'Critical',
    detected: '17:34 · 25 Dec',
    status: 'Active',
    description: 'A high-density storm front is tracking toward active operations in the Northern Dunes.',
    consequences: 'Visibility may fall below 150 m and surface gusts may exceed safe operating limits.',
    precautions: 'Suspend exposed extraction, secure equipment, and move personnel to designated shelters.',
    operations: ['Northern Dunes Extraction · EX-04', 'Survey convoy · SV-12'],
  },
  {
    id: 'ENV-7419',
    title: 'Visibility Below Safe Threshold',
    region: 'Eastern Basin',
    severity: 'High',
    detected: '17:08 · 25 Dec',
    status: 'Acknowledged',
    description: 'Dust concentration is reducing visibility along the Eastern Basin transport corridor.',
    consequences: 'Vehicle movement and remote survey operations may be impaired.',
    precautions: 'Reduce convoy speed, pause non-essential travel, and confirm team check-ins.',
    operations: ['Eastern Basin Transport · TR-02'],
  },
  {
    id: 'ENV-7416',
    title: 'High Wind Speed Detected',
    region: 'Central Basin',
    severity: 'High',
    detected: '16:42 · 25 Dec',
    status: 'Active',
    description: 'Sustained crosswinds are approaching the operational caution threshold.',
    consequences: 'Exposed machinery and unshielded personnel may be at risk.',
    precautions: 'Secure loose equipment and prepare the local shelter protocol.',
    operations: ['Central Basin Harvester · HV-08', 'Supply depot · DP-03'],
  },
  {
    id: 'ENV-7412',
    title: 'Dust Density Exceeded',
    region: 'Southern Ridge',
    severity: 'Moderate',
    detected: '16:11 · 25 Dec',
    status: 'Resolved',
    description: 'A localized dust-density spike was detected near the Southern Ridge perimeter.',
    consequences: 'Short-duration visibility reduction was recorded at the perimeter sensor.',
    precautions: 'Continue scheduled checks and maintain protective equipment readiness.',
    operations: ['Southern Ridge Perimeter · PR-05'],
  },
  {
    id: 'ENV-7408',
    title: 'Extraction Zone at Risk',
    region: 'Western Expanse',
    severity: 'Low',
    detected: '15:26 · 25 Dec',
    status: 'Acknowledged',
    description: 'Forecast drift places a planned Western Expanse worksite within a low-level dust band.',
    consequences: 'A future work window may require a minor schedule adjustment.',
    precautions: 'Review the next forecast update before dispatch.',
    operations: ['Western Expanse Survey · SV-07'],
  },
];

export const RESPONSE_TEAMS = [
  'North Perimeter Team',
  'Basin Safety Unit',
  'Mobile Shelter Crew',
  'Field Recovery Team',
  'Command Support Cell',
];

export const RESPONSE_PLANS = [
  {
    id: 'RSP-204',
    name: 'Northern Dunes Sandstorm Evacuation',
    region: 'Northern Dunes',
    threat: 'Critical',
    team: 'North Perimeter Team',
    status: 'Active',
    progress: 50,
    overview: 'Move exposed personnel to protected shelters before the predicted storm-front arrival.',
    objectives: ['Confirm all field-team check-ins', 'Pause exposed extraction work', 'Secure the north shelter perimeter'],
    checklist: [
      { id: 'c1', label: 'Transmit regional safety advisory', complete: true },
      { id: 'c2', label: 'Confirm personnel headcount', complete: true },
      { id: 'c3', label: 'Suspend exposed site operations', complete: false },
      { id: 'c4', label: 'Verify shelter readiness', complete: false },
    ],
    personnel: ['M. Sato · Field Lead', 'R. Imani · Safety Officer', 'T. Venn · Comms'],
    equipment: ['Mobile shelter kit', 'Dust-seal PPE', 'Long-range comms unit'],
    completion: 'Estimated 45 minutes',
  },
  {
    id: 'RSP-198',
    name: 'Eastern Basin Equipment Protection',
    region: 'Eastern Basin',
    threat: 'High',
    team: 'Basin Safety Unit',
    status: 'Planned',
    progress: 25,
    overview: 'Protect exposed equipment and pause corridor movement ahead of a visibility decline.',
    objectives: ['Secure exposed machinery', 'Pause non-essential convoy movement', 'Confirm shelter access'],
    checklist: [
      { id: 'c1', label: 'Issue corridor movement advisory', complete: true },
      { id: 'c2', label: 'Secure exposed machinery', complete: false },
      { id: 'c3', label: 'Confirm shelter access', complete: false },
      { id: 'c4', label: 'Record team check-ins', complete: false },
    ],
    personnel: ['A. Kade · Unit Lead', 'J. Noor · Machinery Specialist'],
    equipment: ['Equipment tie-down set', 'Dust-screen covers'],
    completion: 'Estimated 1 hour 20 minutes',
  },
  {
    id: 'RSP-191',
    name: 'Southern Ridge Personnel Safety',
    region: 'Southern Ridge',
    threat: 'Moderate',
    team: 'Mobile Shelter Crew',
    status: 'Standby',
    progress: 0,
    overview: 'Stage a mobile shelter crew and maintain contact with the Southern Ridge perimeter.',
    objectives: ['Stage shelter unit', 'Check personnel protective equipment', 'Maintain perimeter comms'],
    checklist: [
      { id: 'c1', label: 'Confirm shelter vehicle availability', complete: false },
      { id: 'c2', label: 'Check personnel protective equipment', complete: false },
      { id: 'c3', label: 'Establish perimeter contact', complete: false },
    ],
    personnel: ['D. Vale · Crew Lead', 'S. Rami · Medic'],
    equipment: ['Mobile shelter', 'First aid and water reserve'],
    completion: 'Estimated 2 hours',
  },
  {
    id: 'RSP-183',
    name: 'Emergency Extraction Suspension',
    region: 'Central Basin',
    threat: 'High',
    team: 'Command Support Cell',
    status: 'Complete',
    progress: 100,
    overview: 'Coordinate a controlled pause of exposed work in the Central Basin.',
    objectives: ['Notify shift leads', 'Confirm safe equipment state', 'Log the suspension window'],
    checklist: [
      { id: 'c1', label: 'Notify shift leads', complete: true },
      { id: 'c2', label: 'Confirm safe equipment state', complete: true },
      { id: 'c3', label: 'Log the suspension window', complete: true },
    ],
    personnel: ['L. Chen · Coordinator', 'P. Idris · Operations Liaison'],
    equipment: ['Command comms terminal', 'Regional status beacon'],
    completion: 'Completed · 16:05',
  },
];

export const PERSONNEL_RECORDS = [
  { id: 'PER-118', name: 'M. Sato', region: 'Northern Dunes', status: 'At Risk', checkIn: '17:21 · 25 Dec', operation: 'North Extraction EX-04', role: 'Field Lead' },
  { id: 'PER-104', name: 'R. Imani', region: 'Northern Dunes', status: 'Evacuating', checkIn: '17:18 · 25 Dec', operation: 'Shelter Transfer SH-02', role: 'Safety Officer' },
  { id: 'PER-093', name: 'A. Kade', region: 'Eastern Basin', status: 'Safe', checkIn: '17:16 · 25 Dec', operation: 'Equipment Protection EP-01', role: 'Unit Lead' },
  { id: 'PER-087', name: 'D. Vale', region: 'Southern Ridge', status: 'Unconfirmed', checkIn: '16:42 · 25 Dec', operation: 'Perimeter Patrol PR-05', role: 'Crew Lead' },
  { id: 'PER-076', name: 'J. Noor', region: 'Eastern Basin', status: 'Safe', checkIn: '17:12 · 25 Dec', operation: 'Basin Machinery BM-08', role: 'Machinery Specialist' },
  { id: 'PER-069', name: 'S. Rami', region: 'Southern Ridge', status: 'At Risk', checkIn: '16:58 · 25 Dec', operation: 'Shelter Staging SS-03', role: 'Medic' },
];

export const SAFETY_ZONES = [
  { name: 'North Shelter Delta', region: 'Northern Dunes', status: 'Safe', occupants: '12 / 18' },
  { name: 'East Basin Transit', region: 'Eastern Basin', status: 'Caution', occupants: '4 / 10' },
  { name: 'Southern Perimeter', region: 'Southern Ridge', status: 'Restricted', occupants: '0 / 8' },
  { name: 'North Extraction EX-04', region: 'Northern Dunes', status: 'Critical', occupants: '3 personnel' },
];

export const SAFETY_PROTOCOLS = [
  { id: 'SAFE-01', title: 'Suspend work in critical zones', description: 'Pause exposed extraction activity when a zone reaches critical severity. Confirm crew headcount before securing equipment.' },
  { id: 'SAFE-02', title: 'Move personnel to designated shelters', description: 'Use the assigned regional shelter route and keep teams together during reduced-visibility movement.' },
  { id: 'SAFE-03', title: 'Secure exposed machinery', description: 'Stabilize equipment, protect exposed intakes, and record the safe-state confirmation with the local lead.' },
  { id: 'SAFE-04', title: 'Maintain team communications', description: 'Use scheduled check-ins and report missed confirmations to the response coordinator.' },
  { id: 'SAFE-05', title: 'Verify personnel check-ins', description: 'Reconcile each roster against the last confirmed location before a response plan is closed.' },
];

export const INCIDENT_HISTORY = [
  { id: 'INC-582', name: 'North Expanse Red Front', region: 'Northern Dunes', severity: 'Critical', date: '2026-12-18', duration: '3h 42m', status: 'Resolved', description: 'A fast-moving red-front storm crossed the Northern Dunes extraction perimeter.', conditions: 'Peak wind 91 km/h · visibility 110 m · dust density 94%', operations: 'Two extraction sites suspended; one survey convoy returned to shelter.', response: 'Evacuation plan RSP-176 activated; all teams accounted for within 38 minutes.', outcome: 'No personnel injuries reported. Operations resumed after perimeter clearance.' },
  { id: 'INC-577', name: 'Eastern Basin Dust Wall', region: 'Eastern Basin', severity: 'High', date: '2026-12-06', duration: '2h 16m', status: 'Resolved', description: 'A dense dust wall reduced visibility across the eastern transport corridor.', conditions: 'Peak wind 68 km/h · visibility 240 m · dust density 78%', operations: 'Convoy traffic paused; equipment protection protocol initiated.', response: 'Basin Safety Unit secured exposed machinery and confirmed shelter access.', outcome: 'All personnel safe; corridor reopened after visibility recovery.' },
  { id: 'INC-569', name: 'Southern Ridge Crosswind', region: 'Southern Ridge', severity: 'Moderate', date: '2026-11-28', duration: '1h 08m', status: 'Resolved', description: 'A crosswind event briefly exceeded the caution threshold along the ridge.', conditions: 'Peak wind 54 km/h · visibility 620 m · dust density 49%', operations: 'One mobile harvester paused for a scheduled equipment check.', response: 'A local safety lead verified equipment anchors and issued an all-clear.', outcome: 'No disruption to personnel; maintenance check completed.' },
  { id: 'INC-563', name: 'Central Basin Visibility Drop', region: 'Central Basin', severity: 'High', date: '2026-11-12', duration: '2h 51m', status: 'Resolved', description: 'A dust plume caused a sudden visibility drop near a central basin supply route.', conditions: 'Peak wind 73 km/h · visibility 180 m · dust density 81%', operations: 'Supply route closed; two field teams held at a safe checkpoint.', response: 'Command Support Cell coordinated a staggered return to the depot.', outcome: 'All teams checked in; no equipment loss recorded.' },
  { id: 'INC-558', name: 'Western Expanse Dust Surge', region: 'Western Expanse', severity: 'Low', date: '2026-10-31', duration: '0h 44m', status: 'Resolved', description: 'A short-duration dust surge crossed the western survey boundary.', conditions: 'Peak wind 38 km/h · visibility 880 m · dust density 31%', operations: 'Survey work briefly paused for a visibility check.', response: 'Perimeter crew confirmed conditions had stabilized.', outcome: 'Survey resumed with no personnel or equipment impact.' },
  { id: 'INC-551', name: 'North Shelter Perimeter Alert', region: 'Northern Dunes', severity: 'Moderate', date: '2026-10-09', duration: '1h 33m', status: 'Resolved', description: 'A localized gust front approached the North Shelter Delta perimeter.', conditions: 'Peak wind 61 km/h · visibility 460 m · dust density 58%', operations: 'Shelter readiness procedure initiated; nearby work remained paused.', response: 'Mobile Shelter Crew completed a perimeter inspection and headcount.', outcome: 'Shelter remained secure; all personnel accounted for.' },
];

export const STORM_FREQUENCY = [
  { label: 'JUL', value: 3 },
  { label: 'AUG', value: 5 },
  { label: 'SEP', value: 4 },
  { label: 'OCT', value: 6 },
  { label: 'NOV', value: 8 },
  { label: 'DEC', value: 7 },
];

export const SEVERITY_DISTRIBUTION = [
  { label: 'LOW', value: 16 },
  { label: 'MOD', value: 28 },
  { label: 'HIGH', value: 42 },
  { label: 'CRIT', value: 14 },
];

export const REGION_INCIDENT_FREQUENCY = [
  { label: 'Northern Dunes', value: 78 },
  { label: 'Eastern Basin', value: 62 },
  { label: 'Central Basin', value: 54 },
  { label: 'Southern Ridge', value: 45 },
  { label: 'Western Expanse', value: 28 },
];

export const RESPONSE_DURATION = [
  { label: 'JUL', value: 42 },
  { label: 'AUG', value: 38 },
  { label: 'SEP', value: 35 },
  { label: 'OCT', value: 31 },
  { label: 'NOV', value: 28 },
  { label: 'DEC', value: 24 },
];

export const DEFAULT_SETTINGS = {
  alerts: {
    critical: true,
    high: true,
    moderate: true,
    visibility: true,
    wind: true,
    dust: false,
  },
  thresholds: { wind: 70, dust: 80, visibility: 250, severity: 'High' },
  safety: { autoSuspend: false, checkFrequency: '15 minutes', restrictedWarnings: true, emergencyProtocol: true },
  display: { units: 'Metric', refresh: '60 seconds', notifications: 'Priority only' },
};
