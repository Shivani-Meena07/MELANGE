export const IMPERIAL_SECTIONS = [
  { id: 'overview', label: 'Command Overview', icon: 'overview' },
  { id: 'operations', label: 'Operations Monitor', icon: 'sites' },
  { id: 'resources', label: 'Resource Intelligence', icon: 'resources' },
  { id: 'environment', label: 'Environmental Status', icon: 'pulse' },
  { id: 'personnel', label: 'Personnel & Security', icon: 'personnel' },
  { id: 'reports', label: 'System Reports', icon: 'reports' },
];

export const IMPERIAL_STATS = [
  { label: 'Total Extraction Sites', value: '18', icon: 'sites' },
  { label: 'Active Operations', value: '6', trend: 'Across 18 registered sites', icon: 'operations', tone: 'green' },
  { label: 'Machinery Deployed', value: '24', icon: 'machinery' },
  { label: 'Total Spice Yield', value: '72%', trend: 'Estimated reserve extraction', icon: 'resources' },
  { label: 'Water Reserves', value: '12.4K L', icon: 'water' },
  { label: 'Active Threats', value: '3', trend: 'Regional monitoring alerts', icon: 'warning', tone: 'red' },
];

export const OPERATION_RECORDS = [
  { id: 'SP-742', name: 'Northern Dunes', status: 'Active', output: '1.8M tons/day', outputValue: 1800, risk: 'High', machinery: '4 units', efficiency: 88 },
  { id: 'SP-615', name: 'Eastern Basin', status: 'Active', output: '1.2M tons/day', outputValue: 1200, risk: 'Moderate', machinery: '3 units', efficiency: 82 },
  { id: 'SP-510', name: 'Central Basin', status: 'Active', output: '940K tons/day', outputValue: 940, risk: 'Moderate', machinery: '3 units', efficiency: 76 },
  { id: 'SP-389', name: 'Southern Ridge', status: 'Planned', output: '—', outputValue: 0, risk: 'Low', machinery: '2 units', efficiency: 0 },
  { id: 'SP-824', name: 'Western Expanse', status: 'Restricted', output: '—', outputValue: 0, risk: 'High', machinery: '0 units', efficiency: 0 },
  { id: 'SP-933', name: 'Glassfield Reach', status: 'Planned', output: '—', outputValue: 0, risk: 'Low', machinery: '1 unit', efficiency: 0 },
  { id: 'SP-118', name: 'Obsidian Shelf', status: 'Active', output: '780K tons/day', outputValue: 780, risk: 'Low', machinery: '2 units', efficiency: 79 },
  { id: 'SP-241', name: 'Sirocco Basin', status: 'Active', output: '670K tons/day', outputValue: 670, risk: 'Moderate', machinery: '2 units', efficiency: 74 },
  { id: 'SP-356', name: 'Crescent Flats', status: 'Active', output: '610K tons/day', outputValue: 610, risk: 'Low', machinery: '2 units', efficiency: 81 },
  { id: 'SP-467', name: 'Ironwind Reach', status: 'Suspended', output: '—', outputValue: 0, risk: 'High', machinery: '1 unit', efficiency: 0 },
  { id: 'SP-579', name: 'Red Silt Shelf', status: 'Planned', output: '—', outputValue: 0, risk: 'Moderate', machinery: '1 unit', efficiency: 0 },
  { id: 'SP-682', name: 'Cinder Expanse', status: 'Planned', output: '—', outputValue: 0, risk: 'Moderate', machinery: '2 units', efficiency: 0 },
  { id: 'SP-793', name: 'South Fremen Ridge', status: 'Planned', output: '—', outputValue: 0, risk: 'Low', machinery: '1 unit', efficiency: 0 },
  { id: 'SP-805', name: 'Harkonnen Pass', status: 'Restricted', output: '—', outputValue: 0, risk: 'High', machinery: '0 units', efficiency: 0 },
  { id: 'SP-916', name: 'Saltwind Basin', status: 'Planned', output: '—', outputValue: 0, risk: 'Moderate', machinery: '1 unit', efficiency: 0 },
  { id: 'SP-027', name: 'Jade Dune Corridor', status: 'Planned', output: '—', outputValue: 0, risk: 'Low', machinery: '1 unit', efficiency: 0 },
  { id: 'SP-138', name: 'Shai-Hulud Verge', status: 'Planned', output: '—', outputValue: 0, risk: 'High', machinery: '0 units', efficiency: 0 },
  { id: 'SP-249', name: 'Imperial Outcrop', status: 'Planned', output: '—', outputValue: 0, risk: 'Low', machinery: '1 unit', efficiency: 0 },
];

export const OPERATIONS_CONFIG = {
  registerTitle: 'Extraction Operations',
  searchPlaceholder: 'Search site ID, name, status, or machinery',
  searchKeys: ['id', 'name', 'status', 'risk', 'machinery'],
  filters: [
    { key: 'status', label: 'All statuses', options: ['Active', 'Planned', 'Suspended', 'Restricted'] },
    { key: 'risk', label: 'All risk levels', options: ['Low', 'Moderate', 'High'] },
  ],
  statusKey: 'status',
  statusLabel: 'Site status',
  statusOptions: ['Active', 'Planned', 'Suspended', 'Restricted'],
  columns: [
    { key: 'id', label: 'Site ID' },
    { key: 'name', label: 'Extraction Site' },
    { key: 'status', label: 'Status', variant: 'status' },
    { key: 'output', label: 'Production Output' },
    { key: 'risk', label: 'Environmental Risk', variant: 'risk' },
    { key: 'machinery', label: 'Assigned Machinery' },
    { key: 'efficiency', label: 'Efficiency', format: 'percent' },
  ],
  detailTitleKey: 'name',
  detailFields: [
    { key: 'status', label: 'Operational Status', variant: 'status' },
    { key: 'output', label: 'Current Production' },
    { key: 'risk', label: 'Environmental Risk', variant: 'risk' },
    { key: 'machinery', label: 'Assigned Machinery' },
    { key: 'efficiency', label: 'Operational Efficiency', format: 'percent' },
  ],
};

export const SPICE_DISTRIBUTION = [
  { label: 'Extracted', value: 72, tone: 'extracted' },
  { label: 'Available', value: 18, tone: 'available' },
  { label: 'Reserved', value: 10, tone: 'reserved' },
];

export const SPICE_TREND = [
  { label: 'JUL', value: 62 },
  { label: 'AUG', value: 69 },
  { label: 'SEP', value: 65 },
  { label: 'OCT', value: 76 },
  { label: 'NOV', value: 82 },
  { label: 'DEC', value: 87 },
];

export const WATER_TREND = [
  { label: 'JUL', value: 16 },
  { label: 'AUG', value: 18 },
  { label: 'SEP', value: 17 },
  { label: 'OCT', value: 21 },
  { label: 'NOV', value: 23 },
  { label: 'DEC', value: 24 },
];

export const ENVIRONMENTAL_REGIONS = [
  { label: 'Northern Dunes', value: 94 },
  { label: 'Eastern Basin', value: 76 },
  { label: 'Central Basin', value: 69 },
  { label: 'Southern Ridge', value: 48 },
  { label: 'Western Expanse', value: 22 },
];

export const IMPERIAL_ALERTS = [
  { id: 'CMD-01', title: 'Low water reserve warning', region: 'Central Depot', severity: 'High', status: 'Active' },
  { id: 'CMD-02', title: 'Elevated environmental risk', region: 'Northern Dunes', severity: 'Critical', status: 'Active' },
  { id: 'CMD-03', title: 'Machinery maintenance due', region: 'Eastern Basin', severity: 'Moderate', status: 'Acknowledged' },
  { id: 'CMD-04', title: 'Production below expected yield', region: 'Central Basin', severity: 'Moderate', status: 'Active' },
];

export const COMMAND_PERSONNEL = [
  { id: 'PER-118', name: 'M. Sato', role: 'Field Lead', region: 'Northern Dunes', shift: 'Day', status: 'On Duty', risk: 'High' },
  { id: 'PER-104', name: 'R. Imani', role: 'Safety Officer', region: 'Northern Dunes', shift: 'Day', status: 'On Duty', risk: 'High' },
  { id: 'PER-093', name: 'A. Kade', role: 'Unit Lead', region: 'Eastern Basin', shift: 'Night', status: 'On Duty', risk: 'Moderate' },
  { id: 'PER-087', name: 'D. Vale', role: 'Crew Lead', region: 'Southern Ridge', shift: 'Day', status: 'Unavailable', risk: 'Low' },
  { id: 'PER-076', name: 'J. Noor', role: 'Machinery Specialist', region: 'Eastern Basin', shift: 'Night', status: 'On Duty', risk: 'Moderate' },
  { id: 'PER-069', name: 'S. Rami', role: 'Medic', region: 'Southern Ridge', shift: 'Day', status: 'On Duty', risk: 'Low' },
  { id: 'PER-051', name: 'T. Venn', role: 'Communications', region: 'Central Basin', shift: 'Night', status: 'On Duty', risk: 'Moderate' },
  { id: 'PER-044', name: 'L. Chen', role: 'Operations Coordinator', region: 'Imperial Outpost', shift: 'Day', status: 'Off Duty', risk: 'Low' },
];

export const PERSONNEL_CONFIG = {
  registerTitle: 'Personnel Directory',
  searchPlaceholder: 'Search personnel ID, name, role, or region',
  searchKeys: ['id', 'name', 'role', 'region', 'shift', 'status'],
  filters: [
    { key: 'status', label: 'All statuses', options: ['On Duty', 'Off Duty', 'Unavailable'] },
    { key: 'risk', label: 'All risk zones', options: ['Low', 'Moderate', 'High'] },
  ],
  columns: [
    { key: 'id', label: 'Personnel ID' },
    { key: 'name', label: 'Name' },
    { key: 'role', label: 'Role' },
    { key: 'region', label: 'Assigned Region' },
    { key: 'shift', label: 'Shift' },
    { key: 'status', label: 'Current Status', variant: 'status' },
    { key: 'risk', label: 'Zone Risk', variant: 'risk' },
  ],
  detailTitleKey: 'name',
  detailFields: [
    { key: 'role', label: 'Designation' },
    { key: 'region', label: 'Assigned Region' },
    { key: 'shift', label: 'Shift' },
    { key: 'status', label: 'Current Status', variant: 'status' },
    { key: 'risk', label: 'Regional Risk', variant: 'risk' },
  ],
};

export const REPORT_CATEGORIES = ['Operations', 'Resources', 'Water Usage', 'Environmental', 'Machinery', 'Personnel'];
export const COMMAND_REPORTS = [
  { id: 'SYS-2601', name: 'Northern Dunes Operational Brief', category: 'Operations', date: '2026-12-25', status: 'Ready' },
  { id: 'SYS-2598', name: 'Water Reserve Allocation', category: 'Water Usage', date: '2026-12-24', status: 'Ready' },
  { id: 'SYS-2594', name: 'Environmental Risk Summary', category: 'Environmental', date: '2026-12-22', status: 'Reviewed' },
  { id: 'SYS-2587', name: 'Machinery Utilization Review', category: 'Machinery', date: '2026-12-19', status: 'Ready' },
];
