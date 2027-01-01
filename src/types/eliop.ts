export type ModuleId =
  | 'dashboard'
  | 'attendance'
  | 'activity'
  | 'one_on_ones'
  | 'okr'
  | 'board'
  | 'workplan'
  | 'projects'
  | 'crm'
  | 'social'
  | 'participants'
  | 'grants'
  | 'finance'
  | 'invoices'
  | 'receipts'
  | 'learning'
  | 'hr'
  | 'assets'
  | 'admin';

export type NavSection = 'Core' | 'Execution' | 'Growth & Comms' | 'Operations';

export interface NavItem {
  id: ModuleId;
  label: string;
  section: NavSection;
  iconName: string;
}

export interface UserProfile {
  initials: string;
  name: string;
  email: string;
  role: string;
  isAdmin: boolean;
  avatarUri?: string | null;
}

export interface HQSettings {
  name: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  lateDeductionNgn: number;
  officeHoursLabel: string;
}

export interface DeviceResetRequest {
  id: string;
  employeeName: string;
  employeeEmail: string;
  currentDevice: string;
  requestedDevice: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  requestedAt: string;
}

export type AttendanceStatus = 'Present' | 'Late' | 'Absent' | 'Incomplete';

export interface ShiftRecord {
  id: string;
  dateLabel: string;
  status: AttendanceStatus;
  clockIn: string;
  clockOut?: string;
  deduction?: number;
  location: string;
  distanceMeters?: number;
}

export interface GeoCheckResult {
  status: 'within_range' | 'out_of_range' | 'permission_denied' | 'error';
  distanceMeters?: number;
  latitude?: number;
  longitude?: number;
  message: string;
  estimatedLateDeduction: number;
  isLate: boolean;
}

export interface TaskItem {
  id: string;
  title: string;
  priority: 'High' | 'Medium' | 'Low';
  board: string;
  dueLabel: string;
  completed: boolean;
  assignee: string;
}

export interface Employee {
  id: string;
  initials: string;
  name: string;
  position: string;
  department: string;
  email: string;
  phone: string;
  location: string;
  joinDate: string;
  monthlySalary: number;
  deductions: number;
  status: 'Active' | 'On Leave' | 'Remote';
  isAdmin?: boolean;
  attendanceMatrix: ('P' | 'L' | 'A' | 'I')[];
  missingDocs: string[];
}

export interface OKRItem {
  id: string;
  objective: string;
  owner: string;
  quarter: string;
  status: 'On Track' | 'Overdue' | 'At Risk';
  progress: number;
  keyResults: { title: string; progress: number }[];
}

export interface BoardSummary {
  id: string;
  title: string;
  accentColor: string;
  description: string;
  columns: {
    title: string;
    items: { id: string; title: string; tag: string; assignee: string }[];
  }[];
}

export interface WorkplanItem {
  id: string;
  program: string;
  owner: string;
  color: string;
  startMonth: number; // 0 = Jan, 11 = Dec
  endMonth: number;
  status: 'In Progress' | 'Completed' | 'Planned';
}

export interface Participant {
  id: string;
  code: string;
  name: string;
  email: string;
  program: string;
  type: 'Founder' | 'Fellow' | 'Trainee';
  experienceLevel: 'Early' | 'Growth' | 'Alumni';
  status: 'Active' | 'Graduated' | 'Pending';
}

export interface CRMContact {
  id: string;
  name: string;
  organization: string;
  role: string;
  email: string;
  phone: string;
  stage: 'Lead' | 'Qualified' | 'Proposal' | 'Negotiation' | 'Won';
  valueNgn: number;
}

export interface SocialPost {
  id: string;
  day: number; // Day in Dec 2026
  platform: 'LinkedIn' | 'X' | 'Instagram';
  title: string;
  status: 'Scheduled' | 'Published' | 'Draft';
}

export interface LeaveRequestItem {
  id: string;
  employeeName: string;
  kind: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  reviewNotes?: string | null;
}

export interface AttendanceExceptionItem {
  id: string;
  employeeName: string;
  attendanceDate: string;
  kind: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewNotes?: string | null;
}

export interface HRDocumentItem {
  id: string;
  title: string;
  documentType: string;
  fileName: string;
  employeeName: string;
  uploadedAt: string;
}

export interface HRAnnouncementItem {
  id: string;
  title: string;
  body: string;
  priority: string;
  pinned: boolean;
  isPublished: boolean;
  createdAt: string;
}
