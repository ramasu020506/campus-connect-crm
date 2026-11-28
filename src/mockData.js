// Multi-Tenant SaaS Data Model with RBAC, Multi-Branch, and Custom Academic Structure

export const generateTenantId = () => `TNT-${Math.floor(10000 + Math.random() * 90000)}`;
export const generateUserId = () => `usr-${Math.floor(100 + Math.random() * 900)}`;
export const generateCourseId = () => `crs-${Math.floor(100 + Math.random() * 900)}`;
export const generateClassId = () => `cls-${Math.floor(100 + Math.random() * 900)}`;
export const generateGroupId = () => `grp-${Math.floor(100 + Math.random() * 900)}`;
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

// 1. Initial Starting Tenant (Zero dummy tenants, begin from clean scratch)
export const INITIAL_TENANTS = [
  {
    id: "TNT-001",
    name: "Primary Institution",
    code: "MAIN",
    domain: "app.campusconnect.io",
    tier: "Enterprise SaaS Plan",
    createdAt: "2026-11-27",
    contactEmail: "rahman.rjy@gmail.com",
  },
];

// 2. Role Definitions & Permissions
export const ROLE_DEFINITIONS = {
  super_admin: {
    key: "super_admin",
    label: "Platform Admin",
    description: "Full global system access across all tenants, users, organizations, and branches",
    badgeClass: "badge-super-admin",
    color: "#7c3aed",
    bg: "#f5f3ff",
    canManageUsers: true,
    canManageTenants: true,
    canManageBranches: true,
    canManageClasses: true,
    canManageLeads: true,
  },
  tenant_admin: {
    key: "tenant_admin",
    label: "Tenant Super Admin",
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
    label: "Branch Manager",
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
    label: "Admissions Counselor",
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
  telecaller: {
    key: "telecaller",
    label: "Telecaller / Calling Executive",
    description: "Makes outbound phone outreach, qualifies student inquiries, and logs follow-ups",
    badgeClass: "badge-telecaller",
    color: "#0284c7",
    bg: "#f0f9ff",
    canManageUsers: false,
    canManageTenants: false,
    canManageBranches: false,
    canManageClasses: false,
    canManageLeads: true,
  },
  academic_staff: {
    key: "academic_staff",
    label: "Academic Staff / Faculty",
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
    tenantId: "TNT-001",
    name: "Rahman",
    email: "rahman.rjy@gmail.com",
    role: "super_admin",
    password: "Rahman@777",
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

// Lead Acquisition Sources
export const LEAD_SOURCES = [
  "Teacher PRV Mobile App",
  "Walk-in",
  "WhatsApp Inquiry",
  "Google Ads",
  "Meta / Facebook Ads",
  "Website Inquiry Form",
  "Bulk File Upload / Area Ingestion",
  "Referral / Word of Mouth"
];

// 10. Branch Activities Log (Starts clean)
export const INITIAL_BRANCH_ACTIVITIES = [];

export const STATUS_LIST = [
  "All Statuses",
  "Inquiry",
  "Contacted",
  "Applied",
  "Admitted",
  "Enrolled",
  "Lost",
];

export const ATTEND_STATUS_LIST = [
  "Attended",
  "Scheduled",
  "Walk-in Verified",
  "Not Attended",
  "Pending"
];
