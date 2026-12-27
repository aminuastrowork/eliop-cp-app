import {
  BoardSummary,
  CRMContact,
  Employee,
  NavItem,
  OKRItem,
  Participant,
  ShiftRecord,
  SocialPost,
  TaskItem,
  UserProfile,
  WorkplanItem,
} from '../types/eliop';

export const DEFAULT_USER: UserProfile = {
  initials: 'AM',
  name: 'Aminu Muhammad',
  email: 'aminu@enovatelab.org',
  role: 'Software Developer',
  isAdmin: false,
};

export const NAV_ITEMS: NavItem[] = [
  // Core
  { id: 'dashboard', label: 'Dashboard', section: 'Core', iconName: 'LayoutDashboard' },
  { id: 'attendance', label: 'Attendance', section: 'Core', iconName: 'Clock' },
  { id: 'activity', label: 'Activity', section: 'Core', iconName: 'Activity' },
  { id: 'one_on_ones', label: 'My 1:1s', section: 'Core', iconName: 'MessageSquare' },
  // Execution
  { id: 'okr', label: 'OKR', section: 'Execution', iconName: 'Target' },
  { id: 'board', label: 'Board', section: 'Execution', iconName: 'Kanban' },
  { id: 'workplan', label: 'Workplan', section: 'Execution', iconName: 'GanttChart' },
  { id: 'projects', label: 'Projects', section: 'Execution', iconName: 'FolderKanban' },
  // Growth & Comms
  { id: 'crm', label: 'CRM & Sales', section: 'Growth & Comms', iconName: 'Briefcase' },
  { id: 'social', label: 'Social', section: 'Growth & Comms', iconName: 'Share2' },
  { id: 'participants', label: 'Participants', section: 'Growth & Comms', iconName: 'Users' },
  // Operations
  { id: 'grants', label: 'Grants', section: 'Operations', iconName: 'Award' },
  { id: 'finance', label: 'Finance', section: 'Operations', iconName: 'Landmark' },
  { id: 'invoices', label: 'Invoices', section: 'Operations', iconName: 'FileText' },
  { id: 'receipts', label: 'Receipts', section: 'Operations', iconName: 'Receipt' },
  { id: 'learning', label: 'Learning', section: 'Operations', iconName: 'BookOpen' },
  { id: 'hr', label: 'HR', section: 'Operations', iconName: 'UserCheck' },
  { id: 'assets', label: 'Assets', section: 'Operations', iconName: 'Laptop' },
  { id: 'admin', label: 'Admin', section: 'Operations', iconName: 'Shield' },
];

export const INITIAL_SHIFTS: ShiftRecord[] = [
  {
    id: 'sh-1',
    dateLabel: 'Thu, 24 Dec 2026',
    status: 'Present',
    clockIn: '08:52',
    clockOut: '17:04',
    location: 'Enovate Lab HQ · Kano',
    distanceMeters: 42,
  },
  {
    id: 'sh-2',
    dateLabel: 'Wed, 23 Dec 2026',
    status: 'Late',
    clockIn: '09:18',
    clockOut: '17:12',
    deduction: 4000,
    location: 'Enovate Lab HQ · Kano',
    distanceMeters: 51,
  },
  {
    id: 'sh-3',
    dateLabel: 'Tue, 22 Dec 2026',
    status: 'Present',
    clockIn: '08:47',
    clockOut: '17:00',
    location: 'Enovate Lab HQ · Kano',
    distanceMeters: 38,
  },
  {
    id: 'sh-4',
    dateLabel: 'Mon, 21 Dec 2026',
    status: 'Absent',
    clockIn: '—',
    clockOut: '—',
    location: 'Unexcused Absence',
  },
  {
    id: 'sh-5',
    dateLabel: 'Fri, 18 Dec 2026',
    status: 'Present',
    clockIn: '08:55',
    clockOut: '17:08',
    location: 'Enovate Lab HQ · Kano',
    distanceMeters: 47,
  },
];

export const INITIAL_TASKS: TaskItem[] = [
  {
    id: 't-1',
    title: 'Follow up with Digiplus lead',
    priority: 'High',
    board: 'CRM & Sales',
    dueLabel: 'Today, 2:00 PM',
    completed: false,
    assignee: 'Aminu Muhammad',
  },
  {
    id: 't-2',
    title: 'Complete Q3 2026 OKR review',
    priority: 'High',
    board: 'OKR Manager',
    dueLabel: 'Today, 4:30 PM',
    completed: false,
    assignee: 'Aminu Muhammad',
  },
  {
    id: 't-3',
    title: 'Audit December cohort attendance logs',
    priority: 'Medium',
    board: 'General Tasks Board',
    dueLabel: 'Tomorrow',
    completed: false,
    assignee: 'Aminu Muhammad',
  },
  {
    id: 't-4',
    title: 'Review Kollet AI staging deployment',
    priority: 'Medium',
    board: 'Kollet AI Board',
    dueLabel: 'Dec 28',
    completed: true,
    assignee: 'Aminu Muhammad',
  },
];

export const EMPLOYEES: Employee[] = [
  {
    id: 'emp-1',
    initials: 'AI',
    name: 'Ahmed Idris',
    position: 'Founder & Executive Director',
    department: 'Executive',
    email: 'ahmed@enovatelab.org',
    phone: '+234 803 412 8890',
    location: 'Enovate Lab HQ · Kano',
    joinDate: '12 Jan 2019',
    monthlySalary: 650000,
    deductions: 0,
    status: 'Active',
    isAdmin: true,
    attendanceMatrix: ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
    missingDocs: [],
  },
  {
    id: 'emp-2',
    initials: 'AM',
    name: 'Aminu Muhammad',
    position: 'Software Developer',
    department: 'Engineering',
    email: 'aminu@enovatelab.org',
    phone: '+234 806 239 1142',
    location: 'Enovate Lab HQ · Kano',
    joinDate: '03 Mar 2024',
    monthlySalary: 320000,
    deductions: 4000,
    status: 'Active',
    attendanceMatrix: ['P', 'L', 'P', 'A', 'P', 'P', 'P', 'P', 'L', 'P'],
    missingDocs: ['NDA'],
  },
  {
    id: 'emp-3',
    initials: 'FZ',
    name: 'Fatima Zakari',
    position: 'Programs & Community Lead',
    department: 'Programs',
    email: 'fatima@enovatelab.org',
    phone: '+234 809 551 0043',
    location: 'Enovate Lab HQ · Kano',
    joinDate: '15 Jun 2021',
    monthlySalary: 380000,
    deductions: 0,
    status: 'Active',
    attendanceMatrix: ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
    missingDocs: [],
  },
  {
    id: 'emp-4',
    initials: 'IB',
    name: 'Ibrahim Bello',
    position: 'Finance & Grants Officer',
    department: 'Operations',
    email: 'ibrahim@enovatelab.org',
    phone: '+234 802 778 3319',
    location: 'Enovate Lab HQ · Kano',
    joinDate: '01 Sep 2022',
    monthlySalary: 340000,
    deductions: 8000,
    status: 'Active',
    attendanceMatrix: ['L', 'P', 'P', 'L', 'P', 'P', 'I', 'P', 'P', 'P'],
    missingDocs: ['ID Copy'],
  },
  {
    id: 'emp-5',
    initials: 'HS',
    name: 'Halima Sani',
    position: 'Growth & Partnerships Associate',
    department: 'Growth',
    email: 'halima@enovatelab.org',
    phone: '+234 814 902 6711',
    location: 'Enovate Lab HQ · Kano',
    joinDate: '10 Feb 2023',
    monthlySalary: 290000,
    deductions: 4000,
    status: 'On Leave',
    attendanceMatrix: ['P', 'P', 'L', 'P', 'P', 'A', 'P', 'P', 'P', 'P'],
    missingDocs: ['Contract', 'Offer Letter'],
  },
  {
    id: 'emp-6',
    initials: 'YM',
    name: 'Yusuf Musa',
    position: 'Product Designer',
    department: 'Design',
    email: 'yusuf@enovatelab.org',
    phone: '+234 703 884 2210',
    location: 'Enovate Lab HQ · Kano',
    joinDate: '20 Nov 2023',
    monthlySalary: 310000,
    deductions: 0,
    status: 'Active',
    attendanceMatrix: ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P', 'P', 'I'],
    missingDocs: ['ID Copy'],
  },
  {
    id: 'emp-7',
    initials: 'PA',
    name: 'Peter Adeyemi',
    position: 'Operations Coordinator',
    department: 'Operations',
    email: 'peter@enovatelab.org',
    phone: '+234 805 330 9912',
    location: 'Enovate Lab HQ · Kano',
    joinDate: '14 Apr 2024',
    monthlySalary: 280000,
    deductions: 0,
    status: 'Active',
    attendanceMatrix: ['P', 'P', 'P', 'L', 'P', 'P', 'P', 'P', 'P', 'P'],
    missingDocs: [],
  },
];

export const KUDOS_FEED = [
  {
    id: 'k-1',
    from: 'Ahmed Idris',
    to: 'Fatima Zakari',
    message: 'Outstanding coordination on the Northern Innovation Cohort graduation — 140 founders attended.',
    timeAgo: '2 hours ago',
    badge: 'Leadership',
  },
  {
    id: 'k-2',
    from: 'Fatima Zakari',
    to: 'Aminu Muhammad',
    message: 'Thank you for shipping the ELIOP attendance geo-fence prototype cleanly ahead of schedule.',
    timeAgo: 'Yesterday',
    badge: 'Execution',
  },
  {
    id: 'k-3',
    from: 'Ibrahim Bello',
    to: 'Halima Sani',
    message: 'Great work closing the Digiplus partner proposal before the Q4 freeze.',
    timeAgo: '3 days ago',
    badge: 'Partnership',
  },
];

export const OKRS: OKRItem[] = [
  {
    id: 'okr-1',
    objective: 'Launch ELIOP v2 across all Enovate Lab departments',
    owner: 'Aminu Muhammad',
    quarter: 'Q3 2026',
    status: 'On Track',
    progress: 72,
    keyResults: [
      { title: 'Deploy geo-fenced attendance on Web, iOS & Android', progress: 90 },
      { title: 'Migrate 12 staff records to unified HR matrix', progress: 75 },
      { title: 'Achieve <200ms API response across core modules', progress: 51 },
    ],
  },
  {
    id: 'okr-2',
    objective: 'Grow Kano Startup Incubator cohorts to 850+ active participants',
    owner: 'Fatima Zakari',
    quarter: 'Q3 2026',
    status: 'On Track',
    progress: 64,
    keyResults: [
      { title: 'Onboard 809 verified founders into portal', progress: 95 },
      { title: 'Complete 48 mentor 1:1 sessions', progress: 52 },
      { title: 'Maintain 85% weekly attendance rate', progress: 45 },
    ],
  },
  {
    id: 'okr-3',
    objective: 'Close ₦25M in enterprise & grant partnerships for 2026',
    owner: 'Halima Sani',
    quarter: 'Q3 2026',
    status: 'Overdue',
    progress: 41,
    keyResults: [
      { title: 'Submit 6 institutional grant applications', progress: 67 },
      { title: 'Convert 4 enterprise training retainers', progress: 25 },
      { title: 'Publish Q3 Impact & Transparency Report', progress: 31 },
    ],
  },
];

export const BOARDS: BoardSummary[] = [
  {
    id: 'b-1',
    title: 'General Tasks Board',
    accentColor: '#072247',
    description: 'Daily operations, office logistics, and cross-team requests.',
    columns: [
      {
        title: 'To Do',
        items: [
          { id: 'c-1', title: 'Audit December cohort attendance logs', tag: 'Ops', assignee: 'AM' },
          { id: 'c-2', title: 'Prepare Kano HQ generator maintenance log', tag: 'Facility', assignee: 'IB' },
        ],
      },
      {
        title: 'In Progress',
        items: [
          { id: 'c-3', title: 'Update staff onboarding checklist', tag: 'HR', assignee: 'FZ' },
        ],
      },
      {
        title: 'Done',
        items: [
          { id: 'c-4', title: 'Renew office fiber internet SLA', tag: 'IT', assignee: 'AM' },
        ],
      },
    ],
  },
  {
    id: 'b-2',
    title: 'Live Procurement',
    accentColor: '#10b981',
    description: 'Active vendor quotes, hardware orders, and approvals.',
    columns: [
      {
        title: 'Requested',
        items: [
          { id: 'c-5', title: '3x MacBook Pro M4 for engineering', tag: 'Hardware', assignee: 'AM' },
        ],
      },
      {
        title: 'Approved',
        items: [
          { id: 'c-6', title: 'Solar inverter battery replacement', tag: 'Power', assignee: 'IB' },
        ],
      },
    ],
  },
  {
    id: 'b-3',
    title: 'Tenders & Grants',
    accentColor: '#f59e0b',
    description: 'Donor proposals, compliance docs, and submission deadlines.',
    columns: [
      {
        title: 'Drafting',
        items: [
          { id: 'c-7', title: 'Northern Youth Digital Skills Grant 2027', tag: 'Grant', assignee: 'HS' },
        ],
      },
      {
        title: 'Submitted',
        items: [
          { id: 'c-8', title: 'NITDA Innovation Hub Support Fund', tag: 'Tender', assignee: 'AI' },
        ],
      },
    ],
  },
  {
    id: 'b-4',
    title: 'Kollet AI Board',
    accentColor: '#6366f1',
    description: 'Product sprints, model evaluations, and release milestones.',
    columns: [
      {
        title: 'Sprint Backlog',
        items: [
          { id: 'c-9', title: 'Receipt OCR accuracy benchmark', tag: 'AI', assignee: 'AM' },
        ],
      },
      {
        title: 'Review',
        items: [
          { id: 'c-10', title: 'Staging API rate-limit middleware', tag: 'Backend', assignee: 'AM' },
        ],
      },
    ],
  },
];

export const WORKPLAN_ITEMS: WorkplanItem[] = [
  { id: 'w-1', program: 'ELIOP Platform Rollout', owner: 'Aminu M.', color: '#072247', startMonth: 0, endMonth: 8, status: 'In Progress' },
  { id: 'w-2', program: 'Kano Founders Cohort IV', owner: 'Fatima Z.', color: '#10b981', startMonth: 1, endMonth: 6, status: 'Completed' },
  { id: 'w-3', program: 'Kollet AI Beta Launch', owner: 'Aminu M.', color: '#4f46e5', startMonth: 4, endMonth: 11, status: 'In Progress' },
  { id: 'w-4', program: 'Women in Tech Fellowship', owner: 'Halima S.', color: '#f59e0b', startMonth: 5, endMonth: 10, status: 'In Progress' },
  { id: 'w-5', program: 'Annual Impact Audit & Summit', owner: 'Ahmed I.', color: '#ef4444', startMonth: 9, endMonth: 11, status: 'Planned' },
];

export const CRM_CONTACTS: CRMContact[] = [
  {
    id: 'crm-1',
    name: 'Sadiq Abdullahi',
    organization: 'Digiplus Technologies',
    role: 'Head of Digital',
    email: 'sadiq@digiplus.ng',
    phone: '+234 803 111 4500',
    stage: 'Negotiation',
    valueNgn: 4500000,
  },
  {
    id: 'crm-2',
    name: 'Aisha Garba',
    organization: 'Kano State Tech Trust',
    role: 'Program Director',
    email: 'aisha@kanotechtrust.org',
    phone: '+234 809 224 9100',
    stage: 'Proposal',
    valueNgn: 8200000,
  },
  {
    id: 'crm-3',
    name: 'Chinedu Okafor',
    organization: 'Paystack Partners',
    role: 'Ecosystem Lead',
    email: 'chinedu@paystack.com',
    phone: '+234 805 789 3321',
    stage: 'Won',
    valueNgn: 3000000,
  },
  {
    id: 'crm-4',
    name: 'Zainab Lawal',
    organization: 'Arewa AgriVentures',
    role: 'COO',
    email: 'zainab@arewaagri.ng',
    phone: '+234 812 640 7788',
    stage: 'Qualified',
    valueNgn: 2100000,
  },
];

export const PARTICIPANTS: Participant[] = [
  { id: 'p-1', code: 'ENV-00815', name: 'Kabiru Danjuma', email: 'kabiru.d@gmail.com', program: 'Founders Cohort IV', type: 'Founder', experienceLevel: 'Growth', status: 'Active' },
  { id: 'p-2', code: 'ENV-00814', name: 'Maryam Usman', email: 'maryam.usman@outlook.com', program: 'Women in Tech', type: 'Fellow', experienceLevel: 'Early', status: 'Active' },
  { id: 'p-3', code: 'ENV-00813', name: 'Tunde Bakare', email: 'tunde.b@yahoo.com', program: 'Product Engineering', type: 'Trainee', experienceLevel: 'Alumni', status: 'Graduated' },
  { id: 'p-4', code: 'ENV-00812', name: 'Amina Suleiman', email: 'amina.s@enovate.ng', program: 'Founders Cohort IV', type: 'Founder', experienceLevel: 'Growth', status: 'Active' },
  { id: 'p-5', code: 'ENV-00811', name: 'Musa Aliyu', email: 'musa.aliyu@gmail.com', program: 'Data & AI Track', type: 'Trainee', experienceLevel: 'Early', status: 'Pending' },
  { id: 'p-6', code: 'ENV-00810', name: 'Hauwa Ibrahim', email: 'hauwa.i@gmail.com', program: 'Women in Tech', type: 'Fellow', experienceLevel: 'Early', status: 'Active' },
];

export const INITIAL_SOCIAL_POSTS: SocialPost[] = [
  { id: 'sp-1', day: 3, platform: 'LinkedIn', title: 'Kano Founders Demo Day Recap', status: 'Published' },
  { id: 'sp-2', day: 9, platform: 'X', title: 'Kollet AI Beta Waitlist Open', status: 'Published' },
  { id: 'sp-3', day: 15, platform: 'Instagram', title: 'Behind the Scenes at Enovate HQ', status: 'Published' },
  { id: 'sp-4', day: 25, platform: 'LinkedIn', title: 'Year-End Innovation Highlights', status: 'Scheduled' },
  { id: 'sp-5', day: 29, platform: 'X', title: '2027 Cohort Applications Teaser', status: 'Draft' },
];
