import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  GraduationCap,
  Users,
  UserCheck,
  FileText,
  Plus,
  Search,
  Filter,
  Download,
  MapPin,
  Eye,
  Edit2,
  Trash2,
  X,
  Building2,
  Phone,
  Mail,
  AlertCircle,
  Copy,
  ChevronDown,
  Star,
  Layers,
  Sparkles,
  BookOpen,
  School,
  CheckCircle2,
  Settings,
  ArrowRight,
  ShieldAlert,
  Key,
  Lock,
  UserPlus,
  Shield,
  RefreshCw,
  LogOut,
  Check,
  ExternalLink,
  Info,
  Layers3,
  Bookmark,
  Calendar,
  Compass,
  FolderTree,
  Upload,
  FileSpreadsheet,
  Activity,
  Clock,
  Sliders,
  Smartphone,
  MessageSquare,
  MessageCircle,
  Send,
  Share2,
  QrCode,
  AlertTriangle,
  UserX,
  HelpCircle,
  DollarSign,
  TrendingDown,
  UserMinus,
  CheckCircle,
  LayoutDashboard,
  BarChart3,
  TrendingUp,
  PhoneCall,
  SlidersHorizontal,
  Crown,
  LogIn,
  Fingerprint,
  PanelLeftClose,
  PanelLeftOpen,
  Printer,
  Receipt,
  Award,
  FileCheck,
  Megaphone,
  Target,
  CalendarCheck2,
  ClipboardList,
  Sun,
  Moon,
} from 'lucide-react';
import {
  INITIAL_TENANTS,
  ROLE_DEFINITIONS,
  INITIAL_USERS,
  INITIAL_USER_BRANCH_ACCESS,
  INITIAL_ORGANIZATIONS,
  INITIAL_COURSES,
  INITIAL_CLASSES,
  INITIAL_GROUPS,
  GROUP_TYPES,
  INITIAL_ACADEMIC_YEARS,
  INITIAL_LEADS,
  INITIAL_DROP_REASONS,
  LEAD_SOURCES,
  INITIAL_BRANCH_ACTIVITIES,
  STATUS_LIST,
  ATTEND_STATUS_LIST,
  ADMISSION_FUNNEL_STAGES,
  SIDE_STATUS_LIST,
  CALL_DISPOSITIONS,
  DEFAULT_PRAGATI_CAMPUSES,
  MANDATORY_DOCUMENT_TYPES,
  DASHBOARD_CATEGORIES_METADATA,
  DEFAULT_ROLE_DASHBOARD_CONFIGS,
  isCategoryPermittedForRole,
  generateTenantId,
  generateTenantEmployeeId,
  generateTenantUserId,
  generateUserId,
  generateCourseId,
  generateClassId,
  generateGroupId,
  generateAcademicYearId,
  generateLeadId,
  generateBranchId,
  generatePassword,
} from './mockData';
import './App.css';

export default function App() {
  // Purge legacy prototype localStorage keys to guarantee clean scratch start
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (
          k &&
          (k.startsWith('cc_saas_') ||
            k.startsWith('cc_crm_v10_') ||
            k.startsWith('cc_crm_v11_') ||
            k.startsWith('cc_crm_v9_') ||
            k.startsWith('cc_crm_v8_'))
        ) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
    }
  } catch (e) {
    console.warn('Could not clean legacy localStorage keys', e);
  }

  // ----------------------------------------------------
  // 1. Persistent State: Tenants, Users, Current User
  // ----------------------------------------------------
  const [tenants, setTenants] = useState(() => {
    try {
      const saved = localStorage.getItem('cc_crm_v12_tenants');
      return saved ? JSON.parse(saved) : INITIAL_TENANTS;
    } catch {
      return INITIAL_TENANTS;
    }
  });

  const [activeTenantId, setActiveTenantId] = useState(() => {
    try {
      const saved = localStorage.getItem('cc_crm_v12_active_tenant_id');
      return saved || INITIAL_TENANTS[0]?.id || null;
    } catch {
      return INITIAL_TENANTS[0]?.id || null;
    }
  });

  const activeTenant = useMemo(() => {
    return (
      tenants.find((t) => t.id === activeTenantId) ||
      tenants[0] ||
      { id: 'TNT-NONE', name: 'No Organization Created Yet', code: 'NONE', tier: 'Standard' }
    );
  }, [tenants, activeTenantId]);

  const [users, setUsers] = useState(() => {
    try {
      const saved = localStorage.getItem('cc_crm_v12_users');
      if (saved) {
        let parsed = JSON.parse(saved);
        // Ensure Rahman (rahman.rjy@gmail.com / Rahman@777) is ALWAYS the Platform Admin (super_admin)
        const hasRahman = parsed.some((u) => u.email?.toLowerCase() === 'rahman.rjy@gmail.com');
        if (!hasRahman) {
          parsed = [INITIAL_USERS[0], ...parsed];
        } else {
          parsed = parsed.map((u) => {
            if (u.email?.toLowerCase() === 'rahman.rjy@gmail.com') {
              return {
                ...u,
                id: 'usr-platform-admin',
                userId: u.userId || 'ADMIN-MASTER',
                employeeId: u.employeeId || 'EMP-001',
                name: 'Rahman',
                email: 'rahman.rjy@gmail.com',
                role: 'super_admin',
                password: 'Rahman@777',
                mustChangePassword: false,
              };
            }
            return u;
          });
        }
        return parsed;
      }
      return INITIAL_USERS;
    } catch {
      return INITIAL_USERS;
    }
  });

  // Normalized SaaS User-Branch Many-to-Many Relational Access Mapping
  const [userBranchAccess, setUserBranchAccess] = useState(() => {
    try {
      const saved = localStorage.getItem('cc_crm_v12_user_branch_access');
      return saved ? JSON.parse(saved) : INITIAL_USER_BRANCH_ACCESS;
    } catch {
      return INITIAL_USER_BRANCH_ACCESS;
    }
  });

  // Current Logged-in User (default: Rahman usr-platform-admin: Platform Admin)
  const [currentUserId, setCurrentUserId] = useState(() => {
    try {
      const saved = localStorage.getItem('cc_crm_v12_current_user_id');
      if (!saved || saved === 'usr-102' || saved === 'usr-103' || saved === 'usr-admin') {
        return 'usr-platform-admin';
      }
      return saved || 'usr-platform-admin';
    } catch {
      return 'usr-platform-admin';
    }
  });

  const currentUser = useMemo(() => {
    return users.find((u) => u.id === currentUserId) || users[0] || INITIAL_USERS[0];
  }, [users, currentUserId]);

  const currentUserRole = useMemo(() => {
    return ROLE_DEFINITIONS[currentUser?.role] || ROLE_DEFINITIONS.tenant_admin;
  }, [currentUser]);

  // Organizations & Branches
  const [organizations, setOrganizations] = useState(() => {
    try {
      const saved = localStorage.getItem('cc_crm_v12_organizations');
      return saved ? JSON.parse(saved) : INITIAL_ORGANIZATIONS;
    } catch {
      return INITIAL_ORGANIZATIONS;
    }
  });

  // ----------------------------------------------------
  // 2. Customized Academic Hierarchy (Courses, Classes, Groups)
  // ----------------------------------------------------
  const [courses, setCourses] = useState(() => {
    try {
      const saved = localStorage.getItem('cc_crm_v12_courses');
      return saved ? JSON.parse(saved) : INITIAL_COURSES;
    } catch {
      return INITIAL_COURSES;
    }
  });

  const [classes, setClasses] = useState(() => {
    try {
      const saved = localStorage.getItem('cc_crm_v12_classes');
      return saved ? JSON.parse(saved) : INITIAL_CLASSES;
    } catch {
      return INITIAL_CLASSES;
    }
  });

  const [groups, setGroups] = useState(() => {
    try {
      const saved = localStorage.getItem('cc_crm_v12_groups');
      return saved ? JSON.parse(saved) : INITIAL_GROUPS;
    } catch {
      return INITIAL_GROUPS;
    }
  });

  const [academicYears, setAcademicYears] = useState(() => {
    try {
      const saved = localStorage.getItem('cc_crm_v12_academic_years');
      return saved ? JSON.parse(saved) : INITIAL_ACADEMIC_YEARS;
    } catch {
      return INITIAL_ACADEMIC_YEARS;
    }
  });

  // Leads
  const [leads, setLeads] = useState(() => {
    try {
      const saved = localStorage.getItem('cc_crm_v12_leads');
      return saved ? JSON.parse(saved) : INITIAL_LEADS;
    } catch {
      return INITIAL_LEADS;
    }
  });

  // Configurable Drop / Lost Reasons (Tenant Admin Customizable)
  const [dropReasons, setDropReasons] = useState(() => {
    try {
      const saved = localStorage.getItem('cc_crm_v12_drop_reasons');
      return saved ? JSON.parse(saved) : INITIAL_DROP_REASONS;
    } catch {
      return INITIAL_DROP_REASONS;
    }
  });

  // Branch Operations & Activities Stream (Multi-Branch activity tracking)
  const [branchActivities, setBranchActivities] = useState(() => {
    try {
      const saved = localStorage.getItem('cc_crm_v12_activities');
      return saved ? JSON.parse(saved) : INITIAL_BRANCH_ACTIVITIES;
    } catch {
      return INITIAL_BRANCH_ACTIVITIES;
    }
  });

  // Address & Attendance Field Configuration Options
  const [addressConfig, setAddressConfig] = useState(() => {
    try {
      const saved = localStorage.getItem('cc_crm_v12_address_config');
      return saved
        ? JSON.parse(saved)
        : {
          isAddressMandatory: true, // Street Address is strictly mandatory
          isAreaOptional: true,     // Locality / Area is optional
          isLandmarkOptional: true, // Landmark is optional
          isAttendAddressMandatory: true, // Option to mark Attend Address as mandatory
          isAttendStatusMandatory: true,  // Option to mark Attend Status as mandatory
        };
    } catch {
      return {
        isAddressMandatory: true,
        isAreaOptional: true,
        isLandmarkOptional: true,
        isAttendAddressMandatory: true,
        isAttendStatusMandatory: true,
      };
    }
  });

  // Role Dashboard Category Configurations (Customizable per role in Settings)
  const [roleDashboardConfigs, setRoleDashboardConfigs] = useState(() => {
    try {
      const saved = localStorage.getItem('cc_crm_v12_role_dashboard_configs');
      return saved ? JSON.parse(saved) : DEFAULT_ROLE_DASHBOARD_CONFIGS;
    } catch {
      return DEFAULT_ROLE_DASHBOARD_CONFIGS;
    }
  });

  useEffect(() => {
    localStorage.setItem('cc_crm_v12_role_dashboard_configs', JSON.stringify(roleDashboardConfigs));
  }, [roleDashboardConfigs]);

  // Dashboard Settings & Customization Modal State
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [settingsActiveTab, setSettingsActiveTab] = useState('dashboard_roles'); // 'dashboard_roles' | 'address_fields' | 'drop_reasons'
  const [selectedRoleForSettings, setSelectedRoleForSettings] = useState('admissions_counselor');
  const [customizeDashboardModalOpen, setCustomizeDashboardModalOpen] = useState(false);
  const [settingsSuccessMessage, setSettingsSuccessMessage] = useState(null);

  // Academic Sub-Tab: 'courses' | 'classes' | 'groups'
  const [academicSubTab, setAcademicSubTab] = useState('courses');

  // Interactive Number Hover Preview & Drill-Down State
  const [activeDrillDown, setActiveDrillDown] = useState(null); // { sectionId, drillId, title, count, items, subtitle }
  const [hoveredNumber, setHoveredNumber] = useState(null); // { drillId, title, count, subtitle, previewSnippet }
  const [drillDownSearch, setDrillDownSearch] = useState('');

  // Microsoft-Style Vertical Tabs Sidebar State (Collapsed Rail vs Expanded)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem('cc_crm_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });

  const toggleSidebar = () => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('cc_crm_sidebar_collapsed', String(next));
      } catch { }
      return next;
    });
  };

  // Light / Dark Theme State & LocalStorage Persistence
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('cc_crm_theme');
      if (saved === 'dark' || saved === 'light') return saved;
      return (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    try {
      document.documentElement.setAttribute('data-theme', theme);
      if (theme === 'dark') {
        document.body.classList.add('dark-theme');
      } else {
        document.body.classList.remove('dark-theme');
      }
      localStorage.setItem('cc_crm_theme', theme);
    } catch { }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Mobile App Mode State (PRV Staff Mobile View)
  const [isMobileViewMode, setIsMobileViewMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.location.search.includes('mode=mobile') || window.innerWidth <= 768;
    }
    return false;
  });
  const [mobileActiveTab, setMobileActiveTab] = useState('leads'); // 'leads' | 'add' | 'inbound' | 'drop_stats' | 'profile'
  const [isPwaModalOpen, setIsPwaModalOpen] = useState(false);

  // Inbound Leads & Area-based Allocation State
  const [inboundAreaFilter, setInboundAreaFilter] = useState('ALL');
  const [selectedInboundLead, setSelectedInboundLead] = useState(null);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [targetAssigneeId, setTargetAssigneeId] = useState('');

  // Drop Lead Modal State
  const [isDropModalOpen, setIsDropModalOpen] = useState(false);
  const [leadToDrop, setLeadToDrop] = useState(null);
  const [dropForm, setDropForm] = useState({
    reasonCode: 'HIGH_FEE_STRUCTURE',
    remarks: '',
  });

  // Tenant Admin Drop Reason Management Modal State
  const [isDropConfigModalOpen, setIsDropConfigModalOpen] = useState(false);
  const [newDropReason, setNewDropReason] = useState({
    name: '',
    category: 'Financial',
    description: '',
  });

  // Direct Communication Modals State
  const [isWhatsAppModalOpen, setIsWhatsAppModalOpen] = useState(false);
  const [whatsAppTargetLead, setWhatsAppTargetLead] = useState(null);
  const [whatsAppTemplateId, setWhatsAppTemplateId] = useState('intro');
  const [whatsAppCustomText, setWhatsAppCustomText] = useState('');

  const [isCallLogModalOpen, setIsCallLogModalOpen] = useState(false);
  const [callTargetLead, setCallTargetLead] = useState(null);
  const [callOutcome, setCallOutcome] = useState('Connected - Parent Interested');
  const [callNote, setCallNote] = useState('');

  // Real-time Duplicate Alert State
  const [duplicateAlert, setDuplicateAlert] = useState(null);

  // ----------------------------------------------------
  // Authentication & Login Gate State
  // ----------------------------------------------------
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    try {
      return localStorage.getItem('cc_crm_v12_is_authenticated') === 'true';
    } catch {
      return false;
    }
  });
  const [loginMode, setLoginMode] = useState('tenant'); // 'tenant' | 'platform'
  const [loginTenantId, setLoginTenantId] = useState('');
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginEmail, setLoginEmail] = useState('rahman.rjy@gmail.com');
  const [loginPassword, setLoginPassword] = useState('Rahman@777');
  const [loginError, setLoginError] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Tenant Super Admin Provisioning & Success Dialog State
  const [newlyCreatedTenantAdmin, setNewlyCreatedTenantAdmin] = useState(null);
  const [isTenantAdminSuccessModalOpen, setIsTenantAdminSuccessModalOpen] = useState(false);

  // Staff Member Provisioning & Credentials Success Dialog State
  const [newlyCreatedStaffCredentials, setNewlyCreatedStaffCredentials] = useState(null);
  const [isStaffCredentialsModalOpen, setIsStaffCredentialsModalOpen] = useState(false);

  // Mandatory First-Login Password Change Prompt State (No Password Restrictions)
  const [isMustChangePasswordModalOpen, setIsMustChangePasswordModalOpen] = useState(false);
  const [mustChangePasswordUser, setMustChangePasswordUser] = useState(null);
  const [newPasswordSettingInput, setNewPasswordSettingInput] = useState('');
  const [confirmPasswordSettingInput, setConfirmPasswordSettingInput] = useState('');
  const [showPasswordSettingText, setShowPasswordSettingText] = useState(false);
  const [passwordSettingError, setPasswordSettingError] = useState('');

  // Save to LocalStorage
  useEffect(() => {
    localStorage.setItem('cc_crm_v12_tenants', JSON.stringify(tenants));
  }, [tenants]);

  useEffect(() => {
    localStorage.setItem('cc_crm_v12_active_tenant_id', activeTenantId);
  }, [activeTenantId]);

  useEffect(() => {
    localStorage.setItem('cc_crm_v12_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('cc_crm_v12_user_branch_access', JSON.stringify(userBranchAccess));
  }, [userBranchAccess]);

  useEffect(() => {
    localStorage.setItem('cc_crm_v12_current_user_id', currentUserId);
  }, [currentUserId]);

  useEffect(() => {
    localStorage.setItem('cc_crm_v12_organizations', JSON.stringify(organizations));
  }, [organizations]);

  useEffect(() => {
    localStorage.setItem('cc_crm_v12_courses', JSON.stringify(courses));
  }, [courses]);

  useEffect(() => {
    localStorage.setItem('cc_crm_v12_classes', JSON.stringify(classes));
  }, [classes]);

  useEffect(() => {
    localStorage.setItem('cc_crm_v12_groups', JSON.stringify(groups));
  }, [groups]);

  useEffect(() => {
    localStorage.setItem('cc_crm_v12_academic_years', JSON.stringify(academicYears));
  }, [academicYears]);

  useEffect(() => {
    localStorage.setItem('cc_crm_v12_leads', JSON.stringify(leads));
  }, [leads]);

  useEffect(() => {
    localStorage.setItem('cc_crm_v12_drop_reasons', JSON.stringify(dropReasons));
  }, [dropReasons]);

  useEffect(() => {
    localStorage.setItem('cc_crm_v12_activities', JSON.stringify(branchActivities));
  }, [branchActivities]);

  useEffect(() => {
    localStorage.setItem('cc_crm_v12_address_config', JSON.stringify(addressConfig));
  }, [addressConfig]);

  // If logged in as Teacher or PRVO, auto-switch to Mobile View on mount or role change
  useEffect(() => {
    if (currentUser?.role === 'teacher' || currentUser?.role === 'prvo') {
      setIsMobileViewMode(true);
    }
  }, [currentUserId, currentUser?.role]);

  // Toast Notification System
  const [toastMessage, setToastMessage] = useState(null);
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // ----------------------------------------------------
  // 3. Multi-Branch & Compulsory Default Branch Access Logic
  // ----------------------------------------------------
  const allBranches = useMemo(() => {
    const list = [];
    organizations.forEach((org) => {
      org.branches?.forEach((b) => {
        list.push({
          ...b,
          tenantId: org.tenantId,
          orgId: org.id,
          orgName: org.name,
          orgCode: org.code,
        });
      });
    });
    return list;
  }, [organizations]);

  // Active branches belonging strictly to the current tenant
  const tenantBranches = useMemo(() => {
    return allBranches.filter((b) => b.tenantId === activeTenantId && b.status !== 'Inactive');
  }, [allBranches, activeTenantId]);

  // Branches assigned to the current logged-in user (Strict tenant isolation enforced unless super_admin)
  const userAllowedBranches = useMemo(() => {
    if (currentUser?.role === 'super_admin') {
      return allBranches.filter((b) => b.tenantId === activeTenantId && b.status !== 'Inactive');
    }
    // Check normalized userBranchAccess first, fallback to user.assignedBranchIds
    const userAccessRecords = userBranchAccess.filter(
      (uba) => uba.userId === currentUser?.id && uba.tenantId === activeTenantId
    );
    const assignedIds = userAccessRecords.length > 0
      ? userAccessRecords.map((uba) => uba.branchId)
      : (currentUser?.assignedBranchIds || []);

    return allBranches.filter(
      (b) => b.tenantId === activeTenantId && b.status !== 'Inactive' && assignedIds.includes(b.id)
    );
  }, [allBranches, activeTenantId, currentUser, userBranchAccess]);

  // Compulsory Default Branch of the user (e.g. Branch B - Physical presence)
  const userPrimaryBranch = useMemo(() => {
    const defaultRecord = userBranchAccess.find(
      (uba) => uba.userId === currentUser?.id && uba.tenantId === activeTenantId && uba.isDefault
    );
    const primaryId = defaultRecord?.branchId || currentUser?.primaryBranchId;
    return userAllowedBranches.find((b) => b.id === primaryId) || userAllowedBranches[0] || tenantBranches[0] || allBranches[0];
  }, [userAllowedBranches, currentUser, userBranchAccess, activeTenantId, tenantBranches, allBranches]);

  // Optional Branches assigned to the user (e.g. Branches A & C - Supervised activities)
  const userOptionalBranches = useMemo(() => {
    return userAllowedBranches.filter((b) => b.id !== userPrimaryBranch?.id);
  }, [userAllowedBranches, userPrimaryBranch]);

  // Active Branch: Strictly defaults to user's COMPULSORY DEFAULT branch on login / CRM open / user change
  const [activeBranchId, setActiveBranchId] = useState(() => {
    const defaultRecord = INITIAL_USER_BRANCH_ACCESS.find(
      (uba) => uba.userId === 'usr-admin' && uba.isDefault
    );
    return defaultRecord?.branchId || null;
  });

  // When current user changes or CRM opens, automatically switch active branch to that user's compulsory Default Branch
  useEffect(() => {
    if (currentUser) {
      const defaultRecord = userBranchAccess.find(
        (uba) => uba.userId === currentUser.id && uba.tenantId === activeTenantId && uba.isDefault
      );
      const primary = defaultRecord?.branchId || currentUser.primaryBranchId;
      if (primary && userAllowedBranches.some((b) => b.id === primary)) {
        setActiveBranchId(primary);
      } else if (userAllowedBranches.length > 0) {
        setActiveBranchId(userAllowedBranches[0].id);
      } else {
        setActiveBranchId(null);
      }
    }
  }, [currentUserId, currentUser, userAllowedBranches, userBranchAccess, activeTenantId]);

  const activeBranch = useMemo(() => {
    return allBranches.find((b) => b.id === activeBranchId) || userAllowedBranches[0] || allBranches[0] || null;
  }, [allBranches, userAllowedBranches, activeBranchId]);

  const activeOrg = useMemo(() => {
    if (!activeBranch) return organizations[0] || null;
    return organizations.find((o) => o.id === activeBranch.orgId) || organizations[0] || null;
  }, [organizations, activeBranch]);

  const isCurrentActivePrimary = activeBranch?.id === userPrimaryBranch?.id;

  // Backend Security Authorization Check (Tenant Isolation & Branch Assignment Enforcement)
  const validateBranchAccess = (userId, branchId, tenantId) => {
    const targetBranch = allBranches.find((b) => b.id === branchId);
    if (!targetBranch) {
      return { allowed: false, reason: 'BRANCH_NOT_FOUND', message: 'Requested branch does not exist.' };
    }
    if (targetBranch.tenantId && targetBranch.tenantId !== tenantId) {
      return { allowed: false, reason: 'CROSS_TENANT_VIOLATION', message: 'Cross-tenant branch access is strictly restricted by SaaS architecture.' };
    }
    if (currentUser?.role === 'super_admin') {
      return { allowed: true };
    }
    const isAssigned = userAllowedBranches.some((b) => b.id === branchId);
    if (!isAssigned) {
      return { allowed: false, reason: 'UNAUTHORIZED_BRANCH', message: 'You do not have access permission for this branch.' };
    }
    return { allowed: true };
  };

  // Dropdown States
  const [isBranchDropdownOpen, setIsBranchDropdownOpen] = useState(false);
  const branchDropdownRef = useRef(null);

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (branchDropdownRef.current && !branchDropdownRef.current.contains(e.target)) {
        setIsBranchDropdownOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setIsUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectBranch = (branchId) => {
    // Unsaved changes check if user is editing in lead modal with modified data
    if (isLeadModalOpen && (leadForm.name || leadForm.address)) {
      const confirmSwitch = window.confirm(
        'You have unsaved changes. Switching branches will discard unsaved progress. Continue?'
      );
      if (!confirmSwitch) return;
      setIsLeadModalOpen(false);
    }

    const check = validateBranchAccess(currentUserId, branchId, activeTenantId);
    if (!check.allowed) {
      showToast(`⛔ Access Denied: ${check.message}`);
      return;
    }

    setActiveBranchId(branchId);
    setIsBranchDropdownOpen(false);
    const targetBranch = allBranches.find((b) => b.id === branchId);
    showToast(`Active branch switched to "${targetBranch?.name}".`);

    // Audit log branch switch activity
    const newAct = {
      id: `act-${Date.now().toString().slice(-4)}`,
      tenantId: activeTenantId,
      branchId: branchId,
      title: `Branch Context Switch: ${targetBranch?.name}`,
      description: `User ${currentUser.name} switched active operational context to ${targetBranch?.name}.`,
      category: 'General',
      priority: 'Low',
      user: currentUser.name,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
      type: 'branch_switch',
      statusBadge: 'Completed',
    };
    setBranchActivities((prev) => [newAct, ...prev]);
  };

  const handleResetToPrimaryBranch = () => {
    if (userPrimaryBranch) {
      handleSelectBranch(userPrimaryBranch.id);
      showToast(`Switched back to your Default Login Branch: ${userPrimaryBranch.name}`);
    }
  };

  const handleSwitchUser = (user) => {
    setCurrentUserId(user.id);
    setIsUserMenuOpen(false);
    // Find user's configured default branch from userBranchAccess
    const defaultRecord = userBranchAccess.find(
      (uba) => uba.userId === user.id && uba.tenantId === activeTenantId && uba.isDefault
    );
    const defaultBranchId = defaultRecord?.branchId || user.primaryBranchId || user.assignedBranchIds?.[0] || allBranches[0]?.id || null;
    setActiveBranchId(defaultBranchId);
    const primary = allBranches.find((b) => b.id === defaultBranchId);
    showToast(`Logged in as ${user.name} (${ROLE_DEFINITIONS[user.role]?.label || user.role}).${primary ? ` Default Branch: ${primary.name}.` : ''}`);

    // First-Login Password Prompt: If user has mustChangePassword flag, prompt to change password as per their wish (no restrictions)
    if (user.mustChangePassword) {
      setMustChangePasswordUser(user);
      setNewPasswordSettingInput('');
      setConfirmPasswordSettingInput('');
      setPasswordSettingError('');
      setIsMustChangePasswordModalOpen(true);
    }
  };

  const handleSaveMandatoryNewPassword = (e) => {
    if (e) e.preventDefault();
    setPasswordSettingError('');
    if (!newPasswordSettingInput) {
      setPasswordSettingError('Please enter your new password.');
      return;
    }
    if (confirmPasswordSettingInput && newPasswordSettingInput !== confirmPasswordSettingInput) {
      setPasswordSettingError('Passwords do not match. Please re-enter.');
      return;
    }

    // NO RESTRICTIONS ON PASSWORD SETTINGS (per user requirement)
    const updatedUsers = users.map((u) =>
      u.id === mustChangePasswordUser.id
        ? { ...u, password: newPasswordSettingInput, mustChangePassword: false }
        : u
    );
    setUsers(updatedUsers);
    showToast(`🎉 Password successfully set! Welcome to Campus-Connect, ${mustChangePasswordUser.name}.`);
    setIsMustChangePasswordModalOpen(false);
    setMustChangePasswordUser(null);
  };

  const handleLoginWithCredentials = (e) => {
    if (e) e.preventDefault();
    setLoginError('');
    const inputIdentifier = loginEmail.trim().toLowerCase();
    const inputPass = loginPassword.trim();
    const inputTenantId = loginTenantId.trim().toUpperCase();

    if (!inputIdentifier) {
      setLoginError('Please enter your email address or User ID.');
      return;
    }
    if (!inputPass) {
      setLoginError('Please enter your password.');
      return;
    }

    const isPlatformAdmin = inputIdentifier === 'rahman.rjy@gmail.com' || inputIdentifier === 'admin-master';

    let matchedUser = users.find(
      (u) =>
        (u.email && u.email.trim().toLowerCase() === inputIdentifier) ||
        (u.userId && u.userId.trim().toLowerCase() === inputIdentifier) ||
        (u.employeeId && u.employeeId.trim().toLowerCase() === inputIdentifier) ||
        (u.id && u.id.trim().toLowerCase() === inputIdentifier)
    );

    // Guaranteed Platform Admin fallback: Ensure rahman.rjy@gmail.com / Rahman@777 always logs in cleanly as Platform Admin (super_admin)
    if (!matchedUser && isPlatformAdmin) {
      const platformAdminUser = {
        id: 'usr-platform-admin',
        tenantId: activeTenant?.id || 'TNT-001',
        name: 'Rahman',
        email: 'rahman.rjy@gmail.com',
        role: 'super_admin',
        password: 'Rahman@777',
        phone: '+91 98765 00001',
        assignedBranchIds: [],
        primaryBranchId: null,
        assignedGroupIds: [],
        status: 'Active',
        lastLogin: new Date().toISOString(),
      };
      setUsers((prev) => [platformAdminUser, ...prev.filter((u) => u.email?.toLowerCase() !== 'rahman.rjy@gmail.com')]);
      matchedUser = platformAdminUser;
    }

    if (!matchedUser) {
      setLoginError(`No account registered with identifier "${inputIdentifier}".`);
      return;
    }

    // For Tenant Users & Tenant Super Admins, validate the Tenant ID
    if (!isPlatformAdmin && matchedUser.role !== 'super_admin') {
      if (!inputTenantId) {
        setLoginError('Please enter your institutional Tenant ID.');
        return;
      }
      const targetTenant = tenants.find((t) => t.id?.toUpperCase() === inputTenantId);
      if (!targetTenant) {
        setLoginError(`Tenant ID "${inputTenantId}" does not exist. Please check your Tenant ID.`);
        return;
      }
      if (matchedUser.tenantId && matchedUser.tenantId.toUpperCase() !== inputTenantId) {
        setLoginError(`Account "${inputIdentifier}" is not authorized for Tenant ID "${inputTenantId}".`);
        return;
      }
    }

    const isPasswordValid = matchedUser.password === inputPass ||
      (matchedUser.email?.toLowerCase() === 'rahman.rjy@gmail.com' && inputPass === 'Rahman@777');

    if (!isPasswordValid) {
      setLoginError('Incorrect password. Please verify your credentials and try again.');
      return;
    }

    // Authenticated successfully!
    setIsAuthenticated(true);
    localStorage.setItem('cc_crm_v12_is_authenticated', 'true');
    handleSwitchUser(matchedUser);
    if (matchedUser.tenantId) {
      setActiveTenantId(matchedUser.tenantId);
    }
    setIsLoginModalOpen(false);
    setLoginError('');
    showToast(`✅ Welcome back, ${matchedUser.name}! Signed in as ${ROLE_DEFINITIONS[matchedUser.role]?.label || matchedUser.role}.`);
  };

  const handleLogout = () => {
    setIsUserMenuOpen(false);
    setIsAuthenticated(false);
    localStorage.removeItem('cc_crm_v12_is_authenticated');
    setLoginError('');
    showToast('Signed out of session. Please sign in with your credentials.');
  };

  // ----------------------------------------------------
  // 4. Filtered Academic Elements for Active Tenant & Branch
  // ----------------------------------------------------
  const tenantCourses = useMemo(() => {
    return courses.filter((c) => c.tenantId === activeTenantId);
  }, [courses, activeTenantId]);

  const tenantClasses = useMemo(() => {
    return classes.filter((c) => c.tenantId === activeTenantId);
  }, [classes, activeTenantId]);

  const activeBranchClasses = useMemo(() => {
    return tenantClasses.filter((c) => c.branchId === activeBranchId);
  }, [tenantClasses, activeBranchId]);

  const tenantGroups = useMemo(() => {
    return groups.filter((g) => g.tenantId === activeTenantId);
  }, [groups, activeTenantId]);

  const tenantAcademicYears = useMemo(() => {
    return academicYears.filter((ay) => !ay.tenantId || ay.tenantId === activeTenantId);
  }, [academicYears, activeTenantId]);

  // 4B. Filtered Staff Members for Active Tenant (for Lead Assignment & Ownership)
  const tenantStaffMembers = useMemo(() => {
    return users.filter((u) => {
      const matchesTenant = currentUser.role === 'super_admin' ? true : (u.tenantId === activeTenantId || !u.tenantId);
      return matchesTenant && u.status !== 'Inactive';
    });
  }, [users, activeTenantId, currentUser.role]);

  // ----------------------------------------------------
  // 5. Navigation Tabs
  // ----------------------------------------------------
  // 'dashboard' | 'leads' | 'academic' | 'organizations' | 'users' | 'tenants' | 'settings'
  const [activeTab, setActiveTab] = useState(() => (organizations && organizations.length > 0 ? 'dashboard' : 'organizations'));

  // Active Categories for Current User's Role (guarded by permission checks)
  const activeRoleCategories = useMemo(() => {
    const roleKey = currentUser?.role || 'admissions_counselor';
    const roleConfig =
      roleDashboardConfigs[roleKey] ||
      DEFAULT_ROLE_DASHBOARD_CONFIGS[roleKey] ||
      DEFAULT_ROLE_DASHBOARD_CONFIGS.admissions_counselor;
    const enabled = roleConfig.enabledCategories || [];
    return enabled.filter((catId) => isCategoryPermittedForRole(catId, roleKey, ROLE_DEFINITIONS));
  }, [roleDashboardConfigs, currentUser]);

  const handleToggleCategoryForRole = (roleKey, categoryId) => {
    const isPermitted = isCategoryPermittedForRole(categoryId, roleKey, ROLE_DEFINITIONS);
    if (!isPermitted) {
      alert(`Role "${ROLE_DEFINITIONS[roleKey]?.label}" does not have the required permissions for this category.`);
      return;
    }

    setRoleDashboardConfigs((prev) => {
      const roleConf = prev[roleKey] || DEFAULT_ROLE_DASHBOARD_CONFIGS[roleKey] || { enabledCategories: [] };
      const currentEnabled = roleConf.enabledCategories || [];
      const isEnabled = currentEnabled.includes(categoryId);

      let nextEnabled;
      if (isEnabled) {
        if (currentEnabled.length <= 1) {
          alert("A dashboard must have at least one active category.");
          return prev;
        }
        nextEnabled = currentEnabled.filter((id) => id !== categoryId);
      } else {
        nextEnabled = [...currentEnabled, categoryId];
      }

      return {
        ...prev,
        [roleKey]: {
          ...roleConf,
          roleKey,
          enabledCategories: nextEnabled,
          updatedAt: new Date().toISOString(),
        },
      };
    });

    setSettingsSuccessMessage(`Dashboard categories updated for ${ROLE_DEFINITIONS[roleKey]?.label}`);
    setTimeout(() => setSettingsSuccessMessage(null), 3000);
  };

  const handleResetRoleDashboard = (roleKey) => {
    const defaults = DEFAULT_ROLE_DASHBOARD_CONFIGS[roleKey];
    if (!defaults) return;
    setRoleDashboardConfigs((prev) => ({
      ...prev,
      [roleKey]: { ...defaults },
    }));
    setSettingsSuccessMessage(`Reset ${ROLE_DEFINITIONS[roleKey]?.label} dashboard to recommended defaults.`);
    setTimeout(() => setSettingsSuccessMessage(null), 3000);
  };

  // Interactive Number Drill-Down Trigger & Renderer
  const handleTriggerDrillDown = (sectionId, drillId, title, count, items, subtitle = '') => {
    if (activeDrillDown && activeDrillDown.drillId === drillId) {
      setActiveDrillDown(null);
    } else {
      setActiveDrillDown({
        sectionId,
        drillId,
        title,
        count,
        items: items || [],
        subtitle,
      });
      setDrillDownSearch('');
    }
  };

  const renderDrillDownPanel = (sectionId) => {
    if (!activeDrillDown || activeDrillDown.sectionId !== sectionId) return null;

    const query = drillDownSearch.trim().toLowerCase();
    const rawItems = activeDrillDown.items || [];
    const filtered = query
      ? rawItems.filter((item) => {
        if (!item) return false;
        if (item.name) {
          return (
            item.name.toLowerCase().includes(query) ||
            (item.parentName && item.parentName.toLowerCase().includes(query)) ||
            (item.phone && item.phone.includes(query)) ||
            (item.course && item.course.toLowerCase().includes(query)) ||
            (item.address && item.address.toLowerCase().includes(query)) ||
            (item.area && item.area.toLowerCase().includes(query)) ||
            (item.city && item.city.toLowerCase().includes(query)) ||
            (item.status && item.status.toLowerCase().includes(query)) ||
            (item.dropReason && item.dropReason.toLowerCase().includes(query))
          );
        }
        if (item.className || item.code) {
          return (
            (item.name && item.name.toLowerCase().includes(query)) ||
            (item.code && item.code.toLowerCase().includes(query)) ||
            (item.department && item.department.toLowerCase().includes(query))
          );
        }
        return false;
      })
      : rawItems;

    return (
      <div className="drilldown-panel-container">
        {/* Header */}
        <div className="drilldown-panel-header">
          <div className="drilldown-panel-title">
            <LayoutDashboard size={18} color="#2563eb" />
            <span>{activeDrillDown.title}</span>
            <span
              style={{
                fontSize: '0.75rem',
                background: '#2563eb',
                color: '#ffffff',
                padding: '2px 8px',
                borderRadius: 12,
                fontWeight: 700,
              }}
            >
              {filtered.length} {filtered.length === 1 ? 'Record' : 'Records'}
            </span>
            {activeDrillDown.subtitle && (
              <span style={{ fontSize: '0.8rem', color: '#4b5563', fontWeight: 500 }}>
                • {activeDrillDown.subtitle}
              </span>
            )}
          </div>

          <div className="drilldown-panel-tools">
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input
                type="text"
                className="drilldown-search-input"
                placeholder="Filter drill-down data..."
                value={drillDownSearch}
                onChange={(e) => setDrillDownSearch(e.target.value)}
              />
            </div>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setActiveDrillDown(null)}
              style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '5px 10px' }}
              title="Close drill-down panel"
            >
              <X size={15} />
              <span>Close</span>
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="drilldown-body">
          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '30px 10px', color: '#64748b', fontSize: '0.85rem' }}>
              <AlertCircle size={24} color="#94a3b8" style={{ marginBottom: 6 }} />
              <p style={{ margin: 0 }}>No records found matching "{drillDownSearch}" in this drill-down.</p>
            </div>
          ) : (
            <table className="drilldown-table">
              <thead>
                <tr>
                  <th>Student / Candidate</th>
                  <th>Course & Class</th>
                  <th>Residential Address (Module 1)</th>
                  <th>Contact Info</th>
                  <th>Status & Priority</th>
                  <th>Staff Assignment</th>
                  <th style={{ textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((lead) => (
                  <tr key={lead.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div
                          style={{
                            width: 32,
                            height: 32,
                            borderRadius: '50%',
                            background: '#eff6ff',
                            color: '#2563eb',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 700,
                            fontSize: '0.8rem',
                            border: '1.5px solid #bfdbfe',
                          }}
                        >
                          {lead.name ? lead.name.charAt(0) : 'S'}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, color: '#0f172a' }}>{lead.name}</div>
                          <div style={{ fontSize: '0.72rem', color: '#64748b' }}>ID: {lead.id}</div>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div style={{ fontWeight: 600, color: '#1e293b' }}>{lead.course}</div>
                      <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                        {lead.className || lead.groupName || 'General Cohort'}
                      </div>
                    </td>

                    <td>
                      <div style={{ maxWidth: 240 }}>
                        <div style={{ fontWeight: 600, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <MapPin size={12} color="#2563eb" />
                          <span>{lead.address || 'Address provided'}</span>
                        </div>
                        <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: 2 }}>
                          {[lead.area || lead.locality, lead.city, lead.pinCode || lead.pincode]
                            .filter(Boolean)
                            .join(', ')}
                        </div>
                      </div>
                    </td>

                    <td>
                      <div style={{ fontSize: '0.8rem', color: '#0f172a', fontWeight: 600 }}>
                        {lead.parentPhone || lead.phone}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                        {lead.parentName ? `Parent: ${lead.parentName}` : lead.email}
                      </div>
                    </td>

                    <td>
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                        <span
                          className={`status-badge status-${(lead.status || '').toLowerCase()}`}
                          style={{ fontSize: '0.72rem', padding: '2px 8px' }}
                        >
                          <span className="status-dot"></span>
                          {lead.status}
                        </span>
                        {lead.priority && (
                          <span
                            style={{
                              fontSize: '0.68rem',
                              padding: '1px 6px',
                              borderRadius: 4,
                              fontWeight: 700,
                              background: lead.priority === 'High' ? '#fee2e2' : '#fef3c7',
                              color: lead.priority === 'High' ? '#b91c1c' : '#b45309',
                            }}
                          >
                            {lead.priority}
                          </span>
                        )}
                      </div>
                    </td>

                    <td>
                      <div style={{ fontSize: '0.775rem', fontWeight: 600, color: '#334155' }}>
                        {lead.assignedTo || lead.ownerName || 'Unassigned'}
                      </div>
                      {lead.dropReason && (
                        <div style={{ fontSize: '0.7rem', color: '#dc2626', fontWeight: 600, marginTop: 2 }}>
                          Reason: {lead.dropReason}
                        </div>
                      )}
                    </td>

                    <td>
                      <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
                        <a
                          href={`tel:${lead.parentPhone || lead.phone}`}
                          className="btn-icon"
                          title="Call Parent / Candidate"
                          style={{ color: '#16a34a', background: '#dcfce7', width: 28, height: 28, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        >
                          <Phone size={13} />
                        </a>
                        <a
                          href={`https://wa.me/${(lead.parentPhone || lead.phone || '').replace(/[^0-9]/g, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-icon"
                          title="WhatsApp Chat"
                          style={{ color: '#15803d', background: '#bbf7d0', width: 28, height: 28, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        >
                          <MessageCircle size={13} />
                        </a>
                        <button
                          className="btn-icon"
                          title="Open Complete Student Profile"
                          onClick={() => {
                            setSelectedLeadForDrawer(lead);
                            setIsDrawerOpen(true);
                            setActiveLead(lead);
                            setIsDetailOpen(true);
                          }}
                          style={{ color: '#2563eb', background: '#eff6ff', width: 28, height: 28, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        >
                          <Eye size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    );
  };

  // Interactive Number Component (Hover Preview Popover + Mouse Click Drill-Down)
  const InteractiveDrillNumber = ({
    sectionId,
    drillId,
    title,
    count,
    items = [],
    subtitle = '',
    displayValue,
    className = '',
    style = {},
    previewSnippet = '',
  }) => {
    const isHovered = hoveredNumber?.drillId === drillId;
    const isActive = activeDrillDown?.drillId === drillId;

    const previewNames = (items || [])
      .slice(0, 3)
      .map((i) => i.name || i.title || i.code)
      .filter(Boolean);

    const popoverSnippet =
      previewSnippet ||
      (items && items.length > 0
        ? `Preview: ${previewNames.join(', ')}${items.length > 3 ? ` +${items.length - 3} more` : ''}`
        : 'Click to view breakdown data');

    return (
      <span
        className={`drilldown-number-wrapper ${className}`}
        style={style}
        onMouseEnter={() =>
          setHoveredNumber({ drillId, title, count, subtitle, previewSnippet: popoverSnippet })
        }
        onMouseLeave={() => setHoveredNumber(null)}
        onClick={(e) => {
          e.stopPropagation();
          handleTriggerDrillDown(sectionId, drillId, title, count, items, subtitle);
        }}
        title={`Click to drill down: ${title}`}
      >
        <span className={`drilldown-clickable-value ${isActive ? 'drilldown-active-value' : ''}`}>
          {displayValue !== undefined ? displayValue : count}
        </span>

        {isHovered && (
          <span className="drilldown-hover-popover" onClick={(e) => e.stopPropagation()}>
            <span className="popover-header">
              <span>{title}</span>
              <span style={{ color: '#ffffff', fontWeight: 800 }}>
                {displayValue !== undefined ? displayValue : count}
              </span>
            </span>
            <span className="popover-body">{popoverSnippet}</span>
            <span className="popover-footer-hint">
              👆 Click number to open full drill-down data below
            </span>
          </span>
        )}
      </span>
    );
  };

  const canManageUsers = currentUserRole.canManageUsers;
  const canManageTenants = currentUserRole.canManageTenants || currentUser.role === 'tenant_admin';

  // ----------------------------------------------------
  // 6. Student Leads Management (Course, Class & Group Allocation + Mandatory Address)
  // ----------------------------------------------------
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [courseFilter, setCourseFilter] = useState('All Courses');
  const [classFilter, setClassFilter] = useState('All Classes');
  const [groupFilter, setGroupFilter] = useState('All Groups');
  const [filterByBranch, setFilterByBranch] = useState(true);

  const isSoleOwnerMode = currentUser?.role === 'teacher' || currentUser?.role === 'prvo';

  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      // 1. Sole Lead Ownership Restriction:
      // When logged in as Teacher or PRVO, they can ONLY access leads they own!
      if (isSoleOwnerMode) {
        if (lead.ownerId !== currentUser.id && lead.assignedTo !== currentUser.name) {
          return false;
        }
      } else {
        // Normal counselors / branch staff / admins: filter by active branch
        if (filterByBranch && lead.branchId && lead.branchId !== activeBranchId) {
          return false;
        }
      }

      const matchesSearch =
        searchQuery === '' ||
        lead.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lead.parentName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lead.parentPhone?.includes(searchQuery) ||
        lead.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lead.phone?.includes(searchQuery) ||
        lead.address?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lead.locality?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lead.landmark?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lead.doorNo?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lead.attendAddress?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lead.attendStatus?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lead.city?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lead.course?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lead.ownerName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lead.dropReason?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lead.groupName?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = statusFilter === 'All Statuses' || lead.status === statusFilter;
      const matchesCourse = courseFilter === 'All Courses' || lead.courseId === courseFilter;
      const matchesClass = classFilter === 'All Classes' || lead.classId === classFilter;
      const matchesGroup = groupFilter === 'All Groups' || lead.groupId === groupFilter;

      return matchesSearch && matchesStatus && matchesCourse && matchesClass && matchesGroup;
    });
  }, [leads, searchQuery, statusFilter, courseFilter, classFilter, groupFilter, filterByBranch, activeBranchId, isSoleOwnerMode, currentUser]);

  // Unassigned Inbound Leads (for Manual Assignment per Area)
  const unassignedInboundLeads = useMemo(() => {
    return leads.filter((l) => (!l.ownerId || l.assignedTo === 'Unassigned') && l.status !== 'Lost');
  }, [leads]);

  // Filtered Inbound Leads by Area
  const filteredInboundLeads = useMemo(() => {
    if (inboundAreaFilter === 'ALL') return unassignedInboundLeads;
    return unassignedInboundLeads.filter((l) => (l.locality || '').toLowerCase() === inboundAreaFilter.toLowerCase());
  }, [unassignedInboundLeads, inboundAreaFilter]);

  // Distinct Areas with unassigned leads
  const inboundDistinctAreas = useMemo(() => {
    const set = new Set();
    unassignedInboundLeads.forEach((l) => {
      if (l.locality) set.add(l.locality);
    });
    return Array.from(set);
  }, [unassignedInboundLeads]);

  // Dropped Leads with reasons
  const droppedLeads = useMemo(() => {
    return leads.filter((l) => l.status === 'Lost');
  }, [leads]);

  // Drop Reasons statistics breakdown
  const dropReasonsStats = useMemo(() => {
    const stats = {};
    dropReasons.forEach((dr) => {
      stats[dr.name] = 0;
    });
    droppedLeads.forEach((l) => {
      const rName = l.dropReason || 'Other / Not Specified';
      stats[rName] = (stats[rName] || 0) + 1;
    });
    return stats;
  }, [dropReasons, droppedLeads]);

  // Dashboard Aggregations for Active Branch & Role View
  const currentBranchLeads = useMemo(() => {
    if (isSoleOwnerMode) {
      return leads.filter((l) => (l.ownerId === currentUser.id || l.assignedTo === currentUser.name) && l.tenantId === activeTenantId);
    }
    return leads.filter((l) => l.branchId === activeBranchId && l.tenantId === activeTenantId);
  }, [leads, activeBranchId, activeTenantId, isSoleOwnerMode, currentUser]);

  const dashboardMetrics = useMemo(() => {
    const total = currentBranchLeads.length;
    const inquiry = currentBranchLeads.filter((l) => l.status === 'Inquiry').length;
    const contacted = currentBranchLeads.filter((l) => l.status === 'Contacted').length;
    const applied = currentBranchLeads.filter((l) => l.status === 'Applied').length;
    const admitted = currentBranchLeads.filter((l) => l.status === 'Admitted').length;
    const enrolled = currentBranchLeads.filter((l) => l.status === 'Enrolled').length;
    const lost = currentBranchLeads.filter((l) => l.status === 'Lost').length;
    const conversion = total > 0 ? Math.round(((enrolled + admitted) / total) * 100) : 0;
    return { total, inquiry, contacted, applied, admitted, enrolled, lost, conversion };
  }, [currentBranchLeads]);

  const priorityFollowupsList = useMemo(() => {
    return currentBranchLeads
      .filter((l) => l.status !== 'Enrolled' && l.status !== 'Fee Paid' && l.status !== 'Lost')
      .sort((a, b) => {
        if (a.reminderDate && !b.reminderDate) return -1;
        if (!a.reminderDate && b.reminderDate) return 1;
        if (a.reminderDate && b.reminderDate) return a.reminderDate.localeCompare(b.reminderDate);
        if (a.priority === 'High' && b.priority !== 'High') return -1;
        if (a.priority !== 'High' && b.priority === 'High') return 1;
        return 0;
      })
      .slice(0, 8);
  }, [currentBranchLeads]);

  // Claude AI-Style Dynamic Time Greeting & Daily Plan Generator
  const timeGreeting = useMemo(() => {
    const now = new Date();
    const hour = now.getHours();
    let salutation = 'Good morning';
    let emoji = '🌅';
    let timeOfDay = 'morning';

    if (hour >= 12 && hour < 17) {
      salutation = 'Good afternoon';
      emoji = '☀️';
      timeOfDay = 'afternoon';
    } else if (hour >= 17 && hour < 21) {
      salutation = 'Good evening';
      emoji = '🌆';
      timeOfDay = 'evening';
    } else {
      salutation = 'Good evening';
      emoji = '🌙';
      timeOfDay = 'night';
    }

    const formattedDate = now.toLocaleDateString('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

    return { salutation, emoji, timeOfDay, formattedDate };
  }, []);

  const dailyPlanSummary = useMemo(() => {
    const nowStr = new Date().toISOString().split('T')[0];
    let todayFollowups = 0;
    let overdueFollowups = 0;
    let todayCampusVisits = 0;
    let newLeadsToday = 0;

    currentBranchLeads.forEach((l) => {
      if (l.createdAt === nowStr) newLeadsToday++;
      if (l.reminderDate) {
        const rDate = l.reminderDate.split('T')[0];
        if (rDate === nowStr) {
          todayFollowups++;
          if (l.reminderType === 'campus_visit') todayCampusVisits++;
        } else if (rDate < nowStr && l.status !== 'Enrolled' && l.status !== 'Fee Paid' && l.status !== 'Lost') {
          overdueFollowups++;
        }
      }
    });

    return { todayFollowups, overdueFollowups, todayCampusVisits, newLeadsToday };
  }, [currentBranchLeads]);

const areaDistribution = useMemo(() => {
  const counts = {};
  currentBranchLeads.forEach((l) => {
    const a = (l.area || l.locality || 'General Area').trim();
    counts[a] = (counts[a] || 0) + 1;
  });
  return Object.entries(counts).sort((a, b) => b[1] - a[1]);
}, [currentBranchLeads]);

const cityDistribution = useMemo(() => {
  const counts = {};
  currentBranchLeads.forEach((l) => {
    const c = (l.city || 'Bangalore').trim();
    counts[c] = (counts[c] || 0) + 1;
  });
  return Object.entries(counts).sort((a, b) => b[1] - a[1]);
}, [currentBranchLeads]);

const pinDistribution = useMemo(() => {
  const counts = {};
  currentBranchLeads.forEach((l) => {
    const p = (l.pinCode || l.pincode || '').trim();
    if (p) counts[p] = (counts[p] || 0) + 1;
  });
  return Object.entries(counts).sort((a, b) => b[1] - a[1]);
}, [currentBranchLeads]);

const staffDistribution = useMemo(() => {
  const map = {};
  currentBranchLeads.forEach((l) => {
    const s = l.assignedTo || l.ownerName || 'Unassigned';
    if (!map[s]) map[s] = { total: 0, enrolled: 0, inq: 0 };
    map[s].total += 1;
    if (l.status === 'Enrolled' || l.status === 'Admitted') map[s].enrolled += 1;
    else if (l.status === 'Inquiry') map[s].inq += 1;
  });
  return Object.entries(map).sort((a, b) => b[1].total - a[1].total);
}, [currentBranchLeads]);

// Multi-Factor Duplicate & Smart Sibling Lead Detection Engine
const checkDuplicateLead = (leadInput, existingList = leads, currentLeadId = null) => {
  if (!leadInput) return { isDuplicate: false, isSibling: false };

  const cleanPhone = (p) => (p || '').toString().replace(/[^0-9]/g, '').slice(-10);
  const cleanStr = (s) => (s || '').toString().trim().toLowerCase().replace(/[^a-z0-9]/g, '');

  const inName = cleanStr(leadInput.name);
  const inParent = cleanStr(leadInput.parentName);
  const inPhone = cleanPhone(leadInput.phone);
  const inParentPhone = cleanPhone(leadInput.parentPhone);
  const inAddress = cleanStr(leadInput.address);
  const inDoorNo = cleanStr(leadInput.doorNo);

  for (const ex of existingList) {
    if (currentLeadId && ex.id === currentLeadId) continue;

    const exPhone = cleanPhone(ex.phone);
    const exParentPhone = cleanPhone(ex.parentPhone);
    const exName = cleanStr(ex.name);
    const exParent = cleanStr(ex.parentName);
    const exDoor = cleanStr(ex.doorNo);
    const exAddr = cleanStr(ex.address);

    // 1. Primary Phone Check (Parent or Student Phone)
    const phoneMatch =
      (inPhone && (inPhone === exPhone || (exParentPhone && inPhone === exParentPhone))) ||
      (inParentPhone && ((exPhone && inParentPhone === exPhone) || (exParentPhone && inParentPhone === exParentPhone)));

    if (phoneMatch) {
      // Check if student name also matches (Identical or strong substring match >= 4 chars)
      const nameMatch = inName && exName && (inName === exName || inName.includes(exName) || exName.includes(inName));

      if (nameMatch) {
        // True Duplicate: Same student & same parent contact
        return {
          isDuplicate: true,
          isSibling: false,
          existingLead: ex,
          matchedReasons: [`Duplicate Contact Number & Student Name: "${ex.name}"`],
          ownerId: ex.ownerId,
          ownerName: ex.ownerName || ex.assignedTo || 'Another Staff Member',
          campus: ex.campus || ex.branchName || activeBranch?.name,
        };
      } else {
        // SMART SIBLING DETECTED: Parent phone matches, but student name is different!
        // This is a legitimate sibling under one parent. Do NOT block!
        return {
          isDuplicate: false,
          isSibling: true,
          existingLead: ex,
          siblingName: ex.name,
          siblingCourse: ex.courseName || ex.className || '',
          siblingBranch: ex.branchName || ex.campus || activeBranch?.name || '',
          parentName: ex.parentName || leadInput.parentName,
          matchedPhone: leadInput.parentPhone || leadInput.phone || exParentPhone || exPhone,
          familyId: ex.familyId || `FAM-${exParentPhone || exPhone || Date.now()}`,
          ownerId: ex.ownerId,
          ownerName: ex.ownerName || ex.assignedTo,
          campus: ex.campus || ex.branchName || activeBranch?.name,
        };
      }
    }

    // 2. Door/Flat & Address Check: Only duplicate if student name ALSO matches
    if (inName && exName && inName === exName) {
      if (inDoorNo && exDoor && inDoorNo === exDoor) {
        return {
          isDuplicate: true,
          isSibling: false,
          existingLead: ex,
          matchedReasons: [`Student Name & Door/Flat No: "${ex.doorNo}"`],
          ownerId: ex.ownerId,
          ownerName: ex.ownerName || ex.assignedTo,
          campus: ex.campus || activeBranch?.name,
        };
      }
      if (inAddress && exAddr && inAddress.length >= 6 && exAddr.length >= 6 && (inAddress === exAddr || inAddress.includes(exAddr))) {
        return {
          isDuplicate: true,
          isSibling: false,
          existingLead: ex,
          matchedReasons: [`Student Name & Street Address: "${ex.address}"`],
          ownerId: ex.ownerId,
          ownerName: ex.ownerName || ex.assignedTo,
          campus: ex.campus || activeBranch?.name,
        };
      }
    }
  }

  return { isDuplicate: false, isSibling: false };
};

// Lead Modal, Detail, QR & Quick Add States
const [isLeadModalOpen, setIsLeadModalOpen] = useState(false);
const [quickAddMode, setQuickAddMode] = useState(true); // Default to fast < 30s lead capture
const [isQrModalOpen, setIsQrModalOpen] = useState(false);
const [qrSelectedBranch, setQrSelectedBranch] = useState(null);
const [isPublicKioskOpen, setIsPublicKioskOpen] = useState(false);
const [publicKioskSuccess, setPublicKioskSuccess] = useState(false);
const [publicKioskForm, setPublicKioskForm] = useState({
  name: '',
  parentName: '',
  parentPhone: '',
  email: '',
  branchId: '',
  courseId: '',
  previousSchool: '',
  area: '',
  preferredFollowup: 'call',
  dpdpConsent: true,
});
const [isDetailOpen, setIsDetailOpen] = useState(false);
const [activeLead, setActiveLead] = useState(null);
const [isEditingLead, setIsEditingLead] = useState(false);
const [leadFormErrors, setLeadFormErrors] = useState({});
const [isAddressConfigOpen, setIsAddressConfigOpen] = useState(false);

// Leads View Mode: 'table' (Lead records) | 'activities' (Branch Activities & Supervision)
const [leadsViewMode, setLeadsViewMode] = useState('table');

// Lead Bulk CSV Import Engine
const [isImportModalOpen, setIsImportModalOpen] = useState(false);
const [importCsvText, setImportCsvText] = useState('');
const [importParsedRows, setImportParsedRows] = useState([]);
const [importSelectedTab, setImportSelectedTab] = useState('paste'); // 'paste' | 'file'
const [importFileName, setImportFileName] = useState('');

// Branch Activities Filtered for Active Branch
const activeBranchActivities = useMemo(() => {
  return branchActivities.filter(
    (act) => act.tenantId === activeTenantId && (!act.branchId || act.branchId === activeBranchId)
  );
}, [branchActivities, activeTenantId, activeBranchId]);

const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);
const [activityForm, setActivityForm] = useState({
  title: '',
  description: '',
  type: 'counseling_followup',
  statusBadge: 'Attended',
});

const emptyLeadForm = {
  name: '',
  parentName: '',
  parentPhone: '',
  email: '',
  phone: '',
  source: 'Walk-in',
  courseId: '',
  classId: '',
  groupId: '',
  assignedStaffId: '',
  assignedStaffName: '',
  status: 'Inquiry',
  priority: 'Medium',
  // Student Residential Address: Address is MANDATORY *, Remaining 7 fields are OPTIONAL
  address: '',
  area: '',
  locality: '',
  landmark: '',
  city: 'Bangalore',
  district: 'Bangalore Urban',
  state: 'Karnataka',
  pinCode: '',
  pincode: '',
  country: 'India',
  doorNo: '',
  attendAddress: '',
  attendStatus: 'Attended',
  reminderDate: '',
  reminderType: 'call',
  reminderNotes: '',
  notes: '',
};

const [leadForm, setLeadForm] = useState(emptyLeadForm);

// Available classes for selected course in lead form
const leadFormAvailableClasses = useMemo(() => {
  if (!leadForm.courseId) return activeBranchClasses;
  return tenantClasses.filter(
    (c) => c.courseId === leadForm.courseId && (c.branchId === activeBranchId || !c.branchId)
  );
}, [tenantClasses, leadForm.courseId, activeBranchId, activeBranchClasses]);

// Available groups for selected class in lead form
const leadFormAvailableGroups = useMemo(() => {
  if (!leadForm.classId) return tenantGroups;
  return tenantGroups.filter((g) => g.classId === leadForm.classId);
}, [tenantGroups, leadForm.classId]);

const handleOpenNewLead = () => {
  setIsEditingLead(false);
  const initialCourse = tenantCourses[0];
  const initialClasses = tenantClasses.filter((c) => c.courseId === initialCourse?.id);
  const initialClass = initialClasses[0] || activeBranchClasses[0] || tenantClasses[0];
  const initialGroups = tenantGroups.filter((g) => g.classId === initialClass?.id);

  setLeadForm({
    ...emptyLeadForm,
    source: isSoleOwnerMode ? 'Teacher PRV Mobile App' : 'Walk-in',
    courseId: initialCourse?.id || '',
    classId: initialClass?.id || '',
    groupId: initialGroups[0]?.id || '',
    assignedStaffId: currentUser.role !== 'super_admin' ? currentUser.id : '',
    assignedStaffName: currentUser.role !== 'super_admin' ? currentUser.name : '',
    city: activeBranch?.city || 'Bangalore',
    attendAddress: `${activeBranch?.name || 'Main Campus'} - Admissions Center`,
    attendStatus: 'Attended',
  });
  setDuplicateAlert(null);
  setLeadFormErrors({});
  setIsLeadModalOpen(true);
};

const handleOpenEditLead = (lead) => {
  setIsEditingLead(true);
  setActiveLead(lead);
  setLeadForm({
    ...lead,
    assignedStaffId: lead.ownerId || lead.assignedStaffId || '',
    assignedStaffName: lead.ownerName || lead.assignedTo || '',
    parentName: lead.parentName || '',
    parentPhone: lead.parentPhone || '',
    source: lead.source || 'Walk-in',
    courseId: lead.courseId || '',
    classId: lead.classId || '',
    groupId: lead.groupId || '',
    // All 8 Student Residential Address Fields preserved cleanly
    address: lead.address || '',
    area: lead.area || lead.locality || '',
    locality: lead.locality || lead.area || '',
    landmark: lead.landmark || '',
    city: lead.city || 'Bangalore',
    district: lead.district || 'Bangalore Urban',
    state: lead.state || 'Karnataka',
    pinCode: lead.pinCode || lead.pincode || '',
    pincode: lead.pinCode || lead.pincode || '',
    country: lead.country || 'India',
    doorNo: lead.doorNo || '',
    attendAddress: lead.attendAddress || '',
    attendStatus: lead.attendStatus || 'Attended',
    reminderDate: lead.reminderDate || '',
    reminderType: lead.reminderType || 'call',
    reminderNotes: lead.reminderNotes || '',
    notes: lead.notes || '',
  });
  setDuplicateAlert(null);
  setLeadFormErrors({});
  setIsLeadModalOpen(true);
};

// When Course changes in Lead Form, dynamically update Class and Group
const handleLeadCourseChange = (newCourseId) => {
  const matchingClasses = tenantClasses.filter((c) => c.courseId === newCourseId);
  const firstClass = matchingClasses[0] || null;
  const matchingGroups = firstClass ? tenantGroups.filter((g) => g.classId === firstClass.id) : [];

  setLeadForm({
    ...leadForm,
    courseId: newCourseId,
    classId: firstClass?.id || '',
    groupId: matchingGroups[0]?.id || '',
  });
};

// When Class changes in Lead Form, dynamically update Group
const handleLeadClassChange = (newClassId) => {
  const matchingGroups = tenantGroups.filter((g) => g.classId === newClassId);
  setLeadForm({
    ...leadForm,
    classId: newClassId,
    groupId: matchingGroups[0]?.id || '',
  });
};

const handleSaveLead = (e) => {
  if (e && e.preventDefault) e.preventDefault();
  const errors = {};

  if (!leadForm.name?.trim()) errors.name = 'Student Name is required.';
  if (!leadForm.parentName?.trim() && !quickAddMode) errors.parentName = 'Parent / Guardian Name is required.';
  if (!leadForm.parentPhone?.trim() && !leadForm.phone?.trim()) {
    errors.parentPhone = 'Parent Mobile Number is required.';
  }
  
  // In quick add mode, email and detailed address are optional for fast intake
  if (!quickAddMode && !leadForm.email?.trim()) {
    errors.email = 'Email address is required in detailed form.';
  }
  const resolvedCourseId = leadForm.courseId || (tenantCourses.length > 0 ? tenantCourses[0].id : '');
  const resolvedAddress = leadForm.address?.trim() || (quickAddMode ? `${activeBranch?.city || 'Kakinada'} Locality` : '');

  // Address validation: in fast entry mode, auto-populate campus city locality if blank
  if (!resolvedAddress) {
    errors.address = 'Primary Residential Address is a mandatory required field.';
  }

  // Optional PIN Code validation if entered
  if (leadForm.pinCode?.trim()) {
    const cleanPin = leadForm.pinCode.trim().replace(/\s+/g, '');
    if (!/^[0-9]{6}$/.test(cleanPin) && !/^[a-zA-Z0-9-]{3,10}$/.test(cleanPin)) {
      errors.pinCode = 'Please enter a valid PIN code format (e.g. 533001).';
    }
  }

  // Configurable Attend Address option: Mandatory if toggle active
  if (addressConfig.isAttendAddressMandatory && !leadForm.attendAddress?.trim()) {
    errors.attendAddress = 'Attend Address is marked as a mandatory field. Please enter attendance location.';
  }

  // Configurable Attend Status option: Mandatory if toggle active
  if (addressConfig.isAttendStatusMandatory && !leadForm.attendStatus?.trim()) {
    errors.attendStatus = 'Attend status is marked as a mandatory field. Please select candidate attendance.';
  }

  if (Object.keys(errors).length > 0) {
    setLeadFormErrors(errors);
    showToast('⚠️ Please fill in all required fields.');
    return;
  }

  // MULTI-FACTOR DUPLICATE & SMART SIBLING CHECK
  const dupCheck = checkDuplicateLead(leadForm, leads, isEditingLead ? activeLead?.id : null);
  if (dupCheck.isDuplicate) {
    setDuplicateAlert(dupCheck);
    showToast(`⚠️ DUPLICATE DETECTED! Matched existing lead owned by ${dupCheck.ownerName}.`);
    return;
  }

  const assignedCourse = tenantCourses.find((c) => c.id === resolvedCourseId);
  const assignedClass = tenantClasses.find((c) => c.id === leadForm.classId);
  const assignedGroup = tenantGroups.find((g) => g.id === leadForm.groupId);

  const normalizedAddressPayload = {
    address: resolvedAddress,
    area: leadForm.area || leadForm.locality || '',
    locality: leadForm.area || leadForm.locality || '',
    landmark: leadForm.landmark || '',
    city: leadForm.city || activeBranch?.city || 'Kakinada',
    district: leadForm.district || activeBranch?.district || 'East Godavari',
    state: leadForm.state || activeBranch?.state || 'Andhra Pradesh',
    pinCode: leadForm.pinCode || leadForm.pincode || '',
    pincode: leadForm.pinCode || leadForm.pincode || '',
    country: leadForm.country || 'India',
    doorNo: leadForm.doorNo || '',
    attendAddress: leadForm.attendAddress || `${activeBranch?.name || 'Campus'} - Admissions Center`,
    attendStatus: leadForm.attendStatus || 'Attended',
  };

  const isSiblingLink = Boolean(dupCheck.isSibling || leadForm.isSibling);
  const resolvedFamilyId = dupCheck.isSibling ? dupCheck.familyId : (leadForm.familyId || `FAM-${leadForm.parentPhone || leadForm.phone || Date.now()}`);

  if (isEditingLead && activeLead) {
    const targetStaff = users.find((u) => u.id === leadForm.assignedStaffId);
    const ownerId = targetStaff ? targetStaff.id : (leadForm.assignedStaffId ? leadForm.assignedStaffId : activeLead.ownerId);
    const ownerName = targetStaff ? targetStaff.name : (leadForm.assignedStaffName || activeLead.ownerName || 'Unassigned');

    const updated = leads.map((l) =>
      l.id === activeLead.id
        ? {
          ...l,
          ...leadForm,
          ...normalizedAddressPayload,
          ownerId,
          ownerName,
          assignedTo: ownerName,
          assignedStaffId: ownerId,
          phone: leadForm.phone || leadForm.parentPhone,
          parentPhone: leadForm.parentPhone || leadForm.phone,
          course: assignedCourse ? assignedCourse.name : l.course,
          className: assignedClass ? assignedClass.name : l.className,
          groupName: assignedGroup ? assignedGroup.name : l.groupName,
          familyId: resolvedFamilyId,
          isSibling: isSiblingLink,
          previousSchool: leadForm.previousSchool || l.previousSchool || '',
          previousMarks: leadForm.previousMarks || l.previousMarks || '',
          campaignName: leadForm.campaignName || l.campaignName || '',
        }
        : l
    );
    setLeads(updated);
    if (activeLead && activeLead.id === activeLead.id) {
      setActiveLead(updated.find((l) => l.id === activeLead.id));
    }
    showToast(`Lead "${leadForm.name}" updated successfully. Assigned to: ${ownerName}`);
  } else {
    // Sole Lead Ownership Rule:
    const targetStaff = users.find((u) => u.id === leadForm.assignedStaffId);
    const isSole = isSoleOwnerMode || currentUser.role === 'admissions_counselor' || currentUser.role === 'counselor';
    const ownerId = targetStaff ? targetStaff.id : (isSole ? currentUser.id : null);
    const ownerName = targetStaff ? targetStaff.name : (isSole ? currentUser.name : 'Unassigned');

    const newLead = {
      ...leadForm,
      courseId: resolvedCourseId,
      ...normalizedAddressPayload,
      id: generateLeadId(),
      tenantId: activeTenantId,
      orgId: activeOrg?.id || 'org-101',
      branchId: leadForm.branchId || activeBranchId,
      campus: activeBranch?.name || 'Kakinada Main Campus',
      branchName: activeBranch?.name || 'Kakinada Main Campus',
      phone: leadForm.phone || leadForm.parentPhone,
      parentPhone: leadForm.parentPhone || leadForm.phone,
      parentName: leadForm.parentName?.trim() || `Parent of ${leadForm.name}`,
      email: leadForm.email?.trim() || `student.${Date.now().toString().slice(-4)}@pragati.in`,
      course: assignedCourse?.name || 'General Course',
      className: assignedClass?.name || 'General Class',
      groupName: assignedGroup?.name || 'Standard Batch',
      createdAt: new Date().toISOString().split('T')[0],
      ownerId,
      ownerName,
      assignedTo: ownerName,
      assignedStaffId: ownerId,
      source: leadForm.source || (isSoleOwnerMode ? 'Teacher PRV Mobile App' : 'Walk-in'),
      familyId: resolvedFamilyId,
      isSibling: isSiblingLink,
      siblingOfLeadId: dupCheck.isSibling ? dupCheck.existingLead?.id : (leadForm.siblingOfLeadId || ''),
      previousSchool: leadForm.previousSchool || '',
      previousMarks: leadForm.previousMarks || '',
      campaignName: leadForm.campaignName || '',
      dpdpConsent: leadForm.dpdpConsent ?? true,
      stageHistory: [
        {
          stage: leadForm.status || 'New',
          timestamp: new Date().toISOString(),
          changedBy: currentUser.name,
          note: isSiblingLink ? `Lead registered & linked as Sibling to ${dupCheck.siblingName || 'existing student'}` : 'Lead created',
        },
      ],
      communicationLogs: [
        {
          id: `log-${Date.now()}`,
          type: 'system',
          content: isSiblingLink
            ? `Lead created by ${currentUser.name} and linked as Sibling to student "${dupCheck.siblingName}" (Family ID: ${resolvedFamilyId}). Sibling concession eligible.`
            : `Lead created by ${currentUser.name} and assigned to ${ownerName} as Sole Owner (${leadForm.source || (isSoleOwnerMode ? 'Teacher PRV Mobile App' : 'Walk-in')}).`,
          timestamp: new Date().toISOString(),
          staffName: currentUser.name,
        },
      ],
    };
    setLeads([newLead, ...leads]);
    showToast(isSiblingLink ? `✅ Lead registered for "${leadForm.name}" & linked as Sibling to ${dupCheck.siblingName}!` : `✅ New lead created for "${leadForm.name}". Assigned to: ${ownerName}.`);
  }

  setDuplicateAlert(null);
  setIsLeadModalOpen(false);
};

const handleQuickAssignLead = (leadId, targetStaffId) => {
  const targetUser = users.find((u) => u.id === targetStaffId);
  const newOwnerName = targetUser ? targetUser.name : 'Unassigned';
  const newOwnerId = targetUser ? targetUser.id : null;

  const updated = leads.map((l) => {
    if (l.id === leadId) {
      const newLog = {
        id: `log-${Date.now()}`,
        type: 'system',
        content: targetUser
          ? `Lead assigned to ${targetUser.name} (${ROLE_DEFINITIONS[targetUser.role]?.label || targetUser.role}) by ${currentUser.name}.`
          : `Lead unassigned by ${currentUser.name}.`,
        timestamp: new Date().toISOString(),
        staffName: currentUser.name,
      };
      return {
        ...l,
        ownerId: newOwnerId,
        ownerName: newOwnerName,
        assignedTo: newOwnerName,
        assignedStaffId: newOwnerId,
        communicationLogs: [newLog, ...(l.communicationLogs || [])],
      };
    }
    return l;
  });

  setLeads(updated);
  if (activeLead && activeLead.id === leadId) {
    setActiveLead((prev) => ({
      ...prev,
      ownerId: newOwnerId,
      ownerName: newOwnerName,
      assignedTo: newOwnerName,
      assignedStaffId: newOwnerId,
    }));
  }
  showToast(targetUser ? `✅ Lead assigned to ${targetUser.name} (${ROLE_DEFINITIONS[targetUser.role]?.label || targetUser.role}).` : 'Lead set to unassigned.');
};

const handleDeleteLead = (id, name) => {
  if (window.confirm(`Are you sure you want to delete lead for ${name}?`)) {
    setLeads(leads.filter((l) => l.id !== id));
    showToast(`Lead "${name}" deleted.`);
  }
};

const handleCopyAddress = (lead) => {
  const parts = [
    lead.doorNo ? `Door/Flat: ${lead.doorNo}` : null,
    lead.address ? `Residential Address (Mandatory): ${lead.address}` : null,
    lead.locality ? `Area/Locality (Optional): ${lead.locality}` : null,
    lead.landmark ? `Landmark (Optional): ${lead.landmark}` : null,
    lead.attendAddress ? `Attend Address: ${lead.attendAddress}` : null,
    lead.attendStatus ? `Attend Status: ${lead.attendStatus}` : null,
    [lead.city, lead.state, lead.pincode].filter(Boolean).join(', '),
  ].filter(Boolean);

  navigator.clipboard.writeText(parts.join('\n'));
  showToast(`Copied address details for ${lead.name} to clipboard.`);
};

// ----------------------------------------------------
// Direct Phone & Messaging Engagement (Call, SMS, WhatsApp)
// ----------------------------------------------------
const handleOpenWhatsApp = (lead) => {
  setWhatsAppTargetLead(lead);
  setWhatsAppTemplateId('intro');
  const pName = lead.parentName || 'Parent / Guardian';
  const sName = lead.name;
  const cName = lead.course || 'academic program';
  const bName = activeBranch?.name || 'Main Campus';
  setWhatsAppCustomText(
    `Hello ${pName}, greetings from ${activeTenant?.name || 'CampusConnect'} (${bName}). We received your inquiry regarding admission for ${sName} in ${cName}. We would be delighted to schedule a campus tour or discuss our curriculum and scholarship opportunities. Please let us know a convenient time to connect!`
  );
  setIsWhatsAppModalOpen(true);
};

const handleSelectWhatsAppTemplate = (templateKey) => {
  setWhatsAppTemplateId(templateKey);
  const pName = whatsAppTargetLead?.parentName || 'Parent / Guardian';
  const sName = whatsAppTargetLead?.name || 'the student';
  const cName = whatsAppTargetLead?.course || 'our program';
  const bName = activeBranch?.name || 'Main Campus';

  if (templateKey === 'intro') {
    setWhatsAppCustomText(
      `Hello ${pName}, greetings from ${activeTenant?.name || 'CampusConnect'} (${bName}). We received your inquiry regarding admission for ${sName} in ${cName}. We would be delighted to schedule a campus tour or discuss our curriculum and scholarship opportunities. Please let us know a convenient time to connect!`
    );
  } else if (templateKey === 'visit') {
    setWhatsAppCustomText(
      `Dear ${pName}, we cordially invite you and ${sName} to visit our ${bName} campus this week for an interactive counseling session and lab tour. You will get to meet our faculty and explore our facilities. Would tomorrow 11:00 AM work for you?`
    );
  } else if (templateKey === 'fee_scholarship') {
    setWhatsAppCustomText(
      `Dear ${pName}, regarding your inquiry for ${sName} in ${cName}: We have attractive merit-based scholarships up to 40% and flexible term-wise fee installment options. Would you like us to share the detailed fee breakdown over WhatsApp or email?`
    );
  } else if (templateKey === 'docs') {
    setWhatsAppCustomText(
      `Dear ${pName}, reminder regarding admission processing for ${sName}: Kindly share copies of the previous mark sheet and ID proof to confirm seat provisional reservation for the 2026-2027 academic session.`
    );
  }
};

const handleSendWhatsApp = () => {
  if (!whatsAppTargetLead) return;
  const phone = whatsAppTargetLead.parentPhone || whatsAppTargetLead.phone;
  if (!phone) {
    showToast('⚠️ No phone number available for this contact.');
    return;
  }
  const cleanNum = phone.replace(/[^0-9]/g, '');
  const fullNum = cleanNum.length === 10 ? `91${cleanNum}` : cleanNum;
  const url = `https://wa.me/${fullNum}?text=${encodeURIComponent(whatsAppCustomText)}`;
  window.open(url, '_blank');

  // Append to communication timeline
  const newLog = {
    id: `log-${Date.now()}`,
    type: 'whatsapp',
    content: whatsAppCustomText,
    timestamp: new Date().toISOString(),
    staffName: currentUser.name,
  };

  setLeads(
    leads.map((l) =>
      l.id === whatsAppTargetLead.id
        ? {
          ...l,
          communicationLogs: [newLog, ...(l.communicationLogs || [])],
        }
        : l
    )
  );

  showToast(`🟢 WhatsApp conversation initiated with ${whatsAppTargetLead.parentName || whatsAppTargetLead.name} and logged.`);
  setIsWhatsAppModalOpen(false);
};

const handleOpenCall = (lead) => {
  setCallTargetLead(lead);
  setCallOutcome('Connected - Parent Interested');
  setCallNote('');
  setIsCallLogModalOpen(true);

  const phone = lead.parentPhone || lead.phone;
  if (phone) {
    window.location.href = `tel:${phone.replace(/[^0-9+]/g, '')}`;
  }
};

const handleSaveCallLog = () => {
  if (!callTargetLead) return;
  const newLog = {
    id: `log-${Date.now()}`,
    type: 'call',
    outcome: callOutcome,
    content: callNote || `Call completed with parent. Outcome: ${callOutcome}`,
    timestamp: new Date().toISOString(),
    staffName: currentUser.name,
  };

  setLeads(
    leads.map((l) =>
      l.id === callTargetLead.id
        ? {
          ...l,
          communicationLogs: [newLog, ...(l.communicationLogs || [])],
        }
        : l
    )
  );

  showToast(`📞 Call record logged for ${callTargetLead.name}.`);
  setIsCallLogModalOpen(false);
};

const handleOpenSMS = (lead) => {
  const phone = lead.parentPhone || lead.phone;
  if (!phone) {
    showToast('⚠️ No phone number available.');
    return;
  }
  const body = `Hello ${lead.parentName || 'Parent'}, thank you for contacting ${activeTenant?.name || 'CampusConnect'}. Regarding admission for ${lead.name}, please contact us at +91 80 4123 4567.`;
  window.location.href = `sms:${phone.replace(/[^0-9+]/g, '')}?body=${encodeURIComponent(body)}`;

  const newLog = {
    id: `log-${Date.now()}`,
    type: 'sms',
    content: `SMS sent: "${body}"`,
    timestamp: new Date().toISOString(),
    staffName: currentUser.name,
  };

  setLeads(
    leads.map((l) =>
      l.id === lead.id
        ? {
          ...l,
          communicationLogs: [newLog, ...(l.communicationLogs || [])],
        }
        : l
    )
  );

  showToast(`💬 SMS initiated to ${phone}.`);
};

// ----------------------------------------------------
// Follow-up & Parent Request Scheduler (Door Visit, Call, Campus Visit)
// ----------------------------------------------------
const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
const [scheduleTargetLead, setScheduleTargetLead] = useState(null);
const [scheduleForm, setScheduleForm] = useState({
  date: '',
  type: 'call', // 'call' | 'door_visit' | 'campus_visit' | 'reminder'
  notes: '',
});

const getReminderMeta = (lead) => {
  if (!lead?.reminderDate) return null;
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const dateStr = lead.reminderDate.split('T')[0];
  const timeStr = lead.reminderDate.includes('T') ? lead.reminderDate.split('T')[1].slice(0, 5) : '';
  const typeIcons = {
    door_visit: '🏠 Door Visit',
    call: '📞 Call',
    campus_visit: '🏫 Campus Visit',
    reminder: '⏰ Reminder',
  };
  const typeLabel = typeIcons[lead.reminderType] || '🗓️ Reminder';
  if (dateStr < todayStr) {
    return { status: 'overdue', label: `⚠️ ${typeLabel} Overdue (${dateStr})`, color: '#dc2626', bg: '#fee2e2' };
  }
  if (dateStr === todayStr) {
    return { status: 'today', label: `🔔 ${typeLabel} Due Today ${timeStr ? `@ ${timeStr}` : ''}`, color: '#b45309', bg: '#fef3c7' };
  }
  return { status: 'upcoming', label: `📅 ${typeLabel}: ${dateStr} ${timeStr ? `@ ${timeStr}` : ''}`, color: '#0369a1', bg: '#e0f2fe' };
};

const handleOpenSchedule = (lead) => {
  setScheduleTargetLead(lead);
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const defaultDate = lead.reminderDate || `${tomorrow.toISOString().split('T')[0]}T10:00`;
  setScheduleForm({
    date: defaultDate,
    type: lead.reminderType || 'call',
    notes: lead.reminderNotes || '',
  });
  setIsScheduleModalOpen(true);
};

const handleSaveSchedule = (e) => {
  if (e) e.preventDefault();
  if (!scheduleTargetLead) return;
  if (!scheduleForm.date) {
    showToast('⚠️ Please select a reminder date.');
    return;
  }
  const typeNames = {
    call: 'Follow-up Call',
    door_visit: 'Door Visit / Home Visit',
    campus_visit: 'Campus Visit & Tour',
    reminder: 'General Reminder',
  };
  const newLog = {
    id: `log-${Date.now()}`,
    type: scheduleForm.type,
    timestamp: new Date().toISOString(),
    content: `Scheduled ${typeNames[scheduleForm.type] || 'Follow-up'} for ${scheduleForm.date.replace('T', ' ')}. Note: ${scheduleForm.notes || 'None'}`,
    staffName: currentUser.name,
    outcome: 'Scheduled',
  };
  const updated = leads.map((l) => {
    if (l.id === scheduleTargetLead.id) {
      return {
        ...l,
        reminderDate: scheduleForm.date,
        reminderType: scheduleForm.type,
        reminderNotes: scheduleForm.notes,
        communicationLogs: [newLog, ...(l.communicationLogs || [])],
      };
    }
    return l;
  });
  setLeads(updated);
  if (activeLead && activeLead.id === scheduleTargetLead.id) {
    setActiveLead(updated.find((l) => l.id === activeLead.id));
  }
  showToast(`✅ ${typeNames[scheduleForm.type]} scheduled for ${scheduleTargetLead.name}`);
  setIsScheduleModalOpen(false);
};

const handleClearReminder = (leadId) => {
  const updated = leads.map((l) => (l.id === leadId ? { ...l, reminderDate: '', reminderNotes: '' } : l));
  setLeads(updated);
  if (activeLead && activeLead.id === leadId) {
    setActiveLead((prev) => ({ ...prev, reminderDate: '', reminderNotes: '' }));
  }
  showToast('Reminder marked complete.');
};

// ----------------------------------------------------
// Drop of Leads Handlers (Configurable Reasons)
// ----------------------------------------------------
const handleOpenDropModal = (lead) => {
  setLeadToDrop(lead);
  setDropForm({
    reasonCode: dropReasons[0]?.name || 'Not Interested',
    remarks: '',
  });
  setIsDropModalOpen(true);
};

const handleConfirmDrop = () => {
  if (!leadToDrop) return;
  const selectedReasonObj = dropReasons.find((r) => r.name === dropForm.reasonCode || r.code === dropForm.reasonCode);
  const reasonName = selectedReasonObj ? selectedReasonObj.name : dropForm.reasonCode;

  const newLog = {
    id: `log-${Date.now()}`,
    type: 'drop',
    content: `Lead marked as Dropped / Lost. Reason: "${reasonName}". Remarks: "${dropForm.remarks || 'None'}"`,
    timestamp: new Date().toISOString(),
    staffName: currentUser.name,
  };

  setLeads(
    leads.map((l) =>
      l.id === leadToDrop.id
        ? {
          ...l,
          status: 'Lost',
          dropReason: reasonName,
          dropRemarks: dropForm.remarks,
          droppedAt: new Date().toISOString(),
          droppedBy: currentUser.name,
          communicationLogs: [newLog, ...(l.communicationLogs || [])],
        }
        : l
    )
  );

  showToast(`❌ Lead "${leadToDrop.name}" marked as Dropped (${reasonName}).`);
  setIsDropModalOpen(false);
};

const handleSaveNewDropReason = (e) => {
  e.preventDefault();
  if (!newDropReason.name?.trim()) {
    showToast('⚠️ Drop reason name is required.');
    return;
  }

  const code = newDropReason.name.toUpperCase().replace(/[^A-Z0-9]/g, '_');
  const newReason = {
    id: `dr-${Date.now().toString().slice(-4)}`,
    code,
    name: newDropReason.name.trim(),
    category: newDropReason.category || 'General',
    description: newDropReason.description.trim() || 'Custom drop reason added by Tenant Admin.',
  };

  setDropReasons([...dropReasons, newReason]);
  setNewDropReason({ name: '', category: 'Financial', description: '' });
  showToast(`✅ Custom drop reason "${newReason.name}" added to tenant configuration.`);
};

const handleDeleteDropReason = (id, name) => {
  if (dropReasons.length <= 1) {
    showToast('⚠️ At least one drop reason must remain configured.');
    return;
  }
  if (window.confirm(`Delete drop reason "${name}"?`)) {
    setDropReasons(dropReasons.filter((r) => r.id !== id));
    showToast(`Drop reason "${name}" deleted.`);
  }
};

// ----------------------------------------------------
// Manual Inbound Lead Area Assignment Handlers
// ----------------------------------------------------
const handleOpenAssignModal = (lead) => {
  setSelectedInboundLead(lead);
  // Suggest staff matching this lead's area or branch
  const matchedStaff = tenantStaffMembers.find(
    (u) =>
      u.role !== 'super_admin' &&
      u.assignedBranchIds?.includes(lead.branchId || activeBranchId)
  ) || tenantStaffMembers.find((u) => u.role !== 'super_admin');
  setTargetAssigneeId(matchedStaff?.id || tenantStaffMembers[0]?.id || '');
  setIsAssignModalOpen(true);
};

const handleConfirmAssign = () => {
  if (!selectedInboundLead || !targetAssigneeId) return;
  const targetUser = users.find((u) => u.id === targetAssigneeId);
  if (!targetUser) return;

  const newLog = {
    id: `log-${Date.now()}`,
    type: 'assignment',
    content: `Lead manually assigned by area (${selectedInboundLead.locality || 'General'}) to ${targetUser.name} (${ROLE_DEFINITIONS[targetUser.role]?.label || targetUser.role}) as Sole Owner.`,
    timestamp: new Date().toISOString(),
    staffName: currentUser.name,
  };

  setLeads(
    leads.map((l) =>
      l.id === selectedInboundLead.id
        ? {
          ...l,
          ownerId: targetUser.id,
          ownerName: targetUser.name,
          assignedTo: targetUser.name,
          communicationLogs: [newLog, ...(l.communicationLogs || [])],
        }
        : l
    )
  );

  showToast(`✅ Assigned lead "${selectedInboundLead.name}" to ${targetUser.name} as Sole Owner.`);
  setIsAssignModalOpen(false);
};

const handleBulkAssignByArea = (areaName, assigneeUserId) => {
  if (!assigneeUserId) return;
  const targetUser = users.find((u) => u.id === assigneeUserId);
  if (!targetUser) return;

  let count = 0;
  const updated = leads.map((l) => {
    if ((!l.ownerId || l.assignedTo === 'Unassigned') && l.status !== 'Lost' && (l.locality || '').toLowerCase() === areaName.toLowerCase()) {
      count++;
      const newLog = {
        id: `log-${Date.now()}-${l.id}`,
        type: 'assignment',
        content: `Bulk area assignment for "${areaName}" to ${targetUser.name} as Sole Owner.`,
        timestamp: new Date().toISOString(),
        staffName: currentUser.name,
      };
      return {
        ...l,
        ownerId: targetUser.id,
        ownerName: targetUser.name,
        assignedTo: targetUser.name,
        communicationLogs: [newLog, ...(l.communicationLogs || [])],
      };
    }
    return l;
  });

  setLeads(updated);
  showToast(`✅ Assigned all ${count} unassigned leads in area "${areaName}" to ${targetUser.name}.`);
};

// CSV Parsing Engine for Student Lead Bulk Import (with 8-Field Address Structure & Duplicate Detection)
const parseCSV = (csvText) => {
  if (!csvText || !csvText.trim()) return [];
  const lines = csvText.trim().split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];

  const parseLine = (line) => {
    const result = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"' || char === "'") {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current.trim());
    return result;
  };

  const headers = parseLine(lines[0]).map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ''));
  const rows = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseLine(lines[i]);
    if (values.length === 0 || (values.length === 1 && !values[0])) continue;

    const rowObj = {};
    headers.forEach((h, idx) => {
      rowObj[h] = values[idx] || '';
    });

    const name = rowObj.name || rowObj.studentname || rowObj.fullname || values[0] || '';
    const parentName = rowObj.parentname || rowObj.parent || rowObj.fathername || rowObj.mothername || values[1] || '';
    const parentPhone = rowObj.parentphone || rowObj.parentmobile || values[2] || '';
    const email = rowObj.email || rowObj.emailaddress || values[3] || '';
    const phone = rowObj.phone || rowObj.phonenumber || rowObj.mobile || parentPhone || values[4] || '';
    const courseName = rowObj.course || rowObj.program || rowObj.coursename || values[5] || '';
    const className = rowObj.class || rowObj.batch || rowObj.classname || values[6] || '';
    const groupName = rowObj.group || rowObj.section || rowObj.groupname || values[7] || '';

    // Module 1: 8 Address Fields mapping with backward compatibility
    const address = rowObj.address || rowObj.street || rowObj.residentialaddress || rowObj.streetaddress || values[8] || '';
    const area = rowObj.area || rowObj.locality || rowObj.colony || rowObj.suburb || values[9] || '';
    const landmark = rowObj.landmark || rowObj.identifiablelandmark || values[10] || '';
    const city = rowObj.city || rowObj.town || rowObj.citytown || values[11] || activeBranch?.city || 'Bangalore';
    const district = rowObj.district || values[12] || 'Bangalore Urban';
    const state = rowObj.state || rowObj.province || values[13] || 'Karnataka';
    const pinCode = rowObj.pincode || rowObj.pin || rowObj.postalcode || rowObj.zip || values[14] || '';
    const country = rowObj.country || rowObj.nation || values[15] || 'India';

    // Backward compatible extra columns
    const doorNo = rowObj.doorno || rowObj.door || rowObj.flat || rowObj.flatno || '';
    const attendAddress = rowObj.attendaddress || rowObj.attendanceaddress || '';
    const attendStatus = rowObj.attendstatus || rowObj.attend || rowObj.attendance || 'Attended';

    const errors = [];
    if (!name.trim()) errors.push('Student Name is required');
    if (!phone.trim() && !parentPhone.trim()) errors.push('Parent Mobile is required');
    const effectiveEmail = email.trim() || `student.${(phone || parentPhone || '').replace(/[^0-9]/g, '').slice(-6)}@pragati.in`;

    // Requirement: Address is strictly MANDATORY (*)
    if (!address.trim()) {
      errors.push('Missing mandatory Address');
    }

    // Optional PIN Code validation if provided
    if (pinCode.trim()) {
      const cleanPin = pinCode.trim().replace(/\s+/g, '');
      if (!/^[0-9]{6}$/.test(cleanPin) && !/^[a-zA-Z0-9-]{3,10}$/.test(cleanPin)) {
        errors.push(`Invalid PIN Code format "${pinCode}"`);
      }
    }

    // Attend Address mandatory check if toggle is enabled
    if (addressConfig.isAttendAddressMandatory && !attendAddress.trim() && !address.trim()) {
      errors.push('Attend Address is marked mandatory');
    }

    // Duplicate & Smart Sibling check against existing leads
    const candidateDup = checkDuplicateLead(
      { name, parentName, phone, parentPhone, address, doorNo },
      leads
    );
    let isRowSibling = false;
    let siblingNotice = '';
    if (candidateDup.isDuplicate) {
      errors.push(`Duplicate: Matches ${candidateDup.matchedReasons.join(', ')} (Owner: ${candidateDup.ownerName})`);
    } else if (candidateDup.isSibling) {
      isRowSibling = true;
      siblingNotice = `👨‍👩‍👧 Sibling of ${candidateDup.siblingName} (${candidateDup.siblingCourse})`;
    }

    rows.push({
      rawIndex: i + 1,
      name,
      parentName: parentName || `Parent of ${name}`,
      parentPhone: parentPhone || phone,
      email: effectiveEmail,
      phone: phone || parentPhone,
      courseName,
      className,
      groupName,
      address,
      area,
      locality: area,
      landmark,
      city,
      district,
      state,
      pinCode,
      pincode: pinCode,
      country,
      doorNo,
      attendAddress,
      attendStatus,
      isSibling: isRowSibling,
      siblingNotice,
      familyId: candidateDup.familyId,
      errors,
      isValid: errors.length === 0,
    });
  }

  return rows;
};

const handleImportCsvChange = (text) => {
  setImportCsvText(text);
  const parsed = parseCSV(text);
  setImportParsedRows(parsed);
};

const handleFileUpload = (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  setImportFileName(file.name);
  const reader = new FileReader();
  reader.onload = (event) => {
    const content = event.target?.result;
    if (typeof content === 'string') {
      setImportCsvText(content);
      const parsed = parseCSV(content);
      setImportParsedRows(parsed);
    }
  };
  reader.readAsText(file);
};

// Downloadable CSV template containing all 8 Student Residential Address columns
const handleDownloadSampleCSV = () => {
  const sample =
    `Name,ParentName,ParentPhone,Email,Phone,Course,Class,Group,Address,Area,Landmark,City,District,State,PIN Code,Country,DoorNo,AttendAddress,AttendStatus
Aarav Sharma,Sunil Sharma,+91 98765 11111,aarav.sample@example.com,+91 98765 11111,B.Tech Computer Science & Engineering,B.Tech CSE - 2026 Batch (Year 1),Section A (Morning AI Track),"14/B, 3rd Cross, 5th Block",Koramangala,Opp. Forum Mall,Bangalore,Bangalore Urban,Karnataka,560034,India,Flat 14/B,"North Metro Campus - Room 101",Attended
Meera Iyer,Venkatesh Iyer,+91 98765 22222,meera.sample@example.com,+91 98765 22222,B.Sc Data Science & Artificial Intelligence,B.Sc Data Science - 2026 Batch,Group G1 (Predictive Analytics Focus),"Flat 204, Green Heights",Indiranagar,Near Metro Station,Bangalore,Bangalore Urban,Karnataka,560038,India,Flat 204,"South Tech Park Campus - Desk 4",Attended
Karan Verma,Rajesh Verma,+91 98765 33333,karan.sample@example.com,+91 98765 33333,B.Tech Mechanical & Robotics Engineering,B.Tech Mechanical - 2026 Batch (Year 1),Section A1 (Bosch Industry Cohort),"Plot 45, Science Park Road",HSR Layout,Behind BDA Complex,Bangalore,Bangalore Urban,Karnataka,560102,India,Plot 45,"North Metro Campus - Robotics Lab",Scheduled`;

  const blob = new Blob([sample], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'campus_connect_student_import_template.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  showToast('Downloaded student import CSV template with all 8 address fields.');
};

// Download Error Report for failed rows
const handleDownloadErrorReport = () => {
  const failedRows = importParsedRows.filter((r) => !r.isValid);
  if (failedRows.length === 0) {
    showToast('No invalid rows detected in current import.');
    return;
  }

  const headers = ['RowNumber', 'StudentName', 'Email', 'ProvidedAddress', 'ValidationErrors', 'Status'];
  const csvLines = [headers.join(',')];

  failedRows.forEach((r) => {
    const row = [
      r.rawIndex,
      `"${(r.name || '').replace(/"/g, '""')}"`,
      `"${(r.email || '').replace(/"/g, '""')}"`,
      `"${(r.address || '').replace(/"/g, '""')}"`,
      `"${r.errors.join('; ').replace(/"/g, '""')}"`,
      'REJECTED',
    ];
    csvLines.push(row.join(','));
  });

  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `student_import_error_report_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  showToast(`Downloaded error report for ${failedRows.length} invalid rows.`);
};

const handleLoadDemoCSV = () => {
  const sampleText =
    `Name,ParentName,ParentPhone,Email,Phone,Course,Class,Group,Address,Area,Landmark,City,District,State,PIN Code,Country
Aditya Nair,Prakash Nair,+91 98765 44444,aditya.nair@sample.io,+91 98765 44444,B.Tech Computer Science & Engineering,B.Tech CSE - 2026 Batch (Year 1),Section A (Morning AI Track),"42, Palm Avenue, 2nd Main",Jayanagar,Near City Library,Bangalore,Bangalore Urban,Karnataka,560011,India
Divya Menon,Sreedharan Menon,+91 98765 55555,divya.m@sample.io,+91 98765 55555,B.Sc Data Science & Artificial Intelligence,B.Sc Data Science - 2026 Batch,Group G1 (Predictive Analytics Focus),"Villa 8, Orchid Woods",Whitefield,Opp. ITPL,Bangalore,Bangalore Urban,Karnataka,560066,India
Suresh Babu,Gopala Babu,+91 98765 66666,suresh.b@sample.io,+91 98765 66666,B.Tech Mechanical & Robotics Engineering,B.Tech Mechanical - 2026 Batch (Year 1),Section A1 (Bosch Industry Cohort),"12/1, Ring Road Industrial Area",Peenya,Near Toll Gate,Bangalore,Bangalore Urban,Karnataka,560058,India
Missing Address Test,Unknown Parent,+91 98765 77777,noaddress@sample.io,+91 98765 77777,B.Tech Computer Science & Engineering,B.Tech CSE - 2026 Batch (Year 1),Section A (Morning AI Track),"",Koramangala,Opp. Mall,Bangalore,Bangalore Urban,Karnataka,560034,India`;

  setImportCsvText(sampleText);
  const parsed = parseCSV(sampleText);
  setImportParsedRows(parsed);
  showToast('Loaded demo CSV (3 valid leads with all 8 address fields + 1 invalid row missing mandatory Address).');
};

// Backward compatibility test: Older template without new address columns
const handleLoadOlderTemplateCSV = () => {
  const olderText =
    `Name,ParentName,ParentPhone,Email,Phone,Course,Class,Group,Address,DoorNo,Area,Landmark
Rahul Dravid,Sharad Dravid,+91 98765 88888,rahul.d@sample.io,+91 98765 88888,B.Tech Computer Science & Engineering,B.Tech CSE - 2026 Batch (Year 1),Section A (Morning AI Track),"55, Cricket Stadium Road",No. 55,Indiranagar,Near Stadium
Sneha Reddy,Venkat Reddy,+91 98765 99999,sneha.r@sample.io,+91 98765 99999,B.Sc Data Science & Artificial Intelligence,B.Sc Data Science - 2026 Batch,Group G1 (Predictive Analytics Focus),"89, IT Park Main Road",Flat 401,Whitefield,Opp. Metro Station`;

  setImportCsvText(olderText);
  const parsed = parseCSV(olderText);
  setImportParsedRows(parsed);
  showToast('Loaded older CSV format. Backward compatibility verified: records processed without errors.');
};

const handleExecuteImport = () => {
  const validRows = importParsedRows.filter((r) => r.isValid);
  if (validRows.length === 0) {
    showToast('⚠️ No valid leads to import. Please ensure the mandatory Address is entered.');
    return;
  }

  const newLeads = validRows.map((r) => {
    const matchedCourse = tenantCourses.find(
      (c) => c.name.toLowerCase() === r.courseName?.toLowerCase() || c.code?.toLowerCase() === r.courseName?.toLowerCase()
    ) || tenantCourses[0];

    const matchedClass = tenantClasses.find(
      (c) => c.name.toLowerCase() === r.className?.toLowerCase() || c.code?.toLowerCase() === r.className?.toLowerCase()
    ) || tenantClasses.filter((c) => c.courseId === matchedCourse?.id)[0] || tenantClasses[0];

    const matchedGroup = tenantGroups.find(
      (g) => g.name.toLowerCase() === r.groupName?.toLowerCase() || g.code?.toLowerCase() === r.groupName?.toLowerCase()
    ) || tenantGroups.filter((g) => g.classId === matchedClass?.id)[0] || tenantGroups[0];

    return {
      id: generateLeadId(),
      tenantId: activeTenantId,
      orgId: activeOrg?.id || 'org-101',
      branchId: activeBranchId,
      campus: activeBranch?.name,
      name: r.name,
      parentName: r.parentName || 'Parent / Guardian',
      parentPhone: r.parentPhone || r.phone,
      email: r.email,
      phone: r.phone || r.parentPhone,
      status: 'Inquiry',
      priority: 'Medium',
      courseId: matchedCourse?.id || '',
      classId: matchedClass?.id || '',
      groupId: matchedGroup?.id || '',
      course: matchedCourse?.name || r.courseName || 'General Program',
      className: matchedClass?.name || r.className || 'Batch 2026',
      groupName: matchedGroup?.name || r.groupName || 'Section A',
      // All 8 Student Residential Address Fields
      address: r.address, // Mandatory
      area: r.area || r.locality || '',
      locality: r.area || r.locality || '',
      landmark: r.landmark || '',
      city: r.city || activeBranch?.city || 'Bangalore',
      district: r.district || 'Bangalore Urban',
      state: r.state || 'Karnataka',
      pinCode: r.pinCode || r.pincode || '',
      pincode: r.pinCode || r.pincode || '',
      country: r.country || 'India',
      doorNo: r.doorNo || '',
      attendAddress: r.attendAddress || `${activeBranch?.name} - Admissions Reception`,
      attendStatus: r.attendStatus || 'Attended',
      notes: `Imported via Bulk CSV on ${new Date().toISOString().split('T')[0]}. Area: ${r.area || r.locality || 'General'}. Pending manual area assignment.`,
      createdAt: new Date().toISOString().split('T')[0],
      source: 'Bulk File Upload',
      ownerId: null, // Unassigned: added manually per area of the lead
      ownerName: 'Unassigned',
      assignedTo: 'Unassigned',
      communicationLogs: [
        {
          id: `log-${Date.now()}-${r.rawIndex}`,
          type: 'system',
          content: `Imported via Bulk File Upload with full residential address. Area: "${r.area || r.locality || 'General Area'}". Pending manual allocation.`,
          timestamp: new Date().toISOString(),
          staffName: currentUser.name,
        },
      ],
    };
  });

  setLeads([...newLeads, ...leads]);
  showToast(`✅ Successfully imported ${validRows.length} student leads into ${activeBranch?.name}!`);
  setIsImportModalOpen(false);
  setImportCsvText('');
  setImportParsedRows([]);
};

const handleSaveActivity = (e) => {
  e.preventDefault();
  if (!activityForm.title?.trim()) {
    showToast('⚠️ Activity Title is required.');
    return;
  }
  const newAct = {
    id: `act-${Date.now().toString().slice(-4)}`,
    tenantId: activeTenantId,
    branchId: activeBranchId,
    ...activityForm,
    user: currentUser.name,
    timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
  };
  setBranchActivities([newAct, ...branchActivities]);
  showToast(`New activity logged for branch "${activeBranch?.name}".`);
  setIsActivityModalOpen(false);
  setActivityForm({ title: '', description: '', type: 'counseling_followup', statusBadge: 'Attended' });
};

// ----------------------------------------------------
// 7. Academic Customization Modals (Courses, Classes, Groups)
// ----------------------------------------------------
// Course Modal
const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
const [isEditingCourse, setIsEditingCourse] = useState(false);
const [activeCourseObj, setActiveCourseObj] = useState(null);
const [courseForm, setCourseForm] = useState({
  name: '',
  code: '',
  department: '',
  degreeLevel: 'School',
  customDegreeLevel: '',
  duration: '4 Years',
  description: '',
});

const handleOpenAddCourse = () => {
  setIsEditingCourse(false);
  setCourseForm({
    name: '',
    code: '',
    department: '',
    degreeLevel: 'School',
    customDegreeLevel: '',
    duration: '4 Years',
    description: '',
  });
  setIsCourseModalOpen(true);
};

const handleOpenEditCourse = (crs) => {
  setIsEditingCourse(true);
  setActiveCourseObj(crs);
  const standardLevels = ['School', 'Junior College', 'Degree College', 'Engineering', 'College of Education'];
  const isStandard = standardLevels.includes(crs.degreeLevel);
  setCourseForm({
    ...crs,
    degreeLevel: isStandard ? crs.degreeLevel : 'Others',
    customDegreeLevel: isStandard ? '' : (crs.degreeLevel || ''),
  });
  setIsCourseModalOpen(true);
};

const handleSaveCourse = (e) => {
  e.preventDefault();
  if (!courseForm.name?.trim() || !courseForm.code?.trim()) {
    showToast('⚠️ Course Name and Code are required.');
    return;
  }
  if (courseForm.degreeLevel === 'Others' && !courseForm.customDegreeLevel?.trim()) {
    showToast('⚠️ Please specify the manual academic level.');
    return;
  }

  const finalDegreeLevel = courseForm.degreeLevel === 'Others'
    ? courseForm.customDegreeLevel.trim()
    : courseForm.degreeLevel;

  const coursePayload = {
    ...courseForm,
    degreeLevel: finalDegreeLevel,
  };
  delete coursePayload.customDegreeLevel;

  if (isEditingCourse && activeCourseObj) {
    setCourses(
      courses.map((c) => (c.id === activeCourseObj.id ? { ...c, ...coursePayload } : c))
    );
    showToast(`Course "${courseForm.name}" updated.`);
  } else {
    const newCourse = {
      ...coursePayload,
      id: generateCourseId(),
      tenantId: activeTenantId,
    };
    setCourses([...courses, newCourse]);
    showToast(`New course "${newCourse.name}" created for ${activeTenant.name}.`);
  }
  setIsCourseModalOpen(false);
};

const handleDeleteCourse = (id, name) => {
  if (window.confirm(`Delete course "${name}"? This may affect linked classes and leads.`)) {
    setCourses(courses.filter((c) => c.id !== id));
    showToast(`Course "${name}" deleted.`);
  }
};

// Class Modal
const [isClassModalOpen, setIsClassModalOpen] = useState(false);
const [isEditingClass, setIsEditingClass] = useState(false);
const [activeClassObj, setActiveClassObj] = useState(null);
const [classForm, setClassForm] = useState({
  courseId: '',
  branchId: '',
  name: '',
  code: '',
  department: '',
  academicYear: '2026-2027',
  capacity: 60,
  enrolledCount: 0,
  classTeacher: '',
  customFields: [{ key: 'Shift Timing', value: 'Morning (08:30 AM - 02:30 PM)' }],
});

const handleOpenCreateClass = () => {
  setIsEditingClass(false);
  setClassForm({
    courseId: tenantCourses[0]?.id || '',
    branchId: activeBranchId,
    name: '',
    code: '',
    department: '',
    academicYear: '2026-2027',
    capacity: 60,
    enrolledCount: 0,
    classTeacher: '',
    customFields: [{ key: 'Shift Timing', value: 'Morning (08:30 AM - 02:30 PM)' }],
  });
  setIsClassModalOpen(true);
};

const handleOpenEditClass = (cls) => {
  setIsEditingClass(true);
  setActiveClassObj(cls);
  setClassForm({
    ...cls,
    customFields: cls.customFields || [],
  });
  setIsClassModalOpen(true);
};

const handleSaveClass = (e) => {
  e.preventDefault();
  if (!classForm.name?.trim() || !classForm.code?.trim()) {
    showToast('⚠️ Class Name and Code are required.');
    return;
  }

  if (isEditingClass && activeClassObj) {
    setClasses(
      classes.map((c) => (c.id === activeClassObj.id ? { ...c, ...classForm } : c))
    );
    showToast(`Class "${classForm.name}" updated.`);
  } else {
    const newClass = {
      ...classForm,
      id: generateClassId(),
      tenantId: activeTenantId,
      orgId: activeOrg?.id || 'org-101',
      branchId: classForm.branchId || activeBranchId,
    };
    setClasses([...classes, newClass]);
    showToast(`Customized class "${classForm.name}" created for ${activeBranch?.name}.`);
  }

  setIsClassModalOpen(false);
};

const handleDeleteClass = (id, name) => {
  if (window.confirm(`Delete class "${name}"?`)) {
    setClasses(classes.filter((c) => c.id !== id));
    showToast(`Class "${name}" deleted.`);
  }
};

// Group / Section Modal
const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
const [isEditingGroup, setIsEditingGroup] = useState(false);
const [activeGroupObj, setActiveGroupObj] = useState(null);
const [groupForm, setGroupForm] = useState({
  classId: '',
  courseId: '',
  academicYear: '',
  name: '',
  code: '',
  type: 'Section',
  room: '',
  capacity: 30,
  faculty: '',
  notes: '',
});

const handleOpenAddGroup = () => {
  setIsEditingGroup(false);
  const defClass = activeBranchClasses[0] || tenantClasses[0];
  const defaultAY = tenantAcademicYears.find((ay) => ay.isCurrent)?.name || tenantAcademicYears[0]?.name || '2025-2026';
  setGroupForm({
    classId: defClass?.id || '',
    courseId: defClass?.courseId || tenantCourses[0]?.id || '',
    academicYear: defaultAY,
    name: '',
    code: '',
    type: 'Section',
    room: '',
    capacity: 30,
    faculty: '',
    notes: '',
  });
  setIsGroupModalOpen(true);
};

const handleOpenEditGroup = (grp) => {
  setIsEditingGroup(true);
  setActiveGroupObj(grp);
  setGroupForm({
    ...grp,
    academicYear: grp.academicYear || tenantAcademicYears.find((ay) => ay.isCurrent)?.name || tenantAcademicYears[0]?.name || '',
  });
  setIsGroupModalOpen(true);
};

const handleSaveGroup = (e) => {
  e.preventDefault();
  if (!groupForm.name?.trim() || !groupForm.code?.trim() || !groupForm.classId) {
    showToast('⚠️ Group Name, Code, and Linked Class are required.');
    return;
  }

  const linkedClass = tenantClasses.find((c) => c.id === groupForm.classId);

  if (isEditingGroup && activeGroupObj) {
    setGroups(
      groups.map((g) =>
        g.id === activeGroupObj.id
          ? { ...g, ...groupForm, courseId: linkedClass?.courseId || g.courseId }
          : g
      )
    );
    showToast(`Group / Section "${groupForm.name}" updated.`);
  } else {
    const newGroup = {
      ...groupForm,
      id: generateGroupId(),
      tenantId: activeTenantId,
      courseId: linkedClass?.courseId || '',
      enrolledCount: 0,
    };
    setGroups([...groups, newGroup]);
    showToast(`New ${groupForm.type} "${newGroup.name}" created.`);
  }

  setIsGroupModalOpen(false);
};

const handleDeleteGroup = (id, name) => {
  if (window.confirm(`Delete group/section "${name}"?`)) {
    setGroups(groups.filter((g) => g.id !== id));
    showToast(`Group "${name}" deleted.`);
  }
};

// ----------------------------------------------------
// Academic Year Modal & Handlers
// ----------------------------------------------------
const [isAcademicYearModalOpen, setIsAcademicYearModalOpen] = useState(false);
const [isEditingAcademicYear, setIsEditingAcademicYear] = useState(false);
const [activeAcademicYearObj, setActiveAcademicYearObj] = useState(null);
const [academicYearForm, setAcademicYearForm] = useState({
  name: '',
  startDate: '',
  endDate: '',
  isCurrent: false,
  status: 'Active',
});

const handleOpenAddAcademicYear = () => {
  setIsEditingAcademicYear(false);
  setActiveAcademicYearObj(null);
  const curYear = new Date().getFullYear();
  setAcademicYearForm({
    name: `${curYear}-${curYear + 1}`,
    startDate: `${curYear}-06-01`,
    endDate: `${curYear + 1}-05-31`,
    isCurrent: tenantAcademicYears.length === 0,
    status: 'Active',
  });
  setIsAcademicYearModalOpen(true);
};

const handleOpenEditAcademicYear = (ay) => {
  setIsEditingAcademicYear(true);
  setActiveAcademicYearObj(ay);
  setAcademicYearForm({
    name: ay.name,
    startDate: ay.startDate || '',
    endDate: ay.endDate || '',
    isCurrent: !!ay.isCurrent,
    status: ay.status || 'Active',
  });
  setIsAcademicYearModalOpen(true);
};

const handleSaveAcademicYear = (e) => {
  if (e) e.preventDefault();
  if (!academicYearForm.name?.trim()) {
    showToast('⚠️ Academic Year title is required (e.g. 2025-2026).');
    return;
  }
  const cleanName = academicYearForm.name.trim();

  if (isEditingAcademicYear && activeAcademicYearObj) {
    setAcademicYears((prev) =>
      prev.map((ay) => {
        if (ay.id === activeAcademicYearObj.id) {
          return { ...ay, ...academicYearForm, name: cleanName };
        }
        if (academicYearForm.isCurrent && (ay.tenantId === activeTenantId || !ay.tenantId)) {
          return { ...ay, isCurrent: false };
        }
        return ay;
      })
    );
    showToast(`Academic Year "${cleanName}" updated.`);
  } else {
    const newAY = {
      id: generateAcademicYearId(),
      tenantId: activeTenantId,
      ...academicYearForm,
      name: cleanName,
    };
    setAcademicYears((prev) => {
      let updated = [...prev];
      if (academicYearForm.isCurrent) {
        updated = updated.map((ay) => (ay.tenantId === activeTenantId || !ay.tenantId ? { ...ay, isCurrent: false } : ay));
      }
      return [...updated, newAY];
    });
    showToast(`New Academic Year "${cleanName}" created successfully.`);
    if (isGroupModalOpen && !groupForm.academicYear) {
      setGroupForm((prev) => ({ ...prev, academicYear: cleanName }));
    }
  }
  setIsAcademicYearModalOpen(false);
};

const handleDeleteAcademicYear = (id, name) => {
  if (window.confirm(`Delete Academic Year "${name}"? Sections linked to this year will retain their records.`)) {
    setAcademicYears((prev) => prev.filter((ay) => ay.id !== id));
    showToast(`Academic Year "${name}" removed.`);
  }
};

const handleSetCurrentAcademicYear = (ayId) => {
  setAcademicYears((prev) =>
    prev.map((ay) => {
      if (ay.tenantId === activeTenantId || !ay.tenantId) {
        return { ...ay, isCurrent: ay.id === ayId };
      }
      return ay;
    })
  );
  showToast('Current Academic Year updated.');
};

// ----------------------------------------------------
// 8. User Management & Role Assignment
// ----------------------------------------------------
const [userSearchQuery, setUserSearchQuery] = useState('');
const [userRoleFilter, setUserRoleFilter] = useState('ALL');
const [isUserModalOpen, setIsUserModalOpen] = useState(false);
const [isEditingUser, setIsEditingUser] = useState(false);
const [selectedUserToEdit, setSelectedUserToEdit] = useState(null);

const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
const [passwordTargetUser, setPasswordTargetUser] = useState(null);
const [newPasswordInput, setNewPasswordInput] = useState('');
const [showPasswordText, setShowPasswordText] = useState(false);

const emptyUserForm = {
  employeeId: '',
  employeeIdMode: 'auto', // 'auto' | 'manual' (customizable)
  userId: '',
  userIdMode: 'auto', // 'auto' | 'manual'
  name: '',
  email: '',
  phone: '',
  role: 'admissions_counselor',
  password: '',
  mustChangePassword: true, // Prompt to change password on first login
  assignedGroupIds: [], // Single or multiple groups
  assignedBranchIds: [activeBranchId],
  primaryBranchId: activeBranchId, // Compulsory Default Branch
  status: 'Active',
};

const [userForm, setUserForm] = useState(emptyUserForm);
const [userFormErrors, setUserFormErrors] = useState({});

const handleOpenAddUser = () => {
  setIsEditingUser(false);
  setSelectedUserToEdit(null);
  const initialBranch = tenantBranches[0] || allBranches[0];
  const autoEmpId = generateTenantEmployeeId(activeTenantId, users);
  setUserForm({
    ...emptyUserForm,
    employeeId: autoEmpId,
    employeeIdMode: 'auto',
    userId: '',
    userIdMode: 'custom',
    password: generatePassword(),
    mustChangePassword: true,
    assignedGroupIds: tenantGroups[0] ? [tenantGroups[0].id] : [],
    assignedBranchIds: initialBranch ? [initialBranch.id] : [],
    primaryBranchId: initialBranch ? initialBranch.id : '',
  });
  setUserFormErrors({});
  setIsUserModalOpen(true);
};

const handleOpenEditUser = (user) => {
  setIsEditingUser(true);
  setSelectedUserToEdit(user);
  // Retrieve normalized user_branch_access records
  const existingUba = userBranchAccess.filter(
    (uba) => uba.userId === user.id && uba.tenantId === activeTenantId
  );
  const assignedBranchIds = existingUba.length > 0
    ? existingUba.map((uba) => uba.branchId)
    : (user.assignedBranchIds || [activeBranchId]);
  const defaultUba = existingUba.find((uba) => uba.isDefault);
  const primaryBranchId = defaultUba?.branchId || user.primaryBranchId || assignedBranchIds[0] || activeBranchId;

  setUserForm({
    employeeId: user.employeeId || user.id || 'EMP-101',
    employeeIdMode: 'manual',
    userId: user.userId || user.id,
    userIdMode: 'manual',
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    role: user.role,
    password: user.password || '',
    mustChangePassword: user.mustChangePassword || false,
    assignedGroupIds: user.assignedGroupIds || [],
    assignedBranchIds: assignedBranchIds,
    primaryBranchId: primaryBranchId,
    status: user.status || 'Active',
  });
  setUserFormErrors({});
  setIsUserModalOpen(true);
};

// Assign or toggle single/multiple groups for user
const handleToggleGroupAssignment = (groupId) => {
  const currentList = userForm.assignedGroupIds || [];
  if (currentList.includes(groupId)) {
    setUserForm({
      ...userForm,
      assignedGroupIds: currentList.filter((id) => id !== groupId),
    });
  } else {
    setUserForm({
      ...userForm,
      assignedGroupIds: [...currentList, groupId],
    });
  }
};

const handleSelectAllGroups = () => {
  setUserForm({
    ...userForm,
    assignedGroupIds: tenantGroups.map((g) => g.id),
  });
};

const handleClearAllGroups = () => {
  setUserForm({
    ...userForm,
    assignedGroupIds: [],
  });
};

const handleToggleBranchAssignment = (branchId) => {
  const currentList = userForm.assignedBranchIds || [];
  let updatedList;
  if (currentList.includes(branchId)) {
    if (currentList.length === 1) {
      showToast('⚠️ A user must have at least one assigned branch.');
      return;
    }
    updatedList = currentList.filter((id) => id !== branchId);
    let newPrimary = userForm.primaryBranchId;
    // Requirement 6: When removing currently selected default branch, require selection of another assigned branch before saving (auto-select next remaining assigned branch)
    if (newPrimary === branchId) {
      newPrimary = updatedList[0];
      const nextBranchName = allBranches.find((b) => b.id === newPrimary)?.name || 'Next Assigned Branch';
      showToast(`Default branch reset to "${nextBranchName}". Please verify your default login branch.`);
    }
    setUserForm({
      ...userForm,
      assignedBranchIds: updatedList,
      primaryBranchId: newPrimary,
    });
  } else {
    updatedList = [...currentList, branchId];
    // Requirement 4: If only one branch is assigned, automatically select it as the default branch
    const newPrimary = updatedList.length === 1 ? branchId : (userForm.primaryBranchId || branchId);
    setUserForm({
      ...userForm,
      assignedBranchIds: updatedList,
      primaryBranchId: newPrimary,
    });
  }
};

// Set the compulsory default login branch
const handleSelectPrimaryBranch = (branchId) => {
  let updatedAssigned = userForm.assignedBranchIds || [];
  if (!updatedAssigned.includes(branchId)) {
    updatedAssigned = [...updatedAssigned, branchId];
  }
  setUserForm({
    ...userForm,
    assignedBranchIds: updatedAssigned,
    primaryBranchId: branchId,
  });
};

const handleSaveUser = (e) => {
  e.preventDefault();
  const errors = {};

  // Mandatory Employee ID validation & Tenant-scoped uniqueness
  const cleanEmpId = (userForm.employeeId || '').trim().toUpperCase();
  if (!cleanEmpId) {
    errors.employeeId = 'Employee ID is mandatory and cannot be empty.';
  } else {
    // Check tenant uniqueness for Employee ID
    const duplicateEmp = users.find(
      (u) =>
        u.tenantId === activeTenantId &&
        u.employeeId &&
        u.employeeId.toUpperCase() === cleanEmpId &&
        (!isEditingUser || u.id !== selectedUserToEdit?.id)
    );
    if (duplicateEmp) {
      errors.employeeId = `Employee ID "${cleanEmpId}" already exists in this tenant. Please use a unique Employee ID.`;
    }
  }

  // Mandatory User ID validation & Tenant-scoped uniqueness (enter as their wish)
  const cleanUserId = (userForm.userId || '').trim();
  if (!cleanUserId) {
    errors.userId = 'User ID is mandatory and cannot be empty.';
  } else if (cleanUserId.length < 2 || cleanUserId.length > 40) {
    errors.userId = 'User ID must be between 2 and 40 characters.';
  } else {
    // Check tenant uniqueness (case-insensitive)
    const duplicateUser = users.find(
      (u) =>
        u.tenantId === activeTenantId &&
        ((u.userId && u.userId.toLowerCase() === cleanUserId.toLowerCase()) ||
          (u.id && u.id.toLowerCase() === cleanUserId.toLowerCase())) &&
        (!isEditingUser || u.id !== selectedUserToEdit?.id)
    );
    if (duplicateUser) {
      errors.userId = `User ID "${cleanUserId}" already exists in this tenant. User ID must be unique per tenant.`;
    }
  }

  if (!userForm.name?.trim()) errors.name = 'User Name is required.';
  if (!userForm.email?.trim()) errors.email = 'Email is required.';
  if (!isEditingUser && !userForm.password?.trim()) errors.password = 'Initial Password is required.';

  // Branch Access Selection validation (Component A)
  if (!userForm.assignedBranchIds || userForm.assignedBranchIds.length === 0) {
    errors.branches = 'Assign at least one branch for this user.';
  }

  // Default Login Branch validation (Component B)
  if (!userForm.primaryBranchId) {
    errors.primaryBranch = 'A compulsory Default Login Branch must be selected.';
  } else if (!userForm.assignedBranchIds?.includes(userForm.primaryBranchId)) {
    errors.primaryBranch = 'Default Login Branch must be selected from the assigned branches.';
  }

  // Tenant Isolation Check: All assigned branches must belong to the active tenant
  const crossTenantBranch = userForm.assignedBranchIds?.find((bId) => {
    const bObj = allBranches.find((b) => b.id === bId);
    return bObj && bObj.tenantId && bObj.tenantId !== activeTenantId;
  });
  if (crossTenantBranch) {
    errors.branches = 'Cross-tenant assignment is prohibited. All assigned branches must belong to the active tenant.';
  }

  if (Object.keys(errors).length > 0) {
    setUserFormErrors(errors);
    return;
  }

  const defaultBranchName = allBranches.find((b) => b.id === userForm.primaryBranchId)?.name || 'Default Branch';
  const finalUserId = isEditingUser && selectedUserToEdit ? selectedUserToEdit.id : cleanUserId;

  // Synchronize normalized user_branch_access SaaS schema
  const updatedUserBranchAccess = userBranchAccess.filter(
    (uba) => !(uba.userId === finalUserId && uba.tenantId === activeTenantId)
  );
  userForm.assignedBranchIds.forEach((bId) => {
    updatedUserBranchAccess.push({
      id: `uba-${finalUserId}-${bId}`,
      tenantId: activeTenantId,
      userId: finalUserId,
      branchId: bId,
      isDefault: bId === userForm.primaryBranchId,
      createdAt: isEditingUser ? (selectedUserToEdit?.createdAt || new Date().toISOString().split('T')[0]) : new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
    });
  });
  setUserBranchAccess(updatedUserBranchAccess);

  if (isEditingUser && selectedUserToEdit) {
    const updated = users.map((u) =>
      u.id === selectedUserToEdit.id
        ? {
          ...u,
          ...userForm,
          employeeId: cleanEmpId,
          userId: cleanUserId,
          mustChangePassword: userForm.mustChangePassword !== false,
        }
        : u
    );
    setUsers(updated);
    showToast(`User "${userForm.name}" [EMP: ${cleanEmpId} | User: ${cleanUserId}] updated with Default Login Branch: ${defaultBranchName}.`);
  } else {
    const newUser = {
      ...userForm,
      id: finalUserId,
      employeeId: cleanEmpId,
      userId: cleanUserId,
      tenantId: activeTenantId,
      mustChangePassword: userForm.mustChangePassword !== false,
      createdAt: new Date().toISOString().split('T')[0],
      lastLogin: 'Never',
    };
    setUsers([newUser, ...users]);
    setNewlyCreatedStaffCredentials({
      ...newUser,
      defaultBranchName: defaultBranchName,
    });
    setIsStaffCredentialsModalOpen(true);
    showToast(`New staff "${userForm.name}" created with EMP ID: ${cleanEmpId} and User ID: ${cleanUserId}.`);
  }

  setIsUserModalOpen(false);
};

const handleDeleteUser = (user) => {
  if (user.id === currentUserId) {
    showToast('⚠️ You cannot delete the currently logged-in user.');
    return;
  }
  if (window.confirm(`Delete user "${user.name}"?`)) {
    setUsers(users.filter((u) => u.id !== user.id));
    showToast(`User "${user.name}" removed.`);
  }
};

const handleOpenPasswordModal = (user) => {
  setPasswordTargetUser(user);
  setNewPasswordInput(generatePassword());
  setShowPasswordText(true);
  setIsPasswordModalOpen(true);
};

const handleSaveNewPassword = (e) => {
  e.preventDefault();
  if (!newPasswordInput?.trim()) {
    showToast('⚠️ Password cannot be blank.');
    return;
  }

  setUsers(
    users.map((u) =>
      u.id === passwordTargetUser.id ? { ...u, password: newPasswordInput } : u
    )
  );
  showToast(`Password successfully updated for ${passwordTargetUser.name}.`);
  setIsPasswordModalOpen(false);
};

const filteredUsers = useMemo(() => {
  return users.filter((u) => {
    const matchesSearch =
      userSearchQuery === '' ||
      u.name?.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
      u.email?.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
      (u.employeeId && u.employeeId.toLowerCase().includes(userSearchQuery.toLowerCase())) ||
      (u.userId && u.userId.toLowerCase().includes(userSearchQuery.toLowerCase())) ||
      (u.id && u.id.toLowerCase().includes(userSearchQuery.toLowerCase())) ||
      u.phone?.includes(userSearchQuery);

    const matchesRole = userRoleFilter === 'ALL' || u.role === userRoleFilter;
    return matchesSearch && matchesRole;
  });
}, [users, userSearchQuery, userRoleFilter]);

// ----------------------------------------------------
// 9. Tenant Management & Auto-Generated Tenant ID
// ----------------------------------------------------
const [isTenantModalOpen, setIsTenantModalOpen] = useState(false);
const [tenantForm, setTenantForm] = useState({
  id: generateTenantId(),
  name: '',
  code: '',
  domain: '',
  tier: 'Enterprise Multi-Org Plan',
  contactEmail: '',
});

const handleOpenAddTenant = () => {
  handleOpenAddOrg();
};

const handleRegenerateTenantId = () => {
  setTenantForm((prev) => ({
    ...prev,
    id: generateTenantId(),
  }));
  showToast('Auto-generated a fresh Tenant ID.');
};

const handleSaveTenant = (e) => {
  e.preventDefault();
  if (!tenantForm.name?.trim()) {
    showToast('⚠️ Tenant Name is required.');
    return;
  }

  const tenantId = tenantForm.id || generateTenantId();
  const newTenant = {
    ...tenantForm,
    id: tenantId,
    createdAt: new Date().toISOString().split('T')[0],
    domain: tenantForm.domain || `${tenantForm.name.toLowerCase().replace(/[^a-z0-9]/g, '')}.campusconnect.io`,
  };

  // Auto-provision 3 branches for this new tenant organization:
  // Branch A, Branch B (Default), Branch C
  const branchAId = `branch-${Date.now().toString().slice(-4)}-a`;
  const branchBId = `branch-${Date.now().toString().slice(-4)}-b`;
  const branchCId = `branch-${Date.now().toString().slice(-4)}-c`;
  const orgId = `org-${Date.now().toString().slice(-4)}`;

  const newOrg = {
    id: orgId,
    tenantId: tenantId,
    name: `${tenantForm.name} Educational System`,
    code: tenantForm.code || 'EDU',
    type: 'Higher Education / University',
    defaultBranchId: branchBId,
    branches: [
      {
        id: branchAId,
        name: 'Branch A - North Metro Campus',
        code: 'BRA',
        isDefault: false,
        city: 'Bangalore',
        address: 'Outer Ring Road, North Corridor',
      },
      {
        id: branchBId,
        name: 'Branch B - South Tech Park Campus',
        code: 'BRB',
        isDefault: true, // Compulsory Default Branch
        city: 'Bangalore',
        address: 'Electronic City, Tech Park Sector 1',
      },
      {
        id: branchCId,
        name: 'Branch C - Downtown City Center',
        code: 'BRC',
        isDefault: false,
        city: 'Bangalore',
        address: 'Central Business District, MG Road',
      },
    ],
  };

  // Auto-provision Courses, Classes & Groups
  const crs1Id = `crs-${Date.now().toString().slice(-4)}-1`;
  const crs2Id = `crs-${Date.now().toString().slice(-4)}-2`;
  const newCourses = [
    {
      id: crs1Id,
      tenantId: tenantId,
      name: 'B.Tech Computer Science & AI',
      code: `${tenantForm.code || 'CS'}-101`,
      department: 'School of Computing',
      degreeLevel: 'Engineering',
      duration: '4 Years',
      description: 'Core computing, machine learning, and cloud architecture',
    },
    {
      id: crs2Id,
      tenantId: tenantId,
      name: 'B.B.A Digital Business & Analytics',
      code: `${tenantForm.code || 'BBA'}-102`,
      department: 'School of Management',
      degreeLevel: 'Degree College',
      duration: '3 Years',
      description: 'Digital commerce, product management, and business intelligence',
    },
  ];

  const cls1Id = `cls-${Date.now().toString().slice(-4)}-1`;
  const cls2Id = `cls-${Date.now().toString().slice(-4)}-2`;
  const newClasses = [
    {
      id: cls1Id,
      tenantId: tenantId,
      courseId: crs1Id,
      orgId: orgId,
      branchId: branchBId,
      name: 'B.Tech CSE 2026 Batch',
      code: 'CSE-26',
      department: 'Computer Science',
      academicYear: '2026-2027',
      capacity: 60,
      enrolledCount: 0,
      classTeacher: 'Dean Academic',
    },
    {
      id: cls2Id,
      tenantId: tenantId,
      courseId: crs2Id,
      orgId: orgId,
      branchId: branchAId,
      name: 'BBA 2026 Batch',
      code: 'BBA-26',
      department: 'Business Management',
      academicYear: '2026-2027',
      capacity: 50,
      enrolledCount: 0,
      classTeacher: 'Prof. Management',
    },
  ];

  const grp1Id = `grp-${Date.now().toString().slice(-4)}-1`;
  const grp2Id = `grp-${Date.now().toString().slice(-4)}-2`;
  const grp3Id = `grp-${Date.now().toString().slice(-4)}-3`;
  const newGroups = [
    {
      id: grp1Id,
      tenantId: tenantId,
      courseId: crs1Id,
      classId: cls1Id,
      name: 'Section A (Morning AI Track)',
      code: 'SEC-A',
      type: 'Section',
      room: 'Hall 101',
      capacity: 30,
      enrolledCount: 0,
    },
    {
      id: grp2Id,
      tenantId: tenantId,
      courseId: crs1Id,
      classId: cls1Id,
      name: 'Lab Group Alpha (Robotics)',
      code: 'LAB-A',
      type: 'Lab Group',
      room: 'Lab 2',
      capacity: 25,
      enrolledCount: 0,
    },
    {
      id: grp3Id,
      tenantId: tenantId,
      courseId: crs2Id,
      classId: cls2Id,
      name: 'Syndicate Group 1',
      code: 'SYN-1',
      type: 'Specialization Track',
      room: 'Seminar Room 3',
      capacity: 25,
      enrolledCount: 0,
    },
  ];

  // Auto-provision initial Tenant Admin user with:
  // Compulsory Default Branch: Branch B (branchBId)
  // Optional Accessible Branches: Branch A (branchAId), Branch C (branchCId)
  // Assigned Groups: [grp1Id, grp2Id, grp3Id] (Multiple groups!)
  const adminUserId = generateUserId();
  const newAdminUser = {
    id: adminUserId,
    tenantId: tenantId,
    name: `${tenantForm.name} Admin`,
    email: tenantForm.contactEmail || `admin@${tenantForm.code ? tenantForm.code.toLowerCase() : 'campus'}.io`,
    role: 'tenant_admin',
    password: generatePassword(),
    phone: '+91 98765 00099',
    assignedBranchIds: [branchAId, branchBId, branchCId],
    primaryBranchId: branchBId, // Compulsory Default Branch B
    assignedGroupIds: [grp1Id, grp2Id, grp3Id], // Multiple groups assigned!
    status: 'Active',
    createdAt: new Date().toISOString().split('T')[0],
    lastLogin: 'Never',
  };

  setTenants([...tenants, newTenant]);
  setOrganizations([...organizations, newOrg]);
  setCourses([...courses, ...newCourses]);
  setClasses([...classes, ...newClasses]);
  setGroups([...groups, ...newGroups]);
  setUsers([...users, newAdminUser]);
  setActiveTenantId(newTenant.id);
  setCurrentUserId(adminUserId);
  setActiveBranchId(branchBId);
  showToast(`Tenant "${newTenant.name}" created with 3 branches (A, B, C), academic groups, and Tenant Admin user!`);
  setIsTenantModalOpen(false);
};

// ----------------------------------------------------
// 10. Organizations Management & Branch Architecture
// ----------------------------------------------------
const [isOrgModalOpen, setIsOrgModalOpen] = useState(false);
const [isBranchModalOpen, setIsBranchModalOpen] = useState(false);
const [selectedOrgForBranch, setSelectedOrgForBranch] = useState(null);
const [showAdminPassword, setShowAdminPassword] = useState(false);

const [orgForm, setOrgForm] = useState({
  name: '',
  code: '',
  type: 'School',
  customType: '',
  branchStructure: 'single', // 'single' | 'multiple'
  branchName: 'Main Campus',
  branchCity: 'Bangalore',
  branchAddress: 'Main Campus Road',
  branch2Name: '',
  branch2City: 'Bangalore',
  branch2Address: '',
  tenantIdMode: 'auto',
  tenantId: generateTenantId(),
  manualTenantId: '',
  tier: 'Enterprise SaaS Plan',
  tenantSuperAdminName: '',
  tenantSuperAdminUserId: '',
  tenantSuperAdminEmail: '',
  tenantSuperAdminPassword: generatePassword(),
  tenantSuperAdminPhone: '+91 98765 11001',
});

const [branchForm, setBranchForm] = useState({
  name: '',
  code: '',
  city: 'Bangalore',
  address: '',
  isDefault: false,
});

const handleOpenAddOrg = () => {
  setOrgForm({
    name: '',
    code: '',
    type: 'School',
    customType: '',
    branchStructure: 'single',
    branchName: 'Main Campus',
    branchCity: 'Bangalore',
    branchAddress: '',
    branch2Name: '',
    branch2City: 'Bangalore',
    branch2Address: '',
    tenantIdMode: 'auto', // 'auto' | 'manual'
    tenantId: generateTenantId(),
    manualTenantId: '',
    tier: 'Enterprise SaaS Plan',
    tenantSuperAdminName: '',
    tenantSuperAdminUserId: '',
    tenantSuperAdminEmail: '',
    tenantSuperAdminPassword: generatePassword(),
    tenantSuperAdminPhone: '+91 98765 11001',
  });
  setShowAdminPassword(false);
  setIsOrgModalOpen(true);
};

const handleCreateOrg = (e) => {
  if (e) e.preventDefault();
  if (!orgForm.name?.trim()) {
    showToast('⚠️ Organization Name is required.');
    return;
  }
  if (orgForm.type === 'Others' && !orgForm.customType?.trim()) {
    showToast('⚠️ Please specify the manual academic level.');
    return;
  }

  const orgId = `org-${Date.now().toString().slice(-4)}`;
  let tenantId = '';
  if (orgForm.tenantIdMode === 'manual') {
    const customId = orgForm.manualTenantId?.trim().toUpperCase();
    if (!customId) {
      showToast('⚠️ Please enter a custom Tenant ID or select Auto-Generated.');
      return;
    }
    if (customId.length < 3) {
      showToast('⚠️ Manual Tenant ID must be at least 3 characters.');
      return;
    }
    if (tenants.some((t) => t.id?.toUpperCase() === customId)) {
      showToast(`⚠️ Tenant ID "${customId}" already exists. Please choose a unique Tenant ID.`);
      return;
    }
    tenantId = customId;
  } else {
    tenantId = orgForm.tenantId || generateTenantId();
  }

  const branch1Id = `branch-${Date.now().toString().slice(-4)}-1`;
  const isMulti = orgForm.branchStructure === 'multiple';
  const branch2Id = isMulti && orgForm.branch2Name?.trim()
    ? `branch-${Date.now().toString().slice(-4)}-2`
    : null;

  // 1. Prepare Initial Branches
  const initialBranches = [
    {
      id: branch1Id,
      name: orgForm.branchName?.trim() || 'Main Campus',
      code: `${orgForm.code ? orgForm.code.toUpperCase() : 'BR'}-01`,
      isDefault: true,
      city: orgForm.branchCity?.trim() || 'Bangalore',
      address: orgForm.branchAddress?.trim() || 'Main Campus Road',
    },
  ];

  if (branch2Id) {
    initialBranches.push({
      id: branch2Id,
      name: orgForm.branch2Name.trim(),
      code: `${orgForm.code ? orgForm.code.toUpperCase() : 'BR'}-02`,
      isDefault: false,
      city: orgForm.branch2City?.trim() || orgForm.branchCity?.trim() || 'Bangalore',
      address: orgForm.branch2Address?.trim() || 'City Campus Road',
    });
  }

  // 2. Create the Tenant
  const newTenant = {
    id: tenantId,
    idType: orgForm.tenantIdMode === 'manual' ? 'Manual / Custom' : 'Auto-Generated',
    name: orgForm.name.trim(),
    code: orgForm.code ? orgForm.code.toUpperCase() : orgForm.name.slice(0, 4).toUpperCase(),
    domain: `${orgForm.name.toLowerCase().replace(/[^a-z0-9]/g, '')}.campusconnect.io`,
    tier: isMulti ? 'Enterprise Multi-Campus Plan' : 'Standard Single-Campus Plan',
    createdAt: new Date().toISOString().split('T')[0],
    contactEmail: orgForm.tenantSuperAdminEmail?.trim() || 'rahman.rjy@gmail.com',
    structure: orgForm.branchStructure,
  };

  // 3. Create the Organization
  const finalOrgType = orgForm.type === 'Others' ? (orgForm.customType?.trim() || 'Other') : orgForm.type;
  const newOrg = {
    id: orgId,
    tenantId: tenantId,
    name: orgForm.name.trim(),
    code: orgForm.code ? orgForm.code.toUpperCase() : orgForm.name.slice(0, 4).toUpperCase(),
    type: finalOrgType,
    structure: orgForm.branchStructure,
    isMultiBranch: isMulti,
    defaultBranchId: branch1Id,
    branches: initialBranches,
  };

  // 4. Update Tenants list
  setTenants((prev) => {
    const hasOtherTenants = prev.some((t) => t.id !== 'TNT-001');
    if (!hasOtherTenants && prev.length <= 1 && organizations.length === 0) {
      return [newTenant];
    }
    return [...prev.filter((t) => t.id !== tenantId), newTenant];
  });

  // 5. Update Organizations list
  setOrganizations((prev) => [...prev, newOrg]);

  // 6. Automatically set active tenant and branch context
  setActiveTenantId(tenantId);
  setActiveBranchId(branch1Id);

  // 7. Update Platform Admin branch access
  const assignedIds = initialBranches.map((b) => b.id);
  setUsers((prev) =>
    prev.map((u) => {
      if (u.id === currentUserId || u.email === 'rahman.rjy@gmail.com') {
        return {
          ...u,
          primaryBranchId: branch1Id,
          assignedBranchIds: assignedIds,
        };
      }
      return u;
    })
  );

  // 8. Provision Tenant Super Admin (Strictly only the Tenant Super Admin is created)
  let createdAdminUser = null;
  const adminEmail = orgForm.tenantSuperAdminEmail?.trim().toLowerCase();
  if (!adminEmail) {
    showToast('⚠️ Super Admin Login Email is strictly mandatory.');
    return;
  }

  const customAdminUserId = orgForm.tenantSuperAdminUserId?.trim();
  if (!customAdminUserId) {
    showToast('⚠️ Super Admin User ID is mandatory. Please enter a customized User ID.');
    return;
  }

  if (customAdminUserId.toLowerCase() === adminEmail) {
    showToast('⚠️ User ID must be customized and cannot be the email address.');
    return;
  }

  if (customAdminUserId.toUpperCase() === tenantId.toUpperCase()) {
    showToast('⚠️ User ID must be customized and cannot be the Tenant ID.');
    return;
  }

  if (
    users.some(
      (u) =>
        u.tenantId === tenantId &&
        ((u.userId && u.userId.toLowerCase() === customAdminUserId.toLowerCase()) ||
          (u.id && u.id.toLowerCase() === customAdminUserId.toLowerCase()))
    )
  ) {
    showToast(`⚠️ User ID "${customAdminUserId}" already exists in this tenant. Please choose a unique User ID.`);
    return;
  }

  const adminName = orgForm.tenantSuperAdminName?.trim() || `${orgForm.name.trim()} Super Admin`;
  const adminPassword = orgForm.tenantSuperAdminPassword || generatePassword();
  const adminPhone = orgForm.tenantSuperAdminPhone?.trim() || '+91 98765 11001';
  const adminEmployeeId = generateTenantEmployeeId(tenantId, users);

  createdAdminUser = {
    id: customAdminUserId,
    userId: customAdminUserId,
    employeeId: adminEmployeeId,
    tenantId: tenantId,
    name: adminName,
    email: adminEmail,
    role: 'tenant_admin', // Tenant Super Admin role
    password: adminPassword,
    mustChangePassword: true,
    phone: adminPhone,
    assignedBranchIds: initialBranches.map((b) => b.id),
    primaryBranchId: branch1Id,
    assignedGroupIds: [],
    status: 'Active',
    lastLogin: 'Never',
  };

  setUsers((prev) => [
    ...prev.filter((u) => u.email?.toLowerCase() !== adminEmail && u.id !== customAdminUserId),
    createdAdminUser,
  ]);

  const adminAccessRecords = initialBranches.map((b, idx) => ({
    id: `uba-${Date.now()}-${idx}-admin`,
    userId: customAdminUserId,
    tenantId: tenantId,
    branchId: b.id,
    isDefault: idx === 0,
  }));
  setUserBranchAccess((prev) => [...prev, ...adminAccessRecords]);

  // 9. Update userBranchAccess for current user
  const newAccessRecords = initialBranches.map((b, idx) => ({
    id: `uba-${Date.now()}-${idx}`,
    userId: currentUserId,
    tenantId: tenantId,
    branchId: b.id,
    isDefault: idx === 0,
  }));
  setUserBranchAccess((prev) => [
    ...prev.filter((uba) => uba.tenantId !== tenantId),
    ...newAccessRecords,
  ]);

  setIsOrgModalOpen(false);
  if (createdAdminUser) {
    setNewlyCreatedTenantAdmin(createdAdminUser);
    setIsTenantAdminSuccessModalOpen(true);
  }
  showToast(
    `✅ Organization "${newOrg.name}" and Tenant "${newTenant.name}" created (${isMulti ? 'Multiple Branch' : 'Single Branch'
    })${createdAdminUser ? ' with Tenant Super Admin!' : '!'}`
  );
};

const handleDeleteOrg = (orgId, orgName) => {
  if (!window.confirm(`Are you sure you want to remove organization "${orgName}"? All associated branches will be removed.`)) {
    return;
  }
  const targetOrg = organizations.find((o) => o.id === orgId);
  const updatedOrgs = organizations.filter((o) => o.id !== orgId);
  setOrganizations(updatedOrgs);

  const removedBranchIds = targetOrg?.branches?.map((b) => b.id) || [];
  if (removedBranchIds.includes(activeBranchId)) {
    const remainingBranches = updatedOrgs.flatMap((o) => o.branches || []);
    setActiveBranchId(remainingBranches[0]?.id || null);
  }
  showToast(`🗑️ Organization "${orgName}" has been removed.`);
};

const handleAddBranch = (e) => {
  if (e) e.preventDefault();
  if (!branchForm.name?.trim() || !selectedOrgForBranch) {
    showToast('⚠️ Branch name is required.');
    return;
  }

  const newBranchId = generateBranchId();
  const newBranch = {
    id: newBranchId,
    name: branchForm.name.trim(),
    code: branchForm.code?.trim() || `BR-${Math.floor(100 + Math.random() * 900)}`,
    isDefault: Boolean(branchForm.isDefault),
    city: branchForm.city?.trim() || 'Bangalore',
    address: branchForm.address?.trim() || 'Campus Road',
  };

  const wasSingleBranch = (selectedOrgForBranch.branches || []).length <= 1;

  const updatedOrgs = organizations.map((org) => {
    if (org.id === selectedOrgForBranch.id) {
      return {
        ...org,
        branches: [...(org.branches || []), newBranch],
        defaultBranchId: branchForm.isDefault ? newBranchId : org.defaultBranchId,
        isMultiBranch: true,
        structure: 'multiple',
      };
    }
    return org;
  });

  setOrganizations(updatedOrgs);

  // Automatically grant Tenant Admin access to this newly expanded branch
  setUsers((prev) =>
    prev.map((u) => {
      if (u.id === currentUserId || u.role === 'tenant_admin' || u.email === 'rahman.rjy@gmail.com') {
        return {
          ...u,
          assignedBranchIds: [...(u.assignedBranchIds || []), newBranchId],
        };
      }
      return u;
    })
  );

  setUserBranchAccess((prev) => [
    ...prev,
    {
      id: `uba-${Date.now()}`,
      userId: currentUserId,
      tenantId: selectedOrgForBranch.tenantId,
      branchId: newBranchId,
      isDefault: Boolean(branchForm.isDefault),
    },
  ]);

  setIsBranchModalOpen(false);
  showToast(
    wasSingleBranch
      ? `🚀 Campus Expansion Complete! Added "${newBranch.name}". ${selectedOrgForBranch.name} is now a Multi-Branch network.`
      : `✅ New branch "${newBranch.name}" added to ${selectedOrgForBranch.name}.`
  );
};

const handleDeleteBranch = (orgId, branchId, branchName) => {
  if (!window.confirm(`Are you sure you want to remove the branch "${branchName}"?`)) {
    return;
  }
  const updatedOrgs = organizations.map((org) => {
    if (org.id === orgId) {
      const remainingBranches = (org.branches || []).filter((b) => b.id !== branchId);
      return {
        ...org,
        branches: remainingBranches,
        defaultBranchId: org.defaultBranchId === branchId ? remainingBranches[0]?.id : org.defaultBranchId,
        isMultiBranch: remainingBranches.length > 1,
        structure: remainingBranches.length > 1 ? 'multiple' : 'single',
      };
    }
    return org;
  });
  setOrganizations(updatedOrgs);

  if (activeBranchId === branchId) {
    const allRem = updatedOrgs.flatMap((o) => o.branches || []);
    setActiveBranchId(allRem[0]?.id || null);
  }
  showToast(`🗑️ Branch "${branchName}" removed.`);
};

// ----------------------------------------------------
// Render Full-Screen Login Gate or Main CRM Application
// ----------------------------------------------------
if (!isAuthenticated) {
  const activeTenantAdmin = users.find((u) => u.role === 'tenant_admin' && (u.tenantId === activeTenantId || !u.tenantId)) || users.find((u) => u.role === 'tenant_admin');

  return (
    <div
      className="login-screen-wrapper"
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
        padding: '24px 16px',
        fontFamily: 'Inter, system-ui, sans-serif',
        boxSizing: 'border-box',
      }}
    >
      {/* Toast Notification */}
      {toastMessage && (
        <div className="toast-banner">
          <Sparkles size={16} />
          <span>{toastMessage}</span>
        </div>
      )}

      <div
        style={{
          width: '100%',
          maxWidth: 480,
          background: '#ffffff',
          borderRadius: 16,
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.45)',
          overflow: 'hidden',
        }}
      >
        {/* Card Header */}
        <div
          style={{
            padding: '28px 28px 20px',
            background: 'linear-gradient(135deg, #1e40af 0%, #2563eb 100%)',
            color: '#ffffff',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              background: 'rgba(255, 255, 255, 0.15)',
              backdropFilter: 'blur(8px)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 10,
            }}
          >
            <GraduationCap size={28} color="#ffffff" />
          </div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>
            Campus Connect CRM
          </h1>
          <p style={{ fontSize: '0.8rem', color: '#bfdbfe', margin: '4px 0 0', fontWeight: 500 }}>
            Multi-Tenant Institution & Admissions Platform
          </p>
        </div>

        {/* Login Mode Switcher Tabs */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            borderBottom: '1px solid #e2e8f0',
            background: '#f8fafc',
          }}
        >
          <button
            type="button"
            onClick={() => {
              setLoginMode('tenant');
              setLoginError('');
            }}
            style={{
              padding: '12px 14px',
              fontSize: '0.825rem',
              fontWeight: 700,
              border: 'none',
              background: loginMode === 'tenant' ? '#ffffff' : 'transparent',
              color: loginMode === 'tenant' ? '#2563eb' : '#64748b',
              borderBottom: loginMode === 'tenant' ? '2px solid #2563eb' : '2px solid transparent',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              transition: 'all 0.15s ease',
            }}
          >
            <Building2 size={16} />
            <span>Tenant / Staff Login</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setLoginMode('platform');
              setLoginError('');
              setLoginEmail('rahman.rjy@gmail.com');
              setLoginPassword('Rahman@777');
              setLoginTenantId('');
            }}
            style={{
              padding: '12px 14px',
              fontSize: '0.825rem',
              fontWeight: 700,
              border: 'none',
              background: loginMode === 'platform' ? '#ffffff' : 'transparent',
              color: loginMode === 'platform' ? '#7c3aed' : '#64748b',
              borderBottom: loginMode === 'platform' ? '2px solid #7c3aed' : '2px solid transparent',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              transition: 'all 0.15s ease',
            }}
          >
            <Crown size={16} />
            <span>Platform Admin</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleLoginWithCredentials} style={{ padding: '24px 28px' }}>
          {loginError && (
            <div
              style={{
                background: '#fef2f2',
                border: '1px solid #fecaca',
                borderRadius: 8,
                padding: '10px 14px',
                color: '#b91c1c',
                fontSize: '0.825rem',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                marginBottom: 16,
              }}
            >
              <AlertCircle size={16} />
              <span>{loginError}</span>
            </div>
          )}

          {/* Tenant ID Input (only in Tenant mode) */}
          {loginMode === 'tenant' ? (
            <div className="form-group" style={{ marginBottom: 16 }}>
              <label className="form-label" style={{ fontWeight: 600, fontSize: '0.825rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Building2 size={14} color="#2563eb" />
                  <span>Institutional Tenant ID</span>
                  <span className="req-star">*</span>
                </span>
                <span style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 500 }}>
                  Auto-generated or Manual
                </span>
              </label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. TNT-001 or custom Tenant ID"
                value={loginTenantId}
                onChange={(e) => setLoginTenantId(e.target.value.toUpperCase().trim())}
                style={{ fontWeight: 600, letterSpacing: '0.03em' }}
                required
              />
              {tenants.length > 0 ? (
                <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '0.72rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <HelpCircle size={12} color="#2563eb" />
                      <span>Or select your institution to auto-fill Tenant ID:</span>
                    </span>
                  </div>
                  <select
                    className="form-input"
                    style={{ fontSize: '0.78rem', padding: '6px 10px', background: '#f8fafc', borderColor: '#cbd5e1', cursor: 'pointer' }}
                    value={loginTenantId}
                    onChange={(e) => {
                      const selId = e.target.value;
                      setLoginTenantId(selId);
                      // Auto-fill tenant super admin email if available
                      const tAdmin = users.find((u) => u.tenantId === selId && u.role === 'tenant_admin');
                      if (tAdmin) {
                        setLoginEmail(tAdmin.email);
                      }
                    }}
                  >
                    <option value="">-- Choose from registered institutions --</option>
                    {tenants.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name || t.id} (ID: {t.id})
                      </option>
                    ))}
                  </select>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap', marginTop: 2 }}>
                    <span style={{ fontSize: '0.68rem', color: '#64748b' }}>Quick Pick:</span>
                    {tenants.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          setLoginTenantId(t.id);
                          const tAdmin = users.find((u) => u.tenantId === t.id && u.role === 'tenant_admin');
                          if (tAdmin) setLoginEmail(tAdmin.email);
                        }}
                        style={{
                          fontSize: '0.68rem',
                          padding: '1px 6px',
                          background: loginTenantId === t.id ? '#dbeafe' : '#f1f5f9',
                          color: loginTenantId === t.id ? '#1d4ed8' : '#475569',
                          border: loginTenantId === t.id ? '1px solid #93c5fd' : '1px solid #e2e8f0',
                          borderRadius: 4,
                          cursor: 'pointer',
                          fontWeight: 600,
                        }}
                      >
                        {t.id}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div style={{ marginTop: 8, padding: '8px 12px', background: '#eff6ff', borderRadius: 6, border: '1px solid #bfdbfe', fontSize: '0.74rem', color: '#1e40af', lineHeight: 1.4 }}>
                  ℹ️ <strong>First-Time Setup:</strong> No institutional tenants created yet. If you are the Platform Admin, click <strong>"Platform Admin"</strong> above to log in and create your first organization/tenant.
                </div>
              )}
            </div>
          ) : (
            <div style={{ marginBottom: 16, padding: '10px 12px', background: '#faf5ff', borderRadius: 8, border: '1px solid #e9d5ff', fontSize: '0.775rem', color: '#6b21a8' }}>
              🛡️ <strong>Platform Admin Access:</strong> Master SaaS authority. Tenant ID is not required.
            </div>
          )}

          {/* Email Address or User ID */}
          <div className="form-group" style={{ marginBottom: 16 }}>
            <label className="form-label" style={{ fontWeight: 600, fontSize: '0.825rem', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
              <Mail size={14} color="#2563eb" />
              <span>Email Address or User ID</span>
              <span className="req-star">*</span>
            </label>
            <input
              type="text"
              className="form-input"
              placeholder={loginMode === 'platform' ? 'rahman.rjy@gmail.com' : 'e.g. director@stjude.edu or USR-101'}
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              required
            />
          </div>

          {/* Password */}
          <div className="form-group" style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <label className="form-label" style={{ fontWeight: 600, fontSize: '0.825rem', display: 'flex', alignItems: 'center', gap: 6, margin: 0 }}>
                <Lock size={14} color="#2563eb" />
                <span>Password</span>
                <span className="req-star">*</span>
              </label>
              <button
                type="button"
                style={{ background: 'none', border: 'none', color: '#2563eb', fontSize: '0.725rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, padding: 0 }}
                onClick={() => setShowLoginPassword(!showLoginPassword)}
              >
                <Eye size={12} />
                <span>{showLoginPassword ? 'Hide' : 'Show'}</span>
              </button>
            </div>
            <input
              type={showLoginPassword ? 'text' : 'password'}
              className="form-input"
              placeholder="Enter password"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              required
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="btn btn-primary"
            style={{
              width: '100%',
              padding: '12px',
              fontSize: '0.9rem',
              fontWeight: 700,
              justifyContent: 'center',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              borderRadius: 8,
              background: loginMode === 'platform' ? 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)' : 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
              border: 'none',
              boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)',
              cursor: 'pointer',
            }}
          >
            <LogIn size={16} />
            <span>{loginMode === 'platform' ? 'Sign In as Platform Admin' : 'Sign In to Workspace'}</span>
          </button>

          {/* 1-Click Credentials Helper / Auto-Fill */}
          <div style={{ marginTop: 24, paddingTop: 18, borderTop: '1px solid #f1f5f9' }}>
            <div style={{ fontSize: '0.725rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 10 }}>
              ⚡ 1-Click Demo & Staff Credentials
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {/* Platform Admin Quick-Fill */}
              <div
                style={{
                  background: '#faf5ff',
                  border: '1px solid #e9d5ff',
                  borderRadius: 8,
                  padding: '8px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.725rem', fontWeight: 700, color: '#7c3aed' }}>
                    🛡️ Platform Admin: <span style={{ fontWeight: 400, color: '#334155' }}>rahman.rjy@gmail.com</span>
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#64748b' }}>
                    Password: <code style={{ color: '#6b21a8', fontWeight: 700 }}>Rahman@777</code>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-sm"
                  style={{ fontSize: '0.72rem', padding: '4px 8px', background: '#7c3aed', color: '#ffffff', border: 'none', borderRadius: 4, cursor: 'pointer' }}
                  onClick={() => {
                    setLoginMode('platform');
                    setLoginEmail('rahman.rjy@gmail.com');
                    setLoginPassword('Rahman@777');
                    setLoginTenantId('');
                    setLoginError('');
                  }}
                >
                  Auto-Fill
                </button>
              </div>

              {/* Tenant Super Admin Quick-Fill */}
              {activeTenantAdmin && (
                <div
                  style={{
                    background: '#eff6ff',
                    border: '1px solid #bfdbfe',
                    borderRadius: 8,
                    padding: '8px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.725rem', fontWeight: 700, color: '#1d4ed8' }}>
                      👑 Tenant Super Admin: <span style={{ fontWeight: 400, color: '#334155' }}>{activeTenantAdmin.email}</span>
                    </div>
                    <div style={{ fontSize: '0.7rem', color: '#64748b' }}>
                      Tenant ID: <code style={{ color: '#1d4ed8', fontWeight: 700 }}>{activeTenantAdmin.tenantId}</code> • Pass: <code style={{ color: '#1e40af', fontWeight: 700 }}>{activeTenantAdmin.password}</code>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    style={{ fontSize: '0.72rem', padding: '4px 8px', borderRadius: 4, cursor: 'pointer' }}
                    onClick={() => {
                      setLoginMode('tenant');
                      setLoginTenantId(activeTenantAdmin.tenantId || 'TNT-001');
                      setLoginEmail(activeTenantAdmin.email);
                      setLoginPassword(activeTenantAdmin.password);
                      setLoginError('');
                    }}
                  >
                    Auto-Fill
                  </button>
                </div>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

// ----------------------------------------------------
// Render Main Layout
// ----------------------------------------------------
return (
  <div className="app-container">
    {/* Toast Notification */}
    {toastMessage && (
      <div className="toast-banner">
        <Sparkles size={16} />
        <span>{toastMessage}</span>
      </div>
    )}

    {/* ======================================================== */}
    {/* PRV TEACHER MOBILE SMARTPHONE APPLICATION VIEW */}
    {/* ======================================================== */}
    {isMobileViewMode ? (
      <div className="mobile-app-wrapper" style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '24px 16px' }}>
        {/* Top Switch Bar */}
        <div className="mobile-app-top-switch-bar" style={{ width: '100%', maxWidth: 440, display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#ffffff' }}>
            <Smartphone size={20} color="#60a5fa" />
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.95rem' }}>CampusConnect PRV Mobile</div>
              <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Teacher & Field Coordinator App</div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button
              className="btn btn-secondary btn-sm"
              onClick={toggleTheme}
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
              style={{ background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: 4 }}
            >
              {theme === 'dark' ? <Sun size={13} color="#fbbf24" /> : <Moon size={13} color="#818cf8" />}
              <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setIsPwaModalOpen(true)}
              style={{ background: '#334155', color: '#ffffff', border: '1px solid #475569', fontSize: '0.75rem' }}
            >
              <Download size={13} /> Install APK
            </button>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => setIsMobileViewMode(false)}
              style={{ background: '#2563eb', color: '#ffffff', fontSize: '0.75rem' }}
            >
              🖥️ Desktop CRM
            </button>
            <button
              className="btn btn-secondary btn-sm"
              onClick={handleLogout}
              title="Sign Out / Log Out"
              style={{ background: '#fee2e2', color: '#dc2626', border: '1px solid #fecaca', fontSize: '0.75rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}
            >
              <LogOut size={13} color="#dc2626" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Smartphone Hardware Frame */}
        <div className="mobile-phone-device">
          {/* Phone Notch & Status Bar */}
          <div className="mobile-status-bar">
            <span>9:41</span>
            <div className="mobile-notch"></div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span>5G</span>
              <span>100%</span>
            </div>
          </div>

          {/* Mobile App Header */}
          <div className="mobile-phone-header">
            <div>
              <div className="mobile-app-title">
                <GraduationCap size={18} />
                <span>{activeTenant?.name || 'CampusConnect'}</span>
              </div>
              <div className="mobile-app-sub">
                {currentUser.name} • {ROLE_DEFINITIONS[currentUser.role]?.label || currentUser.role}
              </div>
            </div>

            {/* Branch Selector Pill */}
            <div style={{ textAlign: 'right' }}>
              <span style={{ background: '#1d4ed8', border: '1px solid #3b82f6', borderRadius: 12, padding: '3px 8px', fontSize: '0.675rem', fontWeight: 700, color: '#ffffff' }}>
                ★ {userPrimaryBranch?.name}
              </span>
            </div>
          </div>

          {/* Mobile Tab Content */}
          <div className="mobile-phone-content">
            {/* TAB 1: MY LEADS (SOLE OWNERSHIP ENFORCED) */}
            {mobileActiveTab === 'leads' && (
              <>
                <div className="mobile-sole-owner-banner">
                  <Shield size={16} style={{ flexShrink: 0 }} />
                  <span>
                    <strong>Sole Lead Ownership:</strong> Showing leads created by or assigned to you ({currentUser.name}). Other staff cannot access your leads.
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>
                    My Student Leads ({filteredLeads.filter(l => l.ownerId === currentUser.id || l.assignedTo === currentUser.name || !isSoleOwnerMode).length})
                  </h3>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => setMobileActiveTab('add')}
                    style={{ fontSize: '0.75rem', padding: '4px 8px' }}
                  >
                    <Plus size={13} /> Fast Add
                  </button>
                </div>

                {filteredLeads.filter(l => l.ownerId === currentUser.id || l.assignedTo === currentUser.name || !isSoleOwnerMode).length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px 14px', background: '#ffffff', borderRadius: 12, border: '1px solid #e2e8f0', color: '#64748b' }}>
                    <Users size={32} color="#cbd5e1" style={{ marginBottom: 8 }} />
                    <p style={{ margin: '0 0 10px', fontSize: '0.85rem' }}>No student leads owned by you yet.</p>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => setMobileActiveTab('add')}
                    >
                      <Plus size={14} /> Enter First Lead
                    </button>
                  </div>
                ) : (
                  filteredLeads
                    .filter(l => l.ownerId === currentUser.id || l.assignedTo === currentUser.name || !isSoleOwnerMode)
                    .map((lead) => (
                      <div key={lead.id} className="mobile-card">
                        <div className="mobile-card-header">
                          <div>
                            <div className="mobile-student-name">{lead.name}</div>
                            <div className="mobile-parent-line">
                              👨‍👩‍👦 Parent: <strong>{lead.parentName || 'Parent / Guardian'}</strong>
                            </div>
                          </div>
                          <span className={`status-badge status-${(lead.status || 'inquiry').toLowerCase()}`} style={{ fontSize: '0.675rem' }}>
                            {lead.status}
                          </span>
                        </div>

                        <div style={{ fontSize: '0.75rem', color: '#2563eb', fontWeight: 600 }}>
                          🎓 {lead.course} • {lead.className}
                        </div>

                        <div className="mobile-address-line">
                          <MapPin size={12} color="#dc2626" style={{ flexShrink: 0 }} />
                          <span>{lead.address} {lead.locality ? `(${lead.locality})` : ''}</span>
                        </div>

                        {lead.dropReason && (
                          <div style={{ fontSize: '0.725rem', color: '#dc2626', background: '#fee2e2', padding: '2px 6px', borderRadius: 4 }}>
                            Drop Reason: {lead.dropReason}
                          </div>
                        )}

                        {/* Mobile Touch Action Buttons: Call, SMS, WhatsApp, Drop */}
                        <div className="mobile-touch-actions">
                          <button
                            className="btn-m-action btn-m-call"
                            onClick={() => handleOpenCall(lead)}
                            title="Call Parent Phone"
                          >
                            <Phone size={14} />
                            <span>Call</span>
                          </button>

                          <button
                            className="btn-m-action btn-m-sms"
                            onClick={() => handleOpenSMS(lead)}
                            title="Send SMS"
                          >
                            <MessageCircle size={14} />
                            <span>SMS</span>
                          </button>

                          <button
                            className="btn-m-action btn-m-wa"
                            onClick={() => handleOpenWhatsApp(lead)}
                            title="Send WhatsApp Message"
                          >
                            <MessageSquare size={14} />
                            <span>WhatsApp</span>
                          </button>

                          {lead.status !== 'Lost' && (
                            <button
                              className="btn-m-action btn-m-drop"
                              onClick={() => handleOpenDropModal(lead)}
                              title="Mark as Dropped"
                            >
                              <UserX size={14} />
                              <span>Drop</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                )}
              </>
            )}

            {/* TAB 2: FAST ADD LEAD (WITH LIVE 5-FACTOR DUPLICATE CHECK) */}
            {mobileActiveTab === 'add' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>
                    Fast Lead Entry (Sole Owner: {currentUser.name})
                  </h3>
                </div>

                {/* DUPLICATE WARNING IN MOBILE */}
                {duplicateAlert && duplicateAlert.isDuplicate && (
                  <div style={{ background: '#fef2f2', border: '1px solid #f87171', borderRadius: 8, padding: 10, fontSize: '0.75rem', color: '#991b1b' }}>
                    <div style={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 4, color: '#dc2626' }}>
                      <AlertTriangle size={14} /> DUPLICATE DETECTED
                    </div>
                    <div style={{ marginTop: 2 }}>
                      Matches lead <strong>{duplicateAlert.existingLead?.name}</strong> owned by <strong>{duplicateAlert.ownerName}</strong>.
                    </div>
                    <div style={{ marginTop: 2, fontWeight: 600 }}>
                      Matched: {duplicateAlert.matchedReasons?.join(', ')}
                    </div>
                  </div>
                )}

                <form onSubmit={handleSaveLead} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div className="form-group">
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>Student Name <span className="req-star">*</span></label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Student name"
                      value={leadForm.name}
                      onChange={(e) => {
                        const val = e.target.value;
                        const next = { ...leadForm, name: val };
                        setLeadForm(next);
                        const dup = checkDuplicateLead(next, leads);
                        if (dup.isDuplicate) setDuplicateAlert(dup);
                        else if (duplicateAlert) setDuplicateAlert(null);
                      }}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>Parent / Guardian Name <span className="req-star">*</span></label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Parent name"
                      value={leadForm.parentName}
                      onChange={(e) => {
                        const val = e.target.value;
                        const next = { ...leadForm, parentName: val };
                        setLeadForm(next);
                        const dup = checkDuplicateLead(next, leads);
                        if (dup.isDuplicate) setDuplicateAlert(dup);
                        else if (duplicateAlert) setDuplicateAlert(null);
                      }}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>Parent Mobile Number <span className="req-star">*</span></label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="+91 98765 11111"
                      value={leadForm.parentPhone}
                      onChange={(e) => {
                        const val = e.target.value;
                        const next = { ...leadForm, parentPhone: val };
                        setLeadForm(next);
                        const dup = checkDuplicateLead(next, leads);
                        if (dup.isDuplicate) setDuplicateAlert(dup);
                        else if (duplicateAlert) setDuplicateAlert(null);
                      }}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>Student Email <span className="req-star">*</span></label>
                    <input
                      type="email"
                      className="form-input"
                      placeholder="student@example.com"
                      value={leadForm.email}
                      onChange={(e) => setLeadForm({ ...leadForm, email: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>Course / Program <span className="req-star">*</span></label>
                    <select
                      className="form-select"
                      value={leadForm.courseId}
                      onChange={(e) => handleLeadCourseChange(e.target.value)}
                    >
                      <option value="">-- Select Course --</option>
                      {tenantCourses.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Section: Student Residential Address (Mobile Responsive) */}
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: 10 }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f172a', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <MapPin size={14} color="#dc2626" />
                      <span>Student Residential Address</span>
                    </div>

                    <div className="form-group" style={{ marginBottom: 8 }}>
                      <label className="form-label" style={{ fontSize: '0.75rem', display: 'flex', justifyContent: 'space-between' }}>
                        <span>Address <span className="req-star" style={{ color: '#dc2626' }}>*</span></span>
                        <span style={{ color: '#dc2626', fontWeight: 600, fontSize: '0.675rem' }}>Mandatory *</span>
                      </label>
                      <textarea
                        rows={2}
                        className={`form-input ${leadFormErrors.address ? 'input-error' : ''}`}
                        placeholder="Primary residential address (Mandatory)"
                        value={leadForm.address}
                        onChange={(e) => {
                          const val = e.target.value;
                          const next = { ...leadForm, address: val };
                          setLeadForm(next);
                          const dup = checkDuplicateLead(next, leads);
                          if (dup.isDuplicate) setDuplicateAlert(dup);
                          else if (duplicateAlert) setDuplicateAlert(null);
                        }}
                        style={{ resize: 'vertical' }}
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
                      <div className="form-group">
                        <label className="form-label" style={{ fontSize: '0.7rem' }}>Area (Optional)</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="Locality / Area"
                          value={leadForm.area || leadForm.locality || ''}
                          onChange={(e) => setLeadForm({ ...leadForm, area: e.target.value, locality: e.target.value })}
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label" style={{ fontSize: '0.7rem' }}>Landmark (Optional)</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="Nearby Landmark"
                          value={leadForm.landmark}
                          onChange={(e) => setLeadForm({ ...leadForm, landmark: e.target.value })}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
                      <div className="form-group">
                        <label className="form-label" style={{ fontSize: '0.7rem' }}>City / Town (Optional)</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="City"
                          value={leadForm.city}
                          onChange={(e) => setLeadForm({ ...leadForm, city: e.target.value })}
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label" style={{ fontSize: '0.7rem' }}>District (Optional)</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="District"
                          value={leadForm.district}
                          onChange={(e) => setLeadForm({ ...leadForm, district: e.target.value })}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
                      <div className="form-group">
                        <label className="form-label" style={{ fontSize: '0.7rem' }}>State</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="State"
                          value={leadForm.state}
                          onChange={(e) => setLeadForm({ ...leadForm, state: e.target.value })}
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label" style={{ fontSize: '0.7rem' }}>PIN Code</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="PIN"
                          value={leadForm.pinCode || leadForm.pincode || ''}
                          onChange={(e) => setLeadForm({ ...leadForm, pinCode: e.target.value, pincode: e.target.value })}
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label" style={{ fontSize: '0.7rem' }}>Country</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="Country"
                          value={leadForm.country}
                          onChange={(e) => setLeadForm({ ...leadForm, country: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary"
                    style={{ marginTop: 8, padding: '10px 14px', width: '100%', fontWeight: 700 }}
                  >
                    💾 Register Lead (You are Sole Owner)
                  </button>
                </form>
              </div>
            )}

            {/* TAB 3: INBOUND AREA QUEUE */}
            {mobileActiveTab === 'inbound' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>
                    Inbound Queue ({unassignedInboundLeads.length})
                  </h3>
                </div>
                <p style={{ margin: 0, fontSize: '0.75rem', color: '#64748b' }}>
                  Leads captured via Walk-ins, WhatsApp & Ads pending manual assignment per area.
                </p>

                {unassignedInboundLeads.map((lead) => (
                  <div key={lead.id} className="mobile-card">
                    <div className="mobile-card-header">
                      <div>
                        <div className="mobile-student-name">{lead.name}</div>
                        <div className="mobile-parent-line">Parent: {lead.parentName}</div>
                      </div>
                      <span className="source-badge-chip">{lead.source}</span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#2563eb' }}>
                      📍 Area: <strong>{lead.locality || 'General'}</strong>
                    </div>
                    <div className="mobile-address-line">{lead.address}</div>

                    <div className="mobile-touch-actions">
                      <button
                        className="btn-m-action btn-m-call"
                        onClick={() => handleOpenCall(lead)}
                      >
                        <Phone size={13} />
                        <span>Call</span>
                      </button>
                      <button
                        className="btn-m-action btn-m-wa"
                        onClick={() => handleOpenWhatsApp(lead)}
                      >
                        <MessageSquare size={13} />
                        <span>WhatsApp</span>
                      </button>
                      <button
                        className="btn-m-action"
                        style={{ background: '#2563eb', color: '#ffffff' }}
                        onClick={() => {
                          setLeads(
                            leads.map((l) =>
                              l.id === lead.id
                                ? { ...l, ownerId: currentUser.id, ownerName: currentUser.name, assignedTo: currentUser.name }
                                : l
                            )
                          );
                          showToast(`Claimed lead "${lead.name}" as Sole Owner!`);
                        }}
                      >
                        <UserCheck size={13} />
                        <span>Claim Lead</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 4: DROP STATS & REASONS */}
            {mobileActiveTab === 'drop_stats' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>
                    Drop Reasons ({droppedLeads.length} Drops)
                  </h3>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {dropReasons.map((dr) => {
                    const count = dropReasonsStats[dr.name] || 0;
                    return (
                      <div key={dr.id} style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 8, padding: '8px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#0f172a' }}>{dr.name}</div>
                          <div style={{ fontSize: '0.7rem', color: '#64748b' }}>{dr.description}</div>
                        </div>
                        <span style={{ fontWeight: 800, fontSize: '1.1rem', color: count > 0 ? '#dc2626' : '#94a3b8' }}>
                          {count}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 5: STAFF PROFILE & BRANCHES */}
            {mobileActiveTab === 'profile' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ background: '#ffffff', borderRadius: 12, padding: 14, border: '1px solid #e2e8f0', textAlign: 'center' }}>
                  <div style={{ width: 54, height: 54, borderRadius: '50%', background: currentUserRole.color, color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 8px', fontSize: '1.2rem', fontWeight: 800 }}>
                    {currentUser.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>
                  <h4 style={{ margin: '0 0 2px', fontSize: '1rem', fontWeight: 800 }}>{currentUser.name}</h4>
                  <div style={{ fontSize: '0.775rem', color: '#64748b' }}>{ROLE_DEFINITIONS[currentUser.role]?.label || currentUser.role}</div>
                </div>

                <div style={{ background: '#ffffff', borderRadius: 12, padding: 12, border: '1px solid #e2e8f0', fontSize: '0.8rem' }}>
                  <div style={{ fontWeight: 700, color: '#0f172a', marginBottom: 6 }}>Branch Presence:</div>
                  <div>★ <strong>Compulsory Default Branch:</strong> {userPrimaryBranch?.name} (Physical Presence)</div>
                  {userOptionalBranches.length > 0 && (
                    <div style={{ marginTop: 4 }}>
                      🏢 <strong>Optional Supervised Branches:</strong> {userOptionalBranches.map(b => b.name).join(', ')}
                    </div>
                  )}
                </div>

                <button
                  className="btn btn-secondary"
                  onClick={() => setIsPwaModalOpen(true)}
                  style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 6, padding: '10px 14px' }}
                >
                  <Download size={14} /> Download Mobile App (APK / PWA)
                </button>

                <button
                  className="btn btn-primary"
                  onClick={() => setIsMobileViewMode(false)}
                  style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 6, padding: '10px 14px' }}
                >
                  Switch to Full Desktop CRM View
                </button>

                <button
                  className="btn btn-secondary"
                  onClick={handleLogout}
                  style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 6, padding: '10px 14px', background: '#fff1f2', color: '#dc2626', border: '1px solid #fecaca', fontWeight: 700, cursor: 'pointer' }}
                >
                  <LogOut size={15} color="#dc2626" />
                  <span>Sign Out / Logout</span>
                </button>
              </div>
            )}
          </div>

          {/* Mobile Bottom Dock Navigation Bar */}
          <div className="mobile-bottom-nav">
            <button
              className={`mobile-nav-btn ${mobileActiveTab === 'leads' ? 'active' : ''}`}
              onClick={() => setMobileActiveTab('leads')}
            >
              <Users size={16} />
              <span>My Leads</span>
            </button>

            <button
              className={`mobile-nav-btn ${mobileActiveTab === 'add' ? 'active' : ''}`}
              onClick={() => setMobileActiveTab('add')}
            >
              <Plus size={16} />
              <span>Fast Add</span>
            </button>

            <button
              className={`mobile-nav-btn ${mobileActiveTab === 'inbound' ? 'active' : ''}`}
              onClick={() => setMobileActiveTab('inbound')}
            >
              <Upload size={16} />
              <span>Inbound</span>
            </button>

            <button
              className={`mobile-nav-btn ${mobileActiveTab === 'drop_stats' ? 'active' : ''}`}
              onClick={() => setMobileActiveTab('drop_stats')}
            >
              <TrendingDown size={16} />
              <span>Drop Stats</span>
            </button>

            <button
              className={`mobile-nav-btn ${mobileActiveTab === 'profile' ? 'active' : ''}`}
              onClick={() => setMobileActiveTab('profile')}
            >
              <UserCheck size={16} />
              <span>Profile</span>
            </button>
          </div>
        </div>
      </div>
    ) : (
      <div className="crm-app-shell">
        {/* Microsoft Vertical Navigation Tabs Sidebar */}
        <aside className={`ms-vertical-sidebar ${isSidebarCollapsed ? 'collapsed' : ''}`}>
          {/* Sidebar Top: Brand & Vertical Tabs Toggle */}
          <div className="ms-sidebar-header">
            <div className="ms-brand">
              <div className="ms-brand-icon">
                <GraduationCap size={20} />
              </div>
              {!isSidebarCollapsed && (
                <div className="ms-brand-text">
                  <span className="ms-brand-title">CampusConnect</span>
                  <span className="ms-brand-subtitle">Modular SaaS Platform</span>
                </div>
              )}
            </div>
            <button
              type="button"
              className="ms-collapse-btn"
              onClick={toggleSidebar}
              title={isSidebarCollapsed ? 'Expand Vertical Tabs' : 'Collapse to Slim Rail'}
            >
              {isSidebarCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
            </button>
          </div>

          {/* Vertical Tabs List */}
          <div className="ms-sidebar-nav">
            {!isSidebarCollapsed && <div className="ms-nav-group-header">Admissions Workspace</div>}

            {/* Tab 1: Dashboard */}
            <button
              type="button"
              className={`ms-vertical-tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
              title="Executive KPI Overview & Counselor 'What I need to do today'"
            >
              <span className="ms-tab-icon"><LayoutDashboard size={18} /></span>
              {!isSidebarCollapsed && <span className="ms-tab-label">Dashboard</span>}
              {!isSidebarCollapsed && (
                <span className="ms-tab-badge" style={{ background: '#e0e7ff', color: '#4338ca' }}>
                  {currentUserRole.label}
                </span>
              )}
            </button>

            {/* Tab 2: Admissions & Leads */}
            <button
              type="button"
              className={`ms-vertical-tab-btn ${activeTab === 'leads' ? 'active' : ''}`}
              onClick={() => setActiveTab('leads')}
              title="Lead Directory, Drag-and-Drop Pipeline & Intake Engine"
            >
              <span className="ms-tab-icon"><Users size={18} /></span>
              {!isSidebarCollapsed && <span className="ms-tab-label">Admissions & Leads</span>}
              {!isSidebarCollapsed && (
                <span className="ms-tab-badge">
                  {leads.filter((l) => l.tenantId === activeTenantId).length}
                </span>
              )}
            </button>

            {/* Tab 3: Campus Visits */}
            <button
              type="button"
              className={`ms-vertical-tab-btn ${activeTab === 'visits' ? 'active' : ''}`}
              onClick={() => setActiveTab('visits')}
              title="Campus Tour Appointments, Front Desk Check-in & Visitor Passes"
            >
              <span className="ms-tab-icon"><CalendarCheck2 size={18} /></span>
              {!isSidebarCollapsed && <span className="ms-tab-label">Campus Visits</span>}
              {!isSidebarCollapsed && (
                <span className="ms-tab-badge" style={{ background: '#f5f3ff', color: '#7c3aed' }}>
                  {leads.filter((l) => l.tenantId === activeTenantId && (l.reminderType === 'campus_visit' || l.status === 'Visit Scheduled' || l.status === 'Visited')).length}
                </span>
              )}
            </button>

            {/* Tab 4: Admissions & Fees */}
            <button
              type="button"
              className={`ms-vertical-tab-btn ${activeTab === 'admissions' ? 'active' : ''}`}
              onClick={() => setActiveTab('admissions')}
              title="Application Review, Document Verification, Concessions & Fee Receipts"
            >
              <span className="ms-tab-icon"><GraduationCap size={18} /></span>
              {!isSidebarCollapsed && <span className="ms-tab-label">Admissions & Fees</span>}
              {!isSidebarCollapsed && (
                <span className="ms-tab-badge" style={{ background: '#ecfdf5', color: '#059669' }}>
                  {leads.filter((l) => l.tenantId === activeTenantId && (l.status === 'Application' || l.status === 'Verification' || l.status === 'Admission Offered' || l.status === 'Fee Paid' || l.status === 'Admitted' || l.status === 'Enrolled')).length}
                </span>
              )}
            </button>

            {/* Tab 5: Targets & Campaigns */}
            <button
              type="button"
              className={`ms-vertical-tab-btn ${activeTab === 'targets' ? 'active' : ''}`}
              onClick={() => setActiveTab('targets')}
              title="Branch Seat Matrix, Counselor Quotas & Marketing Campaign ROI"
            >
              <span className="ms-tab-icon"><Target size={18} /></span>
              {!isSidebarCollapsed && <span className="ms-tab-label">Targets & Campaigns</span>}
            </button>

            {/* Tab 6: Reports & Analytics */}
            <button
              type="button"
              className={`ms-vertical-tab-btn ${activeTab === 'reports' ? 'active' : ''}`}
              onClick={() => setActiveTab('reports')}
              title="Funnel Drop-off, Counselor Performance & Excel/PDF Reports"
            >
              <span className="ms-tab-icon"><BarChart3 size={18} /></span>
              {!isSidebarCollapsed && <span className="ms-tab-label">Reports & Analytics</span>}
            </button>

            {!isSidebarCollapsed && <div className="ms-nav-group-header" style={{ marginTop: 8 }}>Administration</div>}

            {/* Tab 7: Settings & Administration */}
            <button
              type="button"
              className={`ms-vertical-tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => {
                setSelectedRoleForSettings(currentUser.role);
                setActiveTab('settings');
              }}
              title="Academic Setup, Campuses, Staff Roles, System Audit & DPDP Privacy"
            >
              <span className="ms-tab-icon"><Settings size={18} /></span>
              {!isSidebarCollapsed && <span className="ms-tab-label">Settings & Admin</span>}
            </button>

            {/* Mobile App View Trigger */}
            <button
              type="button"
              className="ms-vertical-tab-btn"
              onClick={() => setIsMobileViewMode(true)}
              title="Switch to Mobile App View"
            >
              <span className="ms-tab-icon"><Smartphone size={18} color="#2563eb" /></span>
              {!isSidebarCollapsed && <span className="ms-tab-label">PRV Mobile App</span>}
              {!isSidebarCollapsed && (
                <span className="ms-tab-badge" style={{ background: '#dbeafe', color: '#1d4ed8' }}>
                  App
                </span>
              )}
            </button>
          </div>

          {/* Sidebar Footer */}
          <div className="ms-sidebar-footer">
            {/* User Mini Card */}
            <div className="ms-user-mini-card" title={`Logged in as ${currentUser.name} (${currentUserRole.label})`}>
              <div className="ms-user-avatar" style={{ backgroundColor: currentUserRole.color }}>
                {currentUser.name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              {!isSidebarCollapsed && (
                <div className="ms-user-details">
                  <div className="ms-user-name">{currentUser.name}</div>
                  <div className="ms-user-role">{currentUserRole.label}</div>
                </div>
              )}
            </div>

            {/* Theme Mode Switcher in Vertical Sidebar Rail */}
            <button
              type="button"
              className="ms-theme-btn"
              onClick={toggleTheme}
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
            >
              {theme === 'dark' ? <Sun size={16} color="#fbbf24" /> : <Moon size={16} color="#6366f1" />}
              {!isSidebarCollapsed && (
                <span className="ms-theme-text">
                  {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
                </span>
              )}
            </button>

            {/* Logout button */}
            <button
              type="button"
              className="ms-logout-btn"
              onClick={handleLogout}
              title="Sign Out / Logout"
            >
              <LogOut size={16} color="#dc2626" />
              {!isSidebarCollapsed && <span className="ms-logout-text">Sign Out</span>}
            </button>
          </div>
        </aside>

        {/* Right Main Viewport Container */}
        <div className="crm-main-viewport">
          {/* 1. SaaS Tenant Header Bar */}
          <div className="tenant-bar">
            <div className="tenant-left">
              <span className="tenant-tag" title="Auto-Generated Tenant ID">
                <School size={13} />
                Tenant: <strong>{activeTenant.name}</strong>
              </span>
              <span className="tenant-id-pill" title="Auto-generated Tenant Unique ID">
                ID: <code>{activeTenant.id}</code>
              </span>
              <span className="tenant-fixed-notice">
                Plan: {activeTenant.tier}
              </span>
            </div>

            <div className="tenant-right">
              <div className="tenant-switcher-group">
                <select
                  className="tenant-select"
                  value={activeTenantId}
                  onChange={(e) => {
                    setActiveTenantId(e.target.value);
                    showToast(`Switched active tenant to ${tenants.find((t) => t.id === e.target.value)?.name}`);
                  }}
                >
                  {tenants.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.id})
                    </option>
                  ))}
                </select>

                {canManageTenants && (
                  <button
                    className="btn-add-tenant-pill"
                    onClick={handleOpenAddOrg}
                    title="Create a new Organization and Institutional Tenant"
                  >
                    <Plus size={12} /> Add Organization / Tenant
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 2. Main App Header */}
          <header className="app-header">
            <div className="header-inner">
              <div className="brand-wrapper">
                <div className="brand-icon">
                  <GraduationCap size={24} />
                </div>
                <div>
                  <div className="brand-title">
                    Campus Connect SaaS
                    <span className="brand-badge">Multi-Tenant CRM</span>
                  </div>
                  <div className="brand-subtitle">
                    {activeOrg?.name} • {activeTenant?.name}
                  </div>
                </div>
              </div>

              {/* Active Branch Selector (Restricted to User's Assigned Branches) */}
              <div className="branch-selector-wrapper" ref={branchDropdownRef}>
                <button
                  className="branch-selector-btn"
                  onClick={() => setIsBranchDropdownOpen(!isBranchDropdownOpen)}
                  title="Click to switch active branch context and check branch activities"
                >
                  <Building2 size={18} color="#2563eb" />
                  <div className="branch-active-label">
                    <span className="branch-active-org">{activeOrg?.name}</span>
                    <span className="branch-active-name">
                      Active Branch: {activeBranch?.name}
                      {isCurrentActivePrimary ? (
                        <span className="primary-star-badge" title="Your compulsory Default Login Branch (Home Location)">
                          ★ Default Branch
                        </span>
                      ) : (
                        <span className="optional-branch-badge" title="Checking activities of an Optional Branch">
                          🏢 Optional Branch (Checking Activities)
                        </span>
                      )}
                    </span>
                  </div>
                  <ChevronDown size={16} color="#64748b" />
                </button>

                {isBranchDropdownOpen && (
                  <div className="branch-dropdown-menu">
                    <div className="dropdown-header-note">
                      <div><strong>Your Assigned Branches:</strong></div>
                      <div style={{ marginTop: 4, fontSize: '0.74rem', color: '#64748b' }}>
                        ★ <strong>Default Login Branch:</strong> Physical presence ({userPrimaryBranch?.name}). Activates by default on CRM launch.
                      </div>
                      <div style={{ marginTop: 2, fontSize: '0.74rem', color: '#64748b' }}>
                        🏢 <strong>Optional Branches:</strong> Select to check leads, batches & activities of those branches.
                      </div>
                    </div>

                    {/* Default Branch Section */}
                    {userPrimaryBranch && (
                      <div className="dropdown-branch-section">
                        <div className="dropdown-section-header">
                          <Star size={12} fill="#eab308" color="#ca8a04" />
                          <span>Compulsory Default Branch (Home Presence)</span>
                        </div>
                        <button
                          className={`dropdown-branch-item default-branch-item ${activeBranchId === userPrimaryBranch.id ? 'is-active' : ''}`}
                          onClick={() => handleSelectBranch(userPrimaryBranch.id)}
                        >
                          <div>
                            <div className="branch-item-name">
                              {userPrimaryBranch.name}
                              <span className="primary-star-badge">★ Default Login Branch</span>
                            </div>
                            <div className="branch-item-city">
                              {userPrimaryBranch.orgName} • {userPrimaryBranch.city} (Physical Presence)
                            </div>
                          </div>
                          {activeBranchId === userPrimaryBranch.id && <CheckCircle2 size={16} color="#2563eb" />}
                        </button>
                      </div>
                    )}

                    {/* Optional Branches Section */}
                    {userOptionalBranches.length > 0 && (
                      <div className="dropdown-branch-section" style={{ marginTop: 8 }}>
                        <div className="dropdown-section-header">
                          <Building2 size={12} color="#0891b2" />
                          <span>Optional Accessible Branches ({userOptionalBranches.length} Supervised)</span>
                        </div>
                        {userOptionalBranches.map((b) => {
                          const isActive = b.id === activeBranchId;
                          return (
                            <button
                              key={b.id}
                              className={`dropdown-branch-item optional-branch-item ${isActive ? 'is-active' : ''}`}
                              onClick={() => handleSelectBranch(b.id)}
                            >
                              <div>
                                <div className="branch-item-name">
                                  {b.name}
                                  <span className="optional-pill-tag">Optional Branch</span>
                                </div>
                                <div className="branch-item-city">
                                  {b.orgName} • {b.city} (Select to check activities)
                                </div>
                              </div>
                              {isActive && <CheckCircle2 size={16} color="#2563eb" />}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Persistent User Preference: Reset to Default Branch */}
                    {!isCurrentActivePrimary && userPrimaryBranch && (
                      <div style={{ padding: '8px 12px', borderTop: '1px solid #e2e8f0', background: '#f8fafc' }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: '0.75rem' }}
                          onClick={handleResetToPrimaryBranch}
                        >
                          <RefreshCw size={12} /> Reset to Default Login Branch ({userPrimaryBranch.name})
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* User Profile & Role Switcher Simulator */}
              <div className="user-profile-wrapper" ref={userMenuRef}>
                <button
                  className="user-profile-btn"
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  title="Current logged-in user profile & role switcher"
                >
                  <div className="user-avatar-circle" style={{ backgroundColor: currentUserRole.color }}>
                    {currentUser.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  <div className="user-info-text">
                    <div className="user-name-line">
                      <strong>{currentUser.name}</strong>
                      <span className={`user-role-chip ${currentUserRole.badgeClass}`}>
                        {currentUserRole.label}
                      </span>
                    </div>
                    <div className="user-branch-line">
                      Primary: <strong>{userPrimaryBranch?.name || 'None'}</strong>
                      {userAllowedBranches.length > 1 && (
                        <span className="user-branch-count"> (+{userAllowedBranches.length - 1} more)</span>
                      )}
                    </div>
                  </div>
                  <ChevronDown size={14} color="#64748b" />
                </button>

                {/* User Switcher Dropdown */}
                {isUserMenuOpen && (
                  <div className="user-menu-dropdown">
                    <div className="user-menu-header">
                      <div className="user-menu-title">Logged in as:</div>
                      <div className="user-menu-name">{currentUser.name}</div>
                      <div className="user-menu-email">{currentUser.email}</div>
                      <div className="user-menu-role-tag" style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                        <span>User ID:</span>
                        <code style={{ background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe', borderRadius: 4, padding: '1px 6px', fontWeight: 700, fontSize: '0.75rem', fontFamily: 'monospace' }}>
                          {currentUser.userId || currentUser.id}
                        </code>
                      </div>
                      <div className="user-menu-role-tag">
                        Role: <strong>{currentUserRole.label}</strong>
                      </div>
                      <div className="user-menu-primary-info">
                        ★ Primary Work Location: <strong>{userPrimaryBranch?.name || 'Not assigned'}</strong>
                      </div>
                    </div>

                    <div className="user-menu-switch-title">
                      <span>Switch User (Test Roles & Branch Scenarios):</span>
                    </div>

                    <div className="user-menu-list">
                      {users.map((u) => {
                        const uRole = ROLE_DEFINITIONS[u.role] || ROLE_DEFINITIONS.admissions_counselor;
                        const uPrimary = allBranches.find((b) => b.id === u.primaryBranchId);
                        const isSelected = u.id === currentUserId;

                        return (
                          <button
                            key={u.id}
                            className={`user-menu-item ${isSelected ? 'active-user' : ''}`}
                            onClick={() => handleSwitchUser(u)}
                          >
                            <div className="user-menu-item-left">
                              <div
                                className="user-avatar-mini"
                                style={{ backgroundColor: uRole.color }}
                              >
                                {u.name
                                  .split(' ')
                                  .map((n) => n[0])
                                  .join('')
                                  .slice(0, 2)}
                              </div>
                              <div>
                                <div className="user-item-name" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                  <span>{u.name}</span>
                                  <span style={{ fontSize: '0.7rem', fontFamily: 'monospace', fontWeight: 700, color: '#1d4ed8', background: '#eff6ff', padding: '1px 5px', borderRadius: 3, border: '1px solid #bfdbfe' }}>
                                    {u.userId || u.id}
                                  </span>
                                  {isSelected && <span className="current-user-tag">(You)</span>}
                                </div>
                                <div className="user-item-meta">
                                  <span className={`user-role-badge-small ${uRole.badgeClass}`}>
                                    {uRole.label}
                                  </span>
                                  <span>• Primary: {uPrimary?.name || 'Branch'}</span>
                                </div>
                              </div>
                            </div>
                            {isSelected && <Check size={16} color="#2563eb" />}
                          </button>
                        );
                      })}
                    </div>

                    {/* User Menu Footer Actions */}
                    <div style={{ padding: '10px 14px', borderTop: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <button
                        className="btn btn-primary btn-sm"
                        style={{ width: '100%', justifyContent: 'center', display: 'flex', alignItems: 'center', gap: 6 }}
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          setLoginEmail('rahman.rjy@gmail.com');
                          setLoginPassword('Rahman@777');
                          setLoginError('');
                          setIsLoginModalOpen(true);
                        }}
                      >
                        <Key size={14} />
                        <span>Sign In with Credentials</span>
                      </button>
                      <button
                        className="btn btn-secondary btn-sm"
                        style={{ width: '100%', justifyContent: 'center', display: 'flex', alignItems: 'center', gap: 6, color: '#dc2626' }}
                        onClick={handleLogout}
                      >
                        <LogOut size={14} />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Light / Dark Mode Toggle Pill */}
              <button
                type="button"
                className="btn-theme-toggle"
                onClick={toggleTheme}
                title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
              >
                {theme === 'dark' ? (
                  <>
                    <Sun size={15} color="#fbbf24" />
                    <span>Light Mode</span>
                  </>
                ) : (
                  <>
                    <Moon size={15} color="#4f46e5" />
                    <span>Dark Mode</span>
                  </>
                )}
              </button>

              {/* Prominent Direct Logout / Sign Out Button */}
              <button
                className="btn btn-logout-header"
                onClick={handleLogout}
                title="Sign out of CampusConnect CRM"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '7px 14px',
                  borderRadius: 6,
                  cursor: 'pointer',
                  border: '1px solid #fecaca',
                  background: '#fff1f2',
                  color: '#dc2626',
                  fontWeight: 700,
                  fontSize: '0.82rem',
                  boxShadow: '0 1px 2px rgba(220, 38, 38, 0.08)'
                }}
              >
                <LogOut size={15} color="#dc2626" />
                <span>Logout</span>
              </button>

              {/* Direct Login / Switch Button */}
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setLoginEmail('rahman.rjy@gmail.com');
                  setLoginPassword('Rahman@777');
                  setLoginError('');
                  setIsLoginModalOpen(true);
                }}
                title="Sign in with Email and Password credentials"
                style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 11px', borderRadius: 6, cursor: 'pointer', border: '1px solid #cbd5e1', background: '#ffffff', fontWeight: 600, color: '#1e293b' }}
              >
                <Key size={14} color="#2563eb" />
                <span>Login / Switch</span>
              </button>

              {/* Teacher / PRV Mobile App Launcher & PWA Download Button */}
              <div className="mobile-app-launcher-btns" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button
                  className="btn btn-primary btn-sm btn-mobile-launch"
                  onClick={() => setIsMobileViewMode(true)}
                  title="Launch PRV Staff & Teacher Mobile Smartphone App"
                  style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#2563eb', color: '#fff', border: 'none', padding: '7px 12px', borderRadius: 6, fontWeight: 600, cursor: 'pointer' }}
                >
                  <Smartphone size={15} />
                  <span>📱 PRV Mobile App</span>
                </button>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => setIsPwaModalOpen(true)}
                  title="Download PRV Mobile App APK or Install PWA"
                  style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 10px', borderRadius: 6, cursor: 'pointer' }}
                >
                  <Download size={14} />
                  <span>Get App</span>
                </button>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setSelectedRoleForSettings(currentUser.role);
                    setIsSettingsModalOpen(true);
                  }}
                  title="Configure Role-Based Dashboards & CRM Settings"
                  style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 10px', borderRadius: 6, cursor: 'pointer' }}
                >
                  <Settings size={14} />
                  <span>Settings</span>
                </button>
              </div>
            </div>
          </header>

          {/* 3. Active Branch vs Compulsory Default Branch Context Banner */}
          <div className="context-banner">
            <div className="context-banner-info">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                🏢 <strong>Tenant ID:</strong>{' '}
                <span style={{ background: '#e0e7ff', color: '#3730a3', padding: '1px 7px', borderRadius: 4, fontWeight: 700, fontSize: '0.78rem', letterSpacing: '0.02em' }}>
                  {activeTenantId || (currentUser.role === 'super_admin' ? 'Global Platform' : 'None')}
                </span>
              </span>
              <span>•</span>
              <span>
                📍 <strong>Active Branch:</strong> {activeBranch?.name} ({activeOrg?.name})
              </span>
              <span>•</span>
              <span>
                ★ <strong>Your Compulsory Default Branch:</strong> {userPrimaryBranch?.name || 'Not set'} (Home Physical Location)
              </span>
              {!isCurrentActivePrimary ? (
                <span className="non-primary-alert">
                  (Viewing activities of Optional Branch: <strong>{activeBranch?.name}</strong> • Physical presence remains in <strong>{userPrimaryBranch?.name}</strong>)
                </span>
              ) : (
                <span className="primary-status-alert" style={{ color: '#15803d', fontWeight: 600 }}>
                  (Default Work Location on CRM open)
                </span>
              )}
            </div>

            {!isCurrentActivePrimary && userPrimaryBranch && (
              <button className="btn-reset-default" onClick={handleResetToPrimaryBranch} title="Return to your physical home branch">
                <Star size={13} fill="#166534" /> Return to Default Branch ({userPrimaryBranch.name})
              </button>
            )}
          </div>

          {/* 5. Main Content Area */}
          <main className="main-content">
            {/* ======================================================== */}
            {/* TAB 0: ROLE-BASED CUSTOMIZABLE DASHBOARD */}
            {/* ======================================================== */}
            {activeTab === 'dashboard' && (
              <div className="dashboard-container">
                {/* CLAUDE AI-STYLE SIGNATURE GREETING & DAILY PLAN HERO */}
                <div
                  className="dashboard-claude-hero"
                  style={{
                    background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                    border: '1px solid #e2e8f0',
                    borderRadius: 16,
                    padding: '24px 28px',
                    marginBottom: 20,
                    boxShadow: '0 4px 20px -2px rgba(0, 0, 0, 0.05)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
                    <div style={{ flex: '1 1 500px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                        <span style={{ fontSize: '1.75rem', lineHeight: 1 }}>{timeGreeting.emoji}</span>
                        <h1
                          style={{
                            margin: 0,
                            fontSize: '1.85rem',
                            fontWeight: 700,
                            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Newsreader", Georgia, serif',
                            color: '#0f172a',
                            letterSpacing: '-0.025em',
                          }}
                        >
                          {timeGreeting.salutation}, <span style={{ color: '#2563eb' }}>{currentUser.name}</span>.
                        </h1>
                      </div>

                      <p
                        style={{
                          margin: '0 0 16px',
                          fontSize: '1.05rem',
                          fontWeight: 400,
                          color: '#475569',
                          letterSpacing: '-0.01em',
                        }}
                      >
                        What is your plan today? Here is what needs your attention at <strong>{activeBranch?.name || 'Pragati Educational Institutions'}</strong>.
                      </p>

                      {/* Claude AI-Inspired Interactive Daily Plan Chips */}
                      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                        <button
                          type="button"
                          className="btn"
                          onClick={() => {
                            setActiveTab('leads');
                            setStatusFilter('All Statuses');
                          }}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            padding: '7px 14px',
                            background: dailyPlanSummary.todayFollowups > 0 ? '#eff6ff' : '#ffffff',
                            border: `1px solid ${dailyPlanSummary.todayFollowups > 0 ? '#bfdbfe' : '#cbd5e1'}`,
                            borderRadius: 20,
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: dailyPlanSummary.todayFollowups > 0 ? '#1d4ed8' : '#334155',
                            cursor: 'pointer',
                          }}
                          title="View student leads with phone calls or follow-ups due today"
                        >
                          <PhoneCall size={14} color={dailyPlanSummary.todayFollowups > 0 ? '#2563eb' : '#64748b'} />
                          <span>Calls Due Today</span>
                          <span
                            style={{
                              background: dailyPlanSummary.todayFollowups > 0 ? '#2563eb' : '#94a3b8',
                              color: '#ffffff',
                              borderRadius: 10,
                              padding: '1px 7px',
                              fontSize: '0.7rem',
                              fontWeight: 800,
                            }}
                          >
                            {dailyPlanSummary.todayFollowups}
                          </span>
                        </button>

                        <button
                          type="button"
                          className="btn"
                          onClick={() => setActiveTab('visits')}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            padding: '7px 14px',
                            background: dailyPlanSummary.todayCampusVisits > 0 ? '#f5f3ff' : '#ffffff',
                            border: `1px solid ${dailyPlanSummary.todayCampusVisits > 0 ? '#ddd6fe' : '#cbd5e1'}`,
                            borderRadius: 20,
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: dailyPlanSummary.todayCampusVisits > 0 ? '#6d28d9' : '#334155',
                            cursor: 'pointer',
                          }}
                          title="Review campus tours and door visits scheduled for today"
                        >
                          <CalendarCheck2 size={14} color={dailyPlanSummary.todayCampusVisits > 0 ? '#7c3aed' : '#64748b'} />
                          <span>Campus Visits Today</span>
                          <span
                            style={{
                              background: dailyPlanSummary.todayCampusVisits > 0 ? '#7c3aed' : '#94a3b8',
                              color: '#ffffff',
                              borderRadius: 10,
                              padding: '1px 7px',
                              fontSize: '0.7rem',
                              fontWeight: 800,
                            }}
                          >
                            {dailyPlanSummary.todayCampusVisits}
                          </span>
                        </button>

                        {dailyPlanSummary.overdueFollowups > 0 && (
                          <button
                            type="button"
                            className="btn"
                            onClick={() => setActiveTab('leads')}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 6,
                              padding: '7px 14px',
                              background: '#fef2f2',
                              border: '1px solid #fecaca',
                              borderRadius: 20,
                              fontSize: '0.8rem',
                              fontWeight: 700,
                              color: '#dc2626',
                              cursor: 'pointer',
                            }}
                            title="Action leads that missed their scheduled follow-up time"
                          >
                            <AlertTriangle size={14} color="#dc2626" />
                            <span>Overdue Reminders</span>
                            <span
                              style={{
                                background: '#dc2626',
                                color: '#ffffff',
                                borderRadius: 10,
                                padding: '1px 7px',
                                fontSize: '0.7rem',
                                fontWeight: 800,
                              }}
                            >
                              {dailyPlanSummary.overdueFollowups}
                            </span>
                          </button>
                        )}

                        <button
                          type="button"
                          className="btn"
                          onClick={handleOpenNewLead}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            padding: '7px 14px',
                            background: '#ecfdf5',
                            border: '1px solid #a7f3d0',
                            borderRadius: 20,
                            fontSize: '0.8rem',
                            fontWeight: 700,
                            color: '#059669',
                            cursor: 'pointer',
                          }}
                          title="Quickly log a prospective student walk-in or phone inquiry"
                        >
                          <Plus size={14} color="#059669" />
                          <span>+ Quick Add Lead (&lt; 30s)</span>
                        </button>
                      </div>
                    </div>

                    {/* Right-Side Meta & Controls */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}>
                      <div
                        style={{
                          background: '#ffffff',
                          border: '1px solid #e2e8f0',
                          borderRadius: 10,
                          padding: '8px 14px',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'flex-end',
                          gap: 4,
                          boxShadow: '0 2px 4px rgba(0,0,0,0.03)',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <Calendar size={13} color="#64748b" />
                          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155' }}>
                            {timeGreeting.formattedDate}
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span
                            className="dashboard-role-badge"
                            style={{
                              background: currentUserRole.bg,
                              color: currentUserRole.color,
                              border: `1px solid ${currentUserRole.color}30`,
                              fontSize: '0.72rem',
                            }}
                          >
                            <Shield size={11} /> {currentUserRole.label}
                          </span>
                          <span style={{ fontSize: '0.75rem', color: '#64748b' }}>• {activeBranch?.name}</span>
                        </div>
                      </div>

                      <div className="dashboard-toolbar-actions" style={{ display: 'flex', gap: 6 }}>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => setCustomizeDashboardModalOpen(true)}
                          style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem' }}
                          title="Customize category cards visible on this dashboard"
                        >
                          <SlidersHorizontal size={13} color="#2563eb" />
                          <span>Customize ({activeRoleCategories.length})</span>
                        </button>

                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            setSelectedRoleForSettings(currentUser.role);
                            setIsSettingsModalOpen(true);
                          }}
                          style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem' }}
                          title="Open Dashboard & Role Permissions Settings"
                        >
                          <Settings size={13} />
                          <span>Role Views</span>
                        </button>

                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleResetRoleDashboard(currentUser.role)}
                          style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem' }}
                          title="Reset to role's recommended default categories"
                        >
                          <RefreshCw size={12} />
                          <span>Reset</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {settingsSuccessMessage && (
                  <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#065f46', padding: '10px 16px', borderRadius: 8, fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <CheckCircle size={16} color="#059669" />
                    <span>{settingsSuccessMessage}</span>
                  </div>
                )}

                {/* Modular Category Cards */}
                {activeRoleCategories.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '60px 20px', background: '#ffffff', borderRadius: 12, border: '1px solid #e2e8f0' }}>
                    <LayoutDashboard size={40} color="#cbd5e1" style={{ marginBottom: 12 }} />
                    <h3 style={{ margin: '0 0 8px', color: '#1e293b' }}>No Dashboard Categories Active</h3>
                    <p style={{ margin: '0 0 16px', color: '#64748b', fontSize: '0.85rem' }}>
                      All dashboard categories for this role are currently hidden. Customize your dashboard view to add categories.
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
                      <button className="btn btn-primary btn-sm" onClick={() => setCustomizeDashboardModalOpen(true)}>
                        <SlidersHorizontal size={14} /> Customize Dashboard
                      </button>
                      <button className="btn btn-secondary btn-sm" onClick={() => handleResetRoleDashboard(currentUser.role)}>
                        <RefreshCw size={14} /> Restore Defaults
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="dashboard-grid">
                    {/* 1. SUPER ADMIN MULTI-TENANT ECOSYSTEM OVERVIEW */}
                    {activeRoleCategories.includes('tenant_overview') && canManageTenants && (
                      <div className="dashboard-card dashboard-col-12">
                        <div className="dashboard-card-header">
                          <div className="dashboard-card-title">
                            <School size={16} color="#7c3aed" />
                            <span>Consortium Multi-Tenant Global Ecosystem</span>
                          </div>
                          <span className="badge-super-admin" style={{ fontSize: '0.7rem', padding: '2px 8px' }}>
                            Super Admin Exclusive
                          </span>
                        </div>
                        <div className="dashboard-card-body">
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
                            {tenants.map((t) => {
                              const tCourses = courses.filter((c) => c.tenantId === t.id);
                              const tUsers = users.filter((u) => u.tenantId === t.id);
                              const tLeads = leads.filter((l) => l.tenantId === t.id);
                              const isCurrent = t.id === activeTenantId;
                              return (
                                <div
                                  key={t.id}
                                  style={{
                                    padding: 14,
                                    borderRadius: 8,
                                    border: isCurrent ? '2px solid #7c3aed' : '1px solid #e2e8f0',
                                    background: isCurrent ? '#faf5ff' : '#ffffff',
                                  }}
                                >
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#7c3aed' }}>{t.id}</span>
                                    {isCurrent && <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#16a34a', background: '#dcfce7', padding: '1px 6px', borderRadius: 4 }}>Active Session</span>}
                                  </div>
                                  <h4 style={{ margin: '0 0 4px', fontSize: '0.95rem', fontWeight: 800 }}>{t.name}</h4>
                                  <div style={{ fontSize: '0.775rem', color: '#64748b', marginBottom: 8 }}>{t.tier} • {t.domain}</div>
                                  <div style={{ fontSize: '0.775rem', color: '#334155', display: 'flex', gap: 12 }}>
                                    <span>
                                      Courses:{' '}
                                      <InteractiveDrillNumber
                                        sectionId="tenant"
                                        drillId={`tenant-courses-${t.id}`}
                                        title={`${t.name} - Enrolled Students`}
                                        count={tCourses.length}
                                        items={tLeads}
                                        subtitle={`Tenant: ${t.name} (${tCourses.length} Courses)`}
                                        previewSnippet={`Courses: ${tCourses.map(c => c.name).slice(0, 3).join(', ')}`}
                                      />
                                    </span>
                                    <span>
                                      Users:{' '}
                                      <InteractiveDrillNumber
                                        sectionId="tenant"
                                        drillId={`tenant-users-${t.id}`}
                                        title={`${t.name} - Team Members & Students`}
                                        count={tUsers.length}
                                        items={tLeads}
                                        subtitle={`Tenant: ${t.name} (${tUsers.length} Users)`}
                                        previewSnippet={`Users: ${tUsers.map(u => u.name).slice(0, 3).join(', ')}`}
                                      />
                                    </span>
                                    <span>Admin: <strong>{t.contactEmail}</strong></span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}
                    {renderDrillDownPanel('tenant')}

                    {/* 2. EXECUTIVE & OPERATIONAL KPIS */}
                    {activeRoleCategories.includes('kpi_metrics') && (
                      <div className="dashboard-card dashboard-col-12" style={{ border: 'none', background: 'transparent', boxShadow: 'none' }}>
                        <div className="metrics-grid" style={{ margin: 0 }}>
                          <div className="metric-card">
                            <div className="metric-info">
                              <h4>{isSoleOwnerMode ? 'My Owned Leads' : 'Branch Total Leads'}</h4>
                              <div className="metric-value">
                                <InteractiveDrillNumber
                                  sectionId="kpi"
                                  drillId="kpi-total-leads"
                                  title={isSoleOwnerMode ? 'My Owned Leads' : 'Branch Total Leads'}
                                  count={dashboardMetrics.total}
                                  items={currentBranchLeads}
                                  subtitle={`${activeBranch?.name || 'Active Branch'}`}
                                />
                              </div>
                            </div>
                            <div className="metric-icon-wrap metric-blue">
                              <Users size={22} />
                            </div>
                          </div>

                          <div className="metric-card">
                            <div className="metric-info">
                              <h4>Active Inquiries</h4>
                              <div className="metric-value">
                                <InteractiveDrillNumber
                                  sectionId="kpi"
                                  drillId="kpi-inquiries"
                                  title="Active Inquiries"
                                  count={dashboardMetrics.inquiry}
                                  items={currentBranchLeads.filter((l) => l.status === 'Inquiry')}
                                  subtitle="Stage 1 Pipeline"
                                />
                              </div>
                            </div>
                            <div className="metric-icon-wrap metric-purple">
                              <Bookmark size={22} />
                            </div>
                          </div>

                          <div className="metric-card">
                            <div className="metric-info">
                              <h4>Admitted & Enrolled</h4>
                              <div className="metric-value">
                                <InteractiveDrillNumber
                                  sectionId="kpi"
                                  drillId="kpi-enrolled-admitted"
                                  title="Admitted & Enrolled Students"
                                  count={dashboardMetrics.enrolled + dashboardMetrics.admitted}
                                  items={currentBranchLeads.filter((l) => l.status === 'Enrolled' || l.status === 'Admitted')}
                                  subtitle="Confirmed Admissions"
                                />
                              </div>
                            </div>
                            <div className="metric-icon-wrap metric-emerald">
                              <CheckCircle2 size={22} />
                            </div>
                          </div>

                          <div className="metric-card">
                            <div className="metric-info">
                              <h4>Conversion Rate</h4>
                              <div className="metric-value">
                                <InteractiveDrillNumber
                                  sectionId="kpi"
                                  drillId="kpi-conversion"
                                  title="Converted Students (Admitted & Enrolled)"
                                  count={`${dashboardMetrics.conversion}%`}
                                  displayValue={`${dashboardMetrics.conversion}%`}
                                  items={currentBranchLeads.filter((l) => l.status === 'Enrolled' || l.status === 'Admitted')}
                                  subtitle={`${dashboardMetrics.enrolled + dashboardMetrics.admitted} of ${dashboardMetrics.total} converted`}
                                />
                              </div>
                            </div>
                            <div className="metric-icon-wrap metric-amber">
                              <TrendingUp size={22} />
                            </div>
                          </div>

                          <div className="metric-card">
                            <div className="metric-info">
                              <h4>Active Branch Classes</h4>
                              <div className="metric-value">
                                <InteractiveDrillNumber
                                  sectionId="kpi"
                                  drillId="kpi-classes"
                                  title="Active Branch Classes"
                                  count={activeBranchClasses.length}
                                  items={currentBranchLeads.filter((l) => l.status === 'Enrolled')}
                                  subtitle={`${activeBranchClasses.length} Classes in ${activeBranch?.name || 'Branch'}`}
                                  previewSnippet={`Classes: ${activeBranchClasses.map(c => c.name).slice(0, 3).join(', ')}${activeBranchClasses.length > 3 ? ` +${activeBranchClasses.length - 3} more` : ''}`}
                                />
                              </div>
                            </div>
                            <div className="metric-icon-wrap metric-blue">
                              <BookOpen size={22} />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                    {renderDrillDownPanel('kpi')}

                    {/* 3. ADMISSIONS FUNNEL & PIPELINE VELOCITY */}
                    {activeRoleCategories.includes('admissions_pipeline') && (
                      <div className={`dashboard-card ${activeRoleCategories.includes('priority_followups') ? 'dashboard-col-7' : 'dashboard-col-12'}`}>
                        <div className="dashboard-card-header">
                          <div className="dashboard-card-title">
                            <TrendingUp size={16} color="#2563eb" />
                            <span>Admissions Pipeline & Stage Velocity</span>
                          </div>
                          <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>
                            {activeBranch?.name}
                          </span>
                        </div>
                        <div className="dashboard-card-body">
                          <div className="funnel-container">
                            {[
                              { key: 'Inquiry', label: '1. Inquiry', count: dashboardMetrics.inquiry, color: '#3b82f6' },
                              { key: 'Contacted', label: '2. Contacted', count: dashboardMetrics.contacted, color: '#6366f1' },
                              { key: 'Applied', label: '3. Applied', count: dashboardMetrics.applied, color: '#d97706' },
                              { key: 'Admitted', label: '4. Admitted', count: dashboardMetrics.admitted, color: '#059669' },
                              { key: 'Enrolled', label: '5. Enrolled', count: dashboardMetrics.enrolled, color: '#16a34a' },
                              { key: 'Lost', label: '6. Dropped / Lost', count: dashboardMetrics.lost, color: '#ef4444' },
                            ].map((stage) => {
                              const maxCount = Math.max(dashboardMetrics.total, 1);
                              const pct = Math.round((stage.count / maxCount) * 100);
                              const stageLeads = currentBranchLeads.filter((l) => l.status === stage.key);
                              return (
                                <div key={stage.key} className="funnel-row">
                                  <span className="funnel-stage-name">
                                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: stage.color }}></span>
                                    {stage.label}
                                  </span>
                                  <div className="funnel-bar-track">
                                    <div
                                      className="funnel-bar-fill"
                                      style={{
                                        width: `${Math.max(pct, stage.count > 0 ? 8 : 0)}%`,
                                        background: stage.color,
                                      }}
                                    >
                                      {stage.count > 0 && `${pct}%`}
                                    </div>
                                  </div>
                                  <span className="funnel-count-badge">
                                    <InteractiveDrillNumber
                                      sectionId="pipeline"
                                      drillId={`pipeline-stage-${stage.key}`}
                                      title={`Pipeline Stage: ${stage.label}`}
                                      count={stage.count}
                                      items={stageLeads}
                                      subtitle={`${pct}% of branch leads`}
                                    />
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 4. PRIORITY FOLLOW-UP QUEUE */}
                    {activeRoleCategories.includes('priority_followups') && (
                      <div className={`dashboard-card ${activeRoleCategories.includes('admissions_pipeline') ? 'dashboard-col-5' : 'dashboard-col-12'}`}>
                        <div className="dashboard-card-header">
                          <div className="dashboard-card-title">
                            <PhoneCall size={16} color="#ea580c" />
                            <span>Priority Follow-up Queue</span>
                          </div>
                          <InteractiveDrillNumber
                            sectionId="priority"
                            drillId="priority-action-needed"
                            title="Priority Follow-up Queue (Action Needed)"
                            count={priorityFollowupsList.length}
                            displayValue={`${priorityFollowupsList.length} Action Needed`}
                            items={priorityFollowupsList}
                            subtitle="High & Medium priority follow-ups"
                            style={{ background: '#ffedd5', color: '#c2410c', fontSize: '0.72rem', padding: '2px 8px', borderRadius: 10, fontWeight: 700 }}
                          />
                        </div>
                        <div className="dashboard-card-body" style={{ maxHeight: 330, overflowY: 'auto' }}>
                          {priorityFollowupsList.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '30px 10px', color: '#64748b', fontSize: '0.85rem' }}>
                              <CheckCircle2 size={28} color="#10b981" style={{ marginBottom: 6 }} />
                              <p style={{ margin: 0 }}>All high priority leads up to date!</p>
                            </div>
                          ) : (
                            <div className="priority-queue-list">
                              {priorityFollowupsList.map((lead) => (
                                <div key={lead.id} className="priority-queue-item">
                                  <div className="priority-queue-info">
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                      <span className="priority-lead-name">{lead.name}</span>
                                      <span
                                        style={{
                                          fontSize: '0.68rem',
                                          padding: '1px 6px',
                                          borderRadius: 4,
                                          fontWeight: 700,
                                          background: lead.priority === 'High' ? '#fee2e2' : '#fef3c7',
                                          color: lead.priority === 'High' ? '#b91c1c' : '#b45309',
                                        }}
                                      >
                                        {lead.priority}
                                      </span>
                                    </div>
                                    <div className="priority-lead-sub">
                                      <span>{lead.course}</span>
                                      {lead.area && <span>• 📍 {lead.area}</span>}
                                      <span>• 📞 {lead.parentPhone || lead.phone}</span>
                                    </div>
                                    {getReminderMeta(lead) && (
                                      <div style={{ marginTop: 3 }}>
                                        <span
                                          style={{
                                            fontSize: '0.66rem',
                                            fontWeight: 700,
                                            padding: '1px 6px',
                                            borderRadius: 8,
                                            background: getReminderMeta(lead).bg,
                                            color: getReminderMeta(lead).color,
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: 3,
                                          }}
                                        >
                                          {getReminderMeta(lead).label}
                                        </span>
                                      </div>
                                    )}
                                  </div>
                                  <div className="priority-lead-actions">
                                    <button
                                      className="btn-icon"
                                      title="Schedule Door Visit, Call or Campus Visit"
                                      onClick={() => handleOpenSchedule(lead)}
                                      style={{ color: '#0284c7', background: '#f0f9ff', width: 28, height: 28, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                    >
                                      <Calendar size={13} />
                                    </button>
                                    <a
                                      href={`tel:${lead.parentPhone || lead.phone}`}
                                      className="btn-icon"
                                      title="Direct Phone Call"
                                      style={{ color: '#16a34a', background: '#dcfce7', width: 28, height: 28, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                    >
                                      <Phone size={13} />
                                    </a>
                                    <a
                                      href={`https://wa.me/${(lead.parentPhone || lead.phone || '').replace(/[^0-9]/g, '')}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="btn-icon"
                                      title="Send WhatsApp Message"
                                      style={{ color: '#15803d', background: '#bbf7d0', width: 28, height: 28, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                    >
                                      <MessageCircle size={13} />
                                    </a>
                                    <button
                                      className="btn-icon"
                                      title="Open Student Profile & Address"
                                      onClick={() => {
                                        setSelectedLeadForDrawer(lead);
                                        setIsDrawerOpen(true);
                                        setActiveLead(lead);
                                        setIsDetailOpen(true);
                                      }}
                                      style={{ color: '#2563eb', background: '#eff6ff', width: 28, height: 28, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                    >
                                      <Eye size={13} />
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {renderDrillDownPanel('pipeline')}
                    {renderDrillDownPanel('priority')}

                    {/* 5. MULTI-BRANCH OPERATIONS & COMPARISON */}
                    {activeRoleCategories.includes('branch_performance') && (
                      <div className="dashboard-card dashboard-col-12">
                        <div className="dashboard-card-header">
                          <div className="dashboard-card-title">
                            <Building2 size={16} color="#0891b2" />
                            <span>Multi-Branch Operations & Performance (Assigned Workplaces)</span>
                          </div>
                          <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                            Seamless Branch Switching Active
                          </span>
                        </div>
                        <div className="dashboard-card-body">
                          <div className="branch-compare-grid">
                            {userAllowedBranches.map((b) => {
                              const isActive = b.id === activeBranchId;
                              const isPrimary = b.id === currentUser?.primaryBranchId;
                              const bLeads = leads.filter((l) => l.branchId === b.id && l.tenantId === activeTenantId);
                              const bEnrolled = bLeads.filter((l) => l.status === 'Enrolled' || l.status === 'Admitted').length;
                              const bRate = bLeads.length > 0 ? Math.round((bEnrolled / bLeads.length) * 100) : 0;
                              return (
                                <div key={b.id} className={`branch-compare-card ${isActive ? 'active-branch' : ''}`}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <div>
                                      <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>
                                        {b.name}
                                      </h4>
                                      <div style={{ fontSize: '0.775rem', color: '#64748b', marginTop: 2 }}>
                                        📍 {b.city} ({b.code})
                                      </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                                      {isPrimary && (
                                        <span style={{ fontSize: '0.68rem', fontWeight: 700, background: '#fef3c7', color: '#b45309', padding: '2px 6px', borderRadius: 4 }}>
                                          ★ Default Home
                                        </span>
                                      )}
                                      {isActive && (
                                        <span style={{ fontSize: '0.68rem', fontWeight: 700, background: '#dbeafe', color: '#1e40af', padding: '2px 6px', borderRadius: 4 }}>
                                          ✓ Active
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#334155', background: '#ffffff', padding: '8px 10px', borderRadius: 6, border: '1px solid #e2e8f0' }}>
                                    <div>
                                      Total Leads:{' '}
                                      <InteractiveDrillNumber
                                        sectionId="branch"
                                        drillId={`branch-leads-${b.id}`}
                                        title={`${b.name} - Total Leads`}
                                        count={bLeads.length}
                                        items={bLeads}
                                        subtitle={`Branch: ${b.city} (${b.code})`}
                                      />
                                    </div>
                                    <div>
                                      Enrolled:{' '}
                                      <InteractiveDrillNumber
                                        sectionId="branch"
                                        drillId={`branch-enrolled-${b.id}`}
                                        title={`${b.name} - Enrolled Students`}
                                        count={bEnrolled}
                                        items={bLeads.filter((l) => l.status === 'Enrolled' || l.status === 'Admitted')}
                                        subtitle={`Branch: ${b.city} (${b.code})`}
                                      />
                                    </div>
                                    <div>
                                      Rate:{' '}
                                      <InteractiveDrillNumber
                                        sectionId="branch"
                                        drillId={`branch-rate-${b.id}`}
                                        title={`${b.name} - Conversion Rate (${bRate}%)`}
                                        count={`${bRate}%`}
                                        displayValue={`${bRate}%`}
                                        items={bLeads.filter((l) => l.status === 'Enrolled' || l.status === 'Admitted')}
                                        subtitle={`${bEnrolled} of ${bLeads.length} enrolled`}
                                      />
                                    </div>
                                  </div>
                                  <div>
                                    {isActive ? (
                                      <span style={{ fontSize: '0.75rem', color: '#16a34a', fontWeight: 700 }}>
                                        ✓ Currently Active Branch Context
                                      </span>
                                    ) : (
                                      <button
                                        className="btn btn-primary btn-sm"
                                        onClick={() => handleSelectBranch(b.id)}
                                        style={{ width: '100%', fontSize: '0.775rem' }}
                                      >
                                        Switch to {b.name}
                                      </button>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}
                    {renderDrillDownPanel('branch')}

                    {/* 6. GEOGRAPHIC / RESIDENTIAL ADDRESS BREAKDOWN (MODULE 1 ADDRESS DATA) */}
                    {activeRoleCategories.includes('geographic_distribution') && (
                      <div className="dashboard-card dashboard-col-6">
                        <div className="dashboard-card-header">
                          <div className="dashboard-card-title">
                            <MapPin size={16} color="#e11d48" />
                            <span>Student Residential Address & Geographic Breakdown</span>
                          </div>
                          <span style={{ fontSize: '0.72rem', background: '#ffe4e6', color: '#be123c', padding: '2px 8px', borderRadius: 10, fontWeight: 700 }}>
                            Module 1 Address
                          </span>
                        </div>
                        <div className="dashboard-card-body">
                          <div style={{ marginBottom: 14 }}>
                            <div style={{ fontSize: '0.775rem', fontWeight: 700, color: '#475569', marginBottom: 6, textTransform: 'uppercase' }}>
                              Top Residential Localities & Areas
                            </div>
                            <div className="geo-chips-wrap">
                              {areaDistribution.slice(0, 6).map(([area, count]) => {
                                const areaLeads = currentBranchLeads.filter(
                                  (l) => (l.area || '').trim().toLowerCase() === area.trim().toLowerCase()
                                );
                                return (
                                  <span key={area} className="geo-chip" style={{ padding: '3px 8px' }}>
                                    <MapPin size={12} color="#e11d48" />
                                    <span style={{ marginRight: 4 }}>{area}</span>
                                    <InteractiveDrillNumber
                                      sectionId="geo"
                                      drillId={`geo-area-${area}`}
                                      title={`Residential Locality: ${area}`}
                                      count={count}
                                      items={areaLeads}
                                      subtitle={`Students residing in ${area}`}
                                      className="geo-chip-count"
                                    />
                                  </span>
                                );
                              })}
                            </div>
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 14, paddingTop: 14, borderTop: '1px solid #f1f5f9' }}>
                            <div>
                              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#475569', marginBottom: 6, textTransform: 'uppercase' }}>
                                Top Cities
                              </div>
                              <div className="geo-chips-wrap">
                                {cityDistribution.slice(0, 3).map(([city, count]) => {
                                  const cityLeads = currentBranchLeads.filter(
                                    (l) => (l.city || '').trim().toLowerCase() === city.trim().toLowerCase()
                                  );
                                  return (
                                    <span key={city} className="geo-chip" style={{ padding: '3px 8px' }}>
                                      <span style={{ marginRight: 4 }}>{city}</span>
                                      <InteractiveDrillNumber
                                        sectionId="geo"
                                        drillId={`geo-city-${city}`}
                                        title={`City: ${city}`}
                                        count={count}
                                        items={cityLeads}
                                        subtitle={`Students residing in ${city}`}
                                        className="geo-chip-count"
                                      />
                                    </span>
                                  );
                                })}
                              </div>
                            </div>

                            <div>
                              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#475569', marginBottom: 6, textTransform: 'uppercase' }}>
                                PIN Codes
                              </div>
                              <div className="geo-chips-wrap">
                                {pinDistribution.slice(0, 3).map(([pin, count]) => {
                                  const pinLeads = currentBranchLeads.filter(
                                    (l) => (l.pinCode || l.pincode || '').toString().trim() === pin.toString().trim()
                                  );
                                  return (
                                    <span key={pin} className="geo-chip" style={{ padding: '3px 8px' }}>
                                      <span style={{ marginRight: 4 }}>{pin}</span>
                                      <InteractiveDrillNumber
                                        sectionId="geo"
                                        drillId={`geo-pin-${pin}`}
                                        title={`PIN Code: ${pin}`}
                                        count={count}
                                        items={pinLeads}
                                        subtitle={`Students in PIN ${pin}`}
                                        className="geo-chip-count"
                                      />
                                    </span>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 7. ACADEMIC STRUCTURE & CLASSROOM CAPACITY */}
                    {activeRoleCategories.includes('academic_capacity') && (
                      <div className="dashboard-card dashboard-col-6">
                        <div className="dashboard-card-header">
                          <div className="dashboard-card-title">
                            <BookOpen size={16} color="#d97706" />
                            <span>Academic Batches & Classroom Capacity</span>
                          </div>
                          <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                            {activeBranchClasses.length} Branch Classes
                          </span>
                        </div>
                        <div className="dashboard-card-body">
                          {activeBranchClasses.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '30px 10px', color: '#64748b', fontSize: '0.85rem' }}>
                              No classes defined for this branch yet.
                            </div>
                          ) : (
                            <div className="capacity-list">
                              {activeBranchClasses.slice(0, 4).map((cls) => {
                                const pct = Math.round((cls.enrolledCount / cls.capacity) * 100);
                                const fillCol = pct >= 90 ? '#ef4444' : pct >= 75 ? '#f59e0b' : '#10b981';
                                const classStudents = currentBranchLeads.filter(
                                  (l) => l.classId === cls.id || l.className === cls.name || l.course === cls.courseId
                                );
                                return (
                                  <div key={cls.id} className="capacity-item">
                                    <div className="capacity-header">
                                      <span>{cls.name}</span>
                                      <InteractiveDrillNumber
                                        sectionId="academic"
                                        drillId={`academic-class-${cls.id}`}
                                        title={`Class: ${cls.name} (Enrolled Students)`}
                                        count={cls.enrolledCount}
                                        displayValue={`${cls.enrolledCount} / ${cls.capacity} (${pct}%)`}
                                        items={classStudents}
                                        subtitle={`Class capacity: ${cls.capacity} seats`}
                                        style={{ color: fillCol, fontWeight: 700 }}
                                      />
                                    </div>
                                    <div className="capacity-track">
                                      <div
                                        className="capacity-fill"
                                        style={{ width: `${Math.min(pct, 100)}%`, background: fillCol }}
                                      ></div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {renderDrillDownPanel('geo')}
                    {renderDrillDownPanel('academic')}

                    {/* 8. DROP REASONS & ATTRITION INTELLIGENCE */}
                    {activeRoleCategories.includes('drop_analytics') && (
                      <div className="dashboard-card dashboard-col-6">
                        <div className="dashboard-card-header">
                          <div className="dashboard-card-title">
                            <TrendingDown size={16} color="#ef4444" />
                            <span>Drop Reasons & Candidate Retention Intelligence</span>
                          </div>
                          <InteractiveDrillNumber
                            sectionId="drop"
                            drillId="drop-total-lost"
                            title="Total Lost / Dropped Leads"
                            count={dashboardMetrics.lost}
                            displayValue={`${dashboardMetrics.lost} Lost Leads`}
                            items={currentBranchLeads.filter((l) => l.status === 'Lost')}
                            subtitle="Discontinued candidates"
                            style={{ fontSize: '0.75rem', color: '#b91c1c', fontWeight: 700 }}
                          />
                        </div>
                        <div className="dashboard-card-body">
                          {dashboardMetrics.lost === 0 ? (
                            <div style={{ textAlign: 'center', padding: '24px 10px', color: '#16a34a', fontSize: '0.85rem' }}>
                              <CheckCircle2 size={24} color="#16a34a" style={{ marginBottom: 4 }} />
                              <p style={{ margin: 0 }}>Zero candidate drops in this branch!</p>
                            </div>
                          ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                              {Object.entries(dropReasonsStats)
                                .filter(([, count]) => count > 0)
                                .map(([rName, count]) => {
                                  const pct = Math.round((count / Math.max(dashboardMetrics.lost, 1)) * 100);
                                  const droppedWithReason = currentBranchLeads.filter(
                                    (l) => l.status === 'Lost' && (l.dropReason === rName || l.reason === rName)
                                  );
                                  return (
                                    <div key={rName}>
                                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: 3 }}>
                                        <span>{rName}</span>
                                        <InteractiveDrillNumber
                                          sectionId="drop"
                                          drillId={`drop-reason-${rName}`}
                                          title={`Drop Reason: ${rName}`}
                                          count={count}
                                          displayValue={`${count} (${pct}%)`}
                                          items={droppedWithReason}
                                          subtitle={`${pct}% of dropped candidates`}
                                        />
                                      </div>
                                      <div style={{ height: 8, background: '#f1f5f9', borderRadius: 4, overflow: 'hidden' }}>
                                        <div style={{ width: `${pct}%`, height: '100%', background: '#ef4444', borderRadius: 4 }}></div>
                                      </div>
                                    </div>
                                  );
                                })}
                              <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 6, padding: '8px 10px', fontSize: '0.775rem', color: '#991b1b', marginTop: 6 }}>
                                💡 <strong>Intervention Tip:</strong> Offer fee installment plans or 15% merit scholarship to re-engage fee-dropped applicants.
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* 9. RECENT BRANCH OPERATIONS STREAM */}
                    {activeRoleCategories.includes('recent_activities') && (
                      <div className="dashboard-card dashboard-col-6">
                        <div className="dashboard-card-header">
                          <div className="dashboard-card-title">
                            <Activity size={16} color="#059669" />
                            <span>Live Branch Activity & Audit Stream</span>
                          </div>
                          <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                            Real-time Feed
                          </span>
                        </div>
                        <div className="dashboard-card-body" style={{ maxHeight: 260, overflowY: 'auto' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {branchActivities
                              .filter((a) => !a.branchId || a.branchId === activeBranchId)
                              .slice(0, 4)
                              .map((act) => (
                                <div key={act.id} style={{ display: 'flex', gap: 10, paddingBottom: 8, borderBottom: '1px solid #f1f5f9' }}>
                                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#059669', marginTop: 5, flexShrink: 0 }}></div>
                                  <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                      <span style={{ fontSize: '0.825rem', fontWeight: 700, color: '#0f172a' }}>{act.title}</span>
                                      <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{act.timestamp}</span>
                                    </div>
                                    <div style={{ fontSize: '0.775rem', color: '#475569', marginTop: 2 }}>{act.description}</div>
                                    <div style={{ fontSize: '0.72rem', color: '#2563eb', marginTop: 2, fontWeight: 600 }}>Staff: {act.user}</div>
                                  </div>
                                </div>
                              ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {renderDrillDownPanel('drop')}

                    {/* 10. COUNSELOR & STAFF WORKLOAD */}
                    {activeRoleCategories.includes('staff_workload') && canManageUsers && (
                      <div className="dashboard-card dashboard-col-12">
                        <div className="dashboard-card-header">
                          <div className="dashboard-card-title">
                            <Users size={16} color="#2563eb" />
                            <span>Counselor Allocation & Team Workload</span>
                          </div>
                          <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                            Supervisor Oversight
                          </span>
                        </div>
                        <div className="dashboard-card-body">
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                            {staffDistribution.map(([staffName, s]) => {
                              const staffLeads = currentBranchLeads.filter(
                                (l) => (l.assignedTo || l.ownerName) === staffName
                              );
                              const staffInq = staffLeads.filter((l) => l.status === 'Inquiry');
                              const staffEnrolled = staffLeads.filter(
                                (l) => l.status === 'Enrolled' || l.status === 'Admitted'
                              );
                              return (
                                <div key={staffName} style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: '12px 14px', background: '#f8fafc' }}>
                                  <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>
                                    {staffName}
                                  </div>
                                  <div style={{ fontSize: '0.775rem', color: '#64748b', display: 'flex', justifyContent: 'space-between' }}>
                                    <span>
                                      Assigned:{' '}
                                      <InteractiveDrillNumber
                                        sectionId="staff"
                                        drillId={`staff-assigned-${staffName}`}
                                        title={`${staffName} - All Assigned Leads`}
                                        count={s.total}
                                        items={staffLeads}
                                        subtitle="Complete counselor assignment"
                                      />
                                    </span>
                                    <span>
                                      Inquiries:{' '}
                                      <InteractiveDrillNumber
                                        sectionId="staff"
                                        drillId={`staff-inq-${staffName}`}
                                        title={`${staffName} - Active Inquiries`}
                                        count={s.inq}
                                        items={staffInq}
                                        subtitle="Early stage inquiries"
                                      />
                                    </span>
                                    <span>
                                      Enrolled:{' '}
                                      <InteractiveDrillNumber
                                        sectionId="staff"
                                        drillId={`staff-enrolled-${staffName}`}
                                        title={`${staffName} - Enrolled Students`}
                                        count={s.enrolled}
                                        items={staffEnrolled}
                                        subtitle="Successfully admitted"
                                      />
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}
                    {renderDrillDownPanel('staff')}
                  </div>
                )}
              </div>
            )}

            {/* ======================================================== */}
            {/* TAB 1: ADMISSIONS & LEADS (MARKED TO COURSE, CLASS & GROUP) */}
            {/* ======================================================== */}
            {activeTab === 'leads' && (
              <>
                {/* KPI Cards */}
                <div className="metrics-grid">
                  <div className="metric-card">
                    <div className="metric-info">
                      <h4>Total Leads</h4>
                      <div className="metric-value">{filteredLeads.length}</div>
                    </div>
                    <div className="metric-icon-wrap metric-blue">
                      <Users size={22} />
                    </div>
                  </div>

                  <div className="metric-card">
                    <div className="metric-info">
                      <h4>Courses Available</h4>
                      <div className="metric-value">{tenantCourses.length}</div>
                    </div>
                    <div className="metric-icon-wrap metric-purple">
                      <Bookmark size={22} />
                    </div>
                  </div>

                  <div className="metric-card">
                    <div className="metric-info">
                      <h4>Branch Classes</h4>
                      <div className="metric-value">{activeBranchClasses.length}</div>
                    </div>
                    <div className="metric-icon-wrap metric-amber">
                      <BookOpen size={22} />
                    </div>
                  </div>

                  <div className="metric-card">
                    <div className="metric-info">
                      <h4>Sections & Groups</h4>
                      <div className="metric-value">{tenantGroups.length}</div>
                    </div>
                    <div className="metric-icon-wrap metric-emerald">
                      <Layers3 size={22} />
                    </div>
                  </div>
                </div>

                {/* Filter and Search Controls */}
                <div className="controls-card">
                  <div className="search-box">
                    <Search size={16} className="search-icon" />
                    <input
                      type="text"
                      className="search-input"
                      placeholder="Search student, course, group, mandatory address, locality, landmark..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>

                  <div className="filters-group">
                    <label style={{ fontSize: '0.825rem', display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={filterByBranch}
                        onChange={(e) => setFilterByBranch(e.target.checked)}
                      />
                      <span>Only {activeBranch?.name}</span>
                    </label>

                    {/* Filter by Course */}
                    <select
                      className="select-filter"
                      value={courseFilter}
                      onChange={(e) => setCourseFilter(e.target.value)}
                    >
                      <option value="All Courses">All Courses</option>
                      {tenantCourses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.code})
                        </option>
                      ))}
                    </select>

                    {/* Filter by Class */}
                    <select
                      className="select-filter"
                      value={classFilter}
                      onChange={(e) => setClassFilter(e.target.value)}
                    >
                      <option value="All Classes">All Classes</option>
                      {tenantClasses.map((cls) => (
                        <option key={cls.id} value={cls.id}>
                          {cls.name}
                        </option>
                      ))}
                    </select>

                    {/* Filter by Group */}
                    <select
                      className="select-filter"
                      value={groupFilter}
                      onChange={(e) => setGroupFilter(e.target.value)}
                    >
                      <option value="All Groups">All Groups / Sections</option>
                      {tenantGroups.map((grp) => (
                        <option key={grp.id} value={grp.id}>
                          {grp.name} ({grp.type})
                        </option>
                      ))}
                    </select>

                    <select
                      className="select-filter"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                    >
                      {STATUS_LIST.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>

                    <button
                      className="btn btn-secondary"
                      onClick={handleOpenAddUser}
                      title="Add Staff Member (Counselor, Telecaller, Teacher) into CRM for lead assignment"
                      style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#eff6ff', borderColor: '#bfdbfe', color: '#1d4ed8', fontWeight: 600 }}
                    >
                      <UserPlus size={16} color="#2563eb" />
                      <span>+ Add Staff Member</span>
                    </button>
                    <button
                      className="btn btn-secondary"
                      onClick={() => {
                        setQrSelectedBranch(activeBranch || DEFAULT_PRAGATI_CAMPUSES[0]);
                        setIsQrModalOpen(true);
                      }}
                      title="Generate Branch QR Codes & Open Walk-in Public Web Inquiry Form"
                      style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#f5f3ff', borderColor: '#ddd6fe', color: '#6d28d9', fontWeight: 600 }}
                    >
                      <QrCode size={16} color="#7c3aed" />
                      <span>📱 Campus QR & Web Form</span>
                    </button>
                    <button className="btn btn-secondary" onClick={() => setIsImportModalOpen(true)} title="Bulk Import Student Leads via Excel / CSV">
                      <Upload size={16} /> Import (Excel/CSV)
                    </button>
                    <button className="btn btn-primary" onClick={handleOpenNewLead} title="Fast Lead Intake (< 30s)">
                      <Plus size={16} /> ⚡ Quick Add Lead (&lt; 30s)
                    </button>
                  </div>
                </div>

                {/* View Mode Toggle Bar: Leads Directory vs Inbound & Area vs Dropped vs Branch Activities */}
                <div className="leads-view-mode-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <button
                      className={`view-mode-tab-btn ${leadsViewMode === 'table' ? 'active' : ''}`}
                      onClick={() => setLeadsViewMode('table')}
                    >
                      <Layers size={15} /> Leads Directory ({filteredLeads.length})
                    </button>
                    <button
                      className={`view-mode-tab-btn ${leadsViewMode === 'inbound' ? 'active' : ''}`}
                      onClick={() => setLeadsViewMode('inbound')}
                    >
                      <Upload size={15} /> 📥 Inbound & Area Allocation ({unassignedInboundLeads.length})
                    </button>
                    <button
                      className={`view-mode-tab-btn ${leadsViewMode === 'dropped' ? 'active' : ''}`}
                      onClick={() => setLeadsViewMode('dropped')}
                    >
                      <UserX size={15} /> ❌ Dropped Leads & Reasons ({droppedLeads.length})
                    </button>
                    <button
                      className={`view-mode-tab-btn ${leadsViewMode === 'activities' ? 'active' : ''}`}
                      onClick={() => setLeadsViewMode('activities')}
                    >
                      <Activity size={15} /> Branch Activities ({activeBranchActivities.length})
                    </button>
                  </div>

                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => setIsDropConfigModalOpen(true)}
                      title="Configure Custom Drop Reasons for Tenant"
                    >
                      <Settings size={14} /> Drop Reasons Config
                    </button>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => setIsMobileViewMode(true)}
                      title="Launch PRV Staff & Teacher Mobile Smartphone App"
                    >
                      <Smartphone size={14} /> Open PRV Mobile App
                    </button>
                  </div>
                </div>

                {/* VIEW 1: INBOUND LEADS & AREA-BASED MANUAL ALLOCATION */}
                {leadsViewMode === 'inbound' && (
                  <div className="inbound-queue-container" style={{ marginTop: 14 }}>
                    <div className="inbound-queue-header" style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 16, marginBottom: 14 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
                        <div>
                          <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span>📥 Inbound Leads & Area-Based Manual Allocation</span>
                            <span className="table-count-badge">{unassignedInboundLeads.length} Unassigned Leads</span>
                          </h3>
                          <p style={{ margin: '4px 0 0', fontSize: '0.825rem', color: '#64748b' }}>
                            Leads acquired through Walk-ins, WhatsApp Inquiries, Google Ads, Meta Ads, and Bulk File Uploads.
                            Leads are grouped by Area (<code>locality</code>) and manually assigned to staff/teachers in charge of that area as Sole Owner.
                          </p>
                        </div>

                        <div style={{ display: 'flex', gap: 8 }}>
                          <button className="btn btn-secondary btn-sm" onClick={() => setIsImportModalOpen(true)}>
                            <Upload size={14} /> Bulk Upload Leads File (CSV)
                          </button>
                        </div>
                      </div>

                      {/* Area Filtering Pills */}
                      <div style={{ marginTop: 14, display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#475569' }}>Filter by Lead Area:</span>
                        <button
                          className={`area-filter-chip ${inboundAreaFilter === 'ALL' ? 'active' : ''}`}
                          onClick={() => setInboundAreaFilter('ALL')}
                          style={{
                            padding: '4px 10px',
                            borderRadius: 20,
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            border: '1px solid #cbd5e1',
                            cursor: 'pointer',
                            background: inboundAreaFilter === 'ALL' ? '#2563eb' : '#f8fafc',
                            color: inboundAreaFilter === 'ALL' ? '#ffffff' : '#334155',
                          }}
                        >
                          All Areas ({unassignedInboundLeads.length})
                        </button>
                        {inboundDistinctAreas.map((areaName) => {
                          const count = unassignedInboundLeads.filter((l) => (l.locality || '').toLowerCase() === areaName.toLowerCase()).length;
                          const isSel = inboundAreaFilter.toLowerCase() === areaName.toLowerCase();
                          return (
                            <button
                              key={areaName}
                              className={`area-filter-chip ${isSel ? 'active' : ''}`}
                              onClick={() => setInboundAreaFilter(areaName)}
                              style={{
                                padding: '4px 10px',
                                borderRadius: 20,
                                fontSize: '0.75rem',
                                fontWeight: 600,
                                border: '1px solid #cbd5e1',
                                cursor: 'pointer',
                                background: isSel ? '#2563eb' : '#f8fafc',
                                color: isSel ? '#ffffff' : '#334155',
                              }}
                            >
                              📍 {areaName} ({count})
                            </button>
                          );
                        })}
                      </div>

                      {/* Bulk Area Assignment Action Bar */}
                      {inboundAreaFilter !== 'ALL' && (
                        <div style={{ marginTop: 12, padding: '10px 14px', background: '#eff6ff', borderRadius: 8, border: '1px solid #bfdbfe', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                          <div style={{ fontSize: '0.825rem', color: '#1e40af' }}>
                            Assign all <strong>{filteredInboundLeads.length} unassigned leads</strong> in <strong>"{inboundAreaFilter}"</strong> to an area coordinator:
                          </div>
                          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                            <select
                              id="bulkAreaAssigneeSelect"
                              className="form-select"
                              style={{ padding: '4px 8px', fontSize: '0.8rem', minWidth: 200 }}
                              defaultValue=""
                            >
                              <option value="" disabled>-- Select Staff Member --</option>
                              {tenantStaffMembers
                                .filter((u) => u.role !== 'super_admin')
                                .map((u) => (
                                  <option key={u.id} value={u.id}>
                                    {u.name} ({ROLE_DEFINITIONS[u.role]?.label || u.role})
                                  </option>
                                ))}
                            </select>
                            <button
                              className="btn btn-primary btn-sm"
                              onClick={() => {
                                const sel = document.getElementById('bulkAreaAssigneeSelect');
                                if (sel && sel.value) {
                                  handleBulkAssignByArea(inboundAreaFilter, sel.value);
                                } else {
                                  showToast('⚠️ Please select a staff member first.');
                                }
                              }}
                            >
                              Assign All to Staff
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Inbound Leads Table */}
                    <div className="table-card">
                      <div className="table-wrapper">
                        <table className="crm-table">
                          <thead>
                            <tr>
                              <th>Lead ID & Source</th>
                              <th>Student & Parent</th>
                              <th>Contact Details</th>
                              <th>Area (Locality) & Address</th>
                              <th>Course Inquiry</th>
                              <th>Allocation Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredInboundLeads.length === 0 ? (
                              <tr>
                                <td colSpan="6">
                                  <div style={{ textAlign: 'center', padding: '40px 20px', color: '#64748b' }}>
                                    <CheckCircle2 size={32} color="#16a34a" style={{ marginBottom: 8 }} />
                                    <p>All inbound leads in this category have been assigned to sole owners!</p>
                                  </div>
                                </td>
                              </tr>
                            ) : (
                              filteredInboundLeads.map((lead) => (
                                <tr key={lead.id}>
                                  <td>
                                    <strong style={{ color: '#2563eb' }}>{lead.id}</strong>
                                    <div>
                                      <span className="source-badge-chip" style={{ background: '#f1f5f9', color: '#475569', padding: '2px 6px', borderRadius: 4, fontSize: '0.7rem', fontWeight: 600 }}>
                                        {lead.source || 'Walk-in'}
                                      </span>
                                    </div>
                                  </td>

                                  <td>
                                    <div className="student-name">{lead.name}</div>
                                    <div style={{ fontSize: '0.75rem', color: '#475569' }}>
                                      Parent: <strong>{lead.parentName || 'Parent / Guardian'}</strong>
                                    </div>
                                  </td>

                                  <td>
                                    <div className="student-contact">📱 {lead.parentPhone || lead.phone}</div>
                                    <div className="student-contact">✉️ {lead.email}</div>
                                  </td>

                                  <td>
                                    <div style={{ fontWeight: 700, color: '#0f172a' }}>
                                      📍 Area: <span style={{ color: '#2563eb' }}>{lead.locality || 'General'}</span>
                                    </div>
                                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 2 }}>
                                      {lead.doorNo ? `Door: ${lead.doorNo}, ` : ''}{lead.address}
                                    </div>
                                    <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>
                                      Campus: {lead.campus || activeBranch?.name}
                                    </div>
                                  </td>

                                  <td>
                                    <div className="lead-course-badge" style={{ fontSize: '0.75rem' }}>
                                      🎓 {lead.course || 'General Program'}
                                    </div>
                                  </td>

                                  <td>
                                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                                      <button
                                        className="btn-contact-call btn-icon"
                                        onClick={() => handleOpenCall(lead)}
                                        title="Call Parent"
                                        style={{ color: '#16a34a' }}
                                      >
                                        <Phone size={15} />
                                      </button>
                                      <button
                                        className="btn-contact-wa btn-icon"
                                        onClick={() => handleOpenWhatsApp(lead)}
                                        title="WhatsApp Parent"
                                        style={{ color: '#22c55e' }}
                                      >
                                        <MessageSquare size={15} />
                                      </button>
                                      <button
                                        className="btn btn-primary btn-sm"
                                        onClick={() => handleOpenAssignModal(lead)}
                                        style={{ fontSize: '0.75rem', padding: '4px 8px' }}
                                      >
                                        Assign Sole Owner
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* VIEW 2: DROPPED LEADS & REASONS BREAKDOWN */}
                {leadsViewMode === 'dropped' && (
                  <div className="dropped-leads-container" style={{ marginTop: 14 }}>
                    <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 16, marginBottom: 14 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
                        <div>
                          <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#991b1b', display: 'flex', alignItems: 'center', gap: 8 }}>
                            <UserX size={20} color="#dc2626" />
                            <span>Dropped Leads Registry & Drop Reasons Analytics</span>
                            <span className="table-count-badge" style={{ background: '#fee2e2', color: '#991b1b' }}>
                              {droppedLeads.length} Total Dropped
                            </span>
                          </h3>
                          <p style={{ margin: '4px 0 0', fontSize: '0.825rem', color: '#64748b' }}>
                            Leads that did not convert into admissions (fee structure, previous school retention, affordability, etc.).
                            Configured and managed by the Tenant Admin as per organizational requirements.
                          </p>
                        </div>

                        <button className="btn btn-secondary btn-sm" onClick={() => setIsDropConfigModalOpen(true)}>
                          <Settings size={14} /> + Add / Configure Drop Reasons
                        </button>
                      </div>

                      {/* Drop Reasons Analytics Grid */}
                      <div className="drop-analytics-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10, marginTop: 16 }}>
                        {dropReasons.map((dr) => {
                          const count = dropReasonsStats[dr.name] || 0;
                          const pct = droppedLeads.length > 0 ? ((count / droppedLeads.length) * 100).toFixed(0) : 0;
                          return (
                            <div key={dr.id} className="drop-reason-card" style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: '10px 12px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
                                  {dr.category || 'Reason'}
                                </span>
                                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: count > 0 ? '#dc2626' : '#94a3b8' }}>
                                  {pct}%
                                </span>
                              </div>
                              <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#0f172a', margin: '4px 0' }}>
                                {dr.name}
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{dr.description}</span>
                                <strong style={{ fontSize: '1.05rem', color: '#dc2626' }}>{count}</strong>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Dropped Leads Table */}
                    <div className="table-card">
                      <div className="table-wrapper">
                        <table className="crm-table">
                          <thead>
                            <tr>
                              <th>Lead ID</th>
                              <th>Student & Parent</th>
                              <th>Contact Details</th>
                              <th>Drop Reason & Remarks</th>
                              <th>Dropped By / Date</th>
                              <th>Re-engagement Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {droppedLeads.length === 0 ? (
                              <tr>
                                <td colSpan="6">
                                  <div style={{ textAlign: 'center', padding: '40px 20px', color: '#64748b' }}>
                                    <CheckCircle size={32} color="#16a34a" style={{ marginBottom: 8 }} />
                                    <p>No leads currently marked as dropped.</p>
                                  </div>
                                </td>
                              </tr>
                            ) : (
                              droppedLeads.map((lead) => (
                                <tr key={lead.id}>
                                  <td>
                                    <strong style={{ color: '#64748b' }}>{lead.id}</strong>
                                    <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{lead.campus}</div>
                                  </td>

                                  <td>
                                    <div className="student-name" style={{ textDecoration: 'line-through', color: '#64748b' }}>
                                      {lead.name}
                                    </div>
                                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                                      Parent: {lead.parentName || 'Parent / Guardian'}
                                    </div>
                                  </td>

                                  <td>
                                    <div className="student-contact">📱 {lead.parentPhone || lead.phone}</div>
                                    <div className="student-contact">✉️ {lead.email}</div>
                                  </td>

                                  <td>
                                    <span className="status-badge" style={{ background: '#fee2e2', color: '#991b1b', fontWeight: 700 }}>
                                      ❌ {lead.dropReason || 'Dropped'}
                                    </span>
                                    {lead.dropRemarks && (
                                      <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: 4, fontStyle: 'italic' }}>
                                        "{lead.dropRemarks}"
                                      </div>
                                    )}
                                  </td>

                                  <td>
                                    <div style={{ fontSize: '0.75rem', fontWeight: 600 }}>{lead.droppedBy || lead.assignedTo || 'Counselor'}</div>
                                    <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{lead.droppedAt || lead.createdAt}</div>
                                  </td>

                                  <td>
                                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                                      <button
                                        className="btn-icon"
                                        onClick={() => handleOpenCall(lead)}
                                        title="Call Parent for Follow-up / Fee Discount"
                                        style={{ color: '#16a34a' }}
                                      >
                                        <Phone size={15} />
                                      </button>
                                      <button
                                        className="btn-icon"
                                        onClick={() => handleOpenWhatsApp(lead)}
                                        title="WhatsApp Parent with Scholarship Offer"
                                        style={{ color: '#22c55e' }}
                                      >
                                        <MessageSquare size={15} />
                                      </button>
                                      <button
                                        className="btn btn-secondary btn-sm"
                                        onClick={() => {
                                          setLeads(
                                            leads.map((l) =>
                                              l.id === lead.id
                                                ? { ...l, status: 'Inquiry', dropReason: null, dropRemarks: null }
                                                : l
                                            )
                                          );
                                          showToast(`Lead "${lead.name}" reactivated back to Inquiry pipeline.`);
                                        }}
                                        style={{ fontSize: '0.75rem', padding: '3px 8px' }}
                                      >
                                        Reactivate
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* VIEW 3: BRANCH ACTIVITIES & SUPERVISION VIEW */}
                {leadsViewMode === 'activities' && (
                  <div className="table-card branch-activities-card">
                    <div className="table-header-bar">
                      <div className="table-title">
                        <Activity size={18} color="#2563eb" />
                        <span>Branch Activities Stream: {activeBranch?.name}</span>
                        <span className="table-count-badge">{activeBranchActivities.length} activities</span>
                      </div>
                      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                        <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                          Physical Home: <strong>{userPrimaryBranch?.name}</strong>
                        </span>
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => setIsActivityModalOpen(true)}
                        >
                          <Plus size={14} /> Log Branch Activity / Note
                        </button>
                      </div>
                    </div>

                    <div className="branch-activity-intro">
                      <div className="activity-branch-kpi-banner">
                        <div>
                          <div className="kpi-banner-title">Branch Overview: {activeBranch?.name} ({activeBranch?.code})</div>
                          <div className="kpi-banner-sub">
                            📍 {activeBranch?.address}, {activeBranch?.city} • {activeOrg?.name}
                          </div>
                        </div>
                        <div className="kpi-banner-stats">
                          <div className="kpi-pill">Total Leads: <strong>{filteredLeads.length}</strong></div>
                          <div className="kpi-pill">Active Batches: <strong>{activeBranchClasses.length}</strong></div>
                          <div className="kpi-pill">Recent Logs: <strong>{activeBranchActivities.length}</strong></div>
                        </div>
                      </div>
                    </div>

                    <div className="activity-timeline-list">
                      {activeBranchActivities.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '40px 20px', color: '#64748b' }}>
                          <AlertCircle size={32} color="#cbd5e1" style={{ marginBottom: 8 }} />
                          <p>No recent activity logs recorded for {activeBranch?.name}.</p>
                          <button
                            className="btn btn-secondary btn-sm"
                            style={{ marginTop: 10 }}
                            onClick={() => setIsActivityModalOpen(true)}
                          >
                            <Plus size={14} /> Log First Activity for this Branch
                          </button>
                        </div>
                      ) : (
                        activeBranchActivities.map((act) => (
                          <div key={act.id} className="activity-timeline-item">
                            <div className="activity-icon-bubble">
                              <CheckCircle2 size={16} color="#2563eb" />
                            </div>
                            <div className="activity-content-box">
                              <div className="activity-top-row">
                                <h4 className="activity-title">{act.title}</h4>
                                <div className="activity-time-chip">
                                  <Clock size={12} /> {act.timestamp}
                                </div>
                              </div>
                              <p className="activity-desc">{act.description}</p>
                              <div className="activity-footer-row">
                                <span className="activity-user-tag">Logged by: <strong>{act.user}</strong></span>
                                {act.statusBadge && (
                                  <span className={`status-badge status-${act.statusBadge.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}>
                                    {act.statusBadge}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {/* VIEW 4: LEADS ROSTER TABLE VIEW */}
                {leadsViewMode === 'table' && (
                  <div className="table-card">
                    <div className="table-header-bar">
                      <div className="table-title">
                        <Layers size={18} />
                        <span>Student Leads Roster</span>
                        <span className="table-count-badge">{filteredLeads.length} leads</span>
                        {isSoleOwnerMode && (
                          <span className="sole-owner-indicator" style={{ background: '#dbeafe', color: '#1e40af', padding: '2px 8px', borderRadius: 12, fontSize: '0.725rem', fontWeight: 700 }}>
                            🔒 Sole Ownership: Showing only leads owned by {currentUser.name}
                          </span>
                        )}
                      </div>
                      <div className="address-requirement-indicator" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span>
                          <span className="mandatory-dot">•</span> <strong>Street Address: Mandatory (*)</strong> | Area & Landmark: Optional
                        </span>
                        <button
                          className="btn-address-rules-toggle"
                          onClick={() => setIsAddressConfigOpen(!isAddressConfigOpen)}
                          title="View Address & Attendance Mandatory Field Options"
                        >
                          <Settings size={13} /> Attend Options {addressConfig.isAttendAddressMandatory && '• Attend Address Req'}
                        </button>
                      </div>
                    </div>

                    {/* Inline Address & Attendance Configuration Popover */}
                    {isAddressConfigOpen && (
                      <div className="address-options-inline-panel">
                        <div className="address-options-title">
                          <Settings size={15} color="#2563eb" />
                          <strong>Address & Attendance Field Validation Options</strong>
                          <button className="btn-close-mini" onClick={() => setIsAddressConfigOpen(false)}>
                            <X size={14} />
                          </button>
                        </div>
                        <div className="address-options-grid">
                          <label className="address-option-item locked-option">
                            <input type="checkbox" checked={true} disabled={true} />
                            <div>
                              <div className="opt-label-bold">Street Address: Mandatory Required Field (*)</div>
                              <div className="opt-label-desc">Strictly enforced in lead entry and lead import forms.</div>
                            </div>
                          </label>

                          <label className="address-option-item locked-option">
                            <input type="checkbox" checked={false} disabled={true} />
                            <div>
                              <div className="opt-label-bold">Area / Locality & Landmark: Optional</div>
                              <div className="opt-label-desc">Optional secondary fields; not required for saving or import.</div>
                            </div>
                          </label>

                          <label className="address-option-item">
                            <input
                              type="checkbox"
                              checked={addressConfig.isAttendAddressMandatory}
                              onChange={(e) =>
                                setAddressConfig({ ...addressConfig, isAttendAddressMandatory: e.target.checked })
                              }
                            />
                            <div>
                              <div className="opt-label-bold">Mark Attend Address as Mandatory Field</div>
                              <div className="opt-label-desc">When checked, candidate's attend address must be provided in lead entry & import.</div>
                            </div>
                          </label>

                          <label className="address-option-item">
                            <input
                              type="checkbox"
                              checked={addressConfig.isAttendStatusMandatory}
                              onChange={(e) =>
                                setAddressConfig({ ...addressConfig, isAttendStatusMandatory: e.target.checked })
                              }
                            />
                            <div>
                              <div className="opt-label-bold">Mark Attend Status as Mandatory Field</div>
                              <div className="opt-label-desc">When checked, candidate attendance confirmation is mandatory.</div>
                            </div>
                          </label>
                        </div>
                      </div>
                    )}

                    <div className="table-wrapper">
                      <table className="crm-table">
                        <thead>
                          <tr>
                            <th>Lead ID</th>
                            <th>Student & Parent Contact</th>
                            <th>Sole Owner</th>
                            {/* ACADEMIC ALLOCATION: COURSE, CLASS & SECTION / GROUP */}
                            <th style={{ minWidth: 200 }}>
                              Program & Group Allocation
                              <span className="address-header-subtitle">
                                Course → Class / Batch → Section / Group
                              </span>
                            </th>
                            {/* MANDATORY ADDRESS DETAILS */}
                            <th className="address-col-header">
                              Address & Attendance Details
                              <span className="address-header-subtitle">
                                Mandatory Address* • Area (Opt) • Landmark (Opt) • Attend Address
                              </span>
                            </th>
                            <th>Status</th>
                            <th>Direct Contact & Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredLeads.length === 0 ? (
                            <tr>
                              <td colSpan="7">
                                <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
                                  <AlertCircle size={36} color="#cbd5e1" style={{ marginBottom: 10 }} />
                                  <p>No student leads found matching current branch or filters.</p>
                                  <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 12 }}>
                                    <button
                                      className="btn btn-secondary btn-sm"
                                      onClick={() => setIsImportModalOpen(true)}
                                    >
                                      <Upload size={14} /> Import Leads via CSV
                                    </button>
                                    <button
                                      className="btn btn-primary btn-sm"
                                      onClick={handleOpenNewLead}
                                    >
                                      <Plus size={14} /> Add First Lead to {activeBranch?.name}
                                    </button>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          ) : (
                            filteredLeads.map((lead) => {
                              const matchedCourse = tenantCourses.find((c) => c.id === lead.courseId);
                              const matchedClass = tenantClasses.find((c) => c.id === lead.classId);
                              const matchedGroup = tenantGroups.find((g) => g.id === lead.groupId);

                              return (
                                <tr key={lead.id}>
                                  <td>
                                    <strong style={{ color: '#2563eb' }}>{lead.id}</strong>
                                    <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
                                      {lead.campus || activeBranch?.name}
                                    </div>
                                    <div style={{ fontSize: '0.68rem', color: '#64748b', marginTop: 2 }}>
                                      Source: {lead.source || 'Walk-in'}
                                    </div>
                                  </td>

                                  <td>
                                    <div className="student-name">{lead.name}</div>
                                    <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: 2 }}>
                                      Parent: <strong>{lead.parentName || 'Parent / Guardian'}</strong>
                                    </div>
                                    <div className="student-contact" style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 2 }}>
                                      <span>📱 {lead.parentPhone || lead.phone}</span>
                                    </div>
                                    <div className="student-contact">{lead.email}</div>
                                    {getReminderMeta(lead) && (
                                      <div style={{ marginTop: 4 }}>
                                        <span
                                          style={{
                                            fontSize: '0.68rem',
                                            fontWeight: 700,
                                            padding: '2px 8px',
                                            borderRadius: 12,
                                            background: getReminderMeta(lead).bg,
                                            color: getReminderMeta(lead).color,
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: 4,
                                            cursor: 'pointer',
                                          }}
                                          onClick={() => handleOpenSchedule(lead)}
                                          title="Click to view or reschedule follow-up"
                                        >
                                          {getReminderMeta(lead).label}
                                        </span>
                                      </div>
                                    )}
                                  </td>

                                  <td>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                                      <div className="owner-pill-sole" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 12, padding: '3px 8px', fontSize: '0.75rem', fontWeight: 600, color: '#1e40af', width: 'fit-content' }}>
                                        <Shield size={12} color="#2563eb" />
                                        <span>{lead.ownerName || lead.assignedTo || 'Unassigned'}</span>
                                      </div>
                                      <select
                                        className="select-mini-assign"
                                        value={lead.ownerId || ''}
                                        onChange={(e) => handleQuickAssignLead(lead.id, e.target.value)}
                                        title="Quick assign or reassign this lead to a staff member"
                                        style={{
                                          fontSize: '0.7rem',
                                          padding: '2px 6px',
                                          borderRadius: 4,
                                          border: '1px solid #cbd5e1',
                                          background: '#ffffff',
                                          color: '#334155',
                                          cursor: 'pointer',
                                          maxWidth: 160
                                        }}
                                      >
                                        <option value="">Assign Staff...</option>
                                        {tenantStaffMembers.map((s) => (
                                          <option key={s.id} value={s.id}>
                                            {s.name} [{s.userId || s.id}] ({ROLE_DEFINITIONS[s.role]?.label || s.role})
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                  </td>

                                  {/* Academic Program, Class & Section / Group Allocation */}
                                  <td>
                                    <div className="academic-allocation-box">
                                      <div className="lead-course-badge" title="Course / Program">
                                        🎓 {matchedCourse ? matchedCourse.name : lead.course}
                                      </div>
                                      <div className="lead-class-pill" title="Class / Batch">
                                        📚 {matchedClass ? matchedClass.name : lead.className || 'Class'}
                                      </div>
                                      {matchedGroup ? (
                                        <div className="lead-group-pill" title={`Type: ${matchedGroup.type}`}>
                                          👥 {matchedGroup.name}
                                          <span className="group-type-tag">{matchedGroup.type}</span>
                                        </div>
                                      ) : (
                                        <div className="lead-group-pill" style={{ opacity: 0.7 }}>
                                          👥 {lead.groupName || 'General Group'}
                                        </div>
                                      )}
                                    </div>
                                  </td>

                                  {/* Address Details Column with Mandatory Street Address, Optional Area/Landmark, and Attend Address */}
                                  <td className="address-cell">
                                    <div className="address-main">
                                      <MapPin size={13} color="#dc2626" style={{ flexShrink: 0 }} />
                                      <span className="address-text-bold">
                                        {lead.address || <em style={{ color: '#ef4444' }}>Address Missing</em>}
                                      </span>
                                      <span className="mandatory-star" title="Mandatory Address Field">*</span>
                                    </div>

                                    <div className="address-sub-details">
                                      {lead.locality && (
                                        <span className="chip-locality" title="Locality / Area (Optional)">
                                          Area: {lead.locality}
                                        </span>
                                      )}
                                      {lead.landmark && (
                                        <span className="chip-landmark" title="Landmark (Optional)">
                                          📍 Landmark: {lead.landmark}
                                        </span>
                                      )}
                                      {lead.doorNo && (
                                        <span className="chip-door" title="Door / Flat No (Optional)">
                                          Door: {lead.doorNo}
                                        </span>
                                      )}
                                    </div>

                                    {/* Attend Address & Attend Status */}
                                    <div className="address-attend-box">
                                      {lead.attendAddress ? (
                                        <div className="chip-attend-address" title="Attended / Verification Address">
                                          🏢 Attend: {lead.attendAddress}
                                        </div>
                                      ) : addressConfig.isAttendAddressMandatory ? (
                                        <div className="chip-attend-missing">⚠️ Attend Address Missing</div>
                                      ) : null}

                                      {lead.attendStatus && (
                                        <span className={`attend-status-pill status-${lead.attendStatus.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}>
                                          ✓ Attend: {lead.attendStatus}
                                        </span>
                                      )}
                                    </div>

                                    {(lead.city || lead.state || lead.pincode) && (
                                      <div className="tag-city">
                                        {[lead.city, lead.state, lead.pincode].filter(Boolean).join(', ')}
                                      </div>
                                    )}
                                  </td>

                                  <td>
                                    <span className={`status-badge status-${lead.status?.toLowerCase()}`}>
                                      <span className="status-dot"></span>
                                      {lead.status}
                                    </span>
                                    {lead.dropReason && (
                                      <div style={{ fontSize: '0.7rem', color: '#dc2626', fontWeight: 600, marginTop: 4 }}>
                                        Drop: {lead.dropReason}
                                      </div>
                                    )}
                                  </td>

                                  <td>
                                    {/* Direct Phone / Contact Actions */}
                                    <div style={{ display: 'flex', gap: 4, alignItems: 'center', marginBottom: 4 }}>
                                      <button
                                        className="btn-icon"
                                        title="Schedule Door Visit, Call, or Campus Visit"
                                        onClick={() => handleOpenSchedule(lead)}
                                        style={{ color: '#0284c7', background: '#f0f9ff' }}
                                      >
                                        <Calendar size={15} />
                                      </button>
                                      <button
                                        className="btn-icon"
                                        title="Call Parent directly"
                                        onClick={() => handleOpenCall(lead)}
                                        style={{ color: '#16a34a' }}
                                      >
                                        <Phone size={15} />
                                      </button>
                                      <button
                                        className="btn-icon"
                                        title="Send SMS to Parent"
                                        onClick={() => handleOpenSMS(lead)}
                                        style={{ color: '#2563eb' }}
                                      >
                                        <MessageCircle size={15} />
                                      </button>
                                      <button
                                        className="btn-icon"
                                        title="Open WhatsApp chat with Parent"
                                        onClick={() => handleOpenWhatsApp(lead)}
                                        style={{ color: '#22c55e' }}
                                      >
                                        <MessageSquare size={15} />
                                      </button>
                                      <button
                                        className="btn-icon"
                                        title="Mark Lead as Dropped / Lost (With Reason)"
                                        onClick={() => handleOpenDropModal(lead)}
                                        style={{ color: '#dc2626' }}
                                      >
                                        <UserX size={15} />
                                      </button>
                                    </div>

                                    {/* Record Actions */}
                                    <div style={{ display: 'flex', gap: 4 }}>
                                      <button
                                        className="btn-icon"
                                        title="View Full Profile, Allocation & Timeline"
                                        onClick={() => {
                                          setActiveLead(lead);
                                          setIsDetailOpen(true);
                                        }}
                                      >
                                        <Eye size={14} />
                                      </button>
                                      <button
                                        className="btn-icon"
                                        title="Edit Lead"
                                        onClick={() => handleOpenEditLead(lead)}
                                      >
                                        <Edit2 size={14} />
                                      </button>
                                      <button
                                        className="btn-icon"
                                        title="Copy Full Address"
                                        onClick={() => handleCopyAddress(lead)}
                                      >
                                        <Copy size={14} />
                                      </button>
                                      <button
                                        className="btn-icon"
                                        title="Delete Lead"
                                        onClick={() => handleDeleteLead(lead.id, lead.name)}
                                        style={{ color: '#ef4444' }}
                                      >
                                        <Trash2 size={14} />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* ======================================================== */}
            {/* TAB 2: ACADEMIC HUB (COURSES, CLASSES, SECTIONS & GROUPS) */}
            {/* ======================================================== */}
            {activeTab === 'academic' && (
              <div>
                <div className="academic-hub-header">
                  <div>
                    <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0f172a' }}>
                      Academic Structure & Customization ({activeTenant.name})
                    </h2>
                    <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: 2 }}>
                      Customize the courses, classes, sections, and groups for this tenant. Leads can be assigned to any combination.
                    </p>
                  </div>

                  <div className="academic-header-actions">
                    {academicSubTab === 'courses' && (
                      <button className="btn btn-primary" onClick={handleOpenAddCourse}>
                        <Plus size={16} /> Add New Course
                      </button>
                    )}
                    {academicSubTab === 'classes' && (
                      <button className="btn btn-primary" onClick={handleOpenCreateClass}>
                        <Plus size={16} /> Add Class / Batch
                      </button>
                    )}
                    {academicSubTab === 'groups' && (
                      <button className="btn btn-primary" onClick={handleOpenAddGroup}>
                        <Plus size={16} /> Add Section / Group
                      </button>
                    )}
                    {academicSubTab === 'years' && (
                      <button className="btn btn-primary" onClick={handleOpenAddAcademicYear}>
                        <Plus size={16} /> Add Academic Year
                      </button>
                    )}
                  </div>
                </div>

                {/* Academic Sub-Tab Navigation */}
                <div className="academic-subtabs">
                  <button
                    className={`academic-subtab-btn ${academicSubTab === 'courses' ? 'active-subtab' : ''}`}
                    onClick={() => setAcademicSubTab('courses')}
                  >
                    <Bookmark size={15} />
                    <span>Courses & Programs ({tenantCourses.length})</span>
                  </button>

                  <button
                    className={`academic-subtab-btn ${academicSubTab === 'classes' ? 'active-subtab' : ''}`}
                    onClick={() => setAcademicSubTab('classes')}
                  >
                    <BookOpen size={15} />
                    <span>Classes & Batches ({tenantClasses.length})</span>
                  </button>

                  <button
                    className={`academic-subtab-btn ${academicSubTab === 'groups' ? 'active-subtab' : ''}`}
                    onClick={() => setAcademicSubTab('groups')}
                  >
                    <Layers3 size={15} />
                    <span>Sections & Groups ({tenantGroups.length})</span>
                  </button>

                  <button
                    className={`academic-subtab-btn ${academicSubTab === 'years' ? 'active-subtab' : ''}`}
                    onClick={() => setAcademicSubTab('years')}
                  >
                    <Calendar size={15} />
                    <span>Academic Years ({tenantAcademicYears.length})</span>
                  </button>
                </div>

                {/* SUB-VIEW 1: COURSES & PROGRAMS */}
                {academicSubTab === 'courses' && (
                  <div className="academic-content-card">
                    <div className="academic-grid">
                      {tenantCourses.map((crs) => {
                        const linkedClasses = tenantClasses.filter((c) => c.courseId === crs.id);
                        const linkedGroups = tenantGroups.filter((g) => g.courseId === crs.id);

                        return (
                          <div key={crs.id} className="academic-item-card">
                            <div className="item-card-top">
                              <div>
                                <span className="code-pill-blue">{crs.code}</span>
                                <span className="badge-degree-level">{crs.degreeLevel}</span>
                                <h3 className="item-title">{crs.name}</h3>
                                <div className="item-sub">{crs.department} • {crs.duration}</div>
                              </div>
                              <div style={{ display: 'flex', gap: 4 }}>
                                <button className="btn-icon" onClick={() => handleOpenEditCourse(crs)} title="Edit Course">
                                  <Edit2 size={14} />
                                </button>
                                <button className="btn-icon" onClick={() => handleDeleteCourse(crs.id, crs.name)} title="Delete Course" style={{ color: '#ef4444' }}>
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>

                            {crs.description && (
                              <p className="item-desc">{crs.description}</p>
                            )}

                            <div className="item-stats-bar">
                              <span>Classes: <strong>{linkedClasses.length}</strong></span>
                              <span>Sections / Groups: <strong>{linkedGroups.length}</strong></span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* SUB-VIEW 2: CLASSES & BATCHES */}
                {academicSubTab === 'classes' && (
                  <div className="academic-content-card">
                    <div className="academic-grid">
                      {tenantClasses.map((cls) => {
                        const parentCourse = tenantCourses.find((c) => c.id === cls.courseId);
                        const branchObj = allBranches.find((b) => b.id === cls.branchId);
                        const linkedGroups = tenantGroups.filter((g) => g.classId === cls.id);

                        return (
                          <div key={cls.id} className="academic-item-card">
                            <div className="item-card-top">
                              <div>
                                <span className="code-pill-blue">{cls.code}</span>
                                {parentCourse && (
                                  <span className="badge-parent-link">
                                    🎓 {parentCourse.code}
                                  </span>
                                )}
                                <h3 className="item-title">{cls.name}</h3>
                                <div className="item-sub">
                                  {branchObj ? branchObj.name : 'All Campuses'} • AY {cls.academicYear}
                                </div>
                              </div>
                              <div style={{ display: 'flex', gap: 4 }}>
                                <button className="btn-icon" onClick={() => handleOpenEditClass(cls)} title="Edit Class">
                                  <Edit2 size={14} />
                                </button>
                                <button className="btn-icon" onClick={() => handleDeleteClass(cls.id, cls.name)} title="Delete Class" style={{ color: '#ef4444' }}>
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>

                            <div className="class-capacity-section" style={{ margin: '10px 0' }}>
                              <div className="capacity-labels">
                                <span>Capacity: <strong>{cls.capacity} seats</strong></span>
                                <span>Enrolled: <strong>{cls.enrolledCount || 0}</strong></span>
                              </div>
                              <div className="progress-bar-bg">
                                <div
                                  className="progress-bar-fill"
                                  style={{
                                    width: `${Math.min(100, ((cls.enrolledCount || 0) / cls.capacity) * 100)}%`,
                                  }}
                                />
                              </div>
                            </div>

                            {cls.classTeacher && (
                              <div className="item-teacher-line">
                                Mentor: <strong>{cls.classTeacher}</strong>
                              </div>
                            )}

                            <div className="linked-groups-preview">
                              <span className="linked-title">Sections / Groups ({linkedGroups.length}):</span>
                              <div className="linked-tags-wrap">
                                {linkedGroups.map((g) => (
                                  <span key={g.id} className="tag-group-mini">
                                    {g.name}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* SUB-VIEW 3: SECTIONS & GROUPS */}
                {academicSubTab === 'groups' && (
                  <div className="academic-content-card">
                    <div className="academic-grid">
                      {tenantGroups.map((grp) => {
                        const parentClass = tenantClasses.find((c) => c.id === grp.classId);
                        const parentCourse = tenantCourses.find((c) => c.id === grp.courseId);

                        return (
                          <div key={grp.id} className="academic-item-card">
                            <div className="item-card-top">
                              <div>
                                <span className="code-pill-blue">{grp.code}</span>
                                <span className="badge-group-type">{grp.type}</span>
                                <h3 className="item-title">{grp.name}</h3>
                                <div className="item-sub">
                                  {parentClass ? `Class: ${parentClass.name}` : ''}
                                  {parentCourse ? ` (${parentCourse.code})` : ''}
                                </div>
                              </div>
                              <div style={{ display: 'flex', gap: 4 }}>
                                <button className="btn-icon" onClick={() => handleOpenEditGroup(grp)} title="Edit Group">
                                  <Edit2 size={14} />
                                </button>
                                <button className="btn-icon" onClick={() => handleDeleteGroup(grp.id, grp.name)} title="Delete Group" style={{ color: '#ef4444' }}>
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>

                            <div className="group-detail-meta">
                              {grp.academicYear && (
                                <div>🗓️ Academic Year: <strong>{grp.academicYear}</strong></div>
                              )}
                              {grp.room && (
                                <div>📍 Room / Hall: <strong>{grp.room}</strong></div>
                              )}
                              {grp.faculty && (
                                <div>👨‍🏫 Instructor: <strong>{grp.faculty}</strong></div>
                              )}
                              <div>👥 Target Capacity: <strong>{grp.capacity} students</strong></div>
                            </div>

                            {grp.notes && (
                              <p className="item-desc" style={{ marginTop: 8 }}>{grp.notes}</p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* SUB-VIEW 4: ACADEMIC YEARS */}
                {academicSubTab === 'years' && (
                  <div className="academic-content-card">
                    {tenantAcademicYears.length === 0 ? (
                      <div style={{ textAlign: 'center', padding: '40px 20px', background: '#f8fafc', borderRadius: 8, border: '1px dashed #cbd5e1' }}>
                        <Calendar size={36} color="#94a3b8" style={{ marginBottom: 10 }} />
                        <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#334155', marginBottom: 6 }}>
                          No Academic Years Configured
                        </h3>
                        <p style={{ fontSize: '0.825rem', color: '#64748b', maxWidth: 460, margin: '0 auto 16px' }}>
                          Create academic years (e.g. 2025-2026) so you can assign sections, batches, and enrollment cycles to them.
                        </p>
                        <button className="btn btn-primary" onClick={handleOpenAddAcademicYear}>
                          <Plus size={15} /> Create First Academic Year
                        </button>
                      </div>
                    ) : (
                      <div className="academic-grid">
                        {tenantAcademicYears.map((ay) => {
                          const linkedSections = tenantGroups.filter((g) => g.academicYear === ay.name);
                          return (
                            <div key={ay.id} className="academic-item-card" style={{ borderLeft: ay.isCurrent ? '4px solid #10b981' : '1px solid var(--border-color)' }}>
                              <div className="item-card-top">
                                <div>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                                    <span className="code-pill-blue" style={{ fontSize: '0.8rem', padding: '2px 8px' }}>{ay.name}</span>
                                    {ay.isCurrent && (
                                      <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#047857', background: '#d1fae5', padding: '2px 8px', borderRadius: 12, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                                        ★ Current Active Year
                                      </span>
                                    )}
                                    <span style={{
                                      fontSize: '0.65rem',
                                      fontWeight: 600,
                                      padding: '2px 6px',
                                      borderRadius: 4,
                                      background: ay.status === 'Active' ? '#eff6ff' : ay.status === 'Upcoming' ? '#fef3c7' : '#f1f5f9',
                                      color: ay.status === 'Active' ? '#2563eb' : ay.status === 'Upcoming' ? '#d97706' : '#64748b',
                                    }}>
                                      {ay.status || 'Active'}
                                    </span>
                                  </div>
                                  <h3 className="item-title" style={{ marginTop: 6 }}>
                                    Academic Session {ay.name}
                                  </h3>
                                  <div className="item-sub" style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                                    <Clock size={13} color="#64748b" />
                                    <span>{ay.startDate || 'Jun 01'} &ndash; {ay.endDate || 'May 31'}</span>
                                  </div>
                                </div>
                                <div style={{ display: 'flex', gap: 4 }}>
                                  <button className="btn-icon" onClick={() => handleOpenEditAcademicYear(ay)} title="Edit Academic Year">
                                    <Edit2 size={14} />
                                  </button>
                                  <button className="btn-icon" onClick={() => handleDeleteAcademicYear(ay.id, ay.name)} title="Delete Academic Year" style={{ color: '#ef4444' }}>
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </div>

                              <div className="group-detail-meta" style={{ marginTop: 12 }}>
                                <div>📚 Linked Sections: <strong>{linkedSections.length} {linkedSections.length === 1 ? 'Section' : 'Sections'}</strong></div>
                                {!ay.isCurrent && (
                                  <button
                                    type="button"
                                    onClick={() => handleSetCurrentAcademicYear(ay.id)}
                                    style={{
                                      border: '1px solid #10b981',
                                      background: '#f0fdf4',
                                      color: '#047857',
                                      fontSize: '0.725rem',
                                      fontWeight: 600,
                                      padding: '3px 8px',
                                      borderRadius: 4,
                                      cursor: 'pointer',
                                      marginTop: 6,
                                    }}
                                  >
                                    Set as Current Active Year
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ======================================================== */}
            {/* TAB 3: ORGANIZATIONS & CAMPUSES */}
            {/* ======================================================== */}
            {activeTab === 'organizations' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                  <div>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                      Organizations & Campuses ({activeTenant.name})
                    </h2>
                    <p style={{ fontSize: '0.825rem', color: '#64748b' }}>
                      Manage Single Campus and Multi-Branch educational structures. Each organization has its own branch network and provisioned tenant.
                    </p>
                  </div>

                  {canManageUsers && (
                    <button className="btn btn-primary" onClick={handleOpenAddOrg}>
                      <Plus size={16} /> Add New Organization
                    </button>
                  )}
                </div>

                {organizations.length === 0 ? (
                  <div
                    style={{
                      background: '#ffffff',
                      border: '2px dashed #cbd5e1',
                      borderRadius: 12,
                      padding: '48px 24px',
                      textAlign: 'center',
                      maxWidth: 620,
                      margin: '30px auto',
                    }}
                  >
                    <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                      <Building2 size={28} color="#2563eb" />
                    </div>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>
                      No Organizations Registered Yet
                    </h3>
                    <p style={{ fontSize: '0.85rem', color: '#64748b', lineHeight: 1.5, marginBottom: 20 }}>
                      Begin by setting up your educational organization. You will be prompted to choose whether it is a <strong>Single Branch</strong> institution or a <strong>Multiple Branch</strong> network. A tenant will be automatically provisioned for it.
                    </p>
                    {canManageUsers && (
                      <button className="btn btn-primary" onClick={handleOpenAddOrg} style={{ padding: '10px 20px', fontSize: '0.9rem' }}>
                        <Plus size={16} /> Create Organization & Tenant
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="orgs-list" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                    {organizations.map((org) => {
                      const isSingle = (org.branches?.length || 0) <= 1;

                      return (
                        <div key={org.id} className="org-card">
                          <div className="org-card-header">
                            <div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                                <span className="org-code-pill">{org.code}</span>
                                {isSingle ? (
                                  <span
                                    style={{
                                      background: '#f8fafc',
                                      color: '#334155',
                                      border: '1px solid #cbd5e1',
                                      padding: '2px 8px',
                                      borderRadius: 12,
                                      fontSize: '0.72rem',
                                      fontWeight: 700,
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: 4,
                                    }}
                                  >
                                    🏢 Single Branch Institution
                                  </span>
                                ) : (
                                  <span
                                    style={{
                                      background: '#ecfdf5',
                                      color: '#065f46',
                                      border: '1px solid #a7f3d0',
                                      padding: '2px 8px',
                                      borderRadius: 12,
                                      fontSize: '0.72rem',
                                      fontWeight: 700,
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: 4,
                                    }}
                                  >
                                    🏬 Multi-Branch Network ({org.branches.length} Branches)
                                  </span>
                                )}
                              </div>
                              <h3 className="org-title">{org.name}</h3>
                              <div className="org-type">
                                {org.type} • Tenant ID: <code>{org.tenantId || activeTenantId}</code>
                              </div>
                            </div>

                            {canManageUsers && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <button
                                  className="btn btn-secondary btn-sm"
                                  onClick={() => {
                                    setSelectedOrgForBranch(org);
                                    setBranchForm({
                                      name: '',
                                      code: '',
                                      city: 'Bangalore',
                                      address: '',
                                      isDefault: false,
                                    });
                                    setIsBranchModalOpen(true);
                                  }}
                                  title={isSingle ? 'Expand this Single Branch organization by adding more campuses' : 'Add another branch'}
                                >
                                  <Plus size={14} /> {isSingle ? 'Add Branch (Expand Campus)' : 'Add Branch'}
                                </button>

                                <button
                                  className="btn btn-sm"
                                  style={{
                                    background: '#fef2f2',
                                    color: '#b91c1c',
                                    border: '1px solid #fecaca',
                                    padding: '5px 10px',
                                    fontSize: '0.75rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 4,
                                    borderRadius: 6,
                                    cursor: 'pointer',
                                  }}
                                  onClick={() => handleDeleteOrg(org.id, org.name)}
                                  title="Remove this organization and all its branches"
                                >
                                  <Trash2 size={13} /> Remove Organization
                                </button>
                              </div>
                            )}
                          </div>

                          <div className="branches-grid">
                            {org.branches?.map((b) => {
                              const isDefault = b.id === org.defaultBranchId;
                              const isActive = b.id === activeBranchId;
                              const isPrimary = b.id === currentUser?.primaryBranchId;

                              return (
                                <div
                                  key={b.id}
                                  className={`branch-item-card ${isActive ? 'active-branch-card' : ''}`}
                                >
                                  <div className="branch-card-top">
                                    <h4 className="branch-card-name">
                                      {b.name}
                                      {isDefault && (
                                        <span className="default-star-badge" title="Organization Default Branch">
                                          ★ Default
                                        </span>
                                      )}
                                      {isPrimary && (
                                        <span className="primary-star-badge" title="Your Primary Work Branch">
                                          ★ Your Primary
                                        </span>
                                      )}
                                    </h4>
                                    <span className="branch-code-badge">{b.code}</span>
                                  </div>

                                  <div className="branch-card-city">
                                    <MapPin size={13} color="#64748b" />
                                    <span>{b.city}</span>
                                  </div>

                                  <div className="branch-card-address">{b.address}</div>

                                  <div className="branch-card-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
                                    <div>
                                      {isActive ? (
                                        <span className="badge-currently-active">✓ Currently Active</span>
                                      ) : (
                                        <button
                                          className="btn-switch-branch"
                                          onClick={() => handleSelectBranch(b.id)}
                                        >
                                          Switch to this Branch
                                        </button>
                                      )}
                                    </div>

                                    {canManageUsers && org.branches.length > 1 && (
                                      <button
                                        type="button"
                                        style={{
                                          background: 'none',
                                          border: 'none',
                                          color: '#94a3b8',
                                          cursor: 'pointer',
                                          padding: '4px 6px',
                                          display: 'flex',
                                          alignItems: 'center',
                                          borderRadius: 4,
                                          transition: 'color 0.15s ease',
                                        }}
                                        onMouseEnter={(e) => (e.currentTarget.style.color = '#ef4444')}
                                        onMouseLeave={(e) => (e.currentTarget.style.color = '#94a3b8')}
                                        onClick={() => handleDeleteBranch(org.id, b.id, b.name)}
                                        title={`Remove branch ${b.name}`}
                                      >
                                        <Trash2 size={13} />
                                      </button>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ======================================================== */}
            {/* TAB 4: STAFF & USER MANAGEMENT */}
            {/* ======================================================== */}
            {activeTab === 'users' && (
              <div>
                {!canManageUsers ? (
                  <div className="access-denied-card">
                    <ShieldAlert size={48} color="#ef4444" style={{ marginBottom: 16 }} />
                    <h3>Restricted Access: Tenant Admin or Super Admin Only</h3>
                    <p>
                      You are currently logged in as <strong>{currentUser.name}</strong> ({currentUserRole.label}).
                      Only users with <strong>Super Admin</strong> or <strong>Tenant Admin</strong> roles have permission to manage staff members, passwords, and role assignments.
                    </p>
                    <div style={{ marginTop: 20 }}>
                      <button
                        className="btn btn-primary"
                        onClick={() => {
                          const adminUser = users.find((u) => u.role === 'tenant_admin' || u.role === 'super_admin');
                          if (adminUser) handleSwitchUser(adminUser);
                        }}
                      >
                        Switch to Admin ({users.find((u) => u.role === 'super_admin' || u.role === 'tenant_admin')?.name || 'Admin'})
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                      <div>
                        <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                          Staff & User Management ({activeTenant.name})
                        </h2>
                        <p style={{ fontSize: '0.825rem', color: '#64748b' }}>
                          Enter staff members (Admissions Counselors, Telecallers, Branch Managers, Teachers), manage credentials, assign multi-branch access, and distribute leads.
                        </p>
                      </div>

                      <button className="btn btn-primary" onClick={handleOpenAddUser}>
                        <UserPlus size={16} /> + Add Staff Member
                      </button>
                    </div>

                    <div className="controls-card" style={{ marginBottom: 20 }}>
                      <div className="search-box">
                        <Search size={16} className="search-icon" />
                        <input
                          type="text"
                          className="search-input"
                          placeholder="Search staff by name, email, phone..."
                          value={userSearchQuery}
                          onChange={(e) => setUserSearchQuery(e.target.value)}
                        />
                      </div>

                      <div className="filters-group">
                        <select
                          className="select-filter"
                          value={userRoleFilter}
                          onChange={(e) => setUserRoleFilter(e.target.value)}
                        >
                          <option value="ALL">All Roles ({filteredUsers.length})</option>
                          {Object.keys(ROLE_DEFINITIONS).map((k) => (
                            <option key={k} value={k}>
                              {ROLE_DEFINITIONS[k].label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="table-card">
                      <div className="table-header-bar">
                        <div className="table-title">
                          <Shield size={18} />
                          <span>Staff & User Directory</span>
                          <span className="table-count-badge">{filteredUsers.length} staff</span>
                        </div>
                      </div>

                      <div className="table-wrapper">
                        <table className="crm-table">
                          <thead>
                            <tr>
                              <th>User</th>
                              <th>Role</th>
                              <th>Branch Access & Compulsory Default Branch</th>
                              <th>Assigned Groups (Single / Multiple)</th>
                              <th>Status</th>
                              <th>Last Login</th>
                              <th>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredUsers.map((u) => {
                              const rDef = ROLE_DEFINITIONS[u.role] || ROLE_DEFINITIONS.admissions_counselor;
                              const primaryBranchObj = allBranches.find((b) => b.id === u.primaryBranchId);

                              return (
                                <tr key={u.id}>
                                  <td>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                      <div
                                        className="user-avatar-mini"
                                        style={{ backgroundColor: rDef.color }}
                                      >
                                        {u.name
                                          .split(' ')
                                          .map((n) => n[0])
                                          .join('')
                                          .slice(0, 2)}
                                      </div>
                                      <div>
                                        <div className="student-name" style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                                          <span>{u.name}</span>
                                          <span
                                            style={{
                                              display: 'inline-flex',
                                              alignItems: 'center',
                                              gap: 4,
                                              padding: '1px 6px',
                                              fontSize: '0.72rem',
                                              fontFamily: 'monospace',
                                              fontWeight: 700,
                                              background: '#f0fdf4',
                                              color: '#166534',
                                              border: '1px solid #bbf7d0',
                                              borderRadius: 4,
                                              letterSpacing: '0.02em',
                                            }}
                                            title="Employee ID"
                                          >
                                            <UserCheck size={11} color="#16a34a" />
                                            <span>{u.employeeId || 'EMP-101'}</span>
                                          </span>
                                          <span
                                            style={{
                                              display: 'inline-flex',
                                              alignItems: 'center',
                                              gap: 4,
                                              padding: '1px 6px',
                                              fontSize: '0.72rem',
                                              fontFamily: 'monospace',
                                              fontWeight: 700,
                                              background: '#eff6ff',
                                              color: '#1d4ed8',
                                              border: '1px solid #bfdbfe',
                                              borderRadius: 4,
                                              letterSpacing: '0.02em',
                                            }}
                                            title="Tenant Unique User ID"
                                          >
                                            <Fingerprint size={11} color="#2563eb" />
                                            <span>{u.userId || u.id}</span>
                                          </span>
                                          {u.mustChangePassword && (
                                            <span
                                              style={{
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: 3,
                                                padding: '1px 6px',
                                                fontSize: '0.68rem',
                                                fontWeight: 600,
                                                background: '#fef3c7',
                                                color: '#92400e',
                                                border: '1px solid #fde68a',
                                                borderRadius: 4,
                                              }}
                                              title="Auto-generated password (prompted to change on login)"
                                            >
                                              🔑 Temp Password
                                            </span>
                                          )}
                                          {u.id === currentUserId && (
                                            <span className="current-user-tag" style={{ marginLeft: 2 }}>
                                              (Active Session)
                                            </span>
                                          )}
                                        </div>
                                        <div className="student-contact">{u.email}</div>
                                        <div className="student-contact">{u.phone}</div>
                                      </div>
                                    </div>
                                  </td>

                                  <td>
                                    <span className={`user-role-chip ${rDef.badgeClass}`}>
                                      {rDef.label}
                                    </span>
                                    <div style={{ fontSize: '0.725rem', color: '#64748b', marginTop: 4 }}>
                                      {rDef.description}
                                    </div>
                                  </td>

                                  <td>
                                    <div className="user-primary-branch-box">
                                      <span className="primary-label">★ Compulsory Default Branch:</span>
                                      <strong>{primaryBranchObj ? primaryBranchObj.name : <span style={{ color: '#ef4444' }}>Not Designated</span>}</strong>
                                      <span className="presence-tag" title="Compulsory default branch where physical presence is based">Physical Presence</span>
                                    </div>

                                    <div className="assigned-branches-tags">
                                      <span className="assigned-label">Optional Supervised Branches:</span>
                                      {u.role === 'super_admin' ? (
                                        <span className="tag-all-branches">All System Branches (Super Admin)</span>
                                      ) : (
                                        (() => {
                                          const optionalBranches = (u.assignedBranchIds || []).filter((bId) => bId !== u.primaryBranchId);
                                          if (optionalBranches.length === 0) {
                                            return <span style={{ fontSize: '0.725rem', color: '#94a3b8' }}>None (Default Branch Only)</span>;
                                          }
                                          return optionalBranches.map((bId) => {
                                            const bObj = allBranches.find((b) => b.id === bId);
                                            return (
                                              <span
                                                key={bId}
                                                className="branch-pill-tag optional-pill"
                                                title="Optional Supervised Branch (Activities Monitored)"
                                              >
                                                🏢 {bObj ? bObj.name : bId}
                                              </span>
                                            );
                                          });
                                        })()
                                      )}
                                    </div>
                                  </td>

                                  <td>
                                    <div className="user-groups-container">
                                      {u.role === 'super_admin' ? (
                                        <span className="tag-all-branches">All Tenant Groups (Super Admin)</span>
                                      ) : (u.assignedGroupIds && u.assignedGroupIds.length > 0) ? (
                                        <div className="groups-badge-list">
                                          <div className="group-count-tag">
                                            {u.assignedGroupIds.length === 1 ? '1 Single Group' : `${u.assignedGroupIds.length} Groups Assigned`}:
                                          </div>
                                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
                                            {u.assignedGroupIds.map((gId) => {
                                              const grp = tenantGroups.find((g) => g.id === gId);
                                              return (
                                                <span
                                                  key={gId}
                                                  className="group-pill-badge"
                                                  title={`Type: ${grp?.type || 'General'} | Code: ${grp?.code || gId}`}
                                                >
                                                  👥 {grp ? grp.name : gId}
                                                </span>
                                              );
                                            })}
                                          </div>
                                        </div>
                                      ) : (
                                        <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontStyle: 'italic' }}>
                                          No groups assigned
                                        </span>
                                      )}
                                    </div>
                                  </td>

                                  <td>
                                    <span className="status-badge status-enrolled">
                                      <span className="status-dot"></span>
                                      {u.status || 'Active'}
                                    </span>
                                  </td>

                                  <td>
                                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                                      {u.lastLogin || 'Never'}
                                    </div>
                                  </td>

                                  <td>
                                    <div style={{ display: 'flex', gap: 6 }}>
                                      <button
                                        className="btn-icon"
                                        title="Copy Login Details (User ID, Email, Role)"
                                        onClick={() => {
                                          const credText = `Campus-Connect Staff Login:\nTenant ID: ${u.tenantId || activeTenantId}\nUser ID: ${u.userId || u.id}\nUsername / Email: ${u.email}\nRole: ${rDef.label}\nPrimary Branch: ${primaryBranchObj?.name || 'Default'}`;
                                          navigator.clipboard?.writeText(credText);
                                          showToast(`📋 Copied login credentials for ${u.name} (User ID: ${u.userId || u.id})!`);
                                        }}
                                        style={{ color: '#059669' }}
                                      >
                                        <Copy size={15} />
                                      </button>
                                      <button
                                        className="btn-icon"
                                        title="Edit User & Branch Roles"
                                        onClick={() => handleOpenEditUser(u)}
                                      >
                                        <Edit2 size={15} />
                                      </button>
                                      <button
                                        className="btn-icon"
                                        title="Change / Reset Password"
                                        onClick={() => handleOpenPasswordModal(u)}
                                      >
                                        <Key size={15} color="#2563eb" />
                                      </button>
                                      <button
                                        className="btn-icon"
                                        title="Delete User"
                                        onClick={() => handleDeleteUser(u)}
                                        style={{ color: '#ef4444' }}
                                      >
                                        <Trash2 size={15} />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* ======================================================== */}
            {/* TAB 5: TENANTS DIRECTORY */}
            {/* ======================================================== */}
            {activeTab === 'tenants' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                  <div>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                      Multi-Tenant Directory
                    </h2>
                    <p style={{ fontSize: '0.825rem', color: '#64748b' }}>
                      Each tenant has its own isolated courses, classes, groups, users, and leads.
                    </p>
                  </div>

                  {canManageTenants && (
                    <button className="btn btn-primary" onClick={handleOpenAddTenant}>
                      <Plus size={16} /> Add New Tenant (Auto-ID)
                    </button>
                  )}
                </div>

                <div className="tenants-grid">
                  {tenants.map((t) => {
                    const isCurrent = t.id === activeTenantId;
                    const tenantUsers = users.filter((u) => u.tenantId === t.id);
                    const tCourses = courses.filter((c) => c.tenantId === t.id);
                    const tClasses = classes.filter((c) => c.tenantId === t.id);

                    return (
                      <div key={t.id} className={`tenant-card ${isCurrent ? 'current-tenant-card' : ''}`}>
                        <div className="tenant-card-top">
                          <div>
                            <span className="tenant-id-badge">
                              Tenant ID: <strong>{t.id}</strong> (Auto-Generated)
                            </span>
                            <h3 className="tenant-card-name">{t.name}</h3>
                            <div className="tenant-domain">{t.domain}</div>
                          </div>
                          {isCurrent && (
                            <span className="badge-currently-active">Active Session</span>
                          )}
                        </div>

                        <div className="tenant-card-details">
                          <div>Plan: <strong>{t.tier}</strong></div>
                          <div>Custom Courses: <strong>{tCourses.length}</strong></div>
                          <div>Custom Classes: <strong>{tClasses.length}</strong></div>
                          <div>Registered Users: <strong>{tenantUsers.length}</strong></div>
                          <div>Created: {t.createdAt}</div>
                        </div>

                        <div className="tenant-card-actions">
                          {!isCurrent ? (
                            <button
                              className="btn btn-primary btn-sm"
                              onClick={() => {
                                setActiveTenantId(t.id);
                                showToast(`Switched active tenant to ${t.name}`);
                              }}
                            >
                              Switch to this Tenant
                            </button>
                          ) : (
                            <button className="btn btn-secondary btn-sm" disabled>
                              Currently In This Tenant
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ======================================================== */}
            {/* TAB 6: SETTINGS & ROLE DASHBOARD VIEWS */}
            {/* ======================================================== */}
            {activeTab === 'settings' && (
              <div className="settings-container">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                  <div>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Settings size={20} color="#2563eb" />
                      <span>CRM Settings & Role Dashboard Views</span>
                    </h2>
                    <p style={{ fontSize: '0.825rem', color: '#64748b', margin: '4px 0 0' }}>
                      Customize dashboard categories for each role based on their permissions. Every role has a default dashboard view out of the box.
                    </p>
                  </div>

                  {settingsSuccessMessage && (
                    <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#065f46', padding: '6px 14px', borderRadius: 8, fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <CheckCircle size={14} color="#059669" />
                      <span>{settingsSuccessMessage}</span>
                    </div>
                  )}
                </div>

                {/* Settings Sub-Tab Navigation */}
                <div style={{ display: 'flex', gap: 8, borderBottom: '1px solid #e2e8f0', marginBottom: 20 }}>
                  <button
                    className={`btn ${settingsActiveTab === 'dashboard_roles' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                    onClick={() => setSettingsActiveTab('dashboard_roles')}
                    style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                  >
                    <LayoutDashboard size={14} />
                    <span>Role Dashboard Views</span>
                  </button>

                  <button
                    className={`btn ${settingsActiveTab === 'address_fields' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                    onClick={() => setSettingsActiveTab('address_fields')}
                    style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                  >
                    <MapPin size={14} />
                    <span>Student Address Field Settings</span>
                  </button>

                  <button
                    className={`btn ${settingsActiveTab === 'drop_reasons' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                    onClick={() => setSettingsActiveTab('drop_reasons')}
                    style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                  >
                    <TrendingDown size={14} />
                    <span>Drop Reasons Configuration</span>
                  </button>
                </div>

                {/* SUB-TAB 1: ROLE DASHBOARD CONFIGURATION */}
                {settingsActiveTab === 'dashboard_roles' && (
                  <div>
                    {/* Role Selector Tabs */}
                    <div style={{ marginBottom: 16 }}>
                      <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>
                        Select Role to Customize Dashboard:
                      </label>
                      <div className="settings-role-nav">
                        {Object.values(ROLE_DEFINITIONS).map((r) => {
                          const isSelected = r.key === selectedRoleForSettings;
                          const activeCatCount = (
                            (roleDashboardConfigs[r.key] || DEFAULT_ROLE_DASHBOARD_CONFIGS[r.key])?.enabledCategories || []
                          ).filter((catId) => isCategoryPermittedForRole(catId, r.key, ROLE_DEFINITIONS)).length;

                          return (
                            <button
                              key={r.key}
                              className={`settings-role-btn ${isSelected ? 'active' : ''}`}
                              onClick={() => setSelectedRoleForSettings(r.key)}
                            >
                              <span style={{ width: 8, height: 8, borderRadius: '50%', background: isSelected ? '#ffffff' : r.color }}></span>
                              <span>{r.label}</span>
                              <span
                                style={{
                                  fontSize: '0.68rem',
                                  padding: '1px 6px',
                                  borderRadius: 10,
                                  background: isSelected ? 'rgba(255,255,255,0.25)' : '#e2e8f0',
                                  color: isSelected ? '#ffffff' : '#475569',
                                  fontWeight: 700,
                                }}
                              >
                                {activeCatCount} Cards
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Selected Role Permission & Summary Card */}
                    {(() => {
                      const roleDef = ROLE_DEFINITIONS[selectedRoleForSettings] || ROLE_DEFINITIONS.admissions_counselor;
                      const currentRoleConfig =
                        roleDashboardConfigs[selectedRoleForSettings] ||
                        DEFAULT_ROLE_DASHBOARD_CONFIGS[selectedRoleForSettings] || { enabledCategories: [] };
                      const enabledList = currentRoleConfig.enabledCategories || [];

                      return (
                        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 10, padding: 20, boxShadow: 'var(--shadow-sm)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 14, marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid #f1f5f9' }}>
                            <div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <span
                                  className="dashboard-role-badge"
                                  style={{ background: roleDef.bg, color: roleDef.color, fontSize: '0.85rem', padding: '4px 12px' }}
                                >
                                  <Shield size={14} /> {roleDef.label}
                                </span>
                                <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
                                  Default Dashboard Configuration
                                </span>
                              </div>
                              <p style={{ margin: '6px 0 0', fontSize: '0.85rem', color: '#334155' }}>
                                {roleDef.description}
                              </p>

                              {/* Role Permission Badges */}
                              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
                                <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#475569' }}>Permissions:</span>
                                <span className={roleDef.canManageLeads ? 'permission-pill-granted' : 'permission-pill-locked'}>
                                  {roleDef.canManageLeads ? '✓ canManageLeads' : '✗ No Leads Mgmt'}
                                </span>
                                <span className={roleDef.canManageClasses ? 'permission-pill-granted' : 'permission-pill-locked'}>
                                  {roleDef.canManageClasses ? '✓ canManageClasses' : '✗ No Classes Mgmt'}
                                </span>
                                <span className={roleDef.canManageBranches ? 'permission-pill-granted' : 'permission-pill-locked'}>
                                  {roleDef.canManageBranches ? '✓ canManageBranches' : '✗ No Branch Mgmt'}
                                </span>
                                <span className={roleDef.canManageUsers ? 'permission-pill-granted' : 'permission-pill-locked'}>
                                  {roleDef.canManageUsers ? '✓ canManageUsers' : '✗ No User Mgmt'}
                                </span>
                                <span className={roleDef.canManageTenants ? 'permission-pill-granted' : 'permission-pill-locked'}>
                                  {roleDef.canManageTenants ? '✓ canManageTenants' : '✗ No Tenant Admin'}
                                </span>
                              </div>
                            </div>

                            <div style={{ display: 'flex', gap: 8 }}>
                              <button
                                className="btn btn-secondary btn-sm"
                                onClick={() => handleResetRoleDashboard(selectedRoleForSettings)}
                                style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                              >
                                <RefreshCw size={13} />
                                <span>Reset Role Defaults</span>
                              </button>

                              <button
                                className="btn btn-primary btn-sm"
                                onClick={() => {
                                  if (currentUser.role === selectedRoleForSettings) {
                                    setActiveTab('dashboard');
                                    showToast(`Viewing your ${roleDef.label} dashboard`);
                                  } else {
                                    const targetUser = users.find((u) => u.role === selectedRoleForSettings);
                                    if (targetUser) {
                                      setCurrentUserId(targetUser.id);
                                      setActiveTab('dashboard');
                                      showToast(`Switched user to ${targetUser.name} (${roleDef.label}) to preview dashboard`);
                                    } else {
                                      setActiveTab('dashboard');
                                    }
                                  }
                                }}
                                style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                              >
                                <Eye size={13} />
                                <span>Preview as {roleDef.label}</span>
                              </button>
                            </div>
                          </div>

                          {/* Categories List with Permission Guards and Toggles */}
                          <div className="category-config-list">
                            {DASHBOARD_CATEGORIES_METADATA.map((cat) => {
                              const isPermitted = isCategoryPermittedForRole(cat.id, selectedRoleForSettings, ROLE_DEFINITIONS);
                              const isEnabled = enabledList.includes(cat.id) && isPermitted;

                              return (
                                <div
                                  key={cat.id}
                                  className={`category-config-item ${!isPermitted ? 'locked' : isEnabled ? 'active-enabled' : ''}`}
                                >
                                  <div className="cat-info-col">
                                    <div className="cat-icon-box">
                                      {cat.id === 'kpi_metrics' && <BarChart3 size={20} />}
                                      {cat.id === 'admissions_pipeline' && <TrendingUp size={20} />}
                                      {cat.id === 'priority_followups' && <PhoneCall size={20} />}
                                      {cat.id === 'branch_performance' && <Building2 size={20} />}
                                      {cat.id === 'academic_capacity' && <BookOpen size={20} />}
                                      {cat.id === 'geographic_distribution' && <MapPin size={20} />}
                                      {cat.id === 'drop_analytics' && <TrendingDown size={20} />}
                                      {cat.id === 'recent_activities' && <Activity size={20} />}
                                      {cat.id === 'staff_workload' && <Users size={20} />}
                                      {cat.id === 'tenant_overview' && <School size={20} />}
                                    </div>
                                    <div style={{ flex: 1 }}>
                                      <div className="cat-title-line">
                                        <span>{cat.title}</span>
                                        <span style={{ fontSize: '0.72rem', color: '#64748b', background: '#f1f5f9', padding: '1px 6px', borderRadius: 4 }}>
                                          {cat.categoryGroup}
                                        </span>
                                        {isPermitted ? (
                                          <span className="permission-pill-granted">
                                            <Check size={11} /> Permitted
                                          </span>
                                        ) : (
                                          <span className="permission-pill-locked">
                                            <Lock size={11} /> Requires {cat.requiredPermission}
                                          </span>
                                        )}
                                      </div>
                                      <div className="cat-desc">{cat.description}</div>
                                      {!isPermitted && (
                                        <div style={{ fontSize: '0.72rem', color: '#b91c1c', marginTop: 4, fontStyle: 'italic' }}>
                                          * This category is disabled because {roleDef.label} does not have the '{cat.requiredPermission}' privilege.
                                        </div>
                                      )}
                                    </div>
                                  </div>

                                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                    <label className="toggle-switch" title={isPermitted ? 'Toggle Category' : 'Permission Restricted'}>
                                      <input
                                        type="checkbox"
                                        checked={isEnabled}
                                        disabled={!isPermitted}
                                        onChange={() => handleToggleCategoryForRole(selectedRoleForSettings, cat.id)}
                                      />
                                      <span className="toggle-slider"></span>
                                    </label>
                                    <span style={{ fontSize: '0.775rem', fontWeight: 700, width: 60, color: isEnabled ? '#2563eb' : '#94a3b8' }}>
                                      {isEnabled ? 'Active' : 'Hidden'}
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                )}

                {/* SUB-TAB 2: ADDRESS & ATTEND FIELD SETTINGS */}
                {settingsActiveTab === 'address_fields' && (
                  <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 10, padding: 20 }}>
                    <h3 style={{ margin: '0 0 8px', fontSize: '1rem', fontWeight: 700 }}>
                      Student Residential Address & Attendance Settings (Module 1)
                    </h3>
                    <p style={{ fontSize: '0.825rem', color: '#64748b', marginBottom: 16 }}>
                      Under SaaS specifications, Primary Residential Address is strictly mandatory (*). Remaining 7 fields (Area, Landmark, City, District, State, PIN Code, Country) remain optional.
                    </p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      <div style={{ padding: 14, background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.875rem' }}>Primary Residential Address Field</div>
                          <div style={{ fontSize: '0.775rem', color: '#64748b' }}>Always strictly mandatory across manual entry and bulk CSV import.</div>
                        </div>
                        <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#16a34a', background: '#dcfce7', padding: '3px 10px', borderRadius: 6 }}>
                          Mandatory * (System Required)
                        </span>
                      </div>

                      <div style={{ padding: 14, background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.875rem' }}>Optional Residential Address Fields</div>
                          <div style={{ fontSize: '0.775rem', color: '#64748b' }}>Area, Landmark, City, District, State, PIN Code, and Country.</div>
                        </div>
                        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#2563eb', background: '#eff6ff', padding: '3px 10px', borderRadius: 6 }}>
                          Optional (Blank Allowed)
                        </span>
                      </div>

                      <div style={{ padding: 14, background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.875rem' }}>Require Attend Address for Admissions</div>
                          <div style={{ fontSize: '0.775rem', color: '#64748b' }}>Requires counselor to log which campus desk the candidate attended.</div>
                        </div>
                        <label className="toggle-switch">
                          <input
                            type="checkbox"
                            checked={addressConfig.isAttendAddressMandatory}
                            onChange={(e) => setAddressConfig({ ...addressConfig, isAttendAddressMandatory: e.target.checked })}
                          />
                          <span className="toggle-slider"></span>
                        </label>
                      </div>
                    </div>
                  </div>
                )}

                {/* SUB-TAB 3: DROP REASONS CONFIGURATION */}
                {settingsActiveTab === 'drop_reasons' && (
                  <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 10, padding: 20 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                      <div>
                        <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>
                          Tenant Attrition & Drop Reasons Configuration
                        </h3>
                        <p style={{ margin: '4px 0 0', fontSize: '0.825rem', color: '#64748b' }}>
                          Configure why candidates drop out of your admission pipeline.
                        </p>
                      </div>
                      <button className="btn btn-primary btn-sm" onClick={() => setIsDropConfigModalOpen(true)}>
                        + Add New Drop Reason
                      </button>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
                      {dropReasons.map((dr) => (
                        <div key={dr.id} style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 12, background: '#f8fafc' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                            <span style={{ fontWeight: 700, fontSize: '0.875rem', color: '#0f172a' }}>{dr.name}</span>
                            <span style={{ fontSize: '0.68rem', padding: '1px 6px', borderRadius: 4, background: '#fee2e2', color: '#b91c1c', fontWeight: 700 }}>
                              {dr.category}
                            </span>
                          </div>
                          <p style={{ margin: 0, fontSize: '0.775rem', color: '#64748b' }}>{dr.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </main>
        </div>
      </div>
    )}

    {/* ======================================================== */}
    {/* MODAL 1: ADD / EDIT LEAD (COURSE, CLASS & GROUP ALLOCATION + MANDATORY ADDRESS + 5-FACTOR DUPLICATE CHECK) */}
    {/* ======================================================== */}
    {isLeadModalOpen && (
      <div className="modal-overlay">
        <div className="modal-dialog modal-lg">
          <div className="modal-header">
            <div className="modal-title">
              <Users size={18} color="#2563eb" />
              <span>{isEditingLead ? 'Edit Student Lead' : (quickAddMode ? '⚡ Fast Lead Intake (< 30s)' : 'Add New Student Lead')}</span>
            </div>
            <button className="btn-close" onClick={() => setIsLeadModalOpen(false)}>
              <X size={18} />
            </button>
          </div>

          {/* Quick Intake Mode Switcher Bar */}
          {!isEditingLead && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 18px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  type="button"
                  className={`btn btn-xs ${quickAddMode ? 'btn-primary' : 'btn-outline-secondary'}`}
                  style={{ padding: '4px 12px', fontSize: '0.78rem', borderRadius: 6, fontWeight: 700 }}
                  onClick={() => setQuickAddMode(true)}
                >
                  ⚡ Fast Entry (&lt; 30s)
                </button>
                <button
                  type="button"
                  className={`btn btn-xs ${!quickAddMode ? 'btn-primary' : 'btn-outline-secondary'}`}
                  style={{ padding: '4px 12px', fontSize: '0.78rem', borderRadius: 6, fontWeight: 700 }}
                  onClick={() => setQuickAddMode(false)}
                >
                  Full 360° Profile
                </button>
              </div>
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                {quickAddMode ? 'Capture walk-in inquiries with minimal required fields' : 'Complete academic, previous school & residential details'}
              </span>
            </div>
          )}

          <form onSubmit={handleSaveLead} className="modal-body">
            {/* LIVE MULTI-FACTOR DUPLICATE WARNING BANNER */}
            {duplicateAlert && duplicateAlert.isDuplicate && (
              <div className="duplicate-alert-banner" style={{ background: '#fef2f2', border: '1px solid #f87171', borderRadius: 8, padding: 14, marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#dc2626', fontWeight: 700, fontSize: '0.95rem' }}>
                  <AlertTriangle size={18} />
                  <span>DUPLICATE LEAD DETECTED — SAME STUDENT RECORD</span>
                </div>
                <p style={{ margin: '6px 0 10px', fontSize: '0.825rem', color: '#991b1b' }}>
                  A student lead with matching contact and name already exists in the institution database.
                  Existing Lead: <strong>{duplicateAlert.existingLead?.name}</strong> (Owner: <strong style={{ color: '#2563eb' }}>{duplicateAlert.ownerName}</strong> at {duplicateAlert.campus || 'Assigned Branch'}).
                </p>
                <div style={{ marginTop: 6, display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#475569' }}>Matched:</span>
                  {duplicateAlert.matchedReasons?.map((r, idx) => (
                    <span key={idx} className="matched-field-chip" style={{ background: '#fee2e2', color: '#b91c1c', padding: '2px 8px', borderRadius: 4, fontSize: '0.75rem', fontWeight: 600 }}>
                      {r}
                    </span>
                  ))}
                </div>
                <div style={{ marginTop: 10, display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setDuplicateAlert(null)}>
                    Dismiss Alert
                  </button>
                </div>
              </div>
            )}

            {/* LIVE SMART SIBLING DETECTION BANNER */}
            {duplicateAlert && duplicateAlert.isSibling && (
              <div className="sibling-alert-banner" style={{ background: '#f5f3ff', border: '1px solid #c4b5fd', borderRadius: 8, padding: 14, marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#6d28d9', fontWeight: 700, fontSize: '0.95rem' }}>
                  <Users size={18} />
                  <span>👨‍👩‍👧 SIBLING DETECTED — FAMILY LINKAGE & CONCESSION ELIGIBLE</span>
                </div>
                <p style={{ margin: '6px 0 10px', fontSize: '0.825rem', color: '#5b21b6' }}>
                  The parent mobile matches existing student <strong>"{duplicateAlert.siblingName}"</strong> ({duplicateAlert.siblingCourse || 'Enrolled Student'} - {duplicateAlert.siblingBranch || 'Campus'}).
                  This student will be linked under Family ID <code>{duplicateAlert.familyId}</code> and marked as eligible for Pragati Sibling Concession.
                </p>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ background: '#ede9fe', color: '#6d28d9', borderColor: '#c4b5fd', fontWeight: 700 }}
                    onClick={() => {
                      if (duplicateAlert.existingLead) {
                        const ex = duplicateAlert.existingLead;
                        setLeadForm((prev) => ({
                          ...prev,
                          parentName: prev.parentName || ex.parentName || '',
                          address: prev.address || ex.address || '',
                          area: prev.area || ex.area || '',
                          doorNo: prev.doorNo || ex.doorNo || '',
                          city: prev.city || ex.city || '',
                          district: prev.district || ex.district || '',
                          state: prev.state || ex.state || '',
                          pincode: prev.pincode || ex.pincode || '',
                          familyId: duplicateAlert.familyId,
                          isSibling: true,
                          siblingOfLeadId: ex.id,
                        }));
                        showToast('✓ Auto-filled parent name & residential address from sibling profile');
                      }
                    }}
                  >
                    ✓ Auto-fill Residence & Parent from Sibling
                  </button>
                  <span style={{ fontSize: '0.75rem', color: '#6d28d9', fontWeight: 600 }}>
                    (Siblings are fully allowed and will not be blocked)
                  </span>
                </div>
              </div>
            )}

            {/* Basic Student Information */}
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">
                  Student Full Name <span className="req-star">*</span>
                </label>
                <input
                  type="text"
                  className={`form-input ${leadFormErrors.name ? 'input-error' : ''}`}
                  placeholder="e.g. Rahul Sharma"
                  value={leadForm.name}
                  onChange={(e) => {
                    const val = e.target.value;
                    const next = { ...leadForm, name: val };
                    setLeadForm(next);
                    const dup = checkDuplicateLead(next, leads, isEditingLead ? activeLead?.id : null);
                    if (dup.isDuplicate) setDuplicateAlert(dup);
                    else if (duplicateAlert) setDuplicateAlert(null);
                  }}
                />
                {leadFormErrors.name && (
                  <span className="error-text">{leadFormErrors.name}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">
                  Email Address <span className="req-star">*</span>
                </label>
                <input
                  type="email"
                  className={`form-input ${leadFormErrors.email ? 'input-error' : ''}`}
                  placeholder="student@example.com"
                  value={leadForm.email}
                  onChange={(e) => setLeadForm({ ...leadForm, email: e.target.value })}
                />
                {leadFormErrors.email && (
                  <span className="error-text">{leadFormErrors.email}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">
                  Student Mobile Number
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="+91 98765 43210"
                  value={leadForm.phone}
                  onChange={(e) => {
                    const val = e.target.value;
                    const next = { ...leadForm, phone: val };
                    setLeadForm(next);
                    const dup = checkDuplicateLead(next, leads, isEditingLead ? activeLead?.id : null);
                    if (dup.isDuplicate) setDuplicateAlert(dup);
                    else if (duplicateAlert) setDuplicateAlert(null);
                  }}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Pipeline Status</label>
                <select
                  className="form-select"
                  value={leadForm.status}
                  onChange={(e) => setLeadForm({ ...leadForm, status: e.target.value })}
                >
                  {STATUS_LIST.filter((s) => s !== 'All Statuses').map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Parent & Acquisition Details */}
            <div style={{ marginTop: 12, padding: 12, background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '0.825rem', fontWeight: 700, color: '#1e293b', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span>👨‍👩‍👦 Parent Contact & Acquisition Source</span>
                <span className="optional-badge" style={{ fontSize: '0.7rem' }}>Enables Direct Phone, SMS & WhatsApp Outreach</span>
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">
                    Parent / Guardian Name <span className="req-star">*</span>
                  </label>
                  <input
                    type="text"
                    className={`form-input ${leadFormErrors.parentName ? 'input-error' : ''}`}
                    placeholder="e.g. Ramesh Sharma"
                    value={leadForm.parentName}
                    onChange={(e) => {
                      const val = e.target.value;
                      const next = { ...leadForm, parentName: val };
                      setLeadForm(next);
                      const dup = checkDuplicateLead(next, leads, isEditingLead ? activeLead?.id : null);
                      if (dup.isDuplicate) setDuplicateAlert(dup);
                      else if (duplicateAlert) setDuplicateAlert(null);
                    }}
                  />
                  {leadFormErrors.parentName && (
                    <span className="error-text">{leadFormErrors.parentName}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Parent Mobile Number <span className="req-star">*</span>
                  </label>
                  <input
                    type="text"
                    className={`form-input ${leadFormErrors.parentPhone ? 'input-error' : ''}`}
                    placeholder="+91 98765 11111"
                    value={leadForm.parentPhone}
                    onChange={(e) => {
                      const val = e.target.value;
                      const next = { ...leadForm, parentPhone: val };
                      setLeadForm(next);
                      const dup = checkDuplicateLead(next, leads, isEditingLead ? activeLead?.id : null);
                      if (dup.isDuplicate) setDuplicateAlert(dup);
                      else if (duplicateAlert) setDuplicateAlert(null);
                    }}
                  />
                  {leadFormErrors.parentPhone && (
                    <span className="error-text">{leadFormErrors.parentPhone}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Acquisition Source</label>
                  <select
                    className="form-select"
                    value={leadForm.source}
                    onChange={(e) => setLeadForm({ ...leadForm, source: e.target.value })}
                  >
                    {LEAD_SOURCES.map((src) => (
                      <option key={src} value={src}>{src}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* STAFF ASSIGNMENT & LEAD OWNERSHIP */}
            <div style={{ marginTop: 12, padding: 14, background: '#eff6ff', borderRadius: 8, border: '1px solid #bfdbfe' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1e40af', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <UserCheck size={16} color="#2563eb" />
                  <span>Staff Lead Assignment (Sole Owner)</span>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ fontSize: '0.725rem', padding: '3px 9px', display: 'flex', alignItems: 'center', gap: 5, background: '#ffffff', borderColor: '#93c5fd', color: '#1d4ed8', fontWeight: 600, cursor: 'pointer' }}
                  onClick={() => {
                    handleOpenAddUser();
                  }}
                  title="Enter a new counselor, telecaller, or teacher into CRM"
                >
                  <UserPlus size={13} color="#2563eb" />
                  <span>+ Add New Staff Member</span>
                </button>
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label" style={{ fontSize: '0.78rem', color: '#334155', fontWeight: 600 }}>
                  Select Staff Member to Assign this Lead:
                </label>
                <select
                  className="form-select"
                  value={leadForm.assignedStaffId || ''}
                  onChange={(e) => {
                    const selId = e.target.value;
                    const selStaff = users.find((u) => u.id === selId);
                    setLeadForm({
                      ...leadForm,
                      assignedStaffId: selId,
                      assignedStaffName: selStaff ? selStaff.name : 'Unassigned',
                    });
                  }}
                >
                  <option value="">-- Unassigned (Inbound Pool) --</option>
                  {tenantStaffMembers.map((staff) => {
                    const roleLabel = ROLE_DEFINITIONS[staff.role]?.label || staff.role;
                    const staffBranch = allBranches.find((b) => b.id === staff.primaryBranchId);
                    return (
                      <option key={staff.id} value={staff.id}>
                        {staff.name} [{staff.userId || staff.id}] — {roleLabel} ({staffBranch?.name || 'All Branches'})
                      </option>
                    );
                  })}
                </select>
                <span className="input-hint" style={{ fontSize: '0.72rem', color: '#64748b', marginTop: 4, display: 'block' }}>
                  * Under CampusConnect rules, this staff member will be the sole owner responsible for counselor calls, parent messaging, campus visits, and admissions.
                </span>
              </div>
            </div>

            {/* DEDICATED ACADEMIC ALLOCATION: COURSE, CLASS & GROUP */}
            <div className="academic-form-box" style={{ marginTop: 14 }}>
              <div className="academic-form-box-header">
                <FolderTree size={16} color="#2563eb" />
                <div>
                  <h4 className="academic-box-title">
                    Academic Program, Class & Section Allocation
                  </h4>
                  <p className="academic-box-desc">
                    Assign this student to the tenant's customized Course, Class/Batch, and Section or Group.
                  </p>
                </div>
              </div>

              <div className="form-grid">
                {/* 1. Course Selection */}
                <div className="form-group">
                  <label className="form-label">
                    Course / Program <span className="req-star">*</span>
                  </label>
                  <select
                    className={`form-select ${leadFormErrors.courseId ? 'input-error' : ''}`}
                    value={leadForm.courseId}
                    onChange={(e) => handleLeadCourseChange(e.target.value)}
                  >
                    <option value="">-- Select Course --</option>
                    {tenantCourses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.code})
                      </option>
                    ))}
                  </select>
                  {leadFormErrors.courseId && (
                    <span className="error-text">{leadFormErrors.courseId}</span>
                  )}
                </div>

                {/* 2. Class / Batch Selection */}
                <div className="form-group">
                  <label className="form-label">
                    Class / Batch
                  </label>
                  <select
                    className="form-select"
                    value={leadForm.classId}
                    onChange={(e) => handleLeadClassChange(e.target.value)}
                  >
                    <option value="">-- Select Class / Batch --</option>
                    {leadFormAvailableClasses.map((cls) => (
                      <option key={cls.id} value={cls.id}>
                        {cls.name} ({cls.code})
                      </option>
                    ))}
                  </select>
                </div>

                {/* 3. Section / Group Selection */}
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label className="form-label">
                      Section / Group / Lab Batch
                    </label>
                    <button
                      type="button"
                      className="btn-link-action"
                      onClick={() => {
                        setIsGroupModalOpen(true);
                        setIsLeadModalOpen(false);
                      }}
                    >
                      + Create New Group
                    </button>
                  </div>

                  <select
                    className="form-select"
                    value={leadForm.groupId}
                    onChange={(e) => setLeadForm({ ...leadForm, groupId: e.target.value })}
                  >
                    <option value="">-- Select Section or Group --</option>
                    {leadFormAvailableGroups.map((grp) => (
                      <option key={grp.id} value={grp.id}>
                        {grp.name} [{grp.type}] {grp.room ? `• ${grp.room}` : ''}
                      </option>
                    ))}
                  </select>
                  <span className="input-hint">
                    Enables tracking student allocation to specific shifts, batches, or specialized lab groups.
                  </span>
                </div>
              </div>
            </div>

            {/* DEDICATED SECTION: Student Residential Address */}
            <div className="address-form-box">
              <div className="address-section-header">
                <MapPin size={18} color="#dc2626" />
                <div>
                  <h4 className="address-section-title">
                    Student Residential Address
                    <span className="address-mandatory-tag" style={{ marginLeft: 8, background: '#fee2e2', color: '#b91c1c', fontSize: '0.725rem', padding: '2px 8px', borderRadius: 4, fontWeight: 700 }}>
                      Address is Mandatory *
                    </span>
                  </h4>
                  <p className="address-section-desc">
                    Primary residential address is strictly mandatory (*). Area, Landmark, City/Town, District, State, PIN Code, and Country are optional. Lengthy residential addresses are supported.
                  </p>
                </div>
              </div>

              {/* Policy Configuration Options directly inside the Lead Entry Form */}
              <div className="address-options-inline-panel">
                <div className="options-panel-title">
                  <Sliders size={13} />
                  <span>Attendance & Verification Policy Rules:</span>
                </div>
                <div className="options-checkboxes-row">
                  <label className="checkbox-setting-label">
                    <input
                      type="checkbox"
                      checked={addressConfig.isAttendAddressMandatory}
                      onChange={(e) =>
                        setAddressConfig({ ...addressConfig, isAttendAddressMandatory: e.target.checked })
                      }
                    />
                    <span>Mark <strong>Attend Address</strong> as a Mandatory Field</span>
                  </label>

                  <label className="checkbox-setting-label">
                    <input
                      type="checkbox"
                      checked={addressConfig.isAttendStatusMandatory}
                      onChange={(e) =>
                        setAddressConfig({ ...addressConfig, isAttendStatusMandatory: e.target.checked })
                      }
                    />
                    <span>Mark <strong>Attend Status</strong> as a Mandatory Field</span>
                  </label>
                </div>
              </div>

              {/* Field 1: Primary Residential Address (Prominent & Multi-line for lengthy addresses) */}
              <div className="form-group" style={{ marginBottom: 14 }}>
                <label className="form-label address-mandatory-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>
                    Address <span className="req-star" style={{ color: '#dc2626', fontWeight: 800 }}>*</span>
                  </span>
                  <span className="req-pill-bold">Mandatory Required Field *</span>
                </label>
                <textarea
                  rows={2}
                  className={`form-textarea mandatory-address-input ${leadFormErrors.address ? 'input-error' : ''}`}
                  placeholder="Enter full primary residential address (e.g. 14/B, 3rd Main Road, 5th Block) - Lengthy residential addresses supported"
                  value={leadForm.address}
                  onChange={(e) => {
                    const val = e.target.value;
                    const next = { ...leadForm, address: val };
                    setLeadForm(next);
                    const dup = checkDuplicateLead(next, leads, isEditingLead ? activeLead?.id : null);
                    if (dup.isDuplicate) setDuplicateAlert(dup);
                    else if (duplicateAlert) setDuplicateAlert(null);
                  }}
                  style={{ width: '100%', resize: 'vertical', minHeight: 60 }}
                />
                {leadFormErrors.address ? (
                  <span className="error-text" style={{ fontWeight: 600, color: '#dc2626', fontSize: '0.75rem', marginTop: 4, display: 'block' }}>
                    ⚠️ {leadFormErrors.address}
                  </span>
                ) : (
                  <span className="input-hint" style={{ fontSize: '0.725rem', color: '#64748b', marginTop: 4, display: 'block' }}>
                    * Primary residential address is required for official student verification, admission documentation, and parent communication.
                  </span>
                )}
              </div>

              {/* Remaining 7 Fields Grouped Logically (All Optional) */}
              <div className="form-grid" style={{ marginTop: 10 }}>
                {/* Field 2: Area */}
                <div className="form-group">
                  <label className="form-label">
                    Area <span className="optional-badge" style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 400 }}>(Optional)</span>
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Locality, colony or area (e.g. Koramangala)"
                    value={leadForm.area || leadForm.locality || ''}
                    onChange={(e) => setLeadForm({ ...leadForm, area: e.target.value, locality: e.target.value })}
                  />
                </div>

                {/* Field 3: Landmark */}
                <div className="form-group">
                  <label className="form-label">
                    Landmark <span className="optional-badge" style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 400 }}>(Optional)</span>
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Nearby identifiable landmark (e.g. Opp. Sony Signal)"
                    value={leadForm.landmark}
                    onChange={(e) => setLeadForm({ ...leadForm, landmark: e.target.value })}
                  />
                </div>

                {/* Field 4: City / Town */}
                <div className="form-group">
                  <label className="form-label">
                    City / Town <span className="optional-badge" style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 400 }}>(Optional)</span>
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="City or town (e.g. Bangalore)"
                    value={leadForm.city}
                    onChange={(e) => setLeadForm({ ...leadForm, city: e.target.value })}
                  />
                </div>

                {/* Field 5: District */}
                <div className="form-group">
                  <label className="form-label">
                    District <span className="optional-badge" style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 400 }}>(Optional)</span>
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="District (e.g. Bangalore Urban)"
                    value={leadForm.district}
                    onChange={(e) => setLeadForm({ ...leadForm, district: e.target.value })}
                  />
                </div>

                {/* Field 6: State */}
                <div className="form-group">
                  <label className="form-label">
                    State <span className="optional-badge" style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 400 }}>(Optional)</span>
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="State (e.g. Karnataka)"
                    value={leadForm.state}
                    onChange={(e) => setLeadForm({ ...leadForm, state: e.target.value })}
                  />
                </div>

                {/* Field 7: PIN Code */}
                <div className="form-group">
                  <label className="form-label">
                    PIN Code <span className="optional-badge" style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 400 }}>(Optional)</span>
                  </label>
                  <input
                    type="text"
                    className={`form-input ${leadFormErrors.pinCode ? 'input-error' : ''}`}
                    placeholder="Postal PIN code (e.g. 560034)"
                    value={leadForm.pinCode || leadForm.pincode || ''}
                    onChange={(e) => setLeadForm({ ...leadForm, pinCode: e.target.value, pincode: e.target.value })}
                  />
                  {leadFormErrors.pinCode && (
                    <span className="error-text" style={{ fontSize: '0.75rem', color: '#dc2626' }}>
                      ⚠️ {leadFormErrors.pinCode}
                    </span>
                  )}
                </div>

                {/* Field 8: Country */}
                <div className="form-group">
                  <label className="form-label">
                    Country <span className="optional-badge" style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 400 }}>(Optional)</span>
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Country (e.g. India)"
                    value={leadForm.country}
                    onChange={(e) => setLeadForm({ ...leadForm, country: e.target.value })}
                  />
                </div>

                {/* Door / Flat No (Optional Helper) */}
                <div className="form-group">
                  <label className="form-label">
                    Door / Flat No <span className="optional-badge" style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 400 }}>(Optional)</span>
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Flat 302, Sai Residency"
                    value={leadForm.doorNo}
                    onChange={(e) => {
                      const val = e.target.value;
                      const next = { ...leadForm, doorNo: val };
                      setLeadForm(next);
                      const dup = checkDuplicateLead(next, leads, isEditingLead ? activeLead?.id : null);
                      if (dup.isDuplicate) setDuplicateAlert(dup);
                      else if (duplicateAlert) setDuplicateAlert(null);
                    }}
                  />
                </div>
              </div>

              {/* Attend Address & Attend Status Entry Fields */}
              <div className="attend-fields-box" style={{ marginTop: 14, padding: 12, background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 6 }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#1e293b', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span>🏢 Attendance & Verification Details</span>
                    {addressConfig.isAttendAddressMandatory && (
                      <span className="req-pill-bold">Attend Address Mandatory *</span>
                    )}
                    {addressConfig.isAttendStatusMandatory && (
                      <span className="req-pill-bold">Attend Status Mandatory *</span>
                    )}
                  </div>
                  {leadForm.address && (
                    <button
                      type="button"
                      className="btn-link-action"
                      style={{ fontSize: '0.75rem' }}
                      onClick={() => setLeadForm({ ...leadForm, attendAddress: leadForm.address })}
                    >
                      📋 Copy Street Address to Attend Address
                    </button>
                  )}
                </div>

                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">
                      Attend Address (Verification / Campus Location)
                      {addressConfig.isAttendAddressMandatory ? (
                        <span className="req-star"> *</span>
                      ) : (
                        <span className="optional-badge"> (Optional)</span>
                      )}
                    </label>
                    <input
                      type="text"
                      className={`form-input ${leadFormErrors.attendAddress ? 'input-error' : ''}`}
                      placeholder={`e.g. ${activeBranch?.name || 'Main Campus'} - Admissions Desk or Room 101`}
                      value={leadForm.attendAddress}
                      onChange={(e) => setLeadForm({ ...leadForm, attendAddress: e.target.value })}
                    />
                    {leadFormErrors.attendAddress && (
                      <span className="error-text">⚠️ {leadFormErrors.attendAddress}</span>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      Attend Status (Candidate Attendance)
                      {addressConfig.isAttendStatusMandatory ? (
                        <span className="req-star"> *</span>
                      ) : (
                        <span className="optional-badge"> (Optional)</span>
                      )}
                    </label>
                    <select
                      className={`form-select ${leadFormErrors.attendStatus ? 'input-error' : ''}`}
                      value={leadForm.attendStatus}
                      onChange={(e) => setLeadForm({ ...leadForm, attendStatus: e.target.value })}
                    >
                      {ATTEND_STATUS_LIST.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    {leadFormErrors.attendStatus && (
                      <span className="error-text">⚠️ {leadFormErrors.attendStatus}</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* PARENT REQUEST & SCHEDULED FOLLOW-UP */}
            <div style={{ marginTop: 14, padding: 14, background: '#f0fdf4', borderRadius: 8, border: '1px solid #bbf7d0' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#166534', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Calendar size={16} color="#15803d" />
                <span>Parent Request & Scheduled Follow-up (Door Visit / Call / Campus Visit)</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label" style={{ fontSize: '0.78rem', color: '#166534' }}>Follow-up Activity Type</label>
                  <select
                    className="form-select"
                    value={leadForm.reminderType || 'call'}
                    onChange={(e) => setLeadForm({ ...leadForm, reminderType: e.target.value })}
                  >
                    <option value="call">📞 Scheduled Follow-up Call</option>
                    <option value="door_visit">🏠 Door Visit / Home Counselor Visit</option>
                    <option value="campus_visit">🏫 Campus Visit & School Tour</option>
                    <option value="reminder">⏰ General Document / Decision Reminder</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ fontSize: '0.78rem', color: '#166534' }}>Follow-up Date & Time</label>
                  <input
                    type="datetime-local"
                    className="form-input"
                    value={leadForm.reminderDate || ''}
                    onChange={(e) => setLeadForm({ ...leadForm, reminderDate: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group" style={{ margin: '8px 0 0' }}>
                <label className="form-label" style={{ fontSize: '0.78rem', color: '#166534' }}>Parent Request Details / Follow-up Notes</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Parent requested home visit on Sunday at 11 AM to discuss fees"
                  value={leadForm.reminderNotes || ''}
                  onChange={(e) => setLeadForm({ ...leadForm, reminderNotes: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group" style={{ marginTop: 14 }}>
              <label className="form-label">Counselor Notes / Remarks</label>
              <textarea
                className="form-textarea"
                rows={2}
                placeholder="Student interest, scholarship queries, follow-up dates..."
                value={leadForm.notes}
                onChange={(e) => setLeadForm({ ...leadForm, notes: e.target.value })}
              />
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setIsLeadModalOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {isEditingLead ? 'Save Changes' : 'Create Student Lead'}
              </button>
            </div>
          </form>
        </div>
      </div>
    )}

    {/* ======================================================== */}
    {/* MODAL 1B: CAMPUS QR CODE & PUBLIC SELF-INQUIRY WEB KIOSK */}
    {/* ======================================================== */}
    {isQrModalOpen && (
      <div className="modal-overlay">
        <div className="modal-dialog modal-lg">
          <div className="modal-header">
            <div className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <QrCode size={20} color="#7c3aed" />
              <span>Campus Admissions QR Standee & Public Web Inquiry Kiosk</span>
            </div>
            <button className="btn-close" onClick={() => { setIsQrModalOpen(false); setIsPublicKioskOpen(false); setPublicKioskSuccess(false); }}>
              <X size={18} />
            </button>
          </div>

          <div className="modal-body">
            {/* Campus Selector Bar */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#f5f3ff', border: '1px solid #ddd6fe', borderRadius: 8, padding: '10px 14px', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Building2 size={18} color="#6d28d9" />
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#4c1d95' }}>Select Pragati Campus:</span>
              </div>
              <select
                className="form-select"
                style={{ width: 'auto', minWidth: 260, fontWeight: 600 }}
                value={qrSelectedBranch?.id || (DEFAULT_PRAGATI_CAMPUSES[0].id)}
                onChange={(e) => {
                  const b = allBranches.find((x) => x.id === e.target.value) || DEFAULT_PRAGATI_CAMPUSES.find((x) => x.id === e.target.value);
                  setQrSelectedBranch(b);
                }}
              >
                {DEFAULT_PRAGATI_CAMPUSES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.city} - {c.code})
                  </option>
                ))}
              </select>
            </div>

            {!isPublicKioskOpen ? (
              /* QR Display & Poster Mode */
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, alignItems: 'center' }}>
                <div style={{ textAlign: 'center', padding: 20, background: '#ffffff', border: '2px dashed #c4b5fd', borderRadius: 12 }}>
                  <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#1e293b', marginBottom: 4 }}>
                    {qrSelectedBranch?.name || 'Kakinada Main Campus'}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: 12 }}>
                    Scan to Register for Admissions
                  </div>

                  {/* High-Resolution Dynamic SVG QR Display */}
                  <div style={{ display: 'inline-block', padding: 12, background: '#ffffff', borderRadius: 8, border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(`http://localhost:5173/?campus=${qrSelectedBranch?.code || 'KKD'}&mode=inquiry`)}`}
                      alt="Campus Admissions QR Code"
                      style={{ width: 180, height: 180, display: 'block' }}
                      onError={(e) => {
                        e.target.style.display = 'none';
                        if (e.target.nextSibling) e.target.nextSibling.style.display = 'flex';
                      }}
                    />
                    <div style={{ display: 'none', width: 180, height: 180, background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 6, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, color: '#475569', fontSize: '0.75rem' }}>
                      <QrCode size={48} color="#7c3aed" />
                      <span>Campus Standee QR</span>
                      <code>{qrSelectedBranch?.code || 'KKD'}-INQUIRY</code>
                    </div>
                  </div>

                  <div style={{ marginTop: 12, fontSize: '0.75rem', color: '#6d28d9', fontWeight: 600 }}>
                    Direct Link: <code>localhost:5173/?campus={qrSelectedBranch?.code || 'KKD'}</code>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: 12 }}>
                    <h4 style={{ margin: 0, fontSize: '0.85rem', fontWeight: 700, color: '#0f172a' }}>
                      🎯 Multi-Channel Walk-in & Event Capture
                    </h4>
                    <p style={{ margin: '6px 0 0', fontSize: '0.775rem', color: '#475569', lineHeight: 1.5 }}>
                      Print this QR code for your campus entrance standee, counseling desk, flyers, or school visits. Parents can scan directly with their phone camera to submit inquiries without waiting.
                    </p>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '10px 14px' }}
                      onClick={() => {
                        setPublicKioskForm({
                          name: '',
                          parentName: '',
                          parentPhone: '',
                          email: '',
                          branchId: qrSelectedBranch?.id || '',
                          courseId: tenantCourses[0]?.id || '',
                          previousSchool: '',
                          area: '',
                          preferredFollowup: 'call',
                          dpdpConsent: true,
                        });
                        setPublicKioskSuccess(false);
                        setIsPublicKioskOpen(true);
                      }}
                    >
                      <Smartphone size={16} />
                      <span>🖥️ Launch Public Self-Inquiry Kiosk Form</span>
                    </button>

                    <button
                      type="button"
                      className="btn btn-secondary"
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
                      onClick={() => {
                        navigator.clipboard.writeText(`http://localhost:5173/?campus=${qrSelectedBranch?.code || 'KKD'}&mode=inquiry`);
                        showToast(`✓ Copied inquiry link for ${qrSelectedBranch?.name || 'Campus'} to clipboard!`);
                      }}
                    >
                      <Copy size={16} />
                      <span>Copy Public Web Inquiry Link</span>
                    </button>

                    <button
                      type="button"
                      className="btn btn-secondary"
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
                      onClick={() => window.print()}
                    >
                      <Printer size={16} />
                      <span>Print Campus QR Poster Standee</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* Public Web / Tablet Kiosk Self-Inquiry Form */
              <div>
                {publicKioskSuccess ? (
                  <div style={{ textAlign: 'center', padding: '30px 20px', background: '#f0fdf4', border: '1px solid #86efac', borderRadius: 10 }}>
                    <CheckCircle size={48} color="#16a34a" style={{ margin: '0 auto 12px' }} />
                    <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#166534' }}>
                      Admission Inquiry Successfully Registered!
                    </h3>
                    <p style={{ margin: '8px 0 16px', fontSize: '0.85rem', color: '#15803d' }}>
                      Thank you! Your inquiry has been routed directly to the admissions desk at <strong>{qrSelectedBranch?.name}</strong>. Our counselor will connect with you shortly.
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => {
                          setPublicKioskSuccess(false);
                          setPublicKioskForm({
                            name: '',
                            parentName: '',
                            parentPhone: '',
                            email: '',
                            branchId: qrSelectedBranch?.id || '',
                            courseId: tenantCourses[0]?.id || '',
                            previousSchool: '',
                            area: '',
                            preferredFollowup: 'call',
                            dpdpConsent: true,
                          });
                        }}
                      >
                        + Register Another Student / Sibling
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setIsPublicKioskOpen(false)}
                      >
                        Back to QR Codes
                      </button>
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!publicKioskForm.name?.trim()) { showToast('Student name is required'); return; }
                      if (!publicKioskForm.parentPhone?.trim()) { showToast('Parent mobile is required'); return; }

                      const dupCheck = checkDuplicateLead(publicKioskForm, leads);
                      if (dupCheck.isDuplicate) {
                        showToast(`⚠️ Lead already registered for ${dupCheck.existingLead.name}!`);
                        return;
                      }

                      const assignedCourse = tenantCourses.find((c) => c.id === publicKioskForm.courseId) || tenantCourses[0];
                      const newLead = {
                        ...emptyLeadForm,
                        id: generateLeadId(),
                        tenantId: activeTenantId,
                        name: publicKioskForm.name.trim(),
                        parentName: publicKioskForm.parentName.trim() || `Parent of ${publicKioskForm.name}`,
                        parentPhone: publicKioskForm.parentPhone.trim(),
                        phone: publicKioskForm.parentPhone.trim(),
                        email: publicKioskForm.email.trim() || `student.${Date.now()}@pragati.edu.in`,
                        branchId: qrSelectedBranch?.id || activeBranchId,
                        branchName: qrSelectedBranch?.name || activeBranch?.name || 'Kakinada Main Campus',
                        campus: qrSelectedBranch?.name || activeBranch?.name || 'Kakinada Main Campus',
                        courseId: assignedCourse?.id || '',
                        course: assignedCourse?.name || 'General Admission',
                        previousSchool: publicKioskForm.previousSchool || '',
                        area: publicKioskForm.area || '',
                        address: publicKioskForm.area ? `${publicKioskForm.area}, ${qrSelectedBranch?.city || 'Kakinada'}` : `${qrSelectedBranch?.city || 'Kakinada'} Locality`,
                        city: qrSelectedBranch?.city || 'Kakinada',
                        district: qrSelectedBranch?.district || 'East Godavari',
                        state: qrSelectedBranch?.state || 'Andhra Pradesh',
                        source: 'Campus QR Code Form',
                        status: 'New',
                        priority: 'High',
                        reminderDate: new Date(Date.now() + 86400000).toISOString().slice(0, 16),
                        reminderType: publicKioskForm.preferredFollowup || 'call',
                        reminderNotes: `Registered via ${qrSelectedBranch?.name} QR Standee. Preferred follow-up: ${publicKioskForm.preferredFollowup}.`,
                        familyId: dupCheck.isSibling ? dupCheck.familyId : `FAM-${publicKioskForm.parentPhone.trim()}`,
                        isSibling: Boolean(dupCheck.isSibling),
                        siblingOfLeadId: dupCheck.isSibling ? dupCheck.existingLead?.id : '',
                        dpdpConsent: publicKioskForm.dpdpConsent,
                        stageHistory: [{ stage: 'New', timestamp: new Date().toISOString(), changedBy: 'Self-Registered (QR Kiosk)', note: 'Public Web/QR Standee Intake' }],
                        communicationLogs: [{
                          id: `log-${Date.now()}`,
                          type: 'system',
                          content: `Self-registered via Campus QR Standee for ${qrSelectedBranch?.name}. Preferred: ${publicKioskForm.preferredFollowup}. ${dupCheck.isSibling ? '👨‍👩‍👧 Linked as Sibling to ' + dupCheck.siblingName : ''}`,
                          timestamp: new Date().toISOString(),
                          staffName: 'Public Web Portal',
                        }],
                      };

                      setLeads((prev) => [newLead, ...prev]);
                      setPublicKioskSuccess(true);
                      showToast(`✓ Registered new inquiry for ${newLead.name} via QR Form!`);
                    }}
                  >
                    <div style={{ background: '#f8fafc', padding: 12, borderRadius: 8, border: '1px solid #e2e8f0', marginBottom: 14 }}>
                      <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#1e293b' }}>
                        🏫 Pragati Educational Institutions — Walk-in Self-Registration Kiosk
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                        Visiting Campus: <strong>{qrSelectedBranch?.name}</strong> • All admissions inquiries are processed in strict confidence under India DPDP rules.
                      </div>
                    </div>

                    <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                      <div className="form-group">
                        <label className="form-label">Student Full Name <span className="req-star">*</span></label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="e.g. S. Karthik Reddy"
                          required
                          value={publicKioskForm.name}
                          onChange={(e) => setPublicKioskForm({ ...publicKioskForm, name: e.target.value })}
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Parent Mobile Number <span className="req-star">*</span></label>
                        <input
                          type="tel"
                          className="form-input"
                          placeholder="10-digit Mobile (e.g. 9876543210)"
                          required
                          value={publicKioskForm.parentPhone}
                          onChange={(e) => setPublicKioskForm({ ...publicKioskForm, parentPhone: e.target.value })}
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Parent / Guardian Name</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="e.g. S. Venkata Rao"
                          value={publicKioskForm.parentName}
                          onChange={(e) => setPublicKioskForm({ ...publicKioskForm, parentName: e.target.value })}
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Interested Program / Level</label>
                        <select
                          className="form-select"
                          value={publicKioskForm.courseId}
                          onChange={(e) => setPublicKioskForm({ ...publicKioskForm, courseId: e.target.value })}
                        >
                          {tenantCourses.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name} ({c.degreeLevel || 'School / College'})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Previous School / College Attended</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="e.g. ZP High School / Model School"
                          value={publicKioskForm.previousSchool}
                          onChange={(e) => setPublicKioskForm({ ...publicKioskForm, previousSchool: e.target.value })}
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Residential Area / Locality</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="e.g. Bhanugudi Junction / RTC Complex Area"
                          value={publicKioskForm.area}
                          onChange={(e) => setPublicKioskForm({ ...publicKioskForm, area: e.target.value })}
                        />
                      </div>
                    </div>

                    <div style={{ marginTop: 12, padding: 10, background: '#eff6ff', borderRadius: 8, border: '1px solid #bfdbfe' }}>
                      <label className="form-label" style={{ fontSize: '0.78rem', color: '#1e40af', fontWeight: 700, marginBottom: 6 }}>
                        Preferred Follow-up Contact:
                      </label>
                      <div style={{ display: 'flex', gap: 16 }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', cursor: 'pointer' }}>
                          <input
                            type="radio"
                            name="preferredFollowup"
                            value="call"
                            checked={publicKioskForm.preferredFollowup === 'call'}
                            onChange={(e) => setPublicKioskForm({ ...publicKioskForm, preferredFollowup: e.target.value })}
                          />
                          <span>📞 Phone Call</span>
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', cursor: 'pointer' }}>
                          <input
                            type="radio"
                            name="preferredFollowup"
                            value="campus_visit"
                            checked={publicKioskForm.preferredFollowup === 'campus_visit'}
                            onChange={(e) => setPublicKioskForm({ ...publicKioskForm, preferredFollowup: e.target.value })}
                          />
                          <span>🏫 Campus Tour</span>
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', cursor: 'pointer' }}>
                          <input
                            type="radio"
                            name="preferredFollowup"
                            value="whatsapp"
                            checked={publicKioskForm.preferredFollowup === 'whatsapp'}
                            onChange={(e) => setPublicKioskForm({ ...publicKioskForm, preferredFollowup: e.target.value })}
                          />
                          <span>💬 WhatsApp Info</span>
                        </label>
                      </div>
                    </div>

                    <div style={{ marginTop: 12 }}>
                      <label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: '0.75rem', color: '#475569', cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={publicKioskForm.dpdpConsent}
                          onChange={(e) => setPublicKioskForm({ ...publicKioskForm, dpdpConsent: e.target.checked })}
                          required
                        />
                        <span>I declare that I am the parent/guardian and consent to receive admission communications, fee details, and academic notifications from Pragati Educational Institutions in accordance with India's DPDP Act.</span>
                      </label>
                    </div>

                    <div className="modal-footer" style={{ marginTop: 16 }}>
                      <button type="button" className="btn btn-secondary" onClick={() => setIsPublicKioskOpen(false)}>
                        Cancel
                      </button>
                      <button type="submit" className="btn btn-primary" style={{ padding: '8px 20px', fontWeight: 700 }}>
                        Submit Admission Inquiry
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    )}
    {isDetailOpen && activeLead && (
      <div className="modal-overlay">
        <div className="modal-dialog modal-lg">
          <div className="modal-header">
            <div className="modal-title">
              <UserCheck size={18} color="#2563eb" />
              <span>Student Profile & Timeline: {activeLead.name}</span>
            </div>
            <button className="btn-close" onClick={() => setIsDetailOpen(false)}>
              <X size={18} />
            </button>
          </div>

          <div className="modal-body">
            {/* Dropped status notice banner */}
            {activeLead.status === 'Lost' && (
              <div style={{ background: '#fee2e2', border: '1px solid #f87171', borderRadius: 8, padding: 12, marginBottom: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#991b1b', fontWeight: 800 }}>
                  <UserX size={16} />
                  <span>LEAD DROPPED / ARCHIVED</span>
                </div>
                <div style={{ marginTop: 4, fontSize: '0.825rem', color: '#7f1d1d' }}>
                  Reason: <strong>{activeLead.dropReason || 'Not Specified'}</strong>
                  {activeLead.dropRemarks && <span> — "{activeLead.dropRemarks}"</span>}
                </div>
                <div style={{ marginTop: 2, fontSize: '0.725rem', color: '#991b1b' }}>
                  Marked dropped by {activeLead.droppedBy || 'Staff'} on {activeLead.droppedAt || activeLead.createdAt}
                </div>
              </div>
            )}

            {/* Direct Outreach Action Bar */}
            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: '10px 14px', marginBottom: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155' }}>
                Direct Phone Outreach to Parent:
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  className="btn btn-sm btn-contact-call"
                  onClick={() => handleOpenCall(activeLead)}
                  style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#dcfce7', color: '#15803d', border: '1px solid #86efac', padding: '5px 10px', borderRadius: 6, fontWeight: 700, cursor: 'pointer' }}
                >
                  <Phone size={14} /> Call Parent
                </button>
                <button
                  className="btn btn-sm btn-contact-sms"
                  onClick={() => handleOpenSMS(activeLead)}
                  style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#eff6ff', color: '#1d4ed8', border: '1px solid #93c5fd', padding: '5px 10px', borderRadius: 6, fontWeight: 700, cursor: 'pointer' }}
                >
                  <MessageCircle size={14} /> SMS
                </button>
                <button
                  className="btn btn-sm btn-contact-wa"
                  onClick={() => handleOpenWhatsApp(activeLead)}
                  style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#22c55e', color: '#ffffff', border: 'none', padding: '5px 10px', borderRadius: 6, fontWeight: 700, cursor: 'pointer' }}
                >
                  <MessageSquare size={14} /> WhatsApp
                </button>
                {activeLead.status !== 'Lost' && (
                  <button
                    className="btn btn-sm btn-contact-drop"
                    onClick={() => handleOpenDropModal(activeLead)}
                    style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#fee2e2', color: '#b91c1c', border: '1px solid #fca5a5', padding: '5px 10px', borderRadius: 6, fontWeight: 700, cursor: 'pointer' }}
                  >
                    <UserX size={14} /> Drop Lead
                  </button>
                )}
              </div>
            </div>

            {/* Scheduled Follow-up Reminder Banner */}
            {activeLead.reminderDate ? (
              <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: 8, padding: 12, marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Calendar size={18} color="#15803d" />
                    <div>
                      <strong style={{ color: '#166534' }}>
                        {activeLead.reminderType === 'door_visit' && '🏠 Door Visit / Home Counselor Visit Scheduled'}
                        {activeLead.reminderType === 'call' && '📞 Follow-up Call Scheduled'}
                        {activeLead.reminderType === 'campus_visit' && '🏫 Campus Visit & School Tour Scheduled'}
                        {activeLead.reminderType === 'reminder' && '⏰ Scheduled Follow-up Reminder'}
                      </strong>
                      <div style={{ fontSize: '0.8rem', color: '#15803d', marginTop: 2 }}>
                        Date & Time: <strong>{activeLead.reminderDate.replace('T', ' ')}</strong>
                        {activeLead.reminderNotes && <span> — "{activeLead.reminderNotes}"</span>}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      className="btn btn-sm btn-secondary"
                      style={{ fontSize: '0.72rem', padding: '3px 8px' }}
                      onClick={() => handleOpenSchedule(activeLead)}
                    >
                      Reschedule
                    </button>
                    <button
                      className="btn btn-sm btn-secondary"
                      style={{ fontSize: '0.72rem', padding: '3px 8px', color: '#16a34a' }}
                      onClick={() => handleClearReminder(activeLead.id)}
                    >
                      ✓ Mark Completed
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ marginBottom: 14, textAlign: 'right' }}>
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  style={{ fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: 4, color: '#0369a1', borderColor: '#bae6fd', background: '#f0f9ff', padding: '4px 10px', borderRadius: 6, fontWeight: 600, cursor: 'pointer' }}
                  onClick={() => handleOpenSchedule(activeLead)}
                >
                  <Calendar size={13} /> + Schedule Door Visit / Call / Campus Visit
                </button>
              </div>
            )}

            {/* Student & Parent Details Card */}
            <div className="lead-detail-card">
              <div className="detail-row">
                <span className="detail-label">Lead ID:</span>
                <strong>{activeLead.id}</strong>
              </div>
              <div className="detail-row">
                <span className="detail-label">Parent / Guardian:</span>
                <strong>{activeLead.parentName || 'Parent / Guardian'}</strong>
              </div>
              <div className="detail-row">
                <span className="detail-label">Parent Phone:</span>
                <strong>{activeLead.parentPhone || activeLead.phone}</strong>
              </div>
              <div className="detail-row">
                <span className="detail-label">Student Email:</span>
                <span>{activeLead.email}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Lead Source:</span>
                <span className="source-badge-chip">{activeLead.source || 'Walk-in'}</span>
              </div>
              <div className="detail-row" style={{ alignItems: 'center' }}>
                <span className="detail-label">Assigned Staff (Sole Owner):</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <strong style={{ color: '#2563eb' }}>{activeLead.ownerName || activeLead.assignedTo || 'Unassigned'}</strong>
                  <select
                    className="form-select select-sm"
                    style={{ fontSize: '0.75rem', padding: '3px 8px', borderRadius: 4, width: 'auto', background: '#f8fafc', borderColor: '#cbd5e1', cursor: 'pointer' }}
                    value={activeLead.ownerId || ''}
                    onChange={(e) => handleQuickAssignLead(activeLead.id, e.target.value)}
                  >
                    <option value="">-- Reassign Staff Member --</option>
                    {tenantStaffMembers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} [{s.userId || s.id}] ({ROLE_DEFINITIONS[s.role]?.label || s.role})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="detail-row">
                <span className="detail-label">Campus Branch:</span>
                <span>{activeLead.campus || activeBranch?.name}</span>
              </div>
            </div>

            {/* Academic Allocation Box */}
            <div className="lead-detail-academic-box">
              <div className="academic-detail-title">
                <FolderTree size={16} color="#2563eb" />
                <strong>Academic & Group Allocation</strong>
              </div>

              <div className="detail-academic-row">
                <span className="detail-label">Course / Program:</span>
                <strong>{activeLead.course}</strong>
              </div>

              <div className="detail-academic-row">
                <span className="detail-label">Class / Batch:</span>
                <span>{activeLead.className || 'General Batch'}</span>
              </div>

              <div className="detail-academic-row">
                <span className="detail-label">Section / Group:</span>
                <span className="badge-group-allocated">
                  👥 {activeLead.groupName || 'Unassigned Group'}
                </span>
              </div>
            </div>

            {/* DEDICATED SECTION: Student Residential Address */}
            <div className="lead-detail-address-box">
              <div className="address-detail-title">
                <MapPin size={16} color="#dc2626" />
                <strong>Student Residential Address</strong>
              </div>

              <div className="detail-address-line">
                <span className="address-key">Address (Mandatory *):</span>
                <span className="address-val-bold">{activeLead.address || <span style={{ color: '#ef4444' }}>Not Provided</span>}</span>
              </div>

              <div className="detail-address-line">
                <span className="address-key">Area (Optional):</span>
                <span className="address-val">{activeLead.area || activeLead.locality || <em style={{ color: '#94a3b8' }}>None</em>}</span>
              </div>

              <div className="detail-address-line">
                <span className="address-key">Landmark (Optional):</span>
                <span className="address-val">{activeLead.landmark ? `📍 ${activeLead.landmark}` : <em style={{ color: '#94a3b8' }}>None</em>}</span>
              </div>

              <div className="detail-address-line">
                <span className="address-key">City / Town (Optional):</span>
                <span className="address-val">{activeLead.city || <em style={{ color: '#94a3b8' }}>None</em>}</span>
              </div>

              <div className="detail-address-line">
                <span className="address-key">District (Optional):</span>
                <span className="address-val">{activeLead.district || <em style={{ color: '#94a3b8' }}>None</em>}</span>
              </div>

              <div className="detail-address-line">
                <span className="address-key">State (Optional):</span>
                <span className="address-val">{activeLead.state || <em style={{ color: '#94a3b8' }}>None</em>}</span>
              </div>

              <div className="detail-address-line">
                <span className="address-key">PIN Code (Optional):</span>
                <span className="address-val">{activeLead.pinCode || activeLead.pincode || <em style={{ color: '#94a3b8' }}>None</em>}</span>
              </div>

              <div className="detail-address-line">
                <span className="address-key">Country (Optional):</span>
                <span className="address-val">{activeLead.country || 'India'}</span>
              </div>

              {activeLead.doorNo && (
                <div className="detail-address-line">
                  <span className="address-key">Door / Flat No (Optional):</span>
                  <span className="address-val">{activeLead.doorNo}</span>
                </div>
              )}

              {/* Attend Address & Attend Status */}
              <div className="detail-address-line" style={{ marginTop: 8, padding: '8px 10px', background: '#f8fafc', borderRadius: 6, border: '1px solid #e2e8f0' }}>
                <span className="address-key">🏢 Attend Address:</span>
                <span className="address-val-bold">{activeLead.attendAddress || <em style={{ color: '#94a3b8' }}>Not Recorded</em>}</span>
              </div>

              <div className="detail-address-line" style={{ padding: '6px 10px' }}>
                <span className="address-key">✓ Attend Status:</span>
                <span className={`attend-status-pill status-${(activeLead.attendStatus || 'Attended').toLowerCase().replace(/[^a-z0-9]/g, '-')}`}>
                  {activeLead.attendStatus || 'Attended'}
                </span>
              </div>

              <button
                className="btn btn-secondary btn-sm"
                style={{ marginTop: 12, width: '100%', display: 'flex', justifyContent: 'center', gap: 6 }}
                onClick={() => handleCopyAddress(activeLead)}
              >
                <Copy size={14} /> Copy Formatted Address
              </button>
            </div>

            {/* Live Communication Timeline */}
            <div style={{ marginTop: 16 }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1e293b', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Clock size={15} color="#2563eb" />
                <span>Communication History & Outreach Timeline</span>
                <span className="table-count-badge">{(activeLead.communicationLogs || []).length} logs</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 220, overflowY: 'auto', paddingRight: 4 }}>
                {(!activeLead.communicationLogs || activeLead.communicationLogs.length === 0) ? (
                  <div style={{ padding: 14, background: '#f8fafc', borderRadius: 8, textAlign: 'center', color: '#64748b', fontSize: '0.8rem' }}>
                    No communications logged yet. Use Call, SMS or WhatsApp to reach the parent.
                  </div>
                ) : (
                  activeLead.communicationLogs.map((log) => (
                    <div key={log.id} style={{ display: 'flex', gap: 10, padding: '8px 12px', background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0', fontSize: '0.8rem' }}>
                      <div style={{ marginTop: 2 }}>
                        {log.type === 'call' && <Phone size={15} color="#16a34a" />}
                        {log.type === 'whatsapp' && <MessageSquare size={15} color="#22c55e" />}
                        {log.type === 'sms' && <MessageCircle size={15} color="#2563eb" />}
                        {log.type === 'drop' && <UserX size={15} color="#dc2626" />}
                        {log.type === 'assignment' && <UserCheck size={15} color="#8b5cf6" />}
                        {log.type === 'system' && <Info size={15} color="#64748b" />}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong>{log.type.toUpperCase()}</strong>
                          <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{log.timestamp?.replace('T', ' ').slice(0, 16)}</span>
                        </div>
                        {log.outcome && (
                          <div style={{ fontWeight: 600, color: '#15803d', marginTop: 2 }}>Outcome: {log.outcome}</div>
                        )}
                        <p style={{ margin: '3px 0 0', color: '#334155' }}>{log.content}</p>
                        <div style={{ fontSize: '0.7rem', color: '#64748b', marginTop: 2 }}>By: {log.staffName}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button
              className="btn btn-secondary"
              onClick={() => setIsDetailOpen(false)}
            >
              Close
            </button>
            <button
              className="btn btn-primary"
              onClick={() => {
                setIsDetailOpen(false);
                handleOpenEditLead(activeLead);
              }}
            >
              <Edit2 size={14} /> Edit Lead
            </button>
          </div>
        </div>
      </div>
    )}

    {/* ======================================================== */}
    {/* MODAL 2A: WHATSAPP COMPOSER MODAL */}
    {/* MODAL: SCHEDULE DOOR VISIT, CALL OR CAMPUS VISIT */}
    {/* ======================================================== */}
    {isScheduleModalOpen && scheduleTargetLead && (
      <div className="modal-overlay">
        <div className="modal-dialog">
          <div className="modal-header">
            <div className="modal-title">
              <Calendar size={18} color="#2563eb" />
              <span>Schedule Parent Follow-up: {scheduleTargetLead.name}</span>
            </div>
            <button className="btn-close" onClick={() => setIsScheduleModalOpen(false)}>
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleSaveSchedule} className="modal-body">
            <div style={{ background: '#f8fafc', padding: '10px 14px', borderRadius: 8, border: '1px solid #e2e8f0', marginBottom: 14 }}>
              <div style={{ fontSize: '0.85rem', color: '#334155' }}>
                Student: <strong>{scheduleTargetLead.name}</strong> • Parent: <strong>{scheduleTargetLead.parentName || 'Parent'}</strong>
              </div>
              <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: 2 }}>
                Parent Phone: <strong>{scheduleTargetLead.parentPhone || scheduleTargetLead.phone}</strong> • Address: <strong>{scheduleTargetLead.address || 'Address on file'}</strong>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Follow-up Activity Type <span className="req-star">*</span></label>
              <select
                className="form-select"
                value={scheduleForm.type}
                onChange={(e) => setScheduleForm({ ...scheduleForm, type: e.target.value })}
                required
              >
                <option value="call">📞 Follow-up Call (Parent asked for telephone call)</option>
                <option value="door_visit">🏠 Door Visit / Home Visit (Parent requested counselor home visit)</option>
                <option value="campus_visit">🏫 Campus Visit & School Tour (Parent scheduled campus tour)</option>
                <option value="reminder">⏰ General Document / Decision Reminder</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Scheduled Date & Time <span className="req-star">*</span></label>
              <input
                type="datetime-local"
                className="form-input"
                value={scheduleForm.date}
                onChange={(e) => setScheduleForm({ ...scheduleForm, date: e.target.value })}
                required
                autoFocus
              />
            </div>

            <div className="form-group">
              <label className="form-label">Parent Request Details / Counselor Instructions</label>
              <textarea
                className="form-textarea"
                rows={3}
                placeholder="e.g. Parent requested home visit on Sunday afternoon to review fee payment options and curriculum."
                value={scheduleForm.notes}
                onChange={(e) => setScheduleForm({ ...scheduleForm, notes: e.target.value })}
              />
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setIsScheduleModalOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Save Scheduled Reminder
              </button>
            </div>
          </form>
        </div>
      </div>
    )}
    {/* ======================================================== */}
    {isWhatsAppModalOpen && whatsAppTargetLead && (
      <div className="modal-overlay">
        <div className="modal-dialog">
          <div className="modal-header" style={{ background: '#22c55e', color: '#ffffff' }}>
            <div className="modal-title" style={{ color: '#ffffff' }}>
              <MessageSquare size={18} />
              <span>WhatsApp Parent: {whatsAppTargetLead.parentName || whatsAppTargetLead.name}</span>
            </div>
            <button className="btn-close" style={{ color: '#ffffff' }} onClick={() => setIsWhatsAppModalOpen(false)}>
              <X size={18} />
            </button>
          </div>

          <div className="modal-body">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, padding: '8px 12px', background: '#dcfce7', borderRadius: 6, fontSize: '0.8rem', color: '#166534' }}>
              <span>Recipient Number: <strong>{whatsAppTargetLead.parentPhone || whatsAppTargetLead.phone}</strong></span>
              <span>Student: <strong>{whatsAppTargetLead.name}</strong></span>
            </div>

            {/* Template selector chips */}
            <div className="form-group">
              <label className="form-label" style={{ fontWeight: 700 }}>Choose Admission Template:</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <button
                  type="button"
                  className={`btn btn-sm ${whatsAppTemplateId === 'intro' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => handleSelectWhatsAppTemplate('intro')}
                  style={{ textAlign: 'left', justifyContent: 'flex-start' }}
                >
                  👋 1. Initial Admission Inquiry Follow-up
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${whatsAppTemplateId === 'visit' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => handleSelectWhatsAppTemplate('visit')}
                  style={{ textAlign: 'left', justifyContent: 'flex-start' }}
                >
                  🏫 2. Campus Tour & Counseling Invitation
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${whatsAppTemplateId === 'fee_scholarship' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => handleSelectWhatsAppTemplate('fee_scholarship')}
                  style={{ textAlign: 'left', justifyContent: 'flex-start' }}
                >
                  💰 3. Scholarship & Fee Installment Breakdown
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${whatsAppTemplateId === 'docs' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => handleSelectWhatsAppTemplate('docs')}
                  style={{ textAlign: 'left', justifyContent: 'flex-start' }}
                >
                  📄 4. Document Verification Reminder
                </button>
              </div>
            </div>

            <div className="form-group" style={{ marginTop: 12 }}>
              <label className="form-label" style={{ fontWeight: 700 }}>Message Preview & Personalization:</label>
              <textarea
                className="form-textarea"
                rows={5}
                value={whatsAppCustomText}
                onChange={(e) => setWhatsAppCustomText(e.target.value)}
                placeholder="Type WhatsApp message..."
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setIsWhatsAppModalOpen(false)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleSendWhatsApp}
              style={{ background: '#22c55e', borderColor: '#16a34a', display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <Send size={14} /> Send WhatsApp & Record Log
            </button>
          </div>
        </div>
      </div>
    )}

    {/* ======================================================== */}
    {/* MODAL 2B: PHONE CALL LOGGER MODAL */}
    {/* ======================================================== */}
    {isCallLogModalOpen && callTargetLead && (
      <div className="modal-dialog-wrapper modal-overlay">
        <div className="modal-dialog">
          <div className="modal-header">
            <div className="modal-title">
              <Phone size={18} color="#16a34a" />
              <span>Log Phone Call: {callTargetLead.parentName || callTargetLead.name}</span>
            </div>
            <button className="btn-close" onClick={() => setIsCallLogModalOpen(false)}>
              <X size={18} />
            </button>
          </div>

          <div className="modal-body">
            <div style={{ padding: '8px 12px', background: '#f8fafc', borderRadius: 6, marginBottom: 12, fontSize: '0.825rem' }}>
              <div>Student: <strong>{callTargetLead.name}</strong> • Phone: <strong>{callTargetLead.parentPhone || callTargetLead.phone}</strong></div>
              <div style={{ color: '#64748b', fontSize: '0.75rem', marginTop: 2 }}>Campus: {callTargetLead.campus || activeBranch?.name}</div>
            </div>

            <div className="form-group">
              <label className="form-label" style={{ fontWeight: 700 }}>Call Outcome / Status:</label>
              <select
                className="form-select"
                value={callOutcome}
                onChange={(e) => setCallOutcome(e.target.value)}
              >
                <option value="Connected - Parent Interested">Connected - Parent Interested (Wants Campus Tour)</option>
                <option value="Connected - Fee Inquiry">Connected - Inquired about Fee Structure</option>
                <option value="Connected - Follow-up Requested">Connected - Asked to Call Back Later</option>
                <option value="Ringing - No Answer">Ringing - No Answer</option>
                <option value="Busy / Line Engaged">Busy / Line Engaged</option>
                <option value="Switched Off / Not Reachable">Switched Off / Not Reachable</option>
                <option value="Not Interested / Dropped">Not Interested / Dropped</option>
              </select>
            </div>

            <div className="form-group" style={{ marginTop: 12 }}>
              <label className="form-label" style={{ fontWeight: 700 }}>Discussion Notes / Remarks:</label>
              <textarea
                className="form-textarea"
                rows={3}
                value={callNote}
                onChange={(e) => setCallNote(e.target.value)}
                placeholder="Record parent feedback, fee objections, school preference, next follow-up date..."
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setIsCallLogModalOpen(false)}>
              Cancel
            </button>
            <button type="button" className="btn btn-primary" onClick={handleSaveCallLog}>
              Save Call Record
            </button>
          </div>
        </div>
      </div>
    )}

    {/* ======================================================== */}
    {/* MODAL 2C: MARK LEAD AS DROPPED / LOST */}
    {/* ======================================================== */}
    {isDropModalOpen && leadToDrop && (
      <div className="modal-overlay">
        <div className="modal-dialog">
          <div className="modal-header" style={{ background: '#fee2e2' }}>
            <div className="modal-title" style={{ color: '#991b1b' }}>
              <UserX size={18} color="#dc2626" />
              <span>Mark Lead as Dropped: {leadToDrop.name}</span>
            </div>
            <button className="btn-close" onClick={() => setIsDropModalOpen(false)}>
              <X size={18} />
            </button>
          </div>

          <div className="modal-body">
            <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: 12 }}>
              Marking this lead as Dropped will archive it from active counseling queues into the Dropped Leads Registry.
              Please record the specific reason to help institutional analytics.
            </p>

            <div className="form-group">
              <label className="form-label" style={{ fontWeight: 700 }}>
                Drop Reason <span className="req-star">*</span>
              </label>
              <select
                className="form-select"
                value={dropForm.reasonCode}
                onChange={(e) => setDropForm({ ...dropForm, reasonCode: e.target.value })}
              >
                {dropReasons.map((dr) => (
                  <option key={dr.id} value={dr.name}>
                    {dr.name} ({dr.category || 'General'})
                  </option>
                ))}
              </select>
              <span className="input-hint">
                Customizable by Tenant Admin under Drop Reasons Configuration.
              </span>
            </div>

            <div className="form-group" style={{ marginTop: 12 }}>
              <label className="form-label" style={{ fontWeight: 700 }}>
                Detailed Remarks / Parent Feedback:
              </label>
              <textarea
                className="form-textarea"
                rows={3}
                value={dropForm.remarks}
                onChange={(e) => setDropForm({ ...dropForm, remarks: e.target.value })}
                placeholder="e.g. Parent requested a 50% discount which exceeded authorized scholarship limit; decided to retain child at National Public School."
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setIsDropModalOpen(false)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleConfirmDrop}
              style={{ background: '#dc2626', borderColor: '#b91c1c' }}
            >
              Confirm Drop Lead
            </button>
          </div>
        </div>
      </div>
    )}

    {/* ======================================================== */}
    {/* MODAL 2D: TENANT ADMIN DROP REASONS CONFIGURATION */}
    {/* ======================================================== */}
    {isDropConfigModalOpen && (
      <div className="modal-overlay">
        <div className="modal-dialog modal-lg">
          <div className="modal-header">
            <div className="modal-title">
              <Settings size={18} color="#2563eb" />
              <span>Tenant Drop Reasons Configuration ({activeTenant.name})</span>
            </div>
            <button className="btn-close" onClick={() => setIsDropConfigModalOpen(false)}>
              <X size={18} />
            </button>
          </div>

          <div className="modal-body">
            <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: 14 }}>
              As Tenant Admin, you can add and manage the reasons why candidate leads drop out of your admission pipeline.
              These options will appear in all staff drop modals and drop analytics reports.
            </p>

            {/* Add New Drop Reason Form */}
            <form onSubmit={handleSaveNewDropReason} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: 14, marginBottom: 16 }}>
              <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>
                + Add New Drop Reason
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Drop Reason Name <span className="req-star">*</span></label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. High Fee Structure / Cannot Afford"
                    value={newDropReason.name}
                    onChange={(e) => setNewDropReason({ ...newDropReason, name: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="form-select"
                    value={newDropReason.category}
                    onChange={(e) => setNewDropReason({ ...newDropReason, category: e.target.value })}
                  >
                    <option value="Financial">Financial / Pricing</option>
                    <option value="Academic">Academic / Curriculum</option>
                    <option value="Logistics">Logistics / Distance</option>
                    <option value="Competitor">Competitor / Other School</option>
                    <option value="Personal">Personal / Relocation</option>
                  </select>
                </div>

                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label className="form-label">Description / Guidance for Staff</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Explain when staff should select this reason..."
                    value={newDropReason.description}
                    onChange={(e) => setNewDropReason({ ...newDropReason, description: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
                <button type="submit" className="btn btn-primary btn-sm">
                  Add Drop Reason
                </button>
              </div>
            </form>

            {/* Configured Drop Reasons List */}
            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>
              Current Configured Drop Reasons ({dropReasons.length}):
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 250, overflowY: 'auto' }}>
              {dropReasons.map((dr) => {
                const leadCount = dropReasonsStats[dr.name] || 0;
                return (
                  <div key={dr.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 8 }}>
                    <div>
                      <div style={{ fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span>{dr.name}</span>
                        <span style={{ fontSize: '0.7rem', padding: '2px 6px', background: '#f1f5f9', borderRadius: 4, color: '#475569' }}>
                          {dr.category || 'General'}
                        </span>
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#dc2626' }}>
                          ({leadCount} dropped leads)
                        </span>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 2 }}>
                        {dr.description}
                      </div>
                    </div>

                    <button
                      type="button"
                      className="btn-icon"
                      title="Delete drop reason"
                      onClick={() => handleDeleteDropReason(dr.id, dr.name)}
                      style={{ color: '#ef4444' }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setIsDropConfigModalOpen(false)}>
              Done
            </button>
          </div>
        </div>
      </div>
    )}

    {/* ======================================================== */}
    {/* MODAL 2E: MANUAL INBOUND LEAD AREA ASSIGNMENT */}
    {/* ======================================================== */}
    {isAssignModalOpen && selectedInboundLead && (
      <div className="modal-overlay">
        <div className="modal-dialog">
          <div className="modal-header">
            <div className="modal-title">
              <UserCheck size={18} color="#2563eb" />
              <span>Manual Lead Assignment by Area: {selectedInboundLead.name}</span>
            </div>
            <button className="btn-close" onClick={() => setIsAssignModalOpen(false)}>
              <X size={18} />
            </button>
          </div>

          <div className="modal-body">
            <div style={{ padding: '10px 14px', background: '#eff6ff', borderRadius: 8, marginBottom: 14, border: '1px solid #bfdbfe', fontSize: '0.825rem' }}>
              <div>Student: <strong>{selectedInboundLead.name}</strong> • Parent: <strong>{selectedInboundLead.parentName || 'Parent / Guardian'}</strong></div>
              <div style={{ marginTop: 4 }}>
                📍 Assigned Area: <strong style={{ color: '#1d4ed8' }}>{selectedInboundLead.locality || 'General Area'}</strong>
              </div>
              <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 2 }}>
                Address: {selectedInboundLead.address}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 2 }}>
                Source: <strong>{selectedInboundLead.source || 'Walk-in'}</strong>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" style={{ fontWeight: 700 }}>
                Select Staff / Teacher / PRVO for this Area <span className="req-star">*</span>
              </label>
              <select
                className="form-select"
                value={targetAssigneeId}
                onChange={(e) => setTargetAssigneeId(e.target.value)}
              >
                <option value="" disabled>-- Select Staff Member --</option>
                {tenantStaffMembers
                  .filter((u) => u.role !== 'super_admin')
                  .map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} — {ROLE_DEFINITIONS[u.role]?.label || u.role} ({allBranches.find(b => b.id === u.primaryBranchId)?.name || 'Campus'})
                    </option>
                  ))}
              </select>
              <span className="input-hint">
                Under strict single ownership policy, <strong>only this staff member will be the sole owner</strong> and will be able to access and manage this lead.
              </span>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setIsAssignModalOpen(false)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleConfirmAssign}
              disabled={!targetAssigneeId}
            >
              Assign as Sole Owner
            </button>
          </div>
        </div>
      </div>
    )}

    {/* ======================================================== */}
    {/* MODAL 2F: DOWNLOAD MOBILE APP (APK / PWA SIMULATION) */}
    {/* ======================================================== */}
    {isPwaModalOpen && (
      <div className="modal-overlay">
        <div className="modal-dialog">
          <div className="modal-header" style={{ background: '#1e40af', color: '#ffffff' }}>
            <div className="modal-title" style={{ color: '#ffffff' }}>
              <Smartphone size={18} />
              <span>Download CampusConnect PRV Mobile App</span>
            </div>
            <button className="btn-close" style={{ color: '#ffffff' }} onClick={() => setIsPwaModalOpen(false)}>
              <X size={18} />
            </button>
          </div>

          <div className="modal-body" style={{ textAlign: 'center', padding: '20px 16px' }}>
            <div style={{ display: 'inline-flex', padding: 14, background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 16, marginBottom: 12 }}>
              <QrCode size={120} color="#0f172a" />
            </div>

            <h4 style={{ margin: '0 0 6px', fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>
              CampusConnect Staff & Teacher PRV App (v2.4.0)
            </h4>
            <p style={{ margin: 0, fontSize: '0.825rem', color: '#64748b', lineHeight: 1.4 }}>
              For teachers, PRVs, and field coordinators. Download the Android APK or install the Progressive Web App (PWA) directly to your smartphone.
            </p>

            <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {/* 1. Instant Mobile URL Access */}
              <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 10, padding: '12px 14px', textAlign: 'left' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1e40af', marginBottom: 4 }}>
                  📱 Live Mobile App Link
                </div>
                <div style={{ fontSize: '0.75rem', color: '#1e3a8a', wordBreak: 'break-all', marginBottom: 8, fontFamily: 'monospace', background: '#ffffff', padding: '6px 8px', borderRadius: 6, border: '1px solid #dbeafe' }}>
                  https://campus-connect-crm.expo.app
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      if (navigator.clipboard) {
                        navigator.clipboard.writeText('https://campus-connect-crm.expo.app');
                        showToast('📋 App URL copied to clipboard! Send to staff/teachers via WhatsApp.');
                      } else {
                        showToast('App URL: https://campus-connect-crm.expo.app');
                      }
                    }}
                    style={{ flex: 1, fontSize: '0.75rem', padding: '6px 10px' }}
                  >
                    📋 Copy Link for Staff
                  </button>
                  <a
                    href="https://campus-connect-crm.expo.app/?mode=mobile"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary btn-sm"
                    style={{ flex: 1, fontSize: '0.75rem', padding: '6px 10px', textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}
                  >
                    🚀 Open Mobile URL
                  </a>
                </div>
              </div>

              {/* 2. EAS Cloud Build APK Link */}
              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: '12px 14px', textAlign: 'left' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a', marginBottom: 2 }}>
                  🤖 Android APK Package (.apk)
                </div>
                <div style={{ fontSize: '0.725rem', color: '#64748b', marginBottom: 8 }}>
                  Generated and hosted in your Expo EAS account under project <code style={{ color: '#2563eb' }}>@rahman777/campus-connect-crm</code>.
                </div>
                <a
                  href="https://expo.dev/accounts/rahman777/projects/campus-connect-crm/builds"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                  style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, padding: '8px 12px', textDecoration: 'none', fontSize: '0.825rem' }}
                >
                  <Download size={15} /> Open Expo EAS Builds & Download APK
                </a>
              </div>

              {/* 3. In-Browser Simulator */}
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setIsPwaModalOpen(false);
                  setIsMobileViewMode(true);
                  showToast('📲 Opened Mobile App View! You can test all PRV mobile features.');
                }}
                style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, padding: '9px 14px', fontSize: '0.825rem' }}
              >
                <Smartphone size={16} /> Preview PRV Mobile Smartphone Frame
              </button>
            </div>

            {/* Step-by-Step Mobile Install Guide */}
            <div style={{ marginTop: 14, textAlign: 'left', background: '#f8fafc', padding: 12, borderRadius: 8, border: '1px solid #e2e8f0', fontSize: '0.75rem', color: '#475569' }}>
              <div style={{ fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>
                📲 1-Click Install to Phone (No App Store Needed):
              </div>
              <div style={{ marginBottom: 4 }}>
                • <strong>Android (Chrome):</strong> Open <a href="https://campus-connect-crm.expo.app" target="_blank" rel="noopener noreferrer" style={{ color: '#2563eb', fontWeight: 600 }}>campus-connect-crm.expo.app</a> ➔ tap the <strong>⋮ (3 dots)</strong> menu ➔ tap <strong>"Install app"</strong> or <strong>"Add to Home screen"</strong>.
              </div>
              <div>
                • <strong>iPhone (Safari):</strong> Open in Safari ➔ tap the <strong>Share</strong> button (square with arrow) ➔ tap <strong>"Add to Home Screen"</strong>.
              </div>
            </div>

            <div style={{ marginTop: 10, textAlign: 'left', background: '#f1f5f9', padding: 10, borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.725rem', color: '#334155' }}>
              <div style={{ fontWeight: 700, color: '#0f172a', marginBottom: 3 }}>Mobile App Staff Features:</div>
              <div>• <strong>Sole Lead Ownership:</strong> Teachers can only view & edit their own leads.</div>
              <div>• <strong>Duplicate Prevention:</strong> Real-time match by student, parent, phone, address, or door no.</div>
              <div>• <strong>Direct Calling & WhatsApp:</strong> 1-tap call, SMS, or WhatsApp to parents directly.</div>
              <div>• <strong>Inbound Leads Queue:</strong> Claim unassigned area-based leads on the go.</div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setIsPwaModalOpen(false)}>
              Close
            </button>
          </div>
        </div>
      </div>
    )}

    {/* ======================================================== */}
    {/* MODAL 3: ADD / EDIT COURSE */}
    {/* ======================================================== */}
    {isCourseModalOpen && (
      <div className="modal-overlay">
        <div className="modal-dialog">
          <div className="modal-header">
            <div className="modal-title">
              <Bookmark size={18} color="#2563eb" />
              <span>{isEditingCourse ? 'Edit Course' : `Add Course to ${activeTenant.name}`}</span>
            </div>
            <button className="btn-close" onClick={() => setIsCourseModalOpen(false)}>
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleSaveCourse} className="modal-body">
            <div className="form-group">
              <label className="form-label">Course / Program Name <span className="req-star">*</span></label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. B.Tech Computer Science & Engineering"
                value={courseForm.name}
                onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })}
              />
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Course Code <span className="req-star">*</span></label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. BTECH-CSE"
                  value={courseForm.code}
                  onChange={(e) => setCourseForm({ ...courseForm, code: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Level of the Academics <span className="req-star">*</span></label>
                <select
                  className="form-select"
                  value={courseForm.degreeLevel}
                  onChange={(e) => setCourseForm({ ...courseForm, degreeLevel: e.target.value })}
                >
                  <option value="School">School</option>
                  <option value="Junior College">Junior College</option>
                  <option value="Degree College">Degree College</option>
                  <option value="Engineering">Engineering</option>
                  <option value="College of Education">College of Education</option>
                  <option value="Others">Others</option>
                </select>
              </div>

              {courseForm.degreeLevel === 'Others' && (
                <div className="form-group" style={{ gridColumn: '1 / -1', background: '#f8fafc', padding: '10px 12px', borderRadius: 8, border: '1px dashed #cbd5e1' }}>
                  <label className="form-label" style={{ fontSize: '0.8rem', fontWeight: 600, color: '#1e293b' }}>
                    Specify Academic Level Manually <span className="req-star">*</span>
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Polytechnic, Medical Academy, Research Institute"
                    value={courseForm.customDegreeLevel || ''}
                    onChange={(e) => setCourseForm({ ...courseForm, customDegreeLevel: e.target.value })}
                    required
                    autoFocus
                  />
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Department / School</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. School of Computing"
                  value={courseForm.department}
                  onChange={(e) => setCourseForm({ ...courseForm, department: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Duration</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. 4 Years"
                  value={courseForm.duration}
                  onChange={(e) => setCourseForm({ ...courseForm, duration: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Course Overview / Description</label>
              <textarea
                className="form-textarea"
                rows={2}
                placeholder="Brief curriculum description..."
                value={courseForm.description}
                onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
              />
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setIsCourseModalOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {isEditingCourse ? 'Update Course' : 'Create Course'}
              </button>
            </div>
          </form>
        </div>
      </div>
    )}

    {/* ======================================================== */}
    {/* MODAL 4: ADD / EDIT CLASS / BATCH */}
    {/* ======================================================== */}
    {isClassModalOpen && (
      <div className="modal-overlay">
        <div className="modal-dialog modal-lg">
          <div className="modal-header">
            <div className="modal-title">
              <BookOpen size={18} color="#2563eb" />
              <span>{isEditingClass ? 'Edit Class' : `Add Class / Batch to ${activeTenant.name}`}</span>
            </div>
            <button className="btn-close" onClick={() => setIsClassModalOpen(false)}>
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleSaveClass} className="modal-body">
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Select Parent Course <span className="req-star">*</span></label>
                <select
                  className="form-select"
                  value={classForm.courseId}
                  onChange={(e) => setClassForm({ ...classForm, courseId: e.target.value })}
                >
                  {tenantCourses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Campus Branch</label>
                <select
                  className="form-select"
                  value={classForm.branchId}
                  onChange={(e) => setClassForm({ ...classForm, branchId: e.target.value })}
                >
                  {allBranches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.orgName})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Class / Batch Name <span className="req-star">*</span></label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. CSE 2026-2030 Batch (Year 1)"
                  value={classForm.name}
                  onChange={(e) => setClassForm({ ...classForm, name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Class Code <span className="req-star">*</span></label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. CSE-26-Y1"
                  value={classForm.code}
                  onChange={(e) => setClassForm({ ...classForm, code: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Academic Year</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="2026-2027"
                  value={classForm.academicYear}
                  onChange={(e) => setClassForm({ ...classForm, academicYear: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Student Capacity</label>
                <input
                  type="number"
                  className="form-input"
                  value={classForm.capacity}
                  onChange={(e) => setClassForm({ ...classForm, capacity: Number(e.target.value) })}
                />
              </div>

              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Class Mentor / Faculty</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Dr. Arvind Rao"
                  value={classForm.classTeacher}
                  onChange={(e) => setClassForm({ ...classForm, classTeacher: e.target.value })}
                />
              </div>
            </div>

            {/* Dynamic Customizable Attributes */}
            <div style={{ marginTop: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <label className="form-label" style={{ marginBottom: 0 }}>
                  Customizable Attributes:
                </label>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() =>
                    setClassForm({
                      ...classForm,
                      customFields: [...(classForm.customFields || []), { key: '', value: '' }],
                    })
                  }
                >
                  <Plus size={12} /> Add Field
                </button>
              </div>

              {(classForm.customFields || []).map((cf, idx) => (
                <div key={idx} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Attribute Name (e.g. Shift, Lab Slot)"
                    value={cf.key}
                    onChange={(e) => {
                      const updated = [...classForm.customFields];
                      updated[idx].key = e.target.value;
                      setClassForm({ ...classForm, customFields: updated });
                    }}
                    style={{ flex: 1 }}
                  />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Value (e.g. Morning, Room 302)"
                    value={cf.value}
                    onChange={(e) => {
                      const updated = [...classForm.customFields];
                      updated[idx].value = e.target.value;
                      setClassForm({ ...classForm, customFields: updated });
                    }}
                    style={{ flex: 1 }}
                  />
                  <button
                    type="button"
                    className="btn-icon"
                    style={{ color: '#ef4444' }}
                    onClick={() => {
                      const updated = classForm.customFields.filter((_, i) => i !== idx);
                      setClassForm({ ...classForm, customFields: updated });
                    }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setIsClassModalOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {isEditingClass ? 'Update Class' : 'Create Class'}
              </button>
            </div>
          </form>
        </div>
      </div>
    )}

    {/* ======================================================== */}
    {/* MODAL 5: ADD / EDIT SECTION OR GROUP */}
    {/* ======================================================== */}
    {isGroupModalOpen && (
      <div className="modal-overlay">
        <div className="modal-dialog">
          <div className="modal-header">
            <div className="modal-title">
              <Layers3 size={18} color="#2563eb" />
              <span>{isEditingGroup ? 'Edit Section / Group' : `Add Section or Group (${activeTenant.name})`}</span>
            </div>
            <button className="btn-close" onClick={() => setIsGroupModalOpen(false)}>
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleSaveGroup} className="modal-body">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Link to Class / Batch <span className="req-star">*</span></label>
                <select
                  className="form-select"
                  value={groupForm.classId}
                  onChange={(e) => setGroupForm({ ...groupForm, classId: e.target.value })}
                  required
                >
                  <option value="">-- Select Class --</option>
                  {tenantClasses.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.name} ({cls.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
                  <label className="form-label" style={{ marginBottom: 0 }}>
                    Academic Year <span className="req-star">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleOpenAddAcademicYear}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#2563eb',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      padding: 0,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 3,
                    }}
                    title="Create a new Academic Year"
                  >
                    <Plus size={12} /> New Year
                  </button>
                </div>
                <select
                  className="form-select"
                  value={groupForm.academicYear}
                  onChange={(e) => setGroupForm({ ...groupForm, academicYear: e.target.value })}
                  required
                >
                  <option value="">-- Select Academic Year --</option>
                  {tenantAcademicYears.map((ay) => (
                    <option key={ay.id} value={ay.name}>
                      {ay.name} {ay.isCurrent ? '★ (Current Active)' : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Section / Group Name <span className="req-star">*</span></label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Section A (Morning AI Track)"
                  value={groupForm.name}
                  onChange={(e) => setGroupForm({ ...groupForm, name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Group Code <span className="req-star">*</span></label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. SEC-A"
                  value={groupForm.code}
                  onChange={(e) => setGroupForm({ ...groupForm, code: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Group Classification Type</label>
                <select
                  className="form-select"
                  value={groupForm.type}
                  onChange={(e) => setGroupForm({ ...groupForm, type: e.target.value })}
                >
                  {GROUP_TYPES.map((gt) => (
                    <option key={gt} value={gt}>{gt}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Max Group Capacity</label>
                <input
                  type="number"
                  className="form-input"
                  value={groupForm.capacity}
                  onChange={(e) => setGroupForm({ ...groupForm, capacity: Number(e.target.value) })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Room / Lab Hall</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Turing Hall 302"
                  value={groupForm.room}
                  onChange={(e) => setGroupForm({ ...groupForm, room: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Instructor / In-Charge</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Prof. K. Raman"
                  value={groupForm.faculty}
                  onChange={(e) => setGroupForm({ ...groupForm, faculty: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Description / Track Specialization</label>
              <textarea
                className="form-textarea"
                rows={2}
                placeholder="Specialization focus, lab requirements, timings..."
                value={groupForm.notes}
                onChange={(e) => setGroupForm({ ...groupForm, notes: e.target.value })}
              />
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setIsGroupModalOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {isEditingGroup ? 'Update Group' : 'Create Group / Section'}
              </button>
            </div>
          </form>
        </div>
      </div>
    )}

    {/* ======================================================== */}
    {/* MODAL: ADD / EDIT ACADEMIC YEAR */}
    {/* ======================================================== */}
    {isAcademicYearModalOpen && (
      <div className="modal-overlay">
        <div className="modal-dialog">
          <div className="modal-header">
            <div className="modal-title">
              <Calendar size={18} color="#2563eb" />
              <span>{isEditingAcademicYear ? 'Edit Academic Year' : `Create Academic Year (${activeTenant.name})`}</span>
            </div>
            <button className="btn-close" onClick={() => setIsAcademicYearModalOpen(false)}>
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleSaveAcademicYear} className="modal-body">
            <div className="form-group">
              <label className="form-label">Academic Year Title / Session <span className="req-star">*</span></label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. 2025-2026"
                value={academicYearForm.name}
                onChange={(e) => setAcademicYearForm({ ...academicYearForm, name: e.target.value })}
                required
                autoFocus
              />
              {/* Quick Presets */}
              <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.725rem', color: '#64748b' }}>Quick Presets:</span>
                {['2024-2025', '2025-2026', '2026-2027', '2027-2028', '2028-2029'].map((pYear) => (
                  <button
                    key={pYear}
                    type="button"
                    onClick={() => {
                      const startY = pYear.split('-')[0];
                      const endY = pYear.split('-')[1];
                      setAcademicYearForm({
                        ...academicYearForm,
                        name: pYear,
                        startDate: `${startY}-06-01`,
                        endDate: `${endY}-05-31`,
                      });
                    }}
                    style={{
                      fontSize: '0.725rem',
                      padding: '2px 8px',
                      borderRadius: 12,
                      border: academicYearForm.name === pYear ? '1px solid #2563eb' : '1px solid #cbd5e1',
                      background: academicYearForm.name === pYear ? '#eff6ff' : '#ffffff',
                      color: academicYearForm.name === pYear ? '#2563eb' : '#475569',
                      cursor: 'pointer',
                    }}
                  >
                    {pYear}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Start Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={academicYearForm.startDate}
                  onChange={(e) => setAcademicYearForm({ ...academicYearForm, startDate: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">End Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={academicYearForm.endDate}
                  onChange={(e) => setAcademicYearForm({ ...academicYearForm, endDate: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                className="form-select"
                value={academicYearForm.status}
                onChange={(e) => setAcademicYearForm({ ...academicYearForm, status: e.target.value })}
              >
                <option value="Active">Active (Current Operations)</option>
                <option value="Upcoming">Upcoming (Future Admissions)</option>
                <option value="Completed">Completed / Archived</option>
              </select>
            </div>

            <div className="form-group" style={{ background: '#f8fafc', padding: '10px 14px', borderRadius: 8, border: '1px solid #e2e8f0', marginTop: 4 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600, color: '#1e293b' }}>
                <input
                  type="checkbox"
                  checked={academicYearForm.isCurrent}
                  onChange={(e) => setAcademicYearForm({ ...academicYearForm, isCurrent: e.target.checked })}
                  style={{ width: 16, height: 16, cursor: 'pointer' }}
                />
                <span>Set as the Current Active Academic Year</span>
              </label>
              <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 4, marginLeft: 24 }}>
                Default year pre-selected when creating new sections and enrolling students.
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setIsAcademicYearModalOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {isEditingAcademicYear ? 'Update Academic Year' : 'Save Academic Year'}
              </button>
            </div>
          </form>
        </div>
      </div>
    )}

    {/* ======================================================== */}
    {/* MODAL 6: ADD / EDIT USER */}
    {/* ======================================================== */}
    {isUserModalOpen && (
      <div className="modal-overlay">
        <div className="modal-dialog modal-lg">
          <div className="modal-header">
            <div className="modal-title">
              <Shield size={18} color="#2563eb" />
              <span>{isEditingUser ? `Edit Staff Member: ${selectedUserToEdit?.name}` : 'Add Staff Member & Assign Roles (Counselor / Telecaller / Teacher)'}</span>
            </div>
            <button className="btn-close" onClick={() => setIsUserModalOpen(false)}>
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleSaveUser} className="modal-body">
            <div className="form-grid">
              {/* 1. Employee ID Section (Auto-Generated by Default & Customizable) */}
              <div
                className="form-group"
                style={{
                  gridColumn: '1 / -1',
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: 8,
                  padding: '14px 16px',
                  marginBottom: 2,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 8,
                  }}
                >
                  <label
                    className="form-label"
                    style={{
                      fontWeight: 700,
                      fontSize: '0.85rem',
                      color: '#0f172a',
                      margin: 0,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <UserCheck size={16} color="#059669" />
                    <span>
                      Employee ID <span className="req-star">*</span> (Auto-Generated by Default, Customizable)
                    </span>
                  </label>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      style={{
                        padding: '4px 10px',
                        fontSize: '0.72rem',
                        borderRadius: 4,
                        border: '1px solid #cbd5e1',
                        background: userForm.employeeIdMode === 'auto' ? '#059669' : '#ffffff',
                        color: userForm.employeeIdMode === 'auto' ? '#ffffff' : '#64748b',
                        cursor: 'pointer',
                        fontWeight: 600,
                      }}
                      onClick={() => {
                        const autoEmpId = generateTenantEmployeeId(activeTenantId, users);
                        setUserForm({ ...userForm, employeeId: autoEmpId, employeeIdMode: 'auto' });
                        if (userFormErrors.employeeId) setUserFormErrors({ ...userFormErrors, employeeId: null });
                      }}
                    >
                      Auto-Generate
                    </button>
                    <button
                      type="button"
                      style={{
                        padding: '4px 10px',
                        fontSize: '0.72rem',
                        borderRadius: 4,
                        border: '1px solid #cbd5e1',
                        background: userForm.employeeIdMode === 'manual' ? '#059669' : '#ffffff',
                        color: userForm.employeeIdMode === 'manual' ? '#ffffff' : '#64748b',
                        cursor: 'pointer',
                        fontWeight: 600,
                      }}
                      onClick={() => {
                        setUserForm({ ...userForm, employeeIdMode: 'manual' });
                      }}
                    >
                      Customize ID
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    type="text"
                    className={`form-input ${userFormErrors.employeeId ? 'input-error' : ''}`}
                    placeholder="e.g. EMP-101 or DPS/2026/042"
                    value={userForm.employeeId || ''}
                    onChange={(e) => {
                      setUserForm({ ...userForm, employeeId: e.target.value.toUpperCase() });
                      if (userFormErrors.employeeId) setUserFormErrors({ ...userFormErrors, employeeId: null });
                    }}
                    style={{
                      fontWeight: 700,
                      letterSpacing: '0.04em',
                      fontFamily: 'monospace',
                      background: userForm.employeeIdMode === 'auto' ? '#f0fdf4' : '#ffffff',
                    }}
                    required
                  />
                  {userForm.employeeIdMode === 'auto' && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      title="Regenerate unique Employee ID"
                      onClick={() => {
                        const freshEmpId = generateTenantEmployeeId(activeTenantId, users);
                        setUserForm({ ...userForm, employeeId: freshEmpId });
                        if (userFormErrors.employeeId) setUserFormErrors({ ...userFormErrors, employeeId: null });
                      }}
                      style={{ display: 'flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap', padding: '0 12px' }}
                    >
                      ⚡ Regenerate
                    </button>
                  )}
                </div>
                {userFormErrors.employeeId ? (
                  <span className="error-text" style={{ display: 'block', marginTop: 4 }}>
                    {userFormErrors.employeeId}
                  </span>
                ) : (
                  <div style={{ fontSize: '0.72rem', color: '#166534', marginTop: 4 }}>
                    Auto-generated employee code for <strong>{activeTenant?.name || 'this tenant'}</strong>. You can customize this to match your organization's staff code.
                  </div>
                )}
              </div>

              {/* 2. User ID Section (Enter as your wish) */}
              <div
                className="form-group"
                style={{
                  gridColumn: '1 / -1',
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: 8,
                  padding: '14px 16px',
                  marginBottom: 4,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 8,
                  }}
                >
                  <label
                    className="form-label"
                    style={{
                      fontWeight: 700,
                      fontSize: '0.85rem',
                      color: '#0f172a',
                      margin: 0,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <Fingerprint size={16} color="#2563eb" />
                    <span>
                      User ID <span className="req-star">*</span> (Enter as your wish)
                    </span>
                  </label>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      style={{
                        padding: '4px 10px',
                        fontSize: '0.72rem',
                        borderRadius: 4,
                        border: '1px solid #cbd5e1',
                        background: '#ffffff',
                        color: '#2563eb',
                        cursor: 'pointer',
                        fontWeight: 600,
                      }}
                      onClick={() => {
                        const suggested = userForm.name?.trim()
                          ? userForm.name.trim().toLowerCase().replace(/[^a-z0-9]/g, '.')
                          : generateTenantUserId(activeTenantId, users).toLowerCase();
                        setUserForm({ ...userForm, userId: suggested });
                        if (userFormErrors.userId) setUserFormErrors({ ...userFormErrors, userId: null });
                      }}
                      title="Generate user ID based on entered name"
                    >
                      ⚡ Suggest From Name
                    </button>
                    <button
                      type="button"
                      style={{
                        padding: '4px 10px',
                        fontSize: '0.72rem',
                        borderRadius: 4,
                        border: '1px solid #cbd5e1',
                        background: '#ffffff',
                        color: '#059669',
                        cursor: 'pointer',
                        fontWeight: 600,
                      }}
                      onClick={() => {
                        const autoId = generateTenantUserId(activeTenantId, users);
                        setUserForm({ ...userForm, userId: autoId });
                        if (userFormErrors.userId) setUserFormErrors({ ...userFormErrors, userId: null });
                      }}
                      title="Generate standard sequence ID (e.g. USR-101)"
                    >
                      ⚡ Suggest Standard ID
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    type="text"
                    className={`form-input ${userFormErrors.userId ? 'input-error' : ''}`}
                    placeholder="Enter User ID as you wish (e.g. rajesh, sarah.counselor, counselor1, ADM-01)"
                    value={userForm.userId || ''}
                    onChange={(e) => {
                      setUserForm({ ...userForm, userId: e.target.value });
                      if (userFormErrors.userId) setUserFormErrors({ ...userFormErrors, userId: null });
                    }}
                    style={{
                      fontWeight: 600,
                      letterSpacing: '0.02em',
                      background: '#ffffff',
                    }}
                    required
                  />
                </div>
                {userFormErrors.userId ? (
                  <span className="error-text" style={{ display: 'block', marginTop: 4 }}>
                    {userFormErrors.userId}
                  </span>
                ) : (
                  <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: 4 }}>
                    Staff member will use this User ID (or their email) to log into this tenant. You can specify any desired User ID.
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">
                  Full Name <span className="req-star">*</span>
                </label>
                <input
                  type="text"
                  className={`form-input ${userFormErrors.name ? 'input-error' : ''}`}
                  placeholder="e.g. Rajesh Kumar"
                  value={userForm.name}
                  onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                />
                {userFormErrors.name && (
                  <span className="error-text">{userFormErrors.name}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">
                  Email Address <span className="req-star">*</span>
                </label>
                <input
                  type="email"
                  className={`form-input ${userFormErrors.email ? 'input-error' : ''}`}
                  placeholder="user@edugroup.io"
                  value={userForm.email}
                  onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                />
                {userFormErrors.email && (
                  <span className="error-text">{userFormErrors.email}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="+91 98765 00000"
                  value={userForm.phone}
                  onChange={(e) => setUserForm({ ...userForm, phone: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Assigned Role <span className="req-star">*</span>
                </label>
                <select
                  className="form-select"
                  value={userForm.role}
                  onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                >
                  {Object.keys(ROLE_DEFINITIONS).map((rKey) => (
                    <option key={rKey} value={rKey}>
                      {ROLE_DEFINITIONS[rKey].label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {!isEditingUser && (
              <div className="user-password-section" style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: '14px 16px', marginTop: 14 }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <label className="form-label" style={{ fontWeight: 700, fontSize: '0.825rem', color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Key size={14} color="#7c3aed" />
                      <span>Auto-Generated Initial Password <span className="req-star">*</span></span>
                    </label>
                    <button
                      type="button"
                      style={{ background: 'transparent', border: 'none', color: '#2563eb', fontSize: '0.75rem', cursor: 'pointer', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}
                      onClick={() => setUserForm({ ...userForm, password: generatePassword() })}
                      title="Generate random password"
                    >
                      <RefreshCw size={13} /> ⚡ Regenerate
                    </button>
                  </div>

                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      type={showPasswordText ? 'text' : 'password'}
                      className={`form-input ${userFormErrors.password ? 'input-error' : ''}`}
                      value={userForm.password}
                      onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                      style={{ fontFamily: 'monospace', fontWeight: 700, letterSpacing: '0.04em' }}
                    />
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setShowPasswordText(!showPasswordText)}
                      style={{ whiteSpace: 'nowrap' }}
                    >
                      {showPasswordText ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  {userFormErrors.password && (
                    <span className="error-text" style={{ display: 'block', marginTop: 4 }}>{userFormErrors.password}</span>
                  )}

                  <div style={{ marginTop: 10, padding: '8px 12px', background: '#faf5ff', border: '1px solid #e9d5ff', borderRadius: 6 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.78rem', color: '#6b21a8', fontWeight: 600, cursor: 'pointer', margin: 0 }}>
                      <input
                        type="checkbox"
                        checked={userForm.mustChangePassword !== false}
                        onChange={(e) => setUserForm({ ...userForm, mustChangePassword: e.target.checked })}
                        style={{ width: 16, height: 16, accentColor: '#7c3aed', cursor: 'pointer' }}
                      />
                      <span>Prompt employee to change password as per their wish on first login (No restrictions on password settings)</span>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Academic Groups Assignment: Single or Multiple Groups */}
            <div className="user-groups-assignment-box" style={{ marginTop: 16 }}>
              <div className="group-assignment-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Layers3 size={16} color="#2563eb" />
                  <div>
                    <h4 style={{ margin: 0, fontSize: '0.925rem', fontWeight: 600 }}>
                      Academic Student Groups Assignment (Single or Multiple Groups)
                    </h4>
                    <p style={{ margin: 0, fontSize: '0.75rem', color: '#64748b' }}>
                      Assign this user to a single group or multiple student groups, sections, or lab tracks across the tenant.
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={handleSelectAllGroups}
                  >
                    Select All
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={handleClearAllGroups}
                  >
                    Clear All
                  </button>
                </div>
              </div>

              <div className="user-groups-grid" style={{ marginTop: 10, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 8, maxHeight: 180, overflowY: 'auto', padding: 4 }}>
                {tenantGroups.map((grp) => {
                  const isSelected = userForm.assignedGroupIds?.includes(grp.id);
                  const parentClass = tenantClasses.find((c) => c.id === grp.classId);

                  return (
                    <div
                      key={grp.id}
                      className={`group-selection-card ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => handleToggleGroupAssignment(grp.id)}
                      style={{
                        border: isSelected ? '1.5px solid #2563eb' : '1px solid #e2e8f0',
                        background: isSelected ? '#eff6ff' : '#ffffff',
                        padding: '8px 10px',
                        borderRadius: 6,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 8,
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => { }}
                        style={{ marginTop: 3, cursor: 'pointer' }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#1e293b' }}>
                          {grp.name}
                        </div>
                        <div style={{ fontSize: '0.7rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                          <span className="group-type-badge-sm" style={{ background: '#e0e7ff', color: '#3730a3', padding: '1px 5px', borderRadius: 4, fontWeight: 500 }}>
                            {grp.type}
                          </span>
                          <span>{parentClass ? parentClass.code : grp.code}</span>
                          {grp.room && <span>• {grp.room}</span>}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div style={{ marginTop: 6, fontSize: '0.75rem', color: '#64748b', display: 'flex', justifyContent: 'space-between' }}>
                <span>
                  Selected: <strong>{userForm.assignedGroupIds?.length || 0}</strong> {userForm.assignedGroupIds?.length === 1 ? 'group' : 'groups'}
                </span>
                <span>Allows user to mentor and manage student leads across assigned groups.</span>
              </div>
            </div>

            {/* DEDICATED SECTION: Branch Access & Assignment */}
            <div className="user-branch-assignment-box" style={{ marginTop: 16 }}>
              <div className="branch-assignment-title">
                <Building2 size={16} color="#2563eb" />
                <div>
                  <h4 style={{ margin: 0, fontSize: '0.925rem', fontWeight: 600 }}>Branch Access & Assignment</h4>
                  <p style={{ margin: 0, fontSize: '0.75rem', color: '#64748b' }}>
                    Configure multiple branch assignments within the tenant and designate the compulsory Default Login Branch.
                  </p>
                </div>
              </div>

              {/* Scenario Example Callout */}
              <div className="branch-scenario-callout" style={{ margin: '10px 0', padding: '10px 12px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 6, fontSize: '0.775rem', color: '#166534', lineHeight: 1.4 }}>
                <strong>💡 Multi-Branch Work Scenario:</strong> For an employee working in <strong>Branch B</strong> (physical presence only in Branch B) who also looks after activities of <strong>Branch A and Branch C</strong>: Select <strong>Branch B as Default Login Branch</strong>, and check <strong>Branch A & Branch C</strong> in Component A. Upon login, the CRM will always default to Branch B, with Branch A and C available in the header dropdown to check their activities.
              </div>

              {userFormErrors.branches && (
                <div className="error-text" style={{ marginBottom: 8, fontWeight: 600 }}>
                  ⚠️ {userFormErrors.branches}
                </div>
              )}
              {userFormErrors.primaryBranch && (
                <div className="error-text" style={{ marginBottom: 8, fontWeight: 600 }}>
                  ⚠️ {userFormErrors.primaryBranch}
                </div>
              )}

              {/* Component A: Branch Access Selection */}
              <div style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.825rem', color: '#1e293b', marginBottom: 0 }}>
                    Component A: Branch Access Selection (Tenant Active Branches)
                  </label>
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    Assigned: <strong>{userForm.assignedBranchIds?.length || 0}</strong> of {tenantBranches.length} branches
                  </span>
                </div>

                <div className="branch-selection-table">
                  <div className="branch-selection-header">
                    <span>Branch Name & Institution</span>
                    <span>Access Permission</span>
                  </div>

                  {tenantBranches.map((b) => {
                    const isAssigned = userForm.assignedBranchIds?.includes(b.id);
                    const isPrimary = userForm.primaryBranchId === b.id;

                    return (
                      <div
                        key={b.id}
                        className={`branch-selection-row ${isAssigned ? 'assigned-row' : ''} ${isPrimary ? 'primary-row' : ''}`}
                        onClick={() => handleToggleBranchAssignment(b.id)}
                        style={{ cursor: 'pointer' }}
                      >
                        <label className="branch-checkbox-label" style={{ cursor: 'pointer' }} onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={isAssigned}
                            onChange={() => handleToggleBranchAssignment(b.id)}
                          />
                          <div>
                            <div className="branch-row-name" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <span>{b.name}</span>
                              {isPrimary && (
                                <span className="presence-tag-badge" style={{ fontSize: '0.7rem', background: '#dbeafe', color: '#1d4ed8', padding: '2px 6px', borderRadius: 4, fontWeight: 600 }}>
                                  ★ Default Login Branch
                                </span>
                              )}
                              {isAssigned && !isPrimary && (
                                <span className="optional-tag-badge" style={{ fontSize: '0.7rem', background: '#f1f5f9', color: '#475569', padding: '2px 6px', borderRadius: 4 }}>
                                  🏢 Optional Supervised
                                </span>
                              )}
                            </div>
                            <div className="branch-row-sub">{b.orgName} • {b.city}</div>
                          </div>
                        </label>

                        <div style={{ fontSize: '0.75rem', fontWeight: 600, color: isAssigned ? '#16a34a' : '#94a3b8' }}>
                          {isAssigned ? '✓ Access Granted' : 'No Access'}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Component B: Default Login Branch Selection */}
              <div style={{ marginTop: 14, padding: 12, background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0' }}>
                <label className="form-label" style={{ fontWeight: 700, fontSize: '0.825rem', color: '#1e293b', marginBottom: 4 }}>
                  Component B: Default Login Branch <span className="req-star" style={{ color: '#dc2626' }}>* (Mandatory)</span>
                </label>
                <p style={{ margin: '0 0 8px 0', fontSize: '0.75rem', color: '#64748b' }}>
                  This branch will automatically activate when this user logs in or launches the CRM. Must be chosen from the assigned branches above.
                </p>

                {userForm.assignedBranchIds?.length === 0 ? (
                  <div style={{ fontSize: '0.775rem', color: '#dc2626', fontStyle: 'italic' }}>
                    ⚠️ Please select at least one branch in Component A above before designating a default branch.
                  </div>
                ) : (
                  <select
                    className="form-select"
                    value={userForm.primaryBranchId || ''}
                    onChange={(e) => handleSelectPrimaryBranch(e.target.value)}
                    style={{ fontWeight: 600 }}
                  >
                    <option value="">-- Select Mandatory Default Login Branch --</option>
                    {userForm.assignedBranchIds.map((bId) => {
                      const bObj = tenantBranches.find((b) => b.id === bId) || allBranches.find((b) => b.id === bId);
                      return (
                        <option key={bId} value={bId}>
                          ★ {bObj ? bObj.name : bId} ({bObj?.city || 'Default Campus'})
                        </option>
                      );
                    })}
                  </select>
                )}
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setIsUserModalOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {isEditingUser ? 'Update Staff Member & Permissions' : 'Create Staff Member'}
              </button>
            </div>
          </form>
        </div>
      </div>
    )}

    {/* ======================================================== */}
    {/* MODAL 7: CHANGE PASSWORD */}
    {/* ======================================================== */}
    {isPasswordModalOpen && passwordTargetUser && (
      <div className="modal-overlay">
        <div className="modal-dialog">
          <div className="modal-header">
            <div className="modal-title">
              <Key size={18} color="#2563eb" />
              <span>Change Password: {passwordTargetUser.name}</span>
            </div>
            <button className="btn-close" onClick={() => setIsPasswordModalOpen(false)}>
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleSaveNewPassword} className="modal-body">
            <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: 14 }}>
              Set a new password for <strong>{passwordTargetUser.name}</strong> ({passwordTargetUser.email}).
            </p>

            <div className="form-group">
              <label className="form-label">New Password</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  type={showPasswordText ? 'text' : 'password'}
                  className="form-input"
                  value={newPasswordInput}
                  onChange={(e) => setNewPasswordInput(e.target.value)}
                  placeholder="Enter new password"
                />
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setNewPasswordInput(generatePassword())}
                  title="Generate secure password"
                >
                  <RefreshCw size={14} />
                </button>
              </div>
            </div>

            <div style={{ marginTop: 8 }}>
              <label style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={showPasswordText}
                  onChange={(e) => setShowPasswordText(e.target.checked)}
                />
                <span>Show password text</span>
              </label>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setIsPasswordModalOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Save New Password
              </button>
            </div>
          </form>
        </div>
      </div>
    )}

    {/* ======================================================== */}
    {/* MODAL: CREATE ORGANIZATION & INSTITUTIONAL TENANT */}
    {/* ======================================================== */}
    {(isOrgModalOpen || isTenantModalOpen) && (
      <div className="modal-overlay">
        <div className="modal-dialog" style={{ maxWidth: 580, maxHeight: '92vh', overflowY: 'auto' }}>
          <div className="modal-header">
            <div className="modal-title">
              <Building2 size={18} color="#2563eb" />
              <span>Create Organization & Institutional Tenant</span>
            </div>
            <button
              className="btn-close"
              onClick={() => {
                setIsOrgModalOpen(false);
                setIsTenantModalOpen(false);
              }}
            >
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleCreateOrg} className="modal-body">
            {/* Branch Architecture Selection */}
            <div className="form-group" style={{ marginBottom: 16 }}>
              <label className="form-label" style={{ fontWeight: 700, fontSize: '0.875rem', marginBottom: 8, display: 'block' }}>
                🏢 Campus Architecture / Branch Structure <span className="req-star">*</span>
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {/* Single Branch Card */}
                <div
                  onClick={() => setOrgForm({ ...orgForm, branchStructure: 'single' })}
                  style={{
                    border: orgForm.branchStructure === 'single' ? '2px solid #2563eb' : '1px solid #cbd5e1',
                    background: orgForm.branchStructure === 'single' ? '#eff6ff' : '#ffffff',
                    borderRadius: 10,
                    padding: '12px 14px',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <input
                      type="radio"
                      name="branchStructure"
                      checked={orgForm.branchStructure === 'single'}
                      onChange={() => setOrgForm({ ...orgForm, branchStructure: 'single' })}
                      style={{ accentColor: '#2563eb' }}
                    />
                    <strong style={{ fontSize: '0.9rem', color: orgForm.branchStructure === 'single' ? '#1e40af' : '#1e293b' }}>
                      Single Branch
                    </strong>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.75rem', color: '#64748b', lineHeight: 1.35 }}>
                    Standalone institution or single campus. Can be seamlessly expanded to multiple branches later at any time.
                  </p>
                </div>

                {/* Multiple Branch Card */}
                <div
                  onClick={() => setOrgForm({ ...orgForm, branchStructure: 'multiple' })}
                  style={{
                    border: orgForm.branchStructure === 'multiple' ? '2px solid #2563eb' : '1px solid #cbd5e1',
                    background: orgForm.branchStructure === 'multiple' ? '#eff6ff' : '#ffffff',
                    borderRadius: 10,
                    padding: '12px 14px',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <input
                      type="radio"
                      name="branchStructure"
                      checked={orgForm.branchStructure === 'multiple'}
                      onChange={() => setOrgForm({ ...orgForm, branchStructure: 'multiple' })}
                      style={{ accentColor: '#2563eb' }}
                    />
                    <strong style={{ fontSize: '0.9rem', color: orgForm.branchStructure === 'multiple' ? '#1e40af' : '#1e293b' }}>
                      Multiple Branch
                    </strong>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.75rem', color: '#64748b', lineHeight: 1.35 }}>
                    Multi-campus group or consortium. Manages multiple branch locations, regional campuses, and cross-branch workflows.
                  </p>
                </div>
              </div>
            </div>

            {/* Organization Basic Info */}
            <div className="form-group">
              <label className="form-label">Organization Name <span className="req-star">*</span></label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Apex Global Academy"
                value={orgForm.name}
                onChange={(e) => setOrgForm({ ...orgForm, name: e.target.value })}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Institution Code</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. AGA"
                  value={orgForm.code}
                  onChange={(e) => setOrgForm({ ...orgForm, code: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Level of the Academics <span className="req-star">*</span></label>
                <select
                  className="form-select"
                  value={orgForm.type}
                  onChange={(e) => setOrgForm({ ...orgForm, type: e.target.value })}
                >
                  <option value="School">School</option>
                  <option value="Junior College">Junior College</option>
                  <option value="Degree College">Degree College</option>
                  <option value="Engineering">Engineering</option>
                  <option value="College of Education">College of Education</option>
                  <option value="Others">Others</option>
                </select>
              </div>
            </div>

            {orgForm.type === 'Others' && (
              <div className="form-group" style={{ marginTop: 8, background: '#f8fafc', padding: '10px 12px', borderRadius: 8, border: '1px dashed #cbd5e1' }}>
                <label className="form-label" style={{ fontSize: '0.8rem', fontWeight: 600, color: '#1e293b' }}>
                  Specify Academic Level Manually <span className="req-star">*</span>
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Polytechnic, Medical Academy, Research Institute"
                  value={orgForm.customType || ''}
                  onChange={(e) => setOrgForm({ ...orgForm, customType: e.target.value })}
                  required
                  autoFocus
                />
              </div>
            )}

            {/* Branch Details */}
            <div style={{ marginTop: 8, padding: '12px 14px', background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                <MapPin size={14} color="#2563eb" />
                <span>{orgForm.branchStructure === 'multiple' ? 'Primary Head Branch (HQ Campus)' : 'Primary Campus Details'}</span>
              </div>
              <div className="form-group">
                <label className="form-label">Branch Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={orgForm.branchName}
                  placeholder="e.g. Main Campus"
                  onChange={(e) => setOrgForm({ ...orgForm, branchName: e.target.value })}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div className="form-group">
                  <label className="form-label">City</label>
                  <input
                    type="text"
                    className="form-input"
                    value={orgForm.branchCity}
                    placeholder="e.g. Bangalore"
                    onChange={(e) => setOrgForm({ ...orgForm, branchCity: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Address / Landmark</label>
                  <input
                    type="text"
                    className="form-input"
                    value={orgForm.branchAddress}
                    placeholder="e.g. Outer Ring Road, Sector 4"
                    onChange={(e) => setOrgForm({ ...orgForm, branchAddress: e.target.value })}
                  />
                </div>
              </div>
            </div>

            {/* Multiple Branch: Optional Second Branch */}
            {orgForm.branchStructure === 'multiple' && (
              <div style={{ marginTop: 10, padding: '12px 14px', background: '#f0fdf4', borderRadius: 8, border: '1px solid #bbf7d0' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#166534', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Plus size={14} color="#16a34a" />
                  <span>Secondary Branch (Optional Initial Setup)</span>
                </div>
                <div className="form-group">
                  <label className="form-label">Branch 2 Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={orgForm.branch2Name}
                    placeholder="e.g. City Center Branch (or leave empty to add later)"
                    onChange={(e) => setOrgForm({ ...orgForm, branch2Name: e.target.value })}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div className="form-group">
                    <label className="form-label">City</label>
                    <input
                      type="text"
                      className="form-input"
                      value={orgForm.branch2City}
                      placeholder="e.g. Bangalore"
                      onChange={(e) => setOrgForm({ ...orgForm, branch2City: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Address</label>
                    <input
                      type="text"
                      className="form-input"
                      value={orgForm.branch2Address}
                      placeholder="e.g. Central Mall Road"
                      onChange={(e) => setOrgForm({ ...orgForm, branch2Address: e.target.value })}
                    />
                  </div>
                </div>
                <p style={{ fontSize: '0.725rem', color: '#15803d', margin: '4px 0 0' }}>
                  💡 Additional branches can also be created at any time using the <strong>"+ Add Branch"</strong> button in the Organizations tab.
                </p>
              </div>
            )}

            {/* Tenant ID Mode Selection (Auto-Generated vs Manual/Custom) */}
            <div style={{ marginTop: 12, padding: '14px 16px', background: '#eff6ff', borderRadius: 8, border: '1px solid #bfdbfe' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#1d4ed8', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Building2 size={15} color="#2563eb" />
                <span>Institutional Tenant ID Configuration</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
                {/* Option 1: Auto Generated */}
                <div
                  onClick={() => setOrgForm({ ...orgForm, tenantIdMode: 'auto' })}
                  style={{
                    border: orgForm.tenantIdMode === 'auto' ? '2px solid #2563eb' : '1px solid #cbd5e1',
                    background: orgForm.tenantIdMode === 'auto' ? '#ffffff' : '#f8fafc',
                    borderRadius: 8,
                    padding: '10px 12px',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                    <input
                      type="radio"
                      name="tenantIdMode"
                      checked={orgForm.tenantIdMode === 'auto'}
                      onChange={() => setOrgForm({ ...orgForm, tenantIdMode: 'auto' })}
                      style={{ accentColor: '#2563eb' }}
                    />
                    <strong style={{ fontSize: '0.825rem', color: orgForm.tenantIdMode === 'auto' ? '#1d4ed8' : '#334155' }}>
                      ⚡ Auto-Generated ID
                    </strong>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.72rem', color: '#64748b' }}>
                    System assigns a unique ID automatically (e.g. TNT-58291).
                  </p>
                </div>

                {/* Option 2: Manual / Custom */}
                <div
                  onClick={() => setOrgForm({ ...orgForm, tenantIdMode: 'manual' })}
                  style={{
                    border: orgForm.tenantIdMode === 'manual' ? '2px solid #2563eb' : '1px solid #cbd5e1',
                    background: orgForm.tenantIdMode === 'manual' ? '#ffffff' : '#f8fafc',
                    borderRadius: 8,
                    padding: '10px 12px',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                    <input
                      type="radio"
                      name="tenantIdMode"
                      checked={orgForm.tenantIdMode === 'manual'}
                      onChange={() => setOrgForm({ ...orgForm, tenantIdMode: 'manual' })}
                      style={{ accentColor: '#2563eb' }}
                    />
                    <strong style={{ fontSize: '0.825rem', color: orgForm.tenantIdMode === 'manual' ? '#1d4ed8' : '#334155' }}>
                      ✏️ Manual / Custom ID
                    </strong>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.72rem', color: '#64748b' }}>
                    Create a custom institutional code (e.g. TNT-STJUDE).
                  </p>
                </div>
              </div>

              {orgForm.tenantIdMode === 'auto' ? (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#ffffff', padding: '8px 12px', borderRadius: 6, border: '1px solid #dbeafe' }}>
                  <div style={{ fontSize: '0.85rem', color: '#1e293b', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span>Assigned ID: <code style={{ fontWeight: 700, color: '#1d4ed8', fontSize: '0.9rem' }}>{orgForm.tenantId}</code></span>
                    <span style={{ fontSize: '0.675rem', color: '#15803d', background: '#dcfce7', padding: '1px 6px', borderRadius: 4, fontWeight: 600 }}>Auto-Generated</span>
                  </div>
                  <button
                    type="button"
                    style={{ fontSize: '0.72rem', padding: '3px 8px', background: '#eff6ff', color: '#1e40af', border: '1px solid #bfdbfe', borderRadius: 4, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
                    onClick={() => setOrgForm((prev) => ({ ...prev, tenantId: generateTenantId() }))}
                  >
                    <RefreshCw size={11} /> Regenerate
                  </button>
                </div>
              ) : (
                <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 6, border: '1px solid #dbeafe' }}>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label" style={{ fontSize: '0.775rem', fontWeight: 600, marginBottom: 4 }}>
                      Enter Custom / Manual Tenant ID <span className="req-star">*</span>
                    </label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. TNT-STJUDE or APEX-01"
                      value={orgForm.manualTenantId}
                      onChange={(e) => setOrgForm({ ...orgForm, manualTenantId: e.target.value.toUpperCase().replace(/[^A-Z0-9\-_]/g, '') })}
                      style={{ fontWeight: 600, letterSpacing: '0.04em' }}
                      required={orgForm.tenantIdMode === 'manual'}
                    />
                    <span style={{ fontSize: '0.7rem', color: '#64748b', marginTop: 3, display: 'block' }}>
                      Must be unique. Alphanumeric, uppercase and hyphens. Tenant staff will use this ID to sign in.
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Tenant Super Admin Account Provisioning */}
            <div style={{ marginTop: 12, padding: '14px 16px', background: '#faf5ff', borderRadius: 8, border: '1px solid #e9d5ff' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <div style={{ fontSize: '0.825rem', fontWeight: 700, color: '#6b21a8', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Crown size={16} color="#7c3aed" />
                  <span>👑 Tenant Super Admin (Only this Administrator account is created)</span>
                </div>
                <span style={{ fontSize: '0.7rem', color: '#7c3aed', background: '#f3e8ff', padding: '2px 8px', borderRadius: 4, fontWeight: 600 }}>
                  Sole Initial User
                </span>
              </div>
              <p style={{ fontSize: '0.75rem', color: '#64748b', margin: '0 0 12px', lineHeight: 1.4 }}>
                When creating a tenant, only the <strong>Tenant Super Admin</strong> account is created. The email is strictly mandatory. The User ID is customized by you (neither the email nor the Tenant ID can be used as the User ID). The password is autogenerated, and the admin will be prompted to reset their password on first login.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.775rem', fontWeight: 600 }}>
                    Super Admin Full Name
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder={orgForm.name ? `${orgForm.name} Director` : 'e.g. Dr. Ramesh Kumar'}
                    value={orgForm.tenantSuperAdminName}
                    onChange={(e) => setOrgForm({ ...orgForm, tenantSuperAdminName: e.target.value })}
                  />
                </div>

                {/* Super Admin User ID (Customized - Not Email or Tenant ID) */}
                <div className="form-group" style={{ margin: 0, background: '#ffffff', border: '1px solid #e9d5ff', borderRadius: 6, padding: '10px 12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <label className="form-label" style={{ fontSize: '0.775rem', fontWeight: 700, color: '#6b21a8', margin: 0, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Fingerprint size={14} color="#7c3aed" />
                      <span>Super Admin User ID <span className="req-star">*</span> (Customized — Not Email or Tenant ID)</span>
                    </label>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        style={{
                          padding: '2px 8px',
                          fontSize: '0.7rem',
                          borderRadius: 4,
                          border: '1px solid #cbd5e1',
                          background: '#f8fafc',
                          color: '#6b21a8',
                          cursor: 'pointer',
                          fontWeight: 600,
                        }}
                        onClick={() => {
                          const suggested = orgForm.tenantSuperAdminName?.trim()
                            ? orgForm.tenantSuperAdminName.trim().toLowerCase().replace(/[^a-z0-9]/g, '.')
                            : orgForm.name?.trim()
                              ? `${orgForm.name.slice(0, 4).toLowerCase()}.admin`
                              : 'superadmin01';
                          setOrgForm({ ...orgForm, tenantSuperAdminUserId: suggested });
                        }}
                        title="Suggest customized User ID from Name"
                      >
                        ⚡ Suggest From Name
                      </button>
                      <button
                        type="button"
                        style={{
                          padding: '2px 8px',
                          fontSize: '0.7rem',
                          borderRadius: 4,
                          border: '1px solid #cbd5e1',
                          background: '#f8fafc',
                          color: '#059669',
                          cursor: 'pointer',
                          fontWeight: 600,
                        }}
                        onClick={() => {
                          setOrgForm({ ...orgForm, tenantSuperAdminUserId: 'superadmin01' });
                        }}
                        title="Suggest standard admin ID"
                      >
                        ⚡ Suggest Standard
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Enter custom User ID as you wish (e.g. superadmin, director.sharma, admin01)"
                    value={orgForm.tenantSuperAdminUserId || ''}
                    onChange={(e) => setOrgForm({ ...orgForm, tenantSuperAdminUserId: e.target.value })}
                    style={{ fontWeight: 600, letterSpacing: '0.02em' }}
                    required
                  />
                  <span style={{ fontSize: '0.7rem', color: '#64748b', marginTop: 4, display: 'block' }}>
                    Enter whatever User ID you wish. Cannot be the email address or the Tenant ID.
                  </span>
                </div>

                {/* Super Admin Login Email (Mandatory) */}
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.775rem', fontWeight: 700, color: '#0f172a' }}>
                    Login Email <span className="req-star">*</span> (Mandatory)
                  </label>
                  <input
                    type="email"
                    className="form-input"
                    placeholder={orgForm.code ? `admin@${orgForm.code.toLowerCase()}.edu` : 'e.g. admin@institution.edu'}
                    value={orgForm.tenantSuperAdminEmail}
                    onChange={(e) => setOrgForm({ ...orgForm, tenantSuperAdminEmail: e.target.value })}
                    required
                  />
                  <span style={{ fontSize: '0.7rem', color: '#64748b', marginTop: 3, display: 'block' }}>
                    Mandatory institutional email address for credentials and notifications.
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  {/* Auto-Generated Password */}
                  <div className="form-group" style={{ margin: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                      <label className="form-label" style={{ fontSize: '0.775rem', fontWeight: 600, margin: 0 }}>
                        Auto-Generated Password <span className="req-star">*</span>
                      </label>
                      <button
                        type="button"
                        style={{ fontSize: '0.675rem', padding: '1px 6px', background: '#f3e8ff', color: '#6b21a8', border: '1px solid #e9d5ff', borderRadius: 4, cursor: 'pointer', fontWeight: 600 }}
                        onClick={() => setOrgForm((prev) => ({ ...prev, tenantSuperAdminPassword: generatePassword() }))}
                      >
                        ⚡ Regenerate
                      </button>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <input
                        type={showAdminPassword ? 'text' : 'password'}
                        className="form-input"
                        value={orgForm.tenantSuperAdminPassword}
                        onChange={(e) => setOrgForm({ ...orgForm, tenantSuperAdminPassword: e.target.value })}
                        style={{ fontFamily: 'monospace', fontWeight: 700 }}
                        required
                      />
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        style={{ fontSize: '0.72rem', padding: '0 8px', whiteSpace: 'nowrap' }}
                        onClick={() => setShowAdminPassword(!showAdminPassword)}
                      >
                        {showAdminPassword ? 'Hide' : 'Show'}
                      </button>
                    </div>
                  </div>

                  {/* Phone */}
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label" style={{ fontSize: '0.775rem', fontWeight: 600, marginBottom: 4 }}>
                      Phone Number (Optional)
                    </label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="+91 98765 11001"
                      value={orgForm.tenantSuperAdminPhone}
                      onChange={(e) => setOrgForm({ ...orgForm, tenantSuperAdminPhone: e.target.value })}
                    />
                  </div>
                </div>

                <div style={{ padding: '8px 12px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 6, fontSize: '0.75rem', color: '#166534', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <CheckCircle2 size={15} color="#16a34a" style={{ flexShrink: 0 }} />
                  <span>
                    <strong>Forced Password Reset:</strong> On first login, this Tenant Super Admin will be forced to set their own password as per their wish (no restrictions).
                  </span>
                </div>
              </div>
            </div>

            <div className="modal-footer" style={{ marginTop: 16 }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setIsOrgModalOpen(false);
                  setIsTenantModalOpen(false);
                }}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Create Organization & Provision Tenant
              </button>
            </div>
          </form>
        </div>
      </div>
    )}

    {/* MODAL: TENANT SUPER ADMIN PROVISIONING SUCCESS & QUICK LOGIN */}
    {isTenantAdminSuccessModalOpen && newlyCreatedTenantAdmin && (
      <div className="modal-overlay" style={{ zIndex: 120 }}>
        <div className="modal-dialog" style={{ maxWidth: 500 }}>
          <div className="modal-header" style={{ background: '#faf5ff', borderBottom: '1px solid #e9d5ff' }}>
            <div className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#6b21a8' }}>
              <Crown size={20} color="#7c3aed" />
              <span>Tenant & Super Admin Created Successfully!</span>
            </div>
            <button
              className="btn-close"
              onClick={() => setIsTenantAdminSuccessModalOpen(false)}
              title="Close"
            >
              <X size={18} />
            </button>
          </div>

          <div className="modal-body" style={{ padding: '20px 24px' }}>
            <p style={{ fontSize: '0.85rem', color: '#475569', marginBottom: 16 }}>
              The tenant and its designated <strong>Tenant Super Admin</strong> have been provisioned. This Tenant Super Admin can now sign in and handle the rest (branches, courses, staff, and admissions).
            </p>

            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: '14px 16px', marginBottom: 16 }}>
              <div style={{ fontSize: '0.725rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: 8 }}>
                🔑 Tenant Super Admin Credentials
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7, fontSize: '0.85rem' }}>
                <div><strong>Full Name:</strong> {newlyCreatedTenantAdmin.name}</div>
                <div><strong>Custom User ID:</strong> <code style={{ color: '#0369a1', fontWeight: 700, background: '#e0f2fe', padding: '2px 8px', borderRadius: 4, fontFamily: 'monospace' }}>{newlyCreatedTenantAdmin.userId}</code></div>
                <div><strong>Mandatory Email:</strong> <code style={{ color: '#1d4ed8', fontWeight: 600 }}>{newlyCreatedTenantAdmin.email}</code></div>
                <div><strong>Employee ID:</strong> <code style={{ color: '#166534', fontWeight: 700, background: '#f0fdf4', padding: '2px 8px', borderRadius: 4, fontFamily: 'monospace' }}>{newlyCreatedTenantAdmin.employeeId}</code></div>
                <div><strong>Auto-Generated Password:</strong> <code style={{ color: '#7c3aed', fontWeight: 700, background: '#f3e8ff', padding: '2px 8px', borderRadius: 4, fontFamily: 'monospace' }}>{newlyCreatedTenantAdmin.password}</code></div>
                <div><strong>Role:</strong> <span className="badge badge-tenant-admin" style={{ padding: '2px 8px', fontSize: '0.75rem', borderRadius: 4, background: '#eff6ff', color: '#1d4ed8', fontWeight: 600 }}>Tenant Super Admin (Sole Initial Account)</span></div>
                <div><strong>Tenant ID:</strong> <code>{newlyCreatedTenantAdmin.tenantId}</code></div>
                <div style={{ marginTop: 4, padding: '6px 10px', background: '#faf5ff', border: '1px solid #e9d5ff', borderRadius: 6, fontSize: '0.76rem', color: '#6b21a8' }}>
                  ℹ️ <strong>First Login Prompt:</strong> On first login, this admin will be prompted to reset their password as per their wish with zero restrictions.
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '10px 14px' }}
                onClick={() => {
                  handleSwitchUser(newlyCreatedTenantAdmin);
                  setIsTenantAdminSuccessModalOpen(false);
                  showToast(`👑 Switched to Tenant Super Admin (${newlyCreatedTenantAdmin.name}). You can now handle branches, staff, and admissions!`);
                }}
              >
                <LogIn size={15} />
                <span>Switch & Log In as Tenant Super Admin</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 6 }}
                onClick={() => {
                  navigator.clipboard?.writeText(`Tenant ID: ${newlyCreatedTenantAdmin.tenantId}\nUser ID: ${newlyCreatedTenantAdmin.userId || newlyCreatedTenantAdmin.id}\nEmail: ${newlyCreatedTenantAdmin.email}\nPassword: ${newlyCreatedTenantAdmin.password}\nRole: Tenant Super Admin`);
                  showToast('📋 Credentials copied to clipboard!');
                }}
              >
                <Copy size={15} />
                <span>Copy</span>
              </button>
            </div>
          </div>

          <div className="modal-footer" style={{ borderTop: '1px solid #f1f5f9', background: '#fafafa' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setIsTenantAdminSuccessModalOpen(false)}
            >
              Continue as Platform Admin (Rahman)
            </button>
          </div>
        </div>
      </div>
    )}

    {/* ======================================================== */}
    {/* MODAL: NEW STAFF CREDENTIALS POPUP */}
    {/* ======================================================== */}
    {isStaffCredentialsModalOpen && newlyCreatedStaffCredentials && (
      <div className="modal-overlay" style={{ zIndex: 125 }}>
        <div className="modal-dialog" style={{ maxWidth: 480 }}>
          <div className="modal-header" style={{ background: '#eff6ff', borderBottom: '1px solid #bfdbfe' }}>
            <div className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#1e40af' }}>
              <CheckCircle2 size={20} color="#2563eb" />
              <span>Staff Member Created Successfully!</span>
            </div>
            <button
              className="btn-close"
              onClick={() => setIsStaffCredentialsModalOpen(false)}
              title="Close"
            >
              <X size={18} />
            </button>
          </div>

          <div className="modal-body" style={{ padding: '20px 24px' }}>
            <p style={{ fontSize: '0.85rem', color: '#475569', marginBottom: 16 }}>
              New staff member has been added. Give these login details to the staff member so she can sign in:
            </p>

            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: '16px', marginBottom: 16 }}>
              <div style={{ fontSize: '0.725rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Key size={13} color="#2563eb" />
                <span>Login Credentials Summary</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.875rem' }}>
                <div><strong>Full Name:</strong> {newlyCreatedStaffCredentials.name}</div>
                <div>
                  <strong>Employee ID:</strong>{' '}
                  <code style={{ color: '#166534', fontWeight: 700, background: '#f0fdf4', padding: '2px 8px', borderRadius: 4, fontFamily: 'monospace', border: '1px solid #bbf7d0' }}>
                    {newlyCreatedStaffCredentials.employeeId || 'EMP-101'}
                  </code>
                </div>
                <div>
                  <strong>User ID:</strong>{' '}
                  <code style={{ color: '#0369a1', fontWeight: 700, background: '#e0f2fe', padding: '2px 8px', borderRadius: 4, fontFamily: 'monospace', border: '1px solid #bae6fd' }}>
                    {newlyCreatedStaffCredentials.userId || newlyCreatedStaffCredentials.id}
                  </code>
                </div>
                <div>
                  <strong>Username / Email:</strong>{' '}
                  <code style={{ color: '#1d4ed8', fontWeight: 600 }}>{newlyCreatedStaffCredentials.email}</code>
                </div>
                <div>
                  <strong>Auto-Generated Password:</strong>{' '}
                  <code style={{ color: '#7c3aed', fontWeight: 700, background: '#f3e8ff', padding: '2px 8px', borderRadius: 4, fontFamily: 'monospace' }}>
                    {newlyCreatedStaffCredentials.password}
                  </code>
                </div>
                <div>
                  <strong>Role:</strong>{' '}
                  <span className="badge badge-tenant-admin" style={{ padding: '2px 8px', fontSize: '0.75rem', borderRadius: 4, background: '#eff6ff', color: '#1d4ed8', fontWeight: 600 }}>
                    {ROLE_DEFINITIONS[newlyCreatedStaffCredentials.role]?.label || newlyCreatedStaffCredentials.role}
                  </span>
                </div>
                <div>
                  <strong>Default Branch:</strong>{' '}
                  <strong>{newlyCreatedStaffCredentials.defaultBranchName}</strong>
                </div>
                <div>
                  <strong>Tenant ID:</strong> <code>{newlyCreatedStaffCredentials.tenantId}</code>
                </div>

                <div style={{ marginTop: 6, padding: '8px 10px', background: '#faf5ff', border: '1px solid #e9d5ff', borderRadius: 6, fontSize: '0.78rem', color: '#6b21a8' }}>
                  ℹ️ <strong>First Login Note:</strong> The staff member will be prompted to set her own password as per her wish on login. There are no restrictions on password settings.
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1, padding: '10px 14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontWeight: 700 }}
                onClick={() => {
                  const text = `Campus-Connect Staff Login Details:\nTenant ID: ${newlyCreatedStaffCredentials.tenantId}\nEmployee ID: ${newlyCreatedStaffCredentials.employeeId || 'EMP-101'}\nUser ID: ${newlyCreatedStaffCredentials.userId || newlyCreatedStaffCredentials.id}\nUsername / Email: ${newlyCreatedStaffCredentials.email}\nTemporary Password: ${newlyCreatedStaffCredentials.password}\nRole: ${ROLE_DEFINITIONS[newlyCreatedStaffCredentials.role]?.label || newlyCreatedStaffCredentials.role}\nDefault Branch: ${newlyCreatedStaffCredentials.defaultBranchName}\n(Note: You will be prompted to set your own password on login with no restrictions)`;
                  navigator.clipboard?.writeText(text);
                  showToast('📋 Login credentials copied to clipboard!');
                }}
              >
                <Copy size={15} />
                <span>Copy Credentials</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '10px 16px', fontWeight: 600 }}
                onClick={() => setIsStaffCredentialsModalOpen(false)}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      </div>
    )}

    {/* ======================================================== */}
    {/* MODAL: MANDATORY FIRST-TIME PASSWORD SETTING (NO RESTRICTIONS) */}
    {/* ======================================================== */}
    {isMustChangePasswordModalOpen && mustChangePasswordUser && (
      <div className="modal-overlay" style={{ zIndex: 130 }}>
        <div className="modal-dialog" style={{ maxWidth: 460 }}>
          <div className="modal-header" style={{ background: '#f5f3ff', borderBottom: '1px solid #e9d5ff' }}>
            <div className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#6b21a8' }}>
              <Key size={20} color="#7c3aed" />
              <span>Welcome! Set Your New Password</span>
            </div>
          </div>

          <form onSubmit={handleSaveMandatoryNewPassword} className="modal-body" style={{ padding: '20px 24px' }}>
            <p style={{ fontSize: '0.85rem', color: '#475569', marginBottom: 14 }}>
              Hi <strong>{mustChangePasswordUser.name}</strong>! You are currently using an auto-generated temporary password. Please set a new password as per your wish to continue.
            </p>

            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8, padding: '10px 14px', marginBottom: 16, fontSize: '0.8rem', color: '#166534', display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckCircle2 size={16} color="#16a34a" style={{ flexShrink: 0 }} />
              <span>
                <strong>No restrictions:</strong> You may choose any password you wish. There are no mandatory character, length, or symbol rules.
              </span>
            </div>

            {passwordSettingError && (
              <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 6, padding: '8px 12px', color: '#b91c1c', fontSize: '0.8rem', marginBottom: 14 }}>
                {passwordSettingError}
              </div>
            )}

            <div className="form-group" style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <label className="form-label" style={{ fontWeight: 600, fontSize: '0.825rem', margin: 0 }}>
                  Enter New Password <span className="req-star">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => setShowPasswordSettingText(!showPasswordSettingText)}
                  style={{ background: 'transparent', border: 'none', color: '#2563eb', fontSize: '0.75rem', cursor: 'pointer', fontWeight: 600 }}
                >
                  {showPasswordSettingText ? 'Hide' : 'Show'}
                </button>
              </div>
              <input
                type={showPasswordSettingText ? 'text' : 'password'}
                className="form-input"
                placeholder="Enter your desired password"
                value={newPasswordSettingInput}
                onChange={(e) => {
                  setNewPasswordSettingInput(e.target.value);
                  if (passwordSettingError) setPasswordSettingError('');
                }}
                autoFocus
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: 20 }}>
              <label className="form-label" style={{ fontWeight: 600, fontSize: '0.825rem', marginBottom: 6 }}>
                Confirm New Password (Optional)
              </label>
              <input
                type={showPasswordSettingText ? 'text' : 'password'}
                className="form-input"
                placeholder="Re-enter password to confirm"
                value={confirmPasswordSettingInput}
                onChange={(e) => {
                  setConfirmPasswordSettingInput(e.target.value);
                  if (passwordSettingError) setPasswordSettingError('');
                }}
              />
            </div>

            <div className="modal-footer" style={{ padding: 0, border: 'none', background: 'transparent' }}>
              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', padding: '10px 16px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
              >
                <Key size={15} />
                <span>Save Password & Enter CRM</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    )}

    {/* ======================================================== */}
    {/* MODAL 10: ADD BRANCH (EXPANSION) */}
    {/* ======================================================== */}
    {isBranchModalOpen && selectedOrgForBranch && (
      <div className="modal-overlay">
        <div className="modal-dialog">
          <div className="modal-header">
            <div className="modal-title">
              <Building2 size={18} color="#2563eb" />
              <span>Add Branch to {selectedOrgForBranch.name}</span>
            </div>
            <button className="btn-close" onClick={() => setIsBranchModalOpen(false)}>
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleAddBranch} className="modal-body">
            {/* Expansion Notice */}
            {(selectedOrgForBranch.branches || []).length <= 1 && (
              <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 8, padding: '10px 14px', marginBottom: 14 }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#1d4ed8' }}>
                  🚀 Campus Expansion
                </div>
                <div style={{ fontSize: '0.8rem', color: '#1e3a8a', marginTop: 2 }}>
                  Adding this branch will automatically expand <strong>{selectedOrgForBranch.name}</strong> from a Single Branch institution into a <strong>Multi-Branch Network</strong>.
                </div>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Branch Name <span className="req-star">*</span></label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. East Valley Campus"
                value={branchForm.name}
                onChange={(e) => setBranchForm({ ...branchForm, name: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Branch Code</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. EVC-02"
                value={branchForm.code}
                onChange={(e) => setBranchForm({ ...branchForm, code: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">City</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Bangalore"
                value={branchForm.city}
                onChange={(e) => setBranchForm({ ...branchForm, city: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Address</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Phase 2, Ring Road"
                value={branchForm.address}
                onChange={(e) => setBranchForm({ ...branchForm, address: e.target.value })}
              />
            </div>

            <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
              <input
                type="checkbox"
                id="branchIsDefault"
                checked={branchForm.isDefault}
                onChange={(e) => setBranchForm({ ...branchForm, isDefault: e.target.checked })}
                style={{ accentColor: '#2563eb' }}
              />
              <label htmlFor="branchIsDefault" style={{ fontSize: '0.825rem', color: '#334155', cursor: 'pointer', margin: 0 }}>
                Set as Primary / Default operational branch for this organization
              </label>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setIsBranchModalOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Save Branch & Expand Network
              </button>
            </div>
          </form>
        </div>
      </div>
    )}

    {/* ======================================================== */}
    {/* MODAL 11: BULK IMPORT LEADS (CSV ENGINE) */}
    {/* ======================================================== */}
    {isImportModalOpen && (
      <div className="modal-overlay">
        <div className="modal-dialog modal-xl">
          <div className="modal-header">
            <div className="modal-title">
              <FileSpreadsheet size={18} color="#2563eb" />
              <span>Bulk Import Student Leads (CSV Engine) - {activeBranch?.name}</span>
            </div>
            <button className="btn-close" onClick={() => setIsImportModalOpen(false)}>
              <X size={18} />
            </button>
          </div>

          <div className="modal-body" style={{ maxHeight: '78vh', overflowY: 'auto' }}>
            {/* Address & Attendance Policy Configuration Banner */}
            <div className="import-rules-banner" style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 8, padding: 14, marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <h4 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>
                    📋 Student Residential Address & Bulk Import Specifications
                  </h4>
                  <ul style={{ margin: '6px 0 0 18px', padding: 0, fontSize: '0.8rem', color: '#475569', lineHeight: 1.5 }}>
                    <li><strong>Primary Address is strictly MANDATORY (*)</strong>: Every imported student record must include a valid residential address.</li>
                    <li><strong>All remaining 7 fields are OPTIONAL</strong>: Area, Landmark, City/Town, District, State, PIN Code, and Country can be left blank without error.</li>
                    <li><strong>Backward Compatibility</strong>: Older CSV files lacking new address columns are processed safely without failing.</li>
                    <li>Rows with missing mandatory Address are flagged in red. An Error Report is downloadable for failed records.</li>
                  </ul>
                </div>

                {/* Mandatory Options Toggles */}
                <div style={{ background: '#ffffff', padding: '8px 12px', borderRadius: 6, border: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: 6 }}>
                    ⚙️ Attendance Enforcement:
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.775rem', cursor: 'pointer', marginBottom: 4 }}>
                    <input
                      type="checkbox"
                      checked={addressConfig.isAttendAddressMandatory}
                      onChange={(e) => {
                        const updated = { ...addressConfig, isAttendAddressMandatory: e.target.checked };
                        setAddressConfig(updated);
                        if (importCsvText) setImportParsedRows(parseCSV(importCsvText));
                      }}
                    />
                    <span>Mark <strong>Attend Address</strong> as a Mandatory Field</span>
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.775rem', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={addressConfig.isAttendStatusMandatory}
                      onChange={(e) => {
                        const updated = { ...addressConfig, isAttendStatusMandatory: e.target.checked };
                        setAddressConfig(updated);
                        if (importCsvText) setImportParsedRows(parseCSV(importCsvText));
                      }}
                    />
                    <span>Mark <strong>Attend Status</strong> as a Mandatory Field</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Field Mapping Overview Interface */}
            <div className="import-field-mapping-card" style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 8, padding: 12, marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                <Sliders size={14} color="#2563eb" />
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#1e293b' }}>
                  Student Residential Address Field-Mapping Architecture (8 Columns)
                </span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8, fontSize: '0.725rem' }}>
                <div style={{ padding: '6px 8px', background: '#eff6ff', borderRadius: 4, border: '1px solid #bfdbfe' }}>
                  <strong>1. Address:</strong> <span style={{ color: '#dc2626', fontWeight: 700 }}>Mandatory *</span> → Column <code>Address / Street</code>
                </div>
                <div style={{ padding: '6px 8px', background: '#f8fafc', borderRadius: 4, border: '1px solid #e2e8f0' }}>
                  <strong>2. Area:</strong> <span style={{ color: '#64748b' }}>Optional</span> → Column <code>Area / Locality</code>
                </div>
                <div style={{ padding: '6px 8px', background: '#f8fafc', borderRadius: 4, border: '1px solid #e2e8f0' }}>
                  <strong>3. Landmark:</strong> <span style={{ color: '#64748b' }}>Optional</span> → Column <code>Landmark</code>
                </div>
                <div style={{ padding: '6px 8px', background: '#f8fafc', borderRadius: 4, border: '1px solid #e2e8f0' }}>
                  <strong>4. City / Town:</strong> <span style={{ color: '#64748b' }}>Optional</span> → Column <code>City / Town</code>
                </div>
                <div style={{ padding: '6px 8px', background: '#f8fafc', borderRadius: 4, border: '1px solid #e2e8f0' }}>
                  <strong>5. District:</strong> <span style={{ color: '#64748b' }}>Optional</span> → Column <code>District</code>
                </div>
                <div style={{ padding: '6px 8px', background: '#f8fafc', borderRadius: 4, border: '1px solid #e2e8f0' }}>
                  <strong>6. State:</strong> <span style={{ color: '#64748b' }}>Optional</span> → Column <code>State</code>
                </div>
                <div style={{ padding: '6px 8px', background: '#f8fafc', borderRadius: 4, border: '1px solid #e2e8f0' }}>
                  <strong>7. PIN Code:</strong> <span style={{ color: '#64748b' }}>Optional</span> → Column <code>PIN Code / Pincode</code>
                </div>
                <div style={{ padding: '6px 8px', background: '#f8fafc', borderRadius: 4, border: '1px solid #e2e8f0' }}>
                  <strong>8. Country:</strong> <span style={{ color: '#64748b' }}>Optional</span> → Column <code>Country</code>
                </div>
              </div>
            </div>

            {/* Import Tab Controls & Actions */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 10 }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className={`btn btn-sm ${importSelectedTab === 'paste' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setImportSelectedTab('paste')}
                >
                  📝 Paste CSV Data
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${importSelectedTab === 'file' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setImportSelectedTab('file')}
                >
                  📂 Upload .CSV File
                </button>
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleDownloadSampleCSV}
                  title="Download pre-formatted CSV template with all 8 address fields"
                >
                  📥 Download CSV Template
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleLoadDemoCSV}
                  title="Load sample CSV with mandatory and optional fields"
                >
                  ⚡ Load Demo CSV
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleLoadOlderTemplateCSV}
                  title="Load older CSV to verify backward compatibility"
                >
                  🔄 Test Older Template
                </button>
                {importParsedRows.some((r) => !r.isValid) && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={handleDownloadErrorReport}
                    style={{ color: '#dc2626', borderColor: '#fca5a5', background: '#fef2f2' }}
                    title="Download error report for invalid records"
                  >
                    <Download size={13} /> Download Error Report ({importParsedRows.filter((r) => !r.isValid).length})
                  </button>
                )}
              </div>
            </div>

            {/* Paste or Upload Area */}
            {importSelectedTab === 'paste' ? (
              <div className="form-group">
                <textarea
                  className="form-textarea"
                  rows={6}
                  style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}
                  placeholder="Paste CSV rows here: Name,ParentName,ParentPhone,Email,Phone,Course,Class,Group,Address,Area,Landmark,City,District,State,PIN Code,Country"
                  value={importCsvText}
                  onChange={(e) => handleImportCsvChange(e.target.value)}
                />
                <div style={{ fontSize: '0.725rem', color: '#64748b', marginTop: 4 }}>
                  Tip: Primary Address column is mandatory (*). All other address columns (Area, Landmark, City, District, State, PIN Code, Country) are optional.
                </div>
              </div>
            ) : (
              <div
                style={{
                  border: '2px dashed #93c5fd',
                  borderRadius: 8,
                  padding: 24,
                  textAlign: 'center',
                  background: '#f8fafc',
                  cursor: 'pointer',
                  marginBottom: 14,
                }}
                onClick={() => document.getElementById('csvFileInput')?.click()}
              >
                <Upload size={28} color="#2563eb" style={{ margin: '0 auto 8px' }} />
                <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#1e293b' }}>
                  Click to browse and upload CSV file
                </div>
                <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 4 }}>
                  Supports standard .csv format with all 8 Address columns
                </div>
                {importFileName && (
                  <div style={{ marginTop: 8, fontSize: '0.8rem', color: '#2563eb', fontWeight: 600 }}>
                    Selected File: {importFileName}
                  </div>
                )}
                <input
                  id="csvFileInput"
                  type="file"
                  accept=".csv,text/csv"
                  style={{ display: 'none' }}
                  onChange={handleFileUpload}
                />
              </div>
            )}

            {/* Validation Preview Table */}
            {importParsedRows.length > 0 && (
              <div style={{ marginTop: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#1e293b' }}>
                    Live Validation Preview ({importParsedRows.length} rows detected)
                  </div>
                  <div style={{ display: 'flex', gap: 10, fontSize: '0.775rem' }}>
                    <span style={{ color: '#16a34a', fontWeight: 600 }}>
                      ✅ {importParsedRows.filter((r) => r.isValid).length} Valid
                    </span>
                    <span style={{ color: '#dc2626', fontWeight: 600 }}>
                      ❌ {importParsedRows.filter((r) => !r.isValid).length} Errors
                    </span>
                  </div>
                </div>

                <div className="table-wrapper" style={{ maxHeight: 260, overflowY: 'auto' }}>
                  <table className="crm-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Status</th>
                        <th>Student Name</th>
                        <th>Address (Mandatory *)</th>
                        <th>Area (Optional)</th>
                        <th>Landmark (Optional)</th>
                        <th>City & District</th>
                        <th>State & PIN Code</th>
                        <th>Country</th>
                        <th>Validation Result</th>
                      </tr>
                    </thead>
                    <tbody>
                      {importParsedRows.map((r, idx) => (
                        <tr key={idx} style={{ background: r.isValid ? '#ffffff' : '#fef2f2' }}>
                          <td>{r.rawIndex || idx + 1}</td>
                          <td>
                            {r.isValid ? (
                              <span className="status-badge status-enrolled" style={{ fontSize: '0.7rem' }}>
                                ✓ Valid
                              </span>
                            ) : (
                              <span className="status-badge status-lost" style={{ fontSize: '0.7rem' }}>
                                ⚠️ Error
                              </span>
                            )}
                          </td>
                          <td>
                            <strong>{r.name || '<Empty Name>'}</strong>
                            <div style={{ fontSize: '0.7rem', color: '#64748b' }}>{r.email}</div>
                          </td>
                          <td>
                            {r.address ? (
                              <span style={{ color: '#0f172a', fontWeight: 600 }}>{r.address}</span>
                            ) : (
                              <span style={{ color: '#dc2626', fontWeight: 700 }}>⚠️ Missing (Mandatory)</span>
                            )}
                          </td>
                          <td>{r.area || <em style={{ color: '#94a3b8' }}>None</em>}</td>
                          <td>{r.landmark || <em style={{ color: '#94a3b8' }}>None</em>}</td>
                          <td>
                            <span>{r.city}</span>
                            {r.district && <div style={{ fontSize: '0.7rem', color: '#64748b' }}>{r.district}</div>}
                          </td>
                          <td>
                            <span>{r.state}</span>
                            {r.pinCode && <div style={{ fontSize: '0.7rem', color: '#64748b' }}>PIN: {r.pinCode}</div>}
                          </td>
                          <td>{r.country || 'India'}</td>
                          <td>
                            {r.isValid ? (
                              <span style={{ fontSize: '0.75rem', color: '#16a34a', fontWeight: 600 }}>Ready to Import</span>
                            ) : (
                              <span style={{ fontSize: '0.75rem', color: '#dc2626', fontWeight: 600 }}>
                                {r.errors.join('; ')}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          <div className="modal-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
              Importing into: <strong>{activeBranch?.name}</strong> ({activeOrg?.name})
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setIsImportModalOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={importParsedRows.filter((r) => r.isValid).length === 0}
                onClick={handleExecuteImport}
              >
                Import {importParsedRows.filter((r) => r.isValid).length} Valid Leads
              </button>
            </div>
          </div>
        </div>
      </div>
    )}

    {/* ======================================================== */}
    {/* MODAL 12: LOG BRANCH ACTIVITY */}
    {/* ======================================================== */}
    {isActivityModalOpen && (
      <div className="modal-overlay">
        <div className="modal-dialog">
          <div className="modal-header">
            <div className="modal-title">
              <Activity size={18} color="#2563eb" />
              <span>Log Activity for {activeBranch?.name}</span>
            </div>
            <button className="btn-close" onClick={() => setIsActivityModalOpen(false)}>
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleSaveActivity} className="modal-body">
            <div style={{ padding: '8px 12px', background: '#eff6ff', borderRadius: 6, marginBottom: 14, fontSize: '0.8rem', color: '#1d4ed8' }}>
              📍 Branch: <strong>{activeBranch?.name}</strong> • Supervising Counselor: <strong>{currentUser.name}</strong>
            </div>

            <div className="form-group">
              <label className="form-label">
                Activity Title <span className="req-star">*</span>
              </label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. In-Person Student Counseling & Campus Tour"
                value={activityForm.title}
                onChange={(e) => setActivityForm({ ...activityForm, title: e.target.value })}
              />
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Activity Type</label>
                <select
                  className="form-select"
                  value={activityForm.type}
                  onChange={(e) => setActivityForm({ ...activityForm, type: e.target.value })}
                >
                  <option value="counseling_followup">Counseling & Follow-up</option>
                  <option value="campus_tour">Campus Visit & Tour</option>
                  <option value="document_verification">Document Verification</option>
                  <option value="fee_collection">Fee & Seat Booking</option>
                  <option value="inquiry_walkin">Walk-in Inquiry</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Execution / Attend Status</label>
                <select
                  className="form-select"
                  value={activityForm.statusBadge}
                  onChange={(e) => setActivityForm({ ...activityForm, statusBadge: e.target.value })}
                >
                  <option value="Attended">Attended</option>
                  <option value="Walk-in Verified">Walk-in Verified</option>
                  <option value="Completed">Completed</option>
                  <option value="Scheduled">Scheduled</option>
                  <option value="In Progress">In Progress</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Activity Details & Observations</label>
              <textarea
                className="form-textarea"
                rows={3}
                placeholder="Notes on candidate interest, branch facilities shown, document status..."
                value={activityForm.description}
                onChange={(e) => setActivityForm({ ...activityForm, description: e.target.value })}
              />
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setIsActivityModalOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Record Activity
              </button>
            </div>
          </form>
        </div>
      </div>
    )}

    {/* MODAL: QUICK CUSTOMIZE DASHBOARD FOR CURRENT ROLE */}
    {customizeDashboardModalOpen && (
      <div className="modal-overlay">
        <div className="modal-dialog modal-md">
          <div className="modal-header">
            <div className="modal-title">
              <SlidersHorizontal size={18} color="#2563eb" />
              <span>Customize {currentUserRole.label} Dashboard</span>
            </div>
            <button className="btn-close" onClick={() => setCustomizeDashboardModalOpen(false)}>
              <X size={18} />
            </button>
          </div>

          <div className="modal-body">
            <p style={{ fontSize: '0.825rem', color: '#64748b', marginBottom: 14 }}>
              Toggle which category cards appear on your dashboard. Only categories permitted for the <strong>{currentUserRole.label}</strong> role can be enabled.
            </p>

            <div className="category-config-list">
              {DASHBOARD_CATEGORIES_METADATA.map((cat) => {
                const isPermitted = isCategoryPermittedForRole(cat.id, currentUser.role, ROLE_DEFINITIONS);
                const isEnabled = activeRoleCategories.includes(cat.id);

                return (
                  <div
                    key={cat.id}
                    className={`category-config-item ${!isPermitted ? 'locked' : isEnabled ? 'active-enabled' : ''}`}
                    style={{ padding: '10px 12px' }}
                  >
                    <div className="cat-info-col" style={{ gap: 10 }}>
                      <div className="cat-icon-box" style={{ width: 32, height: 32 }}>
                        {cat.id === 'kpi_metrics' && <BarChart3 size={16} />}
                        {cat.id === 'admissions_pipeline' && <TrendingUp size={16} />}
                        {cat.id === 'priority_followups' && <PhoneCall size={16} />}
                        {cat.id === 'branch_performance' && <Building2 size={16} />}
                        {cat.id === 'academic_capacity' && <BookOpen size={16} />}
                        {cat.id === 'geographic_distribution' && <MapPin size={16} />}
                        {cat.id === 'drop_analytics' && <TrendingDown size={16} />}
                        {cat.id === 'recent_activities' && <Activity size={16} />}
                        {cat.id === 'staff_workload' && <Users size={16} />}
                        {cat.id === 'tenant_overview' && <School size={16} />}
                      </div>
                      <div>
                        <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a' }}>{cat.title}</div>
                        <div style={{ fontSize: '0.72rem', color: isPermitted ? '#64748b' : '#b91c1c' }}>
                          {isPermitted ? cat.categoryGroup : `🔒 Lacks ${cat.requiredPermission}`}
                        </div>
                      </div>
                    </div>

                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={isEnabled}
                        disabled={!isPermitted}
                        onChange={() => handleToggleCategoryForRole(currentUser.role, cat.id)}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="modal-footer" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => handleResetRoleDashboard(currentUser.role)}
            >
              Reset to Defaults
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setCustomizeDashboardModalOpen(false)}
            >
              Done
            </button>
          </div>
        </div>
      </div>
    )}

    {/* MODAL: FULL SETTINGS & ROLE DASHBOARD VIEWS MODAL */}
    {isSettingsModalOpen && (
      <div className="modal-overlay">
        <div className="modal-dialog modal-lg settings-modal-dialog">
          <div className="modal-header">
            <div className="modal-title">
              <Settings size={18} color="#2563eb" />
              <span>Dashboard & Role View Settings</span>
            </div>
            <button className="btn-close" onClick={() => setIsSettingsModalOpen(false)}>
              <X size={18} />
            </button>
          </div>

          <div className="modal-body" style={{ maxHeight: '78vh', overflowY: 'auto' }}>
            {/* Role Selector Tabs */}
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: 6 }}>
                Select Role to Configure:
              </div>
              <div className="settings-role-nav">
                {Object.values(ROLE_DEFINITIONS).map((r) => {
                  const isSelected = r.key === selectedRoleForSettings;
                  const activeCatCount = (
                    (roleDashboardConfigs[r.key] || DEFAULT_ROLE_DASHBOARD_CONFIGS[r.key])?.enabledCategories || []
                  ).filter((catId) => isCategoryPermittedForRole(catId, r.key, ROLE_DEFINITIONS)).length;

                  return (
                    <button
                      key={r.key}
                      className={`settings-role-btn ${isSelected ? 'active' : ''}`}
                      onClick={() => setSelectedRoleForSettings(r.key)}
                    >
                      <span style={{ width: 8, height: 8, borderRadius: '50%', background: isSelected ? '#ffffff' : r.color }}></span>
                      <span>{r.label}</span>
                      <span
                        style={{
                          fontSize: '0.68rem',
                          padding: '1px 6px',
                          borderRadius: 10,
                          background: isSelected ? 'rgba(255,255,255,0.25)' : '#e2e8f0',
                          color: isSelected ? '#ffffff' : '#475569',
                          fontWeight: 700,
                        }}
                      >
                        {activeCatCount}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Role Details and Permission List */}
            {(() => {
              const roleDef = ROLE_DEFINITIONS[selectedRoleForSettings] || ROLE_DEFINITIONS.admissions_counselor;
              const currentRoleConfig =
                roleDashboardConfigs[selectedRoleForSettings] ||
                DEFAULT_ROLE_DASHBOARD_CONFIGS[selectedRoleForSettings] || { enabledCategories: [] };
              const enabledList = currentRoleConfig.enabledCategories || [];

              return (
                <div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: 12, marginBottom: 14 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span
                          className="dashboard-role-badge"
                          style={{ background: roleDef.bg, color: roleDef.color, padding: '3px 10px' }}
                        >
                          <Shield size={12} /> {roleDef.label}
                        </span>
                        <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                          {roleDef.description}
                        </span>
                      </div>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleResetRoleDashboard(selectedRoleForSettings)}
                        style={{ fontSize: '0.75rem', padding: '3px 8px' }}
                      >
                        <RefreshCw size={12} /> Reset to Defaults
                      </button>
                    </div>

                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                      <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#475569' }}>Permissions:</span>
                      <span className={roleDef.canManageLeads ? 'permission-pill-granted' : 'permission-pill-locked'}>
                        {roleDef.canManageLeads ? '✓ canManageLeads' : '✗ No Leads'}
                      </span>
                      <span className={roleDef.canManageClasses ? 'permission-pill-granted' : 'permission-pill-locked'}>
                        {roleDef.canManageClasses ? '✓ canManageClasses' : '✗ No Classes'}
                      </span>
                      <span className={roleDef.canManageBranches ? 'permission-pill-granted' : 'permission-pill-locked'}>
                        {roleDef.canManageBranches ? '✓ canManageBranches' : '✗ No Branch Mgmt'}
                      </span>
                      <span className={roleDef.canManageUsers ? 'permission-pill-granted' : 'permission-pill-locked'}>
                        {roleDef.canManageUsers ? '✓ canManageUsers' : '✗ No User Mgmt'}
                      </span>
                      <span className={roleDef.canManageTenants ? 'permission-pill-granted' : 'permission-pill-locked'}>
                        {roleDef.canManageTenants ? '✓ canManageTenants' : '✗ No Tenant Admin'}
                      </span>
                    </div>
                  </div>

                  <div className="category-config-list">
                    {DASHBOARD_CATEGORIES_METADATA.map((cat) => {
                      const isPermitted = isCategoryPermittedForRole(cat.id, selectedRoleForSettings, ROLE_DEFINITIONS);
                      const isEnabled = enabledList.includes(cat.id) && isPermitted;

                      return (
                        <div
                          key={cat.id}
                          className={`category-config-item ${!isPermitted ? 'locked' : isEnabled ? 'active-enabled' : ''}`}
                          style={{ padding: '10px 14px' }}
                        >
                          <div className="cat-info-col">
                            <div className="cat-icon-box" style={{ width: 34, height: 34 }}>
                              {cat.id === 'kpi_metrics' && <BarChart3 size={18} />}
                              {cat.id === 'admissions_pipeline' && <TrendingUp size={18} />}
                              {cat.id === 'priority_followups' && <PhoneCall size={18} />}
                              {cat.id === 'branch_performance' && <Building2 size={18} />}
                              {cat.id === 'academic_capacity' && <BookOpen size={18} />}
                              {cat.id === 'geographic_distribution' && <MapPin size={18} />}
                              {cat.id === 'drop_analytics' && <TrendingDown size={18} />}
                              {cat.id === 'recent_activities' && <Activity size={18} />}
                              {cat.id === 'staff_workload' && <Users size={18} />}
                              {cat.id === 'tenant_overview' && <School size={18} />}
                            </div>
                            <div style={{ flex: 1 }}>
                              <div className="cat-title-line">
                                <span>{cat.title}</span>
                                {isPermitted ? (
                                  <span className="permission-pill-granted">
                                    <Check size={10} /> Permitted
                                  </span>
                                ) : (
                                  <span className="permission-pill-locked">
                                    <Lock size={10} /> Requires {cat.requiredPermission}
                                  </span>
                                )}
                              </div>
                              <div className="cat-desc">{cat.description}</div>
                            </div>
                          </div>

                          <label className="toggle-switch">
                            <input
                              type="checkbox"
                              checked={isEnabled}
                              disabled={!isPermitted}
                              onChange={() => handleToggleCategoryForRole(selectedRoleForSettings, cat.id)}
                            />
                            <span className="toggle-slider"></span>
                          </label>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
          </div>

          <div className="modal-footer" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setIsSettingsModalOpen(false);
                setActiveTab('settings');
              }}
            >
              Go to Full Settings Screen
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setIsSettingsModalOpen(false)}
            >
              Save & Close
            </button>
          </div>
        </div>
      </div>
    )}

    {/* MODAL 13: SECURE USER LOGIN & AUTHENTICATION */}
    {isLoginModalOpen && (
      <div className="modal-overlay" style={{ zIndex: 110 }}>
        <div className="modal-dialog" style={{ maxWidth: 460 }}>
          <div className="modal-header">
            <div className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Shield size={19} color="#2563eb" />
              <span>Campus-Connect CRM Login</span>
            </div>
            <button
              className="btn-close"
              onClick={() => setIsLoginModalOpen(false)}
              title="Close dialog"
            >
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleLoginWithCredentials}>
            <div className="modal-body" style={{ padding: '20px 24px' }}>
              <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: 16 }}>
                Sign in with registered credentials to access your organization and branch workspace.
              </p>

              {/* Quick-Fill Credentials Banners */}
              {(() => {
                const activeTenantAdmin = users.find((u) => u.role === 'tenant_admin' && (u.tenantId === activeTenantId || !u.tenantId)) || users.find((u) => u.role === 'tenant_admin');
                return (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
                    {/* Platform Admin Quick-Fill Banner */}
                    <div
                      style={{
                        background: '#faf5ff',
                        border: '1px solid #e9d5ff',
                        borderRadius: 8,
                        padding: '10px 14px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#7c3aed', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                          🛡️ Platform Admin
                        </div>
                        <div style={{ fontSize: '0.825rem', fontWeight: 700, color: '#0f172a', marginTop: 2 }}>
                          rahman.rjy@gmail.com
                        </div>
                        <div style={{ fontSize: '0.725rem', color: '#475569', marginTop: 1 }}>
                          Password: <code style={{ background: '#f3e8ff', padding: '1px 5px', borderRadius: 4, fontWeight: 700, color: '#6b21a8' }}>Rahman@777</code>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-sm"
                        style={{ fontSize: '0.75rem', padding: '5px 10px', whiteSpace: 'nowrap', background: '#7c3aed', color: '#ffffff', border: 'none', borderRadius: 6 }}
                        onClick={() => {
                          setLoginEmail('rahman.rjy@gmail.com');
                          setLoginPassword('Rahman@777');
                          setLoginError('');
                        }}
                      >
                        ⚡ Auto-Fill
                      </button>
                    </div>

                    {/* Tenant Super Admin Quick-Fill Banner */}
                    <div
                      style={{
                        background: '#eff6ff',
                        border: '1px solid #bfdbfe',
                        borderRadius: 8,
                        padding: '10px 14px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#1d4ed8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                          👑 Tenant Super Admin
                        </div>
                        {activeTenantAdmin ? (
                          <>
                            <div style={{ fontSize: '0.825rem', fontWeight: 700, color: '#0f172a', marginTop: 2 }}>
                              {activeTenantAdmin.email}
                            </div>
                            <div style={{ fontSize: '0.725rem', color: '#475569', marginTop: 1 }}>
                              Password: <code style={{ background: '#dbeafe', padding: '1px 5px', borderRadius: 4, fontWeight: 700, color: '#1e40af' }}>{activeTenantAdmin.password}</code>
                            </div>
                          </>
                        ) : (
                          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 2 }}>
                            Created after Platform Admin provisions Tenant.
                          </div>
                        )}
                      </div>
                      {activeTenantAdmin && (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          style={{ fontSize: '0.75rem', padding: '5px 10px', whiteSpace: 'nowrap', borderRadius: 6 }}
                          onClick={() => {
                            setLoginTenantId(activeTenantAdmin.tenantId || 'TNT-001');
                            setLoginEmail(activeTenantAdmin.email);
                            setLoginPassword(activeTenantAdmin.password);
                            setLoginError('');
                          }}
                        >
                          ⚡ Auto-Fill
                        </button>
                      )}
                    </div>
                  </div>
                );
              })()}

              {loginError && (
                <div
                  style={{
                    background: '#fef2f2',
                    border: '1px solid #fecaca',
                    borderRadius: 6,
                    padding: '10px 12px',
                    color: '#b91c1c',
                    fontSize: '0.825rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    marginBottom: 16,
                  }}
                >
                  <AlertCircle size={16} />
                  <span>{loginError}</span>
                </div>
              )}

              <div className="form-group" style={{ marginBottom: 14 }}>
                <label className="form-label" style={{ fontWeight: 600, fontSize: '0.825rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Building2 size={14} color="#64748b" />
                    <span>Tenant ID</span>
                  </span>
                  <span style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 400 }}>
                    (Optional for Platform Admin)
                  </span>
                </label>
                <input
                  type="text"
                  className="form-input"
                  value={loginTenantId}
                  onChange={(e) => setLoginTenantId(e.target.value.toUpperCase().trim())}
                  placeholder="e.g. TNT-001 or custom Tenant ID"
                  style={{ width: '100%', padding: '9px 12px', fontSize: '0.9rem', borderRadius: 6, border: '1px solid #cbd5e1', fontWeight: 600 }}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 14 }}>
                <label className="form-label" style={{ fontWeight: 600, fontSize: '0.825rem', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                  <Mail size={14} color="#64748b" />
                  <span>Email Address or User ID</span>
                </label>
                <input
                  type="text"
                  className="form-input"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="e.g. rahman.rjy@gmail.com or USR-101"
                  required
                  style={{ width: '100%', padding: '9px 12px', fontSize: '0.9rem', borderRadius: 6, border: '1px solid #cbd5e1' }}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <label className="form-label" style={{ fontWeight: 600, fontSize: '0.825rem', display: 'flex', alignItems: 'center', gap: 6, margin: 0 }}>
                    <Lock size={14} color="#64748b" />
                    <span>Password</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    style={{ background: 'transparent', border: 'none', color: '#2563eb', fontSize: '0.75rem', cursor: 'pointer', fontWeight: 600 }}
                  >
                    {showLoginPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                <input
                  type={showLoginPassword ? 'text' : 'password'}
                  className="form-input"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter password"
                  required
                  style={{ width: '100%', padding: '9px 12px', fontSize: '0.9rem', borderRadius: 6, border: '1px solid #cbd5e1' }}
                />
              </div>
            </div>

            <div className="modal-footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, padding: '14px 24px', background: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setIsLoginModalOpen(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary btn-sm"
                style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', fontWeight: 600 }}
              >
                <Key size={14} />
                <span>Sign In</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    )}
  </div>
);
}
