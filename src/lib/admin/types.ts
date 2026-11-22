export interface ISystemStats {
  books: number;
  patrons: number;
  totalLoans: number;
  activeLoans: number;
  returnedLoans: number;
  overdueLoans: number;
  attendanceCount: number;
  cohortsCount: number;
  articlesCount: number;
  staffCount: number;
  pendingRequisitions: number;
  openTasks: number;
  upcomingEvents: number;
}

export interface IBroadcastBannerDTO {
  message: string;
  severity: 'info' | 'warning' | 'error' | 'success';
  isActive: boolean;
  link?: string;
  pushToDesktop?: boolean;
  updatedAt?: string | null;
  updatedBy?: string;
}

export interface ISystemSettingsDTO {
  emergencyCirculationLock: boolean;
  circulationLockReason: string;
  lockedBy: string;
  lockedAt?: string | null;
  overdueGraceDays: number;
  allowMultipleLoansOverride: boolean;
  maintenanceMode: boolean;
  announcementBanner: string;
  broadcastBanner?: IBroadcastBannerDTO;
  lastPromotionYear?: number;
  lastPromotionDate?: string | null;
  externalAttendanceApiKey?: string;
  externalAttendanceAttributedStaff?: string;
  externalAttendanceKeyGeneratedAt?: string | null;
  externalAttendanceKeyRevokedAt?: string | null;
  allowMobileWebAccess: boolean;
  updatedAt: string;
}

export type PatronOverrideAction =
  | 'clear_borrow_lock'
  | 'waive_overdues'
  | 'grant_loan_override'
  | 'force_return'
  | 'force_checkout'
  | 'toggle_active_status'
  | 'update_profile'
  | 'adjust_points'
  | 'delete_loan'
  | 'edit_loan'
  | 'add_attendance'
  | 'delete_attendance'
  | 'edit_competition'
  | 'delete_competition'
  | 'edit_summary'
  | 'delete_summary'
  | 'delete_patron';

export interface IPatronOverrideRequest {
  patronBarcode: string;
  action: PatronOverrideAction;
  reason: string;
  loanId?: string;
  monographBarcode?: string;
  attendanceId?: string;
  competitionId?: string;
  summaryId?: string;
  updates?: Record<string, unknown>;
  newEntry?: Record<string, unknown>;
  pointsDelta?: number;
}

export interface IRequisitionReviewRequest {
  status: 'pending' | 'approved' | 'rejected' | 'done' | 'received';
  comment?: string;
  price?: number;
}

export interface IRequisitionItemDTO {
  id: string;
  item: string;
  description?: string;
  rationale: string;
  quantity: number;
  price?: number;
  estimatedCost?: number;
  status: 'pending' | 'approved' | 'rejected' | 'done' | 'received';
  createdBy: string;
  comments: Array<{
    comment: string;
    commenter: string;
    targetUser: string;
    read: boolean;
    createdAt?: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface ITaskCommentDTO {
  id: string;
  commenter: {
    name: string;
    username: string;
    role?: string;
  };
  commentDate: string;
  commentText: string;
}

export interface ITaskItemDTO {
  id: string;
  title: string;
  description?: string;
  dueDate?: string | null;
  assignedBy: { name: string; username: string };
  assignedTo: { name: string; username: string };
  targetGroup?: string;
  isSelfAssigned?: boolean;
  isPrivate?: boolean;
  archivedAt?: string | null;
  inProgressAt?: string | null;
  status: 'todo' | 'inProgress' | 'completed' | 'archived';
  priority: 'low' | 'medium' | 'high';
  comments?: ITaskCommentDTO[];
  commentsCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface IEventItemDTO {
  id: string;
  eventName: string;
  title?: string;
  attendee?: string;
  eventDate: string;
  academicYear?: number;
  category?: 'assembly' | 'workshop' | 'competition' | 'holiday' | 'meeting' | 'general';
  eventDetail?: string;
  description?: string;
  location?: string;
  targetAudience?: string;
  arrivalTime?: string;
  participants?: string;
  focalPerson?: string;
  remarks?: string;
  alertsSent?: {
    oneMonth?: boolean;
    twoWeeks?: boolean;
    oneWeek?: boolean;
  };
  createdAt: string;
  updatedAt?: string;
}

export interface IAuditLogItemDTO {
  id: string;
  action: string;
  performedBy: string;
  performedByRole: string;
  targetEntity: string;
  targetId?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
  createdAt: string;
}
