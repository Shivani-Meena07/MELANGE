export const ARCHIVE_SECTIONS = [
  { id: 'overview', label: 'Archive Overview', icon: 'overview' },
  { id: 'incidents', label: 'Incident Records', icon: 'warning' },
  { id: 'maintenance', label: 'Maintenance Logs', icon: 'machinery' },
  { id: 'operations', label: 'Operational History', icon: 'sites' },
  { id: 'analytics', label: 'Analytics & Trends', icon: 'chart' },
  { id: 'reports', label: 'Reports & Export', icon: 'reports' },
];

export const ARCHIVE_STATS = [
  { label: 'Total Incidents', value: '126', icon: 'warning' },
  { label: 'Resolved Incidents', value: '108', icon: 'operations', tone: 'green' },
  { label: 'Open Incidents', value: '12', icon: 'pulse', tone: 'red' },
  { label: 'Critical Incidents', value: '6', icon: 'warning', tone: 'red' },
  { label: 'Maintenance Records', value: '84', icon: 'machinery' },
  { label: 'Pending Maintenance', value: '9', icon: 'schedule' },
];

export const INCIDENT_CATEGORIES = [
  'Environmental Threat',
  'Machinery Failure',
  'Resource Shortage',
  'Personnel Safety',
  'Operational Disruption',
];

export const INCIDENT_RECORDS = [
  { id: 'INC-582', title: 'North Expanse Red Front', category: 'Environmental Threat', severity: 'Critical', region: 'Northern Dunes', site: 'SP-742 · Northern Dunes', date: '2026-12-18 14:10', reportedBy: 'M. Sato', responseTeam: 'North Perimeter Team', status: 'Resolved', resolutionSummary: 'All crews sheltered; work resumed after perimeter clearance.', description: 'A fast-moving red-front storm crossed the Northern Dunes extraction perimeter.' },
  { id: 'INC-581', title: 'Harvester 04 Hydraulic Failure', category: 'Machinery Failure', severity: 'High', region: 'Northern Dunes', site: 'SP-742 · Northern Dunes', date: '2026-12-16 09:25', reportedBy: 'J. Noor', responseTeam: 'Machinery Recovery Unit', status: 'Investigating', resolutionSummary: 'Replacement seal kit requested; machine remains offline.', description: 'Hydraulic pressure dropped below safe operating threshold during the morning cycle.' },
  { id: 'INC-577', title: 'Eastern Basin Dust Wall', category: 'Environmental Threat', severity: 'High', region: 'Eastern Basin', site: 'SP-615 · Eastern Basin', date: '2026-12-06 17:08', reportedBy: 'A. Kade', responseTeam: 'Basin Safety Unit', status: 'Resolved', resolutionSummary: 'Convoy held at shelter; corridor reopened after visibility recovered.', description: 'A dense dust wall reduced visibility across the eastern transport corridor.' },
  { id: 'INC-574', title: 'Central Reserve Below Threshold', category: 'Resource Shortage', severity: 'Moderate', region: 'Central Basin', site: 'SP-510 · Central Basin', date: '2026-12-02 11:40', reportedBy: 'L. Chen', responseTeam: 'Resource Logistics', status: 'Open', resolutionSummary: 'Water transfer request awaiting local approval.', description: 'Water reserves fell below the regional operational caution threshold.' },
  { id: 'INC-569', title: 'Southern Ridge Crosswind', category: 'Environmental Threat', severity: 'Moderate', region: 'Southern Ridge', site: 'SP-389 · Southern Ridge', date: '2026-11-28 08:12', reportedBy: 'D. Vale', responseTeam: 'Mobile Shelter Crew', status: 'Resolved', resolutionSummary: 'Equipment anchors verified; no personnel impact.', description: 'A crosswind event briefly exceeded the caution threshold along the ridge.' },
  { id: 'INC-563', title: 'Visibility Drop on Supply Route', category: 'Operational Disruption', severity: 'High', region: 'Central Basin', site: 'SP-510 · Central Basin', date: '2026-11-12 16:22', reportedBy: 'T. Venn', responseTeam: 'Command Support Cell', status: 'Closed', resolutionSummary: 'Supply route reopened and delayed deliveries reconciled.', description: 'A dust plume caused a sudden visibility drop near a central basin supply route.' },
  { id: 'INC-557', title: 'Carryall Lift Rig Inspection', category: 'Machinery Failure', severity: 'Low', region: 'Obsidian Shelf', site: 'SP-118 · Obsidian Shelf', date: '2026-10-31 12:04', reportedBy: 'R. Imani', responseTeam: 'Lift Systems Team', status: 'Resolved', resolutionSummary: 'Wear was within limits; preventive service scheduled.', description: 'Routine inspection found wear on a carryall rig component.' },
  { id: 'INC-548', title: 'Field Team Check-in Delay', category: 'Personnel Safety', severity: 'Moderate', region: 'Western Expanse', site: 'SP-824 · Western Expanse', date: '2026-10-09 19:35', reportedBy: 'S. Rami', responseTeam: 'West Perimeter Team', status: 'Resolved', resolutionSummary: 'Crew re-established comms and confirmed safe arrival.', description: 'A delayed scheduled check-in prompted a local welfare confirmation.' },
];

export const INCIDENT_CONFIG = {
  registerTitle: 'Incident Register',
  searchPlaceholder: 'Search incident ID, title, reporter, or site',
  searchKeys: ['id', 'title', 'category', 'severity', 'region', 'site', 'reportedBy', 'responseTeam', 'status'],
  filters: [
    { key: 'severity', label: 'All severities', options: ['Critical', 'High', 'Moderate', 'Low'] },
    { key: 'category', label: 'All categories', options: INCIDENT_CATEGORIES },
    { key: 'region', label: 'All regions', options: ['Northern Dunes', 'Eastern Basin', 'Southern Ridge', 'Western Expanse', 'Central Basin', 'Obsidian Shelf'] },
    { key: 'status', label: 'All statuses', options: ['Open', 'Investigating', 'Resolved', 'Closed'] },
  ],
  statusKey: 'status',
  statusLabel: 'Incident status',
  statusOptions: ['Open', 'Investigating', 'Resolved', 'Closed'],
  fields: [
    { key: 'id', label: 'Incident ID', required: true },
    { key: 'title', label: 'Incident Title', required: true },
    { key: 'category', label: 'Incident Category', type: 'select', options: INCIDENT_CATEGORIES, required: true },
    { key: 'severity', label: 'Severity', type: 'select', options: ['Critical', 'High', 'Moderate', 'Low'], required: true },
    { key: 'region', label: 'Affected Region', required: true },
    { key: 'site', label: 'Related Extraction Site', required: true },
    { key: 'date', label: 'Date and Time', type: 'text', required: true },
    { key: 'reportedBy', label: 'Reported By', required: true },
    { key: 'responseTeam', label: 'Assigned Response Team', required: true },
    { key: 'status', label: 'Incident Status', type: 'select', options: ['Open', 'Investigating', 'Resolved', 'Closed'], required: true },
    { key: 'resolutionSummary', label: 'Resolution Summary', type: 'textarea', fullWidth: true },
    { key: 'description', label: 'Incident Description', type: 'textarea', fullWidth: true, required: true },
  ],
  columns: [
    { key: 'id', label: 'Incident ID' },
    { key: 'title', label: 'Incident Title' },
    { key: 'category', label: 'Category' },
    { key: 'severity', label: 'Severity', variant: 'risk' },
    { key: 'region', label: 'Region' },
    { key: 'site', label: 'Related Site' },
    { key: 'date', label: 'Date / Time' },
    { key: 'reportedBy', label: 'Reported By' },
    { key: 'responseTeam', label: 'Response Team' },
    { key: 'status', label: 'Status', variant: 'status' },
  ],
  detailTitleKey: 'title',
  detailFields: [
    { key: 'category', label: 'Incident Category' },
    { key: 'severity', label: 'Severity', variant: 'risk' },
    { key: 'region', label: 'Affected Region' },
    { key: 'site', label: 'Related Site' },
    { key: 'date', label: 'Date and Time' },
    { key: 'reportedBy', label: 'Reported By' },
    { key: 'responseTeam', label: 'Assigned Response Team' },
    { key: 'status', label: 'Incident Status', variant: 'status' },
    { key: 'resolutionSummary', label: 'Resolution Summary' },
    { key: 'description', label: 'Description' },
  ],
};

export const MAINTENANCE_LOGS = [
  { id: 'MNT-441', equipmentId: 'MH-204', equipmentName: 'Dune Harvester 04', category: 'Hydraulic System', issue: 'Pressure seal wear discovered during inspection.', date: '2026-12-21', technician: 'J. Noor', duration: '3h 20m', cost: 1840, status: 'Pending' },
  { id: 'MNT-438', equipmentId: 'DU-032', equipmentName: 'Boreline Drill Unit', category: 'Drive Assembly', issue: 'Drive coupling replacement and alignment.', date: '2026-12-18', technician: 'A. Kade', duration: '6h 10m', cost: 3920, status: 'In Progress' },
  { id: 'MNT-432', equipmentId: 'SV-014', equipmentName: 'Dustline Support Rover', category: 'Power System', issue: 'Emergency power coupling replacement.', date: '2026-12-14', technician: 'M. Sato', duration: '4h 45m', cost: 2280, status: 'Complete' },
  { id: 'MNT-427', equipmentId: 'RP-077', equipmentName: 'Mobile Spice Separator', category: 'Filtration', issue: 'Recurring intake filter blockage under high dust load.', date: '2026-12-10', technician: 'J. Noor', duration: '2h 00m', cost: 760, status: 'Complete' },
  { id: 'MNT-421', equipmentId: 'MH-219', equipmentName: 'Dune Harvester 19', category: 'Preventive Service', issue: 'Scheduled preventive service and component checks.', date: '2026-12-04', technician: 'A. Kade', duration: '5h 25m', cost: 1460, status: 'Complete' },
  { id: 'MNT-415', equipmentId: 'CA-056', equipmentName: 'Skylance Carryall', category: 'Lift System', issue: 'Lift rig load-balance inspection.', date: '2026-11-27', technician: 'M. Sato', duration: '2h 40m', cost: 920, status: 'Emergency' },
];

export const MAINTENANCE_LOG_CONFIG = {
  registerTitle: 'Maintenance Archive',
  searchPlaceholder: 'Search maintenance or equipment records',
  searchKeys: ['id', 'equipmentId', 'equipmentName', 'category', 'issue', 'technician', 'status'],
  filters: [
    { key: 'category', label: 'All categories', options: ['Hydraulic System', 'Drive Assembly', 'Power System', 'Filtration', 'Preventive Service', 'Lift System'] },
    { key: 'status', label: 'All statuses', options: ['Complete', 'Pending', 'In Progress', 'Emergency'] },
  ],
  statusKey: 'status',
  statusLabel: 'Maintenance status',
  statusOptions: ['Complete', 'Pending', 'In Progress', 'Emergency'],
  fields: [
    { key: 'id', label: 'Maintenance ID', required: true },
    { key: 'equipmentId', label: 'Equipment ID', required: true },
    { key: 'equipmentName', label: 'Equipment Name', required: true },
    { key: 'category', label: 'Maintenance Category', required: true },
    { key: 'issue', label: 'Issue Description', type: 'textarea', fullWidth: true, required: true },
    { key: 'date', label: 'Maintenance Date', type: 'date', required: true },
    { key: 'technician', label: 'Technician', required: true },
    { key: 'duration', label: 'Repair Duration', required: true },
    { key: 'cost', label: 'Cost Estimate (credits)', type: 'number', min: 0, required: true },
    { key: 'status', label: 'Maintenance Status', type: 'select', options: ['Complete', 'Pending', 'In Progress', 'Emergency'], required: true },
  ],
  columns: [
    { key: 'id', label: 'Maintenance ID' },
    { key: 'equipmentId', label: 'Equipment ID' },
    { key: 'equipmentName', label: 'Equipment Name' },
    { key: 'category', label: 'Category' },
    { key: 'issue', label: 'Issue Description' },
    { key: 'date', label: 'Maintenance Date' },
    { key: 'technician', label: 'Technician' },
    { key: 'duration', label: 'Repair Duration' },
    { key: 'cost', label: 'Cost Estimate' },
    { key: 'status', label: 'Status', variant: 'status' },
  ],
  detailTitleKey: 'equipmentName',
  detailFields: [
    { key: 'equipmentId', label: 'Equipment ID' },
    { key: 'category', label: 'Maintenance Category' },
    { key: 'issue', label: 'Issue Description' },
    { key: 'date', label: 'Maintenance Date' },
    { key: 'technician', label: 'Technician' },
    { key: 'duration', label: 'Repair Duration' },
    { key: 'cost', label: 'Cost Estimate (credits)' },
    { key: 'status', label: 'Maintenance Status', variant: 'status' },
  ],
};

export const OPERATION_HISTORY = [
  { id: 'OP-8601', site: 'SP-742 · Northern Dunes', start: '2026-12-18', end: '2026-12-18', yield: '1.8M tons', machinery: '4 units', water: '420 L', personnel: 18, status: 'Completed' },
  { id: 'OP-8594', site: 'SP-615 · Eastern Basin', start: '2026-12-16', end: '2026-12-16', yield: '1.2M tons', machinery: '3 units', water: '318 L', personnel: 14, status: 'Completed' },
  { id: 'OP-8582', site: 'SP-510 · Central Basin', start: '2026-12-14', end: '2026-12-14', yield: '940K tons', machinery: '3 units', water: '286 L', personnel: 12, status: 'Completed' },
  { id: 'OP-8567', site: 'SP-118 · Obsidian Shelf', start: '2026-12-11', end: '2026-12-11', yield: '780K tons', machinery: '2 units', water: '224 L', personnel: 9, status: 'Completed' },
  { id: 'OP-8541', site: 'SP-742 · Northern Dunes', start: '2026-12-08', end: '2026-12-08', yield: '1.6M tons', machinery: '4 units', water: '396 L', personnel: 17, status: 'Suspended' },
  { id: 'OP-8519', site: 'SP-389 · Southern Ridge', start: '2026-12-02', end: '2026-12-02', yield: '—', machinery: '2 units', water: '90 L', personnel: 8, status: 'Cancelled' },
  { id: 'OP-8498', site: 'SP-615 · Eastern Basin', start: '2026-11-28', end: '2026-11-28', yield: '1.1M tons', machinery: '3 units', water: '305 L', personnel: 13, status: 'Completed' },
];

export const OPERATION_HISTORY_CONFIG = {
  registerTitle: 'Extraction Operation Timeline',
  searchPlaceholder: 'Search operation or extraction site',
  searchKeys: ['id', 'site', 'start', 'end', 'status'],
  filters: [
    { key: 'site', label: 'All sites', options: ['SP-742 · Northern Dunes', 'SP-615 · Eastern Basin', 'SP-510 · Central Basin', 'SP-118 · Obsidian Shelf', 'SP-389 · Southern Ridge'] },
    { key: 'status', label: 'All statuses', options: ['Completed', 'Suspended', 'Cancelled'] },
  ],
  columns: [
    { key: 'id', label: 'Operation ID' },
    { key: 'site', label: 'Extraction Site' },
    { key: 'start', label: 'Start Date' },
    { key: 'end', label: 'End Date' },
    { key: 'yield', label: 'Spice Yield' },
    { key: 'machinery', label: 'Machinery Deployed' },
    { key: 'water', label: 'Water Consumed' },
    { key: 'personnel', label: 'Personnel Assigned' },
    { key: 'status', label: 'Status', variant: 'status' },
  ],
  detailTitleKey: 'id',
  detailFields: [
    { key: 'site', label: 'Extraction Site' },
    { key: 'start', label: 'Start Date' },
    { key: 'end', label: 'End Date' },
    { key: 'yield', label: 'Spice Yield' },
    { key: 'machinery', label: 'Machinery Deployed' },
    { key: 'water', label: 'Water Consumed' },
    { key: 'personnel', label: 'Personnel Assigned' },
    { key: 'status', label: 'Operational Status', variant: 'status' },
  ],
};

export const INCIDENT_TREND = [
  { label: 'JUL', value: 12 },
  { label: 'AUG', value: 16 },
  { label: 'SEP', value: 14 },
  { label: 'OCT', value: 21 },
  { label: 'NOV', value: 27 },
  { label: 'DEC', value: 19 },
];

export const INCIDENT_SEVERITY_CHART = [
  { label: 'LOW', value: 17 },
  { label: 'MOD', value: 29 },
  { label: 'HIGH', value: 38 },
  { label: 'CRIT', value: 16 },
];

export const INCIDENT_CATEGORY_CHART = [
  { label: 'Environmental', value: 82 },
  { label: 'Machinery', value: 63 },
  { label: 'Personnel', value: 42 },
  { label: 'Resources', value: 36 },
  { label: 'Disruption', value: 28 },
];

export const MAINTENANCE_TREND = [
  { label: 'JUL', value: 10 },
  { label: 'AUG', value: 12 },
  { label: 'SEP', value: 11 },
  { label: 'OCT', value: 16 },
  { label: 'NOV', value: 18 },
  { label: 'DEC', value: 17 },
];

export const MACHINERY_FAILURE_TREND = [
  { label: 'JUL', value: 8 },
  { label: 'AUG', value: 10 },
  { label: 'SEP', value: 7 },
  { label: 'OCT', value: 13 },
  { label: 'NOV', value: 15 },
  { label: 'DEC', value: 11 },
];

export const RESOLUTION_TREND = [
  { label: 'JUL', value: 46 },
  { label: 'AUG', value: 42 },
  { label: 'SEP', value: 38 },
  { label: 'OCT', value: 35 },
  { label: 'NOV', value: 31 },
  { label: 'DEC', value: 28 },
];

export const EXTRACTION_TREND = [
  { label: 'JUL', value: 62 },
  { label: 'AUG', value: 68 },
  { label: 'SEP', value: 66 },
  { label: 'OCT', value: 73 },
  { label: 'NOV', value: 79 },
  { label: 'DEC', value: 84 },
];

export const ARCHIVE_WATER_TREND = [
  { label: 'JUL', value: 18 },
  { label: 'AUG', value: 20 },
  { label: 'SEP', value: 19 },
  { label: 'OCT', value: 22 },
  { label: 'NOV', value: 25 },
  { label: 'DEC', value: 24 },
];

export const ARCHIVE_REPORT_CATEGORIES = [
  'Incident Reports',
  'Maintenance Reports',
  'Operational Reports',
  'Environmental Reports',
  'Resource Reports',
];

export const ARCHIVE_REPORTS = [
  { id: 'ARC-1201', name: 'Northern Dunes Incident Review', category: 'Incident Reports', date: '2026-12-21', from: '2026-12-01', to: '2026-12-21', status: 'Generated' },
  { id: 'ARC-1198', name: 'Equipment Service Ledger', category: 'Maintenance Reports', date: '2026-12-18', from: '2026-11-01', to: '2026-12-18', status: 'Generated' },
  { id: 'ARC-1192', name: 'Monthly Extraction History', category: 'Operational Reports', date: '2026-12-12', from: '2026-12-01', to: '2026-12-12', status: 'Ready' },
];

export const ARCHIVE_REPORT_CONFIG = {
  registerTitle: 'Generated Archive Reports',
  searchPlaceholder: 'Search report ID, name, or category',
  searchKeys: ['id', 'name', 'category', 'date', 'status'],
  filters: [{ key: 'category', label: 'All report categories', options: ARCHIVE_REPORT_CATEGORIES }],
  columns: [
    { key: 'id', label: 'Report ID' },
    { key: 'name', label: 'Report Name' },
    { key: 'category', label: 'Category' },
    { key: 'date', label: 'Generated Date' },
    { key: 'from', label: 'From' },
    { key: 'to', label: 'To' },
    { key: 'status', label: 'Status', variant: 'status' },
  ],
  detailTitleKey: 'name',
  detailFields: [
    { key: 'category', label: 'Report Category' },
    { key: 'date', label: 'Generated Date' },
    { key: 'from', label: 'From' },
    { key: 'to', label: 'To' },
    { key: 'status', label: 'Report Status', variant: 'status' },
  ],
};
