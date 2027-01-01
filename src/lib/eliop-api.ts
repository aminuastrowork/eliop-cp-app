import { supabase, isSupabaseConfigured } from './supabase';
import {
  AttendanceExceptionItem,
  BoardSummary,
  CRMContact,
  Employee,
  HRAnnouncementItem,
  HRDocumentItem,
  LeaveRequestItem,
  OKRItem,
  Participant,
  WorkplanItem,
} from '../types/eliop';

const db = supabase as any;

export interface LiveProfileRow {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  role: string | null;
  job_title: string | null;
  phone: string | null;
  organization_id: string | null;
  is_active: boolean | null;
}

export async function fetchLiveProfile(userId: string): Promise<LiveProfileRow | null> {
  if (!isSupabaseConfigured) return null;
  const { data, error } = await db
    .from('profiles')
    .select('id, full_name, avatar_url, role, job_title, phone, organization_id, is_active')
    .eq('id', userId)
    .maybeSingle();
  if (error) return null;
  return data as LiveProfileRow | null;
}

export async function fetchLiveOfficeLocation(orgId: string) {
  if (!isSupabaseConfigured || !orgId) return null;
  const { data, error } = await db
    .from('hr_office_locations')
    .select('id, latitude, longitude, radius_meters')
    .eq('organization_id', orgId)
    .eq('is_active', true)
    .maybeSingle();
  if (error) return null;
  return data as { id: string; latitude: number; longitude: number; radius_meters: number } | null;
}

export async function setLiveOfficeLocation(
  latitude: number,
  longitude: number,
  radiusMeters: number
) {
  if (!isSupabaseConfigured) return null;
  const { data, error } = await db.rpc('set_office_location', {
    p_latitude: latitude,
    p_longitude: longitude,
    p_accuracy_m: 15,
    p_radius_meters: radiusMeters,
  });
  if (error) throw error;
  return data;
}

export async function liveAttendancePunch(params: {
  action: 'in' | 'out';
  lat: number | null;
  lng: number | null;
  deviceToken: string;
}) {
  if (!isSupabaseConfigured) return null;
  const { data, error } = await db.rpc('attendance_punch', {
    p_action: params.action,
    p_lat: params.lat,
    p_lng: params.lng,
    p_accuracy_m: 20,
    p_device_token: params.deviceToken,
    p_outside_reason: null,
    p_outside_note: null,
  });
  if (error) throw error;
  return data;
}

export async function fetchLiveStaff(): Promise<Employee[] | null> {
  if (!isSupabaseConfigured) return null;
  const { data, error } = await db
    .from('profiles')
    .select('id, full_name, role, job_title, phone, avatar_url, is_active, created_at')
    .order('full_name', { ascending: true })
    .limit(50);
  if (error || !Array.isArray(data) || data.length === 0) return null;

  return data.map((row: any, idx: number) => {
    const name = row.full_name || 'Team Member';
    const parts = name.trim().split(/\s+/);
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
        : name.slice(0, 2).toUpperCase();
    const roleStr = String(row.role || 'contributor');
    const isAdmin = ['super_admin', 'admin', 'hr', 'executive'].some((r) =>
      roleStr.toLowerCase().includes(r)
    );
    return {
      id: row.id || `live-emp-${idx}`,
      initials,
      name,
      position: row.job_title || roleStr.replace(/_/g, ' '),
      department: isAdmin ? 'Operations' : 'General',
      email: `${name.toLowerCase().replace(/\s+/g, '.')}@enovatelab.org`,
      phone: row.phone || '+234 800 000 0000',
      location: 'Enovate Lab HQ · Kano',
      joinDate: row.created_at ? new Date(row.created_at).toLocaleDateString('en-GB') : '2026',
      monthlySalary: 320000,
      deductions: 0,
      status: row.is_active === false ? 'On Leave' : 'Active',
      isAdmin,
      attendanceMatrix: ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
      missingDocs: [],
    };
  });
}

export async function fetchLiveOKRs(): Promise<OKRItem[] | null> {
  if (!isSupabaseConfigured) return null;
  const { data: objs, error } = await db
    .from('objectives')
    .select('id, title, status, overall_progress, key_results(title, progress_pct)')
    .eq('is_deleted', false)
    .limit(20);
  if (error || !Array.isArray(objs) || objs.length === 0) return null;

  return objs.map((o: any) => ({
    id: o.id,
    objective: o.title || 'Untitled Objective',
    owner: 'Enovate Lab',
    quarter: '2026',
    status:
      o.status === 'overdue' || o.status === 'behind'
        ? 'Overdue'
        : o.status === 'at_risk'
        ? 'At Risk'
        : 'On Track',
    progress: typeof o.overall_progress === 'number' ? Math.round(o.overall_progress) : 0,
    keyResults: Array.isArray(o.key_results)
      ? o.key_results.map((kr: any) => ({
          title: kr.title || 'Key Result',
          progress: typeof kr.progress_pct === 'number' ? Math.round(kr.progress_pct) : 0,
        }))
      : [],
  }));
}

export async function fetchLiveBoards(): Promise<BoardSummary[] | null> {
  if (!isSupabaseConfigured) return null;
  const { data: boards, error } = await db
    .from('boards')
    .select('id, name, color, description, board_columns(id, name, cards(id, title))')
    .eq('is_deleted', false)
    .limit(10);
  if (error || !Array.isArray(boards) || boards.length === 0) return null;

  const accents = ['#072247', '#10b981', '#f59e0b', '#6366f1'];
  return boards.map((b: any, i: number) => ({
    id: b.id,
    title: b.name || 'Board',
    accentColor: b.color || accents[i % accents.length],
    description: b.description || 'Operations workspace board',
    columns: Array.isArray(b.board_columns)
      ? b.board_columns.map((col: any) => ({
          title: col.name || 'Column',
          items: Array.isArray(col.cards)
            ? col.cards.slice(0, 10).map((c: any) => ({
                id: c.id,
                title: c.title || 'Card',
                tag: 'Live',
                assignee: 'EL',
              }))
            : [],
        }))
      : [],
  }));
}

export async function fetchLiveCRM(): Promise<CRMContact[] | null> {
  if (!isSupabaseConfigured) return null;
  const { data, error } = await db
    .from('contacts')
    .select('id, full_name, job_title, email, phone, lead_status')
    .eq('is_deleted', false)
    .limit(20);
  if (error || !Array.isArray(data) || data.length === 0) return null;

  return data.map((c: any) => ({
    id: c.id,
    name: c.full_name || 'Contact',
    organization: c.lead_status ? String(c.lead_status).toUpperCase() : 'Enovate Partner',
    role: c.job_title || 'Lead',
    email: c.email || '—',
    phone: c.phone || '—',
    stage: 'Qualified',
    valueNgn: 2500000,
  }));
}

export async function fetchLiveParticipants(): Promise<{
  items: Participant[];
  totalCount: number;
} | null> {
  if (!isSupabaseConfigured) return null;
  const { data, count, error } = await db
    .from('participants')
    .select('*', { count: 'exact' })
    .is('deleted_at', null)
    .limit(30);
  if (error || !Array.isArray(data) || data.length === 0) return null;

  return {
    totalCount: count ?? data.length,
    items: data.map((p: any) => ({
      id: p.id,
      code: p.participant_code || 'ENV-00000',
      name: p.full_name || p.email || 'Participant',
      email: p.email || '—',
      program: 'Enovate Cohort',
      type:
        p.participant_type === 'fellow'
          ? 'Fellow'
          : p.participant_type === 'trainee'
          ? 'Trainee'
          : 'Founder',
      experienceLevel:
        p.experience_level === 'alumni'
          ? 'Alumni'
          : p.experience_level === 'growth'
          ? 'Growth'
          : 'Early',
      status:
        p.status === 'graduated'
          ? 'Graduated'
          : p.status === 'pending'
          ? 'Pending'
          : 'Active',
    })),
  };
}

export async function fetchLiveWorkplan(): Promise<WorkplanItem[] | null> {
  if (!isSupabaseConfigured) return null;
  const { data, error } = await db
    .from('workplan_items')
    .select('id, name, status, item_type')
    .eq('is_deleted', false)
    .limit(20);
  if (error || !Array.isArray(data) || data.length === 0) return null;

  const colors = ['#072247', '#10b981', '#4f46e5', '#f59e0b', '#ef4444'];
  return data.map((w: any, i: number) => ({
    id: w.id,
    program: w.name || 'Workplan Item',
    owner: w.item_type || 'Enovate Team',
    color: colors[i % colors.length],
    startMonth: 0,
    endMonth: 5,
    status:
      w.status === 'completed'
        ? 'Completed'
        : w.status === 'planned'
        ? 'Planned'
        : 'In Progress',
  }));
}

export async function fetchLiveLeaveRequests(orgId?: string | null): Promise<LeaveRequestItem[] | null> {
  if (!isSupabaseConfigured) return null;
  let q = db
    .from('hr_leave_requests')
    .select('id, kind, start_date, end_date, reason, status, review_notes, profiles!hr_leave_requests_user_id_fkey(full_name)')
    .order('created_at', { ascending: false })
    .limit(30);
  if (orgId) q = q.eq('organization_id', orgId);
  const { data, error } = await q;
  if (error || !Array.isArray(data)) return null;

  return data.map((r: any) => ({
    id: r.id,
    employeeName: r.profiles?.full_name || 'Staff Member',
    kind: r.kind || 'Leave',
    startDate: r.start_date || '',
    endDate: r.end_date || '',
    reason: r.reason || 'No reason provided',
    status: r.status || 'pending',
    reviewNotes: r.review_notes ?? null,
  }));
}

export async function reviewLiveLeaveRequest(
  requestId: string,
  action: 'approve' | 'reject',
  reason?: string
) {
  if (!isSupabaseConfigured) return null;
  const trimmed = (reason ?? '').trim();
  if (action === 'reject' && !trimmed) {
    throw new Error('A decline reason is required.');
  }
  const { data, error } = await db.rpc('review_leave_request', {
    p_request_id: requestId,
    p_action: action,
    p_notes: trimmed || null,
    p_emergency: false,
  });
  if (error) throw error;
  return data;
}

export async function fetchLiveAttendanceExceptions(
  orgId?: string | null
): Promise<AttendanceExceptionItem[] | null> {
  if (!isSupabaseConfigured) return null;
  let q = db
    .from('hr_attendance_exceptions')
    .select('id, attendance_date, kind, reason, status, review_notes, profiles!hr_attendance_exceptions_user_id_fkey(full_name)')
    .order('created_at', { ascending: false })
    .limit(30);
  if (orgId) q = q.eq('organization_id', orgId);
  const { data, error } = await q;
  if (error || !Array.isArray(data)) return null;

  return data.map((r: any) => ({
    id: r.id,
    employeeName: r.profiles?.full_name || 'Staff Member',
    attendanceDate: r.attendance_date || '',
    kind: r.kind || 'errand',
    reason: r.reason || 'Away clock-in',
    status: r.status || 'pending',
    reviewNotes: r.review_notes ?? null,
  }));
}

export async function reviewLiveAttendanceException(
  exceptionId: string,
  action: 'approve' | 'reject',
  reason?: string
) {
  if (!isSupabaseConfigured) return null;
  const trimmed = (reason ?? '').trim();
  if (action === 'reject' && !trimmed) {
    throw new Error('A decline reason is required.');
  }
  const { data, error } = await db.rpc('review_attendance_exception', {
    p_exception_id: exceptionId,
    p_action: action,
    p_notes: trimmed || null,
  });
  if (error) throw error;
  return data;
}

export async function fetchLiveHRDocuments(orgId?: string | null): Promise<HRDocumentItem[] | null> {
  if (!isSupabaseConfigured) return null;
  let q = db
    .from('hr_documents')
    .select('id, title, document_type, file_name, uploaded_at, profiles!hr_documents_user_id_fkey(full_name)')
    .eq('is_active', true)
    .order('uploaded_at', { ascending: false })
    .limit(40);
  if (orgId) q = q.eq('organization_id', orgId);
  const { data, error } = await q;
  if (error || !Array.isArray(data)) return null;

  return data.map((d: any) => ({
    id: d.id,
    title: d.title || d.file_name || 'Document',
    documentType: d.document_type || 'HR Document',
    fileName: d.file_name || '',
    employeeName: d.profiles?.full_name || 'Staff Member',
    uploadedAt: d.uploaded_at ? new Date(d.uploaded_at).toLocaleDateString('en-GB') : '',
  }));
}

export async function fetchLiveHRAnnouncements(
  orgId?: string | null
): Promise<HRAnnouncementItem[] | null> {
  if (!isSupabaseConfigured) return null;
  let q = db
    .from('hr_announcements')
    .select('id, title, body, priority, pinned, is_published, created_at')
    .eq('is_published', true)
    .order('pinned', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(30);
  if (orgId) q = q.eq('organization_id', orgId);
  const { data, error } = await q;
  if (error || !Array.isArray(data)) return null;

  return data.map((a: any) => ({
    id: a.id,
    title: a.title || 'Announcement',
    body: a.body || '',
    priority: a.priority || 'normal',
    pinned: Boolean(a.pinned),
    isPublished: Boolean(a.is_published),
    createdAt: a.created_at ? new Date(a.created_at).toLocaleDateString('en-GB') : '',
  }));
}
