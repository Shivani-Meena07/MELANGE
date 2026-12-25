export const SPICE_SECTIONS = [
  { id: 'overview', label: 'Overview', icon: 'overview' },
  { id: 'sites', label: 'Extraction Sites', icon: 'sites' },
  { id: 'machinery', label: 'Machinery', icon: 'machinery' },
  { id: 'resources', label: 'Resources', icon: 'resources' },
  { id: 'personnel', label: 'Personnel', icon: 'personnel' },
  { id: 'reports', label: 'Reports', icon: 'reports' },
];

export const DEMO_DATA_LABEL = 'SIMULATED DATA';

export const OVERVIEW_STATS = [
  { label: 'Total Extraction Sites', value: '18', trend: '+2 this cycle', icon: 'sites' },
  { label: 'Active Operations', value: '6', trend: 'All systems nominal', icon: 'operations' },
  { label: 'Machinery Deployed', value: '24', trend: '16 units operational', icon: 'machinery' },
  { label: 'Resource Yield (Estimated)', value: '72%', trend: '+4.8% this week', icon: 'resources' },
];

export const WEEKLY_EXTRACTION = [
  { label: 'MON', value: 46 },
  { label: 'TUE', value: 59 },
  { label: 'WED', value: 54 },
  { label: 'THU', value: 72 },
  { label: 'FRI', value: 66 },
  { label: 'SAT', value: 81 },
  { label: 'SUN', value: 87 },
];

export const EXTRACTION_EXPECTED = [
  { label: 'MON', value: 52 },
  { label: 'TUE', value: 61 },
  { label: 'WED', value: 60 },
  { label: 'THU', value: 74 },
  { label: 'FRI', value: 73 },
  { label: 'SAT', value: 84 },
  { label: 'SUN', value: 91 },
];

export const EXTRACTION_SCHEDULES = [
  { id: 'OPS-014', site: 'SP-742 · Northern Dunes', date: '2026-12-26', startTime: '06:00', duration: '6 hours', priority: 'Elevated', notes: 'Morning extraction window', status: 'Planned' },
  { id: 'OPS-013', site: 'SP-615 · Eastern Basin', date: '2026-12-25', startTime: '19:30', duration: '4 hours', priority: 'Standard', notes: 'Continue active basin run', status: 'Active' },
  { id: 'OPS-012', site: 'SP-510 · Central Basin', date: '2026-12-25', startTime: '14:00', duration: '3 hours', priority: 'Standard', notes: 'Processing alignment', status: 'Complete' },
];

export const EXTRACTION_ALERTS = [
  { id: 'OPS-AL-01', title: 'Yield below expected output', site: 'Central Basin', status: 'Watch', detail: 'Current run is 6% below the illustrative target.' },
  { id: 'OPS-AL-02', title: 'Extraction window opens soon', site: 'Northern Dunes', status: 'Planned', detail: 'Next scheduled operation begins at 06:00.' },
  { id: 'OPS-AL-03', title: 'Output stable', site: 'Eastern Basin', status: 'Stable', detail: 'Active operation remains within the demo efficiency band.' },
];

export const MONTHLY_EXTRACTION = [
  { label: 'JUL', value: 62 },
  { label: 'AUG', value: 69 },
  { label: 'SEP', value: 65 },
  { label: 'OCT', value: 76 },
  { label: 'NOV', value: 82 },
  { label: 'DEC', value: 87 },
];

export const RESOURCE_DISTRIBUTION = [
  { label: 'Extracted', value: 72, tone: 'extracted' },
  { label: 'Available', value: 18, tone: 'available' },
  { label: 'Reserved', value: 10, tone: 'reserved' },
];

export const SITE_OUTPUT = [
  { label: 'Northern Dunes', value: 88 },
  { label: 'Eastern Basin', value: 74 },
  { label: 'Central Basin', value: 63 },
  { label: 'Southern Ridge', value: 52 },
  { label: 'Western Expanse', value: 38 },
];

export const MACHINERY_UTILIZATION = [
  { label: 'Harvesters', value: 86 },
  { label: 'Carriers', value: 72 },
  { label: 'Excavators', value: 64 },
  { label: 'Drilling Units', value: 58 },
  { label: 'Processing', value: 77 },
];

export const WEEKLY_WATER = [
  { label: 'MON', value: 64 },
  { label: 'TUE', value: 59 },
  { label: 'WED', value: 71 },
  { label: 'THU', value: 68 },
  { label: 'FRI', value: 76 },
  { label: 'SAT', value: 72 },
  { label: 'SUN', value: 81 },
];

export const SITE_RECORDS = [
  {
    id: 'SP-742',
    name: 'Northern Dunes',
    region: 'Northern Expanse',
    resourcePotential: 92,
    currentOutput: '1.8M tons/day',
    risk: 'High',
    status: 'Active',
    machinery: '4 units',
  },
  {
    id: 'SP-615',
    name: 'Eastern Basin',
    region: 'Eastern Basin',
    resourcePotential: 84,
    currentOutput: '1.2M tons/day',
    risk: 'Moderate',
    status: 'Active',
    machinery: '3 units',
  },
  {
    id: 'SP-389',
    name: 'Southern Ridge',
    region: 'Southern Ridge',
    resourcePotential: 71,
    currentOutput: '—',
    risk: 'Low',
    status: 'Planned',
    machinery: '2 units',
  },
  {
    id: 'SP-824',
    name: 'Western Expanse',
    region: 'Western Expanse',
    resourcePotential: 63,
    currentOutput: '—',
    risk: 'High',
    status: 'Restricted',
    machinery: '0 units',
  },
  {
    id: 'SP-510',
    name: 'Central Basin',
    region: 'Central Basin',
    resourcePotential: 81,
    currentOutput: '940K tons/day',
    risk: 'Moderate',
    status: 'Active',
    machinery: '3 units',
  },
  {
    id: 'SP-933',
    name: 'Glassfield Reach',
    region: 'Northern Expanse',
    resourcePotential: 58,
    currentOutput: '—',
    risk: 'Low',
    status: 'Planned',
    machinery: '1 unit',
  },
];

export const SITE_SUMMARY = [
  { label: 'Total Sites', value: '18', icon: 'sites' },
  { label: 'Active Sites', value: '6', icon: 'operations', tone: 'green' },
  { label: 'Planned Sites', value: '8', icon: 'schedule' },
  { label: 'Restricted Sites', value: '4', icon: 'warning', tone: 'red' },
];

export const SITE_CONFIG = {
  title: 'Extraction Sites',
  description: 'Manage site readiness, output, and environmental status.',
  addLabel: 'Add Site',
  searchPlaceholder: 'Search by site ID or name',
  searchKeys: ['id', 'name', 'region'],
  filters: [
    { key: 'status', label: 'All statuses', options: ['Active', 'Planned', 'Restricted'] },
    { key: 'risk', label: 'All risk levels', options: ['Low', 'Moderate', 'High'] },
  ],
  fields: [
    { key: 'id', label: 'Site ID', type: 'text', required: true, lockedOnEdit: true },
    { key: 'name', label: 'Site Name', type: 'text', required: true },
    { key: 'region', label: 'Region', type: 'text', required: true },
    { key: 'resourcePotential', label: 'Resource Potential (%)', type: 'number', min: 0, max: 100, required: true },
    { key: 'currentOutput', label: 'Current Output', type: 'text', required: true },
    { key: 'risk', label: 'Environmental Risk', type: 'select', options: ['Low', 'Moderate', 'High'] },
    { key: 'status', label: 'Site Status', type: 'select', options: ['Active', 'Planned', 'Restricted'] },
    { key: 'machinery', label: 'Assigned Machinery', type: 'text', required: true },
  ],
  columns: [
    { key: 'id', label: 'Site ID' },
    { key: 'name', label: 'Site Name' },
    { key: 'region', label: 'Region' },
    { key: 'resourcePotential', label: 'Potential', format: 'percent' },
    { key: 'currentOutput', label: 'Current Output' },
    { key: 'risk', label: 'Risk', variant: 'risk' },
    { key: 'status', label: 'Status', variant: 'status' },
    { key: 'machinery', label: 'Machinery' },
  ],
  detailFields: [
    { key: 'region', label: 'Region' },
    { key: 'resourcePotential', label: 'Resource Potential', format: 'percent' },
    { key: 'currentOutput', label: 'Current Output' },
    { key: 'risk', label: 'Environmental Risk', variant: 'risk' },
    { key: 'status', label: 'Site Status', variant: 'status' },
    { key: 'machinery', label: 'Assigned Machinery' },
  ],
};

export const MACHINERY_RECORDS = [
  {
    id: 'MH-204',
    name: 'Dune Harvester 04',
    type: 'Spice Harvester',
    site: 'SP-742 · Northern Dunes',
    status: 'Deployed',
    utilization: 88,
    condition: 'Excellent',
    lastMaintenance: '18 Dec 2026',
  },
  {
    id: 'EX-041',
    name: 'Deep Reach Excavator',
    type: 'Heavy Excavator',
    site: 'SP-615 · Eastern Basin',
    status: 'Deployed',
    utilization: 76,
    condition: 'Good',
    lastMaintenance: '12 Dec 2026',
  },
  {
    id: 'TC-118',
    name: 'Long Haul Carrier 18',
    type: 'Transport Carrier',
    site: 'Unassigned',
    status: 'Available',
    utilization: 0,
    condition: 'Good',
    lastMaintenance: '20 Dec 2026',
  },
  {
    id: 'DU-032',
    name: 'Boreline Drill Unit',
    type: 'Drilling Unit',
    site: 'SP-510 · Central Basin',
    status: 'Under Maintenance',
    utilization: 0,
    condition: 'Service Due',
    lastMaintenance: '04 Dec 2026',
  },
  {
    id: 'RP-077',
    name: 'Mobile Spice Separator',
    type: 'Resource Processing Unit',
    site: 'SP-742 · Northern Dunes',
    status: 'Deployed',
    utilization: 82,
    condition: 'Good',
    lastMaintenance: '16 Dec 2026',
  },
  {
    id: 'MH-219',
    name: 'Dune Harvester 19',
    type: 'Spice Harvester',
    site: 'SP-615 · Eastern Basin',
    status: 'Deployed',
    utilization: 91,
    condition: 'Excellent',
    lastMaintenance: '21 Dec 2026',
  },
];

export const MACHINERY_SUMMARY = [
  { label: 'Total Machinery', value: '24', icon: 'machinery' },
  { label: 'Deployed', value: '16', icon: 'operations', tone: 'green' },
  { label: 'Available', value: '5', icon: 'check' },
  { label: 'Under Maintenance', value: '3', icon: 'warning', tone: 'red' },
];

export const MACHINERY_CONFIG = {
  title: 'Machinery',
  description: 'Track equipment readiness, site assignment, and utilization.',
  addLabel: 'Add Machinery',
  searchPlaceholder: 'Search by machine ID, name, or site',
  searchKeys: ['id', 'name', 'type', 'site'],
  filters: [
    { key: 'type', label: 'All equipment types', options: ['Spice Harvester', 'Heavy Excavator', 'Transport Carrier', 'Drilling Unit', 'Resource Processing Unit'] },
    { key: 'status', label: 'All statuses', options: ['Deployed', 'Available', 'Under Maintenance'] },
  ],
  fields: [
    { key: 'id', label: 'Machine ID', type: 'text', required: true, lockedOnEdit: true },
    { key: 'name', label: 'Machine Name', type: 'text', required: true },
    { key: 'type', label: 'Equipment Type', type: 'select', options: ['Spice Harvester', 'Heavy Excavator', 'Transport Carrier', 'Drilling Unit', 'Resource Processing Unit'] },
    { key: 'site', label: 'Assigned Extraction Site', type: 'select', options: ['Unassigned', 'SP-742 · Northern Dunes', 'SP-615 · Eastern Basin', 'SP-389 · Southern Ridge', 'SP-510 · Central Basin'] },
    { key: 'status', label: 'Operational Status', type: 'select', options: ['Deployed', 'Available', 'Under Maintenance'] },
    { key: 'utilization', label: 'Utilization (%)', type: 'number', min: 0, max: 100, required: true },
    { key: 'condition', label: 'Condition', type: 'select', options: ['Excellent', 'Good', 'Service Due', 'Critical'] },
    { key: 'lastMaintenance', label: 'Last Maintenance', type: 'text', required: true },
  ],
  columns: [
    { key: 'id', label: 'Machine ID' },
    { key: 'name', label: 'Machine Name' },
    { key: 'type', label: 'Equipment Type' },
    { key: 'site', label: 'Assigned Site' },
    { key: 'status', label: 'Status', variant: 'status' },
    { key: 'utilization', label: 'Utilization', format: 'percent' },
    { key: 'condition', label: 'Condition', variant: 'condition' },
    { key: 'lastMaintenance', label: 'Last Maintenance' },
  ],
  detailFields: [
    { key: 'type', label: 'Equipment Type' },
    { key: 'site', label: 'Assigned Extraction Site' },
    { key: 'status', label: 'Operational Status', variant: 'status' },
    { key: 'utilization', label: 'Utilization', format: 'percent' },
    { key: 'condition', label: 'Condition', variant: 'condition' },
    { key: 'lastMaintenance', label: 'Last Maintenance' },
  ],
};

export const PERSONNEL_RECORDS = [
  {
    id: 'MP-001',
    name: 'Sana Korr',
    role: 'Extraction Supervisor',
    site: 'SP-742 · Northern Dunes',
    shift: 'Day · 06:00–18:00',
    availability: 'On Duty',
    assignment: 'Assigned',
  },
  {
    id: 'MP-014',
    name: 'Tarek Venn',
    role: 'Machinery Operator',
    site: 'SP-615 · Eastern Basin',
    shift: 'Night · 18:00–06:00',
    availability: 'On Duty',
    assignment: 'Assigned',
  },
  {
    id: 'MP-028',
    name: 'Ilyan Sorel',
    role: 'Field Engineer',
    site: 'SP-510 · Central Basin',
    shift: 'Day · 06:00–18:00',
    availability: 'Off Duty',
    assignment: 'Assigned',
  },
  {
    id: 'MP-033',
    name: 'Mira Tal',
    role: 'Safety Officer',
    site: 'Unassigned',
    shift: 'Swing · 12:00–00:00',
    availability: 'On Duty',
    assignment: 'Standby',
  },
  {
    id: 'MP-047',
    name: 'Oren Vey',
    role: 'Resource Technician',
    site: 'SP-742 · Northern Dunes',
    shift: 'Day · 06:00–18:00',
    availability: 'Off Duty',
    assignment: 'Assigned',
  },
  {
    id: 'MP-052',
    name: 'Kessa Rhun',
    role: 'Transport Coordinator',
    site: 'SP-615 · Eastern Basin',
    shift: 'Night · 18:00–06:00',
    availability: 'On Duty',
    assignment: 'Assigned',
  },
];

export const PERSONNEL_SUMMARY = [
  { label: 'Total Personnel', value: '86', icon: 'personnel' },
  { label: 'On Duty', value: '54', icon: 'operations', tone: 'green' },
  { label: 'Off Duty', value: '24', icon: 'schedule' },
  { label: 'Assigned to Operations', value: '8', icon: 'sites' },
];

export const PERSONNEL_CONFIG = {
  title: 'Personnel',
  description: 'Coordinate field teams, assignments, and shift readiness.',
  addLabel: 'Add Personnel',
  searchPlaceholder: 'Search by employee ID, name, or site',
  searchKeys: ['id', 'name', 'role', 'site'],
  filters: [
    { key: 'role', label: 'All roles', options: ['Extraction Supervisor', 'Machinery Operator', 'Field Engineer', 'Safety Officer', 'Resource Technician', 'Transport Coordinator'] },
    { key: 'availability', label: 'All availability', options: ['On Duty', 'Off Duty'] },
  ],
  fields: [
    { key: 'id', label: 'Employee ID', type: 'text', required: true, lockedOnEdit: true },
    { key: 'name', label: 'Name', type: 'text', required: true },
    { key: 'role', label: 'Role', type: 'select', options: ['Extraction Supervisor', 'Machinery Operator', 'Field Engineer', 'Safety Officer', 'Resource Technician', 'Transport Coordinator'] },
    { key: 'site', label: 'Assigned Extraction Site', type: 'select', options: ['Unassigned', 'SP-742 · Northern Dunes', 'SP-615 · Eastern Basin', 'SP-389 · Southern Ridge', 'SP-510 · Central Basin'] },
    { key: 'shift', label: 'Shift', type: 'text', required: true },
    { key: 'availability', label: 'Availability', type: 'select', options: ['On Duty', 'Off Duty'] },
    { key: 'assignment', label: 'Assignment Status', type: 'select', options: ['Assigned', 'Standby', 'Unassigned'] },
  ],
  columns: [
    { key: 'id', label: 'Employee ID' },
    { key: 'name', label: 'Name' },
    { key: 'role', label: 'Role' },
    { key: 'site', label: 'Assigned Site' },
    { key: 'shift', label: 'Shift' },
    { key: 'availability', label: 'Availability', variant: 'status' },
    { key: 'assignment', label: 'Assignment', variant: 'status' },
  ],
  detailFields: [
    { key: 'role', label: 'Role' },
    { key: 'site', label: 'Assigned Extraction Site' },
    { key: 'shift', label: 'Shift' },
    { key: 'availability', label: 'Availability', variant: 'status' },
    { key: 'assignment', label: 'Assignment Status', variant: 'status' },
  ],
};

export const RESOURCE_SUMMARY = [
  { label: 'Total Spice Reserve', value: '24.6M tons', icon: 'resources' },
  { label: 'Extracted Spice', value: '17.7M tons', icon: 'operations', tone: 'green' },
  { label: 'Available Spice', value: '4.4M tons', icon: 'spice' },
  { label: 'Total Water Reserves', value: '12.8M L', icon: 'water' },
];

export const RESOURCE_STOCK = [
  { label: 'Total estimated spice reserve', value: '24.6M tons' },
  { label: 'Extracted quantity', value: '17.7M tons' },
  { label: 'Available quantity', value: '4.4M tons' },
  { label: 'Reserved quantity', value: '2.5M tons' },
  { label: 'Current extraction rate', value: '1.42M tons / day' },
];

export const WATER_STATUS = [
  { label: 'Total Available Water', value: '12.8M L' },
  { label: 'Current Water Consumption', value: '1.2M L / day' },
  { label: 'Estimated Remaining Water', value: '10.4 days' },
  { label: 'Water Required for Active Extraction', value: '2.6M L' },
  { label: 'Water Replenishment Status', value: 'Stable · 86%' },
];

export const RESOURCE_ALLOCATIONS = [
  { id: 'AL-201', resource: 'Spice Reserve', available: '4.4M tons', allocated: '820K tons', remaining: '3.58M tons', site: 'SP-742 · Northern Dunes', status: 'Active' },
  { id: 'AL-202', resource: 'Spice Reserve', available: '4.4M tons', allocated: '540K tons', remaining: '3.86M tons', site: 'SP-615 · Eastern Basin', status: 'Active' },
  { id: 'AL-203', resource: 'Water Reserve', available: '12.8M L', allocated: '1.4M L', remaining: '11.4M L', site: 'SP-510 · Central Basin', status: 'Review' },
  { id: 'AL-204', resource: 'Water Reserve', available: '12.8M L', allocated: '900K L', remaining: '11.9M L', site: 'SP-389 · Southern Ridge', status: 'Planned' },
];

export const RESOURCE_TYPES = ['Spice Reserve', 'Water Reserve'];

export const RESOURCE_ALLOCATION_FIELDS = [
  { key: 'resource', label: 'Resource Type', type: 'select', options: RESOURCE_TYPES },
  { key: 'available', label: 'Available Quantity', type: 'text', required: true },
  { key: 'allocated', label: 'Allocated Quantity', type: 'text', required: true },
  { key: 'remaining', label: 'Remaining Quantity', type: 'text', required: true },
  { key: 'site', label: 'Assigned Site', type: 'select', options: ['SP-742 · Northern Dunes', 'SP-615 · Eastern Basin', 'SP-389 · Southern Ridge', 'SP-510 · Central Basin'] },
  { key: 'status', label: 'Allocation Status', type: 'select', options: ['Active', 'Planned', 'Review'] },
];

export const REPORT_SUMMARY = [
  { label: 'Total Spice Extracted', value: '17.7M tons', icon: 'resources' },
  { label: 'Average Extraction Efficiency', value: '87%', icon: 'operations', tone: 'green' },
  { label: 'Operational Downtime', value: '4.2%', icon: 'warning', tone: 'red' },
  { label: 'Resource Utilization', value: '72%', icon: 'machinery' },
];

export const REPORT_RECORDS = [
  { id: 'RPT-2601', name: 'Northern Dunes Weekly Yield', category: 'Production', date: '24 Dec 2026', site: 'SP-742 · Northern Dunes', status: 'Complete' },
  { id: 'RPT-2598', name: 'Machinery Utilization Review', category: 'Machinery', date: '22 Dec 2026', site: 'All Sites', status: 'Complete' },
  { id: 'RPT-2594', name: 'Water Reserve Allocation', category: 'Resources', date: '20 Dec 2026', site: 'SP-510 · Central Basin', status: 'Review' },
  { id: 'RPT-2589', name: 'Eastern Basin Operations', category: 'Operations', date: '18 Dec 2026', site: 'SP-615 · Eastern Basin', status: 'Complete' },
];

export const REPORT_CATEGORIES = ['Production', 'Machinery', 'Resources', 'Operations'];
export const REPORT_STATUSES = ['Complete', 'Review', 'Queued'];
