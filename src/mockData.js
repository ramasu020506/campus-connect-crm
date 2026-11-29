// Multi-Tenant SaaS Data Model with RBAC, Multi-Branch, and Custom Academic Structure

export const generateTenantId = () => `TNT-${Math.floor(10000 + Math.random() * 90000)}`;
export const generateUserId = () => `usr-${Math.floor(100 + Math.random() * 900)}`;

// Generates a tenant-scoped unique user ID (e.g. USR-101, USR-102)
export const generateTenantUserId = (tenantId = 'TNT-001', existingUsers = []) => {
  const tenantUsers = (existingUsers || []).filter((u) => u.tenantId === tenantId);
  let seq = tenantUsers.length + 1;
  let candidate = `USR-${100 + seq}`;
  while (
    (existingUsers || []).some(
      (u) =>
        u.tenantId === tenantId &&
        (((u.userId && u.userId.toUpperCase() === candidate)) ||
          ((u.id && u.id.toUpperCase() === candidate)))
    )
  ) {
    seq++;
    candidate = `USR-${100 + seq}`;
  }
  return candidate;
};

// Generates a tenant-scoped unique Employee ID (e.g. EMP-101, EMP-102)
export const generateTenantEmployeeId = (tenantId = 'TNT-001', existingUsers = []) => {
  const tenantUsers = (existingUsers || []).filter((u) => u.tenantId === tenantId);
  let seq = tenantUsers.length + 1;
  let candidate = `EMP-${100 + seq}`;
  while (
    (existingUsers || []).some(
      (u) =>
        u.tenantId === tenantId &&
        u.employeeId &&
        u.employeeId.toUpperCase() === candidate
    )
  ) {
    seq++;
    candidate = `EMP-${100 + seq}`;
  }
  return candidate;
};
export const generateCourseId = () => `crs-${Math.floor(100 + Math.random() * 900)}`;
export const generateClassId = () => `cls-${Math.floor(100 + Math.random() * 900)}`;
export const generateGroupId = () => `grp-${Math.floor(100 + Math.random() * 900)}`;
export const generateAcademicYearId = () => `ay-${Math.floor(100 + Math.random() * 900)}`;
export const generateLeadId = () => `CC-${Math.floor(1000 + Math.random() * 9000)}`;
export const generateBranchId = () => `branch-${Math.floor(10 + Math.random() * 90)}`;
export const generatePassword = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789@#$!';
  let pass = '';
  for (let i = 0; i < 10; i++) {
    pass += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return pass;
};

// 1. Initial Starting Tenant (Zero dummy tenants, begin 100% fresh from scratch)
export const INITIAL_TENANTS = [];

// 2. Role Definitions & Permissions
export const ROLE_DEFINITIONS = {
  super_admin: {
    key: "super_admin",
    label: "Super Admin",
    description: "Consortium-wide global administrator across all campuses, settings, staff and reports",
    badgeClass: "badge-super-admin",
    color: "#7c3aed",
    bg: "#f5f3ff",
    canManageUsers: true,
    canManageTenants: true,
    canManageBranches: true,
    canManageClasses: true,
    canManageLeads: true,
  },
  management: {
    key: "management",
    label: "Management / Director",
    description: "Executive trustees and directors: full visibility across all branches, targets, financial reports, and scholarship concession approvals",
    badgeClass: "badge-management",
    color: "#4f46e5",
    bg: "#eef2ff",
    canManageUsers: true,
    canManageTenants: false,
    canManageBranches: true,
    canManageClasses: true,
    canManageLeads: true,
  },
  branch_head: {
    key: "branch_head",
    label: "Branch Head / Principal",
    description: "Supervises campus admissions, counselor quotas, targets, and fee collections for their campus",
    badgeClass: "badge-branch-head",
    color: "#0891b2",
    bg: "#ecfeff",
    canManageUsers: true,
    canManageTenants: false,
    canManageBranches: false,
    canManageClasses: true,
    canManageLeads: true,
  },
  counsellor: {
    key: "counsellor",
    label: "Admissions Counsellor",
    description: "Handles student inquiries, campus tours, parent counseling, follow-ups, and enrollment conversion",
    badgeClass: "badge-counselor",
    color: "#16a34a",
    bg: "#f0fdf4",
    canManageUsers: false,
    canManageTenants: false,
    canManageBranches: false,
    canManageClasses: false,
    canManageLeads: true,
  },
  telecaller: {
    key: "telecaller",
    label: "Telecaller / Calling Executive",
    description: "High-volume outbound caller: qualifies leads, schedules campus visits, and records call dispositions",
    badgeClass: "badge-telecaller",
    color: "#0284c7",
    bg: "#f0f9ff",
    canManageUsers: false,
    canManageTenants: false,
    canManageBranches: false,
    canManageClasses: false,
    canManageLeads: true,
  },
  front_office: {
    key: "front_office",
    label: "Front Office / Reception",
    description: "Greets visiting parents, issues digital visitor passes, records walk-ins, and checks in scheduled campus tours",
    badgeClass: "badge-front-office",
    color: "#ea580c",
    bg: "#fff7ed",
    canManageUsers: false,
    canManageTenants: false,
    canManageBranches: false,
    canManageClasses: false,
    canManageLeads: true,
  },
  // Aliases for backward compatibility with existing saved profiles
  tenant_admin: {
    key: "tenant_admin",
    label: "Management / Super Admin",
    description: "Highest administrative authority within the tenant: manages organization, branches, staff, courses, and leads",
    badgeClass: "badge-tenant-admin",
    color: "#2563eb",
    bg: "#eff6ff",
    canManageUsers: true,
    canManageTenants: false,
    canManageBranches: true,
    canManageClasses: true,
    canManageLeads: true,
  },
  branch_manager: {
    key: "branch_manager",
    label: "Branch Head / Principal",
    description: "Supervises operations, batches, and lead pipelines for assigned branches",
    badgeClass: "badge-branch-manager",
    color: "#0891b2",
    bg: "#ecfeff",
    canManageUsers: false,
    canManageTenants: false,
    canManageBranches: false,
    canManageClasses: true,
    canManageLeads: true,
  },
  admissions_counselor: {
    key: "admissions_counselor",
    label: "Admissions Counsellor",
    description: "Manages inquiries, applications, and admissions for assigned branches",
    badgeClass: "badge-counselor",
    color: "#16a34a",
    bg: "#f0fdf4",
    canManageUsers: false,
    canManageTenants: false,
    canManageBranches: false,
    canManageClasses: false,
    canManageLeads: true,
  },
  academic_staff: {
    key: "academic_staff",
    label: "Academic Faculty",
    description: "Views classes, student batches, and rosters for assigned branches",
    badgeClass: "badge-faculty",
    color: "#d97706",
    bg: "#fffbeb",
    canManageUsers: false,
    canManageTenants: false,
    canManageBranches: false,
    canManageClasses: false,
    canManageLeads: false,
  },
  teacher: {
    key: "teacher",
    label: "Teacher / Faculty PRV",
    description: "Enters student leads via Mobile App. Acts as sole lead owner; can access and contact only their owned leads.",
    badgeClass: "badge-teacher",
    color: "#ea580c",
    bg: "#fff7ed",
    canManageUsers: false,
    canManageTenants: false,
    canManageBranches: false,
    canManageClasses: false,
    canManageLeads: true,
    isSoleOwnerOnly: true,
  },
  prvo: {
    key: "prvo",
    label: "PRVO / Field Outreach Officer",
    description: "Public Relations Volunteer / Outreach Staff using Mobile App. Enters and owns leads; calls/WhatsApps parents.",
    badgeClass: "badge-prvo",
    color: "#059669",
    bg: "#ecfdf5",
    canManageUsers: false,
    canManageTenants: false,
    canManageBranches: false,
    canManageClasses: false,
    canManageLeads: true,
    isSoleOwnerOnly: true,
  },
};

// 2B. Role-Based Dashboard Categories & Default Configurations
export const DASHBOARD_CATEGORIES_METADATA = [
  {
    id: "kpi_metrics",
    title: "Executive & Operational KPIs",
    categoryGroup: "Metrics & Overview",
    description: "Summary cards tracking Total Leads, Branch Inquiries, Enrolled Students, and Conversion Velocity.",
    iconName: "BarChart3",
    requiredPermission: null,
    minTier: "All Roles",
  },
  {
    id: "admissions_pipeline",
    title: "Admissions Funnel & Pipeline Velocity",
    categoryGroup: "Funnel & Conversion",
    description: "Visual stage-by-stage distribution of candidates (Inquiry -> Contacted -> Applied -> Admitted -> Enrolled -> Lost).",
    iconName: "TrendingUp",
    requiredPermission: "canManageLeads",
    minTier: "Admissions & Counseling",
  },
  {
    id: "priority_followups",
    title: "Priority Follow-up & Action Queue",
    categoryGroup: "Operational Queues",
    description: "Actionable list of high and medium priority student leads needing immediate telephone call or WhatsApp message.",
    iconName: "PhoneCall",
    requiredPermission: "canManageLeads",
    minTier: "Counselors & Field PRVO",
  },
  {
    id: "branch_performance",
    title: "Multi-Branch Operations & Comparison",
    categoryGroup: "Multi-Branch Intelligence",
    description: "Compare lead volume, conversion rate, and activity intensity across all assigned branches.",
    iconName: "Building2",
    requiredPermission: "canManageBranches",
    minTier: "Branch Managers & Admins",
  },
  {
    id: "academic_capacity",
    title: "Academic Courses, Batches & Classroom Capacity",
    categoryGroup: "Academic Structure",
    description: "Live classroom seat fill rates, enrolled students per batch, and curriculum capacity quotas.",
    iconName: "BookOpen",
    requiredPermission: "canManageClasses",
    minTier: "Academic Staff & Faculty",
  },
  {
    id: "geographic_distribution",
    title: "Student Residential Address & Geographic Breakdown",
    categoryGroup: "Geographic Intelligence",
    description: "Spatial classification of prospective students by Area, Locality, City, District, and PIN Code.",
    iconName: "MapPin",
    requiredPermission: "canManageLeads",
    minTier: "Admissions & Marketing",
  },
  {
    id: "drop_analytics",
    title: "Drop Reasons & Attrition Intelligence",
    categoryGroup: "Drop & Retention",
    description: "Categorized breakdown of lost candidates to optimize enrollment conversion.",
    iconName: "TrendingDown",
    requiredPermission: "canManageLeads",
    minTier: "Counselors & Admins",
  },
  {
    id: "recent_activities",
    title: "Live Branch Operations & Audit Stream",
    categoryGroup: "Audit & Feed",
    description: "Real-time chronological activity feed of walk-in verifications, counselor phone calls, and campus visits.",
    iconName: "Activity",
    requiredPermission: null,
    minTier: "All Operational Staff",
  },
  {
    id: "staff_workload",
    title: "Counselor Allocation & Team Workload",
    categoryGroup: "Team Operations",
    description: "Supervise lead distribution across counselors, teachers, and PRVOs with pending follow-up counts.",
    iconName: "Users",
    requiredPermission: "canManageUsers",
    minTier: "Administrators & Supervisors",
  },
  {
    id: "tenant_overview",
    title: "Multi-Tenant Global Ecosystem Health",
    categoryGroup: "Global Administration",
    description: "Consortium-wide overview of all SaaS tenants, organizations, active users, and system infrastructure.",
    iconName: "School",
    requiredPermission: "canManageTenants",
    minTier: "Super Admin Only",
  },
];

export const DEFAULT_ROLE_DASHBOARD_CONFIGS = {
  super_admin: {
    roleKey: "super_admin",
    enabledCategories: [
      "tenant_overview",
      "kpi_metrics",
      "admissions_pipeline",
      "branch_performance",
      "staff_workload",
      "academic_capacity",
      "geographic_distribution",
      "drop_analytics",
      "recent_activities",
    ],
    updatedAt: "2026-11-27 11:30",
  },
  tenant_admin: {
    roleKey: "tenant_admin",
    enabledCategories: [
      "kpi_metrics",
      "admissions_pipeline",
      "branch_performance",
      "staff_workload",
      "academic_capacity",
      "geographic_distribution",
      "drop_analytics",
      "recent_activities",
    ],
    updatedAt: "2026-11-27 11:30",
  },
  branch_manager: {
    roleKey: "branch_manager",
    enabledCategories: [
      "kpi_metrics",
      "branch_performance",
      "admissions_pipeline",
      "priority_followups",
      "academic_capacity",
      "drop_analytics",
      "recent_activities",
    ],
    updatedAt: "2026-11-27 11:30",
  },
  admissions_counselor: {
    roleKey: "admissions_counselor",
    enabledCategories: [
      "kpi_metrics",
      "priority_followups",
      "admissions_pipeline",
      "geographic_distribution",
      "drop_analytics",
      "recent_activities",
    ],
    updatedAt: "2026-11-27 11:30",
  },
  academic_staff: {
    roleKey: "academic_staff",
    enabledCategories: [
      "kpi_metrics",
      "academic_capacity",
      "recent_activities",
    ],
    updatedAt: "2026-11-27 11:30",
  },
  teacher: {
    roleKey: "teacher",
    enabledCategories: [
      "kpi_metrics",
      "priority_followups",
      "admissions_pipeline",
      "geographic_distribution",
    ],
    updatedAt: "2026-11-27 11:30",
  },
  prvo: {
    roleKey: "prvo",
    enabledCategories: [
      "kpi_metrics",
      "geographic_distribution",
      "priority_followups",
      "admissions_pipeline",
    ],
    updatedAt: "2026-11-27 11:30",
  },
};

export function isCategoryPermittedForRole(categoryId, roleKey, roleDefinitions = ROLE_DEFINITIONS) {
  const roleDef = roleDefinitions[roleKey];
  if (!roleDef) return false;
  const cat = DASHBOARD_CATEGORIES_METADATA.find((c) => c.id === categoryId);
  if (!cat) return false;
  if (!cat.requiredPermission) return true;

  if (cat.requiredPermission === "canManageTenants") {
    return Boolean(roleDef.canManageTenants);
  }
  if (cat.requiredPermission === "canManageUsers") {
    return Boolean(roleDef.canManageUsers);
  }
  if (cat.requiredPermission === "canManageBranches") {
    return Boolean(
      roleDef.canManageBranches ||
      roleKey === "branch_manager" ||
      roleKey === "super_admin" ||
      roleKey === "tenant_admin"
    );
  }
  if (cat.requiredPermission === "canManageClasses") {
    return Boolean(roleDef.canManageClasses || roleKey === "academic_staff");
  }
  if (cat.requiredPermission === "canManageLeads") {
    return Boolean(roleDef.canManageLeads);
  }
  return Boolean(roleDef[cat.requiredPermission]);
}

// 3. User Accounts (Sole initial registered user is Platform Admin Rahman)
export const INITIAL_USERS = [
  {
    id: "usr-platform-admin",
    userId: "ADMIN-MASTER",
    employeeId: "EMP-001",
    tenantId: null,
    name: "Rahman",
    email: "rahman.rjy@gmail.com",
    role: "super_admin",
    password: "Rahman@777",
    mustChangePassword: false,
    phone: "+91 98765 00001",
    assignedBranchIds: [],
    primaryBranchId: null,
    assignedGroupIds: [],
    status: "Active",
    lastLogin: "2026-11-27 18:00",
  },
];

// 3B. Relational User-Branch Access Mapping (Starts empty for fresh custom setup)
export const INITIAL_USER_BRANCH_ACCESS = [];

// 4. Organizations and Branches (Starts empty for fresh custom setup)
export const INITIAL_ORGANIZATIONS = [];

// 5. Customized Courses / Programs (Starts empty)
export const INITIAL_COURSES = [];

// 6. Customized Classes & Batches (Starts empty)
export const INITIAL_CLASSES = [];

// 7. Customized Sections & Groups (Starts empty)
export const GROUP_TYPES = [
  "Section",
  "Batch",
  "Group",
  "Lab Group",
  "Specialization Track"
];

export const INITIAL_GROUPS = [];

// 7B. Academic Years
export const INITIAL_ACADEMIC_YEARS = [
  {
    id: "ay-2025-2026",
    name: "2025-2026",
    startDate: "2025-06-01",
    endDate: "2026-05-31",
    isCurrent: true,
    status: "Active",
  },
  {
    id: "ay-2026-2027",
    name: "2026-2027",
    startDate: "2026-06-01",
    endDate: "2027-05-31",
    isCurrent: false,
    status: "Upcoming",
  },
  {
    id: "ay-2024-2025",
    name: "2024-2025",
    startDate: "2024-06-01",
    endDate: "2025-05-31",
    isCurrent: false,
    status: "Completed",
  },
];

// 8. Student Inquiries & Leads (Starts empty for clean CRM usage)
export const INITIAL_LEADS = [];

// 9. Configurable Drop / Lost Reasons (Tenant Admin Customizable)
export const INITIAL_DROP_REASONS = [
  {
    id: "drp-1",
    tenantId: "TNT-001",
    code: "NOT_INTERESTED",
    name: "Not Interested",
    category: "General Disinterest",
    description: "Student or parent expressed disinterest after initial counseling / follow-up.",
    isDefault: true,
  },
  {
    id: "drp-2",
    tenantId: "TNT-001",
    code: "HIGH_FEE_STRUCTURE",
    name: "High Fee Structure",
    category: "Financial",
    description: "School / College fee structure is deemed too high compared to alternatives.",
    isDefault: true,
  },
  {
    id: "drp-3",
    tenantId: "TNT-001",
    code: "CANNOT_AFFORD",
    name: "Cannot Afford",
    category: "Financial",
    description: "Family unable to afford academic tuition or hostel expenses even with financial aid / scholarships.",
    isDefault: true,
  },
  {
    id: "drp-4",
    tenantId: "TNT-001",
    code: "NOT_INTERESTED_CHANGE_PREV_SCHOOL",
    name: "Not Interested to Change Previous School",
    category: "Continuity",
    description: "Student comfortable with friends/faculty and opted not to leave their existing school.",
    isDefault: true,
  },
  {
    id: "drp-5",
    tenantId: "TNT-001",
    code: "DISTANCE_COMMUTE_TOO_FAR",
    name: "Distance / Commute Too Far",
    category: "Logistics",
    description: "Daily transportation distance is too long or campus bus route is not accessible.",
    isDefault: true,
  },
  {
    id: "drp-6",
    tenantId: "TNT-001",
    code: "ADMITTED_COMPETITOR_INSTITUTION",
    name: "Admitted in Another Institution",
    category: "Competition",
    description: "Secured admission in a competing educational institution / campus.",
    isDefault: true,
  },
  {
    id: "drp-7",
    tenantId: "TNT-001",
    code: "CURRICULUM_BOARD_PREFERENCE",
    name: "Prefers Different Board / Curriculum",
    category: "Academics",
    description: "Seeking different academic board (ICSE / CBSE / State / Cambridge) not offered.",
    isDefault: true,
  },
];

// Lead Acquisition Sources (Full Multi-Channel Intake)
export const LEAD_SOURCES = [
  "Walk-in",
  "Phone Inquiry",
  "Website Inquiry Form",
  "WhatsApp Inquiry",
  "Facebook / Instagram Ads",
  "Google Ads",
  "Referral / Word of Mouth",
  "School Visit / Education Event",
  "Campus QR Code Form",
  "Excel / Bulk Upload",
  "Teacher PRV Mobile App",
];

// 10. Branch Activities Log (Starts clean)
export const INITIAL_BRANCH_ACTIVITIES = [];

// 9-Stage Full Admissions Funnel (Educational CRM Industry Standard)
export const ADMISSION_FUNNEL_STAGES = [
  { key: 'New', label: 'New Inquiry', color: '#3b82f6', bg: '#eff6ff', description: 'Fresh inquiry captured from walk-in, web, ads, QR or referral' },
  { key: 'Contacted', label: 'Contacted', color: '#0284c7', bg: '#f0f9ff', description: 'Telecaller or counselor reached out and spoke with parent/student' },
  { key: 'Interested', label: 'Interested', color: '#0d9488', bg: '#f0fdfa', description: 'Parent interested in curriculum, fee structure, and facilities' },
  { key: 'Visit Scheduled', label: 'Visit Scheduled', color: '#8b5cf6', bg: '#f5f3ff', description: 'Campus visit, lab tour, or door visit appointment confirmed' },
  { key: 'Visited', label: 'Campus Visited', color: '#6366f1', bg: '#eef2ff', description: 'Parent & student visited campus and completed counselor briefing' },
  { key: 'Application', label: 'Application Form', color: '#d97706', bg: '#fffbeb', description: 'Formal admission application submitted with candidate credentials' },
  { key: 'Verification', label: 'Doc Verification', color: '#ea580c', bg: '#fff7ed', description: '10th memo, TC, conduct certificate, Aadhaar and eligibility verified' },
  { key: 'Admission Offered', label: 'Admission Offered', color: '#059669', bg: '#ecfdf5', description: 'Provisional seat allocated with scholarship concession and fee quota' },
  { key: 'Fee Paid', label: 'Fee Paid (Converted)', color: '#16a34a', bg: '#f0fdf4', description: 'Admission fee collected, official receipt issued, student enrolled' },
];

// Side Statuses (Alternative Dispositions)
export const SIDE_STATUS_LIST = [
  { key: 'Follow-up Later', label: 'Follow-up Later', color: '#d97706', bg: '#fffbeb', isSide: true },
  { key: 'Not Reachable', label: 'Not Reachable', color: '#f59e0b', bg: '#fef3c7', isSide: true },
  { key: 'Not Interested', label: 'Not Interested', color: '#64748b', bg: '#f1f5f9', isSide: true },
  { key: 'Lost', label: 'Lost / Dropped', color: '#ef4444', bg: '#fef2f2', isSide: true, requiresReason: true },
  { key: 'Duplicate', label: 'Duplicate Entry', color: '#94a3b8', bg: '#f8fafc', isSide: true },
  { key: 'Invalid', label: 'Invalid / Wrong No', color: '#6b7280', bg: '#f3f4f6', isSide: true },
];

export const STATUS_LIST = [
  "All Statuses",
  "New",
  "Inquiry", // Backward compatibility alias
  "Contacted",
  "Interested",
  "Visit Scheduled",
  "Visited",
  "Application",
  "Verification",
  "Admission Offered",
  "Fee Paid",
  "Admitted", // Backward compatibility alias
  "Enrolled", // Backward compatibility alias
  "Follow-up Later",
  "Not Reachable",
  "Not Interested",
  "Lost",
  "Duplicate",
  "Invalid",
];

export const ATTEND_STATUS_LIST = [
  "Attended",
  "Scheduled",
  "Walk-in Verified",
  "Not Attended",
  "Pending"
];

// Call Outcome Dispositions
export const CALL_DISPOSITIONS = [
  { value: "connected_interested", label: "Connected - Highly Interested" },
  { value: "connected_callback", label: "Connected - Call Back Later" },
  { value: "connected_visit_booked", label: "Connected - Campus Visit Booked" },
  { value: "ringing_no_answer", label: "Ringing - No Answer" },
  { value: "busy", label: "Line Busy" },
  { value: "switched_off", label: "Switched Off / Out of Coverage" },
  { value: "wrong_number", label: "Wrong Number / Invalid Contact" },
  { value: "not_interested", label: "Not Interested" },
];

// Pragati Educational Institutions Campuses
export const DEFAULT_PRAGATI_CAMPUSES = [
  { id: "branch-kkd", code: "KKD", name: "Kakinada Main Campus", city: "Kakinada", district: "East Godavari", state: "Andhra Pradesh", address: "Main Road, Ramanayyapeta, Kakinada" },
  { id: "branch-pdp", code: "PDP", name: "Peddapuram Campus", city: "Peddapuram", district: "East Godavari", state: "Andhra Pradesh", address: "Samalkota Road, Peddapuram" },
  { id: "branch-jpn", code: "JPN", name: "Jagapathi Nagaram Campus", city: "Jagapathi Nagaram", district: "East Godavari", state: "Andhra Pradesh", address: "Near Center, Jagapathi Nagaram" },
  { id: "branch-rjy", code: "RJY", name: "Rajamahendravaram Campus", city: "Rajamahendravaram", district: "East Godavari", state: "Andhra Pradesh", address: "Danavaipeta / Main Road, Rajahmundry" },
  { id: "branch-rvp", code: "RVP", name: "Ravulapalem Campus", city: "Ravulapalem", district: "Konaseema", state: "Andhra Pradesh", address: "National Highway Center, Ravulapalem" },
];

// Document Checklist Template
export const MANDATORY_DOCUMENT_TYPES = [
  { id: "doc-10th-memo", name: "10th Class Marks Memo / SSC Certificate", required: true },
  { id: "doc-tc", name: "Transfer Certificate (TC) from Previous School/College", required: true },
  { id: "doc-study-cert", name: "Study / Bonafide / Conduct Certificate", required: true },
  { id: "doc-aadhaar", name: "Student & Parent Aadhaar Card Copies", required: true },
  { id: "doc-photos", name: "Passport Size Color Photographs (4 Nos)", required: true },
  { id: "doc-caste-income", name: "Caste / Income / EWS Certificate (If Concession Claimed)", required: false },
  { id: "doc-inter-hallticket", name: "Inter / Entrance Exam Hall Ticket (For Degree/B.Ed)", required: false },
];
