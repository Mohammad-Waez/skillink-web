/** Types derived from the Skillink Postman collection (saved example responses). */

export type Role = 'USER' | 'COMPANY' | 'ADMIN';
export type SessionPreference = 'ONLINE' | 'IN_PERSON' | 'BOTH';
export type SessionType = 'ONLINE' | 'IN_PERSON';
/** Every offer is a SERVICE (delivered with a file) or a LESSON (held at a set date and time). */
export type OfferType = 'SERVICE' | 'LESSON';
export type SkillKind = 'OFFER' | 'WANT';

export interface Envelope<T> {
  success: true;
  data: T;
}

export interface ErrorEnvelope {
  success: false;
  statusCode: number;
  error: string;
  message: string | string[];
  path: string;
  timestamp: string;
}

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T> {
  items: T[];
  meta: PageMeta;
}

export interface PageParams {
  page?: number;
  limit?: number;
}

/* ---------- Auth ---------- */

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface Account {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: Role;
  isActive: boolean;
  hoursBalance: number;
  hoursReserved: number;
  hoursAvailable: number;
  sessionPreference: SessionPreference;
  location: string | null;
  avatarUrl: string | null;
  untilPremium: string | null;
  companyId: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResult extends TokenPair {
  user: Account;
}

export interface RegisterUserBody {
  name: string;
  email: string;
  phone: string;
  password: string;
  sessionPreference: SessionPreference;
}

export interface RegisterCompanyBody {
  companyName: string;
  email: string;
  phone: string;
  password: string;
}

export interface RegisterCompanyResult {
  user: Account;
  message: string;
}

/* ---------- Profile, skills, categories ---------- */

export interface Badges {
  verified: boolean;
  trusted: boolean;
  expert: boolean;
  progress: {
    completedAsProvider: number;
    hoursEarned: number;
    providerRatingAverage: number | null;
  };
}

export interface CategoryRef {
  id: number;
  name: string;
}

export interface Category extends CategoryRef {
  isHidden: boolean;
  createdAt: string;
}

export interface Skill {
  id: number;
  userId: number;
  categoryId: number;
  kind: SkillKind;
  description: string;
  isPrimary: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  category: CategoryRef;
}

export interface MyProfile extends Account {
  company: { id: number; name: string } | null;
  badges: Badges;
  isPremium: boolean;
  profileComplete: boolean;
  skills: Skill[];
}

export interface UpdateProfileBody {
  name?: string;
  sessionPreference?: SessionPreference;
  location?: string;
}

export interface PublicSkill {
  id: number;
  kind: SkillKind;
  description: string;
  isPrimary: boolean;
  category: CategoryRef;
}

export interface PublicProfile {
  id: number;
  name: string;
  avatarUrl: string | null;
  sessionPreference: SessionPreference;
  location: string | null;
  createdAt: string;
  skills: PublicSkill[];
  isVerified: boolean;
  badges: Badges;
  ratingAverage: number | null;
  ratingCount: number;
}

export interface CreateSkillBody {
  categoryId: number;
  kind: SkillKind;
  description: string;
}

export interface UpdateSkillBody {
  categoryId?: number;
  description?: string;
}

/* ---------- Matching ---------- */

/** One of a person's skills that matched the search. The first is the one shown at the top level. */
export interface MatchedSkill {
  skillId: number;
  description: string;
  category: CategoryRef;
  isPrimary: boolean;
}

/** One person per result. skillId, description and category repeat matchedSkills[0]. */
export interface MatchItem {
  skillId: number;
  description: string;
  category: CategoryRef;
  matchedSkills: MatchedSkill[];
  isMutual: boolean;
  isVerified: boolean;
  ratingAverage: number | null;
  ratingCount: number;
  user: {
    id: number;
    name: string;
    avatarUrl: string | null;
    sessionPreference: SessionPreference;
    location: string | null;
  };
}

export interface MatchParams extends PageParams {
  sessionType?: SessionType;
}

/** At least one of categoryId or q (2-50 characters) is required. */
export interface MatchSearchParams extends MatchParams {
  categoryId?: number;
  q?: string;
}

/* ---------- Requests ---------- */

export type RequestStatus =
  | 'PENDING'
  | 'OFFERED'
  | 'REJECTED'
  | 'ACCEPTED'
  | 'CANCELLED'
  | 'EXPIRED';

export interface PersonRef {
  id: number;
  name: string;
  avatarUrl: string | null;
}

export interface SkillRequest {
  id: number;
  studentId: number;
  providerId: number;
  skillId: number;
  description: string;
  status: RequestStatus;
  offerType: OfferType | null;
  /** ISO date and time of the lesson. Set only for lesson offers. */
  offerLessonAt: string | null;
  offerHours: number | null;
  /** Null for lesson offers. */
  offerDeliveryDays: number | null;
  offerSessionType: SessionType | null;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
  student: PersonRef;
  provider: PersonRef;
  skill: { id: number; description: string; category: CategoryRef };
  agreement?: Agreement | null;
}

export interface CreateRequestBody {
  skillId: number;
  description: string;
}

export interface ServiceOfferBody {
  type: 'SERVICE';
  hours: number;
  /** 1-90. Forbidden for lessons. */
  deliveryDays: number;
  sessionType: SessionType;
}

export interface LessonOfferBody {
  type: 'LESSON';
  hours: number;
  /** ISO 8601 datetime: more than 1 hour from now and within 90 days. Forbidden for services. */
  lessonAt: string;
  sessionType: SessionType;
}

export interface StatusListParams<S extends string> extends PageParams {
  status?: S;
}

/* ---------- Agreements ---------- */

export type AgreementStatus = 'ACTIVE' | 'DELIVERED' | 'COMPLETED' | 'CANCELLED' | 'DISPUTED';

export interface Agreement {
  id: number;
  requestId: number;
  studentId: number;
  providerId: number;
  hours: number;
  type: OfferType;
  /** For a lesson this is the lesson date and time. */
  deliveryDate: string;
  sessionType: SessionType;
  status: AgreementStatus;
  deliveredAt: string | null;
  autoConfirmAt: string | null;
  completedAt: string | null;
  deliveryNote: string | null;
  deliveryFileName: string | null;
  deliveryFileMime: string | null;
  deliveryFileSize: number | null;
  /** True only for a delivered service. Lessons never have a file. */
  hasDeliveryFile: boolean;
  createdAt: string;
  updatedAt: string;
  /** Phone and location are present only while the agreement is not CANCELLED. */
  student: PersonRef & { phone?: string; location?: string | null };
  provider: PersonRef & { phone?: string; location?: string | null };
  request: { description: string; skill: { id: number; category: CategoryRef } };
  dispute?: Dispute | null;
}

/* ---------- Hours ---------- */

export interface HoursSummary {
  total: number;
  reserved: number;
  available: number;
}

export type HourTransactionType =
  | 'GIFT'
  | 'PURCHASE'
  | 'RESERVE'
  | 'TRANSFER'
  | 'REFUND'
  | 'MONTHLY_GRANT';

export interface HourTransaction {
  id: number;
  userId: number;
  agreementId: number | null;
  type: HourTransactionType;
  amount: number;
  note: string | null;
  createdAt: string;
}

/* ---------- Disputes ---------- */

export type DisputeStatus = 'AWAITING_PROVIDER' | 'OPEN' | 'RESOLVED';
export type DisputeDecision = 'FOR_PROVIDER' | 'FOR_STUDENT' | 'SPLIT';

export interface Dispute {
  id: number;
  agreementId: number;
  reason: string;
  providerReply: string | null;
  status: DisputeStatus;
  decision: DisputeDecision | null;
  providerHours: number | null;
  replyDeadline: string;
  resolvedAt: string | null;
  createdAt: string;
  updatedAt: string;
  agreement?: {
    id: number;
    studentId: number;
    providerId: number;
    hours: number;
    status: AgreementStatus;
    type: OfferType;
    sessionType: SessionType;
    deliveryDate: string;
    deliveredAt: string | null;
    deliveryNote: string | null;
    deliveryFileName: string | null;
    deliveryFileMime: string | null;
    deliveryFileSize: number | null;
    hasDeliveryFile: boolean;
    request: { description: string };
    student: { id: number; name: string };
    provider: { id: number; name: string };
  };
  /** Returned on dispute detail and the admin queue. */
  readyForDecision?: boolean;
}

export interface DecideDisputeBody {
  decision: DisputeDecision;
  /** Required for SPLIT: whole number from 1 to hours-1. */
  providerHours?: number;
}

/* ---------- Ratings ---------- */

export interface Rating {
  id: number;
  agreementId: number | null;
  workshopId: number | null;
  raterId: number;
  ratedId: number;
  stars: number;
  comment: string | null;
  createdAt: string;
}

export interface AgreementRatings {
  mine: Rating | null;
  theirs: Rating | null;
  canRate: boolean;
}

export interface UserRating {
  id: number;
  stars: number;
  comment: string | null;
  createdAt: string;
  agreementId: number | null;
  workshopId: number | null;
  rater: PersonRef;
}

export interface UserRatings extends Paginated<UserRating> {
  average: number | null;
}

export interface RateBody {
  agreementId: number;
  stars: number;
  comment?: string;
}

/* ---------- Payments (simulated) ---------- */

export type PaymentType = 'SUBSCRIPTION' | 'HOURS' | 'COMPANY_PACKAGE';

export interface Prices {
  premiumPrice: string;
  hourPrice: string;
  premiumDays: number;
}

export interface Payment {
  id: number;
  userId: number;
  type: PaymentType;
  amount: string;
  createdAt: string;
}

export interface BuyPremiumResult {
  payment: Payment;
  untilPremium: string;
}

export interface BuyHoursResult {
  payment: Payment;
  hours: HoursSummary;
}

/* ---------- Pending actions ---------- */

export interface PendingBucket {
  count: number;
  ids: number[];
}

export interface PendingActions {
  total: number;
  receivedRequests: PendingBucket;
  offersToDecide: PendingBucket;
  toDeliver: PendingBucket;
  toConfirm: PendingBucket;
  disputesToReply: PendingBucket;
  overdueDeliveries: PendingBucket;
  toRate: PendingBucket;
}

/* ---------- Company ---------- */

export type CompanyStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface MyCompany {
  id: number;
  name: string;
  status: CompanyStatus;
  package: { active: boolean; expiresAt: string | null; price: string };
  maxEmployees: number;
  monthlyHoursPerEmployee: number;
  employeesCount: number;
  employees: { id: number; name: string; email: string; isActive: boolean }[];
}

export interface PayPackageResult {
  payment: Payment;
  packageExpiresAt: string;
  employeesGranted: number;
}

export interface AddEmployeeResult {
  id: number;
  name: string;
  email: string;
  hoursGranted: number;
}

/* ---------- Admin ---------- */

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: Role;
  isActive: boolean;
  hoursBalance: number;
  hoursReserved: number;
  untilPremium: string | null;
  companyId: number | null;
  createdAt: string;
}

export interface AdminUsersParams extends PageParams {
  role?: Role;
  isActive?: boolean;
  search?: string;
}

export interface AdminCompany {
  id: number;
  ownerId: number;
  name: string;
  status: CompanyStatus;
  packageExpiresAt: string | null;
  lastGrantAt: string | null;
  createdAt: string;
  updatedAt: string;
  owner: { id: number; name: string; email: string; phone: string };
  _count: { employees: number };
}

export interface Setting {
  key: string;
  value: string;
  updatedAt: string;
}

export interface PlatformStats {
  users: { active: number; disabled: number };
  companies: Partial<Record<CompanyStatus, number>>;
  agreements: Partial<Record<AgreementStatus, number>>;
  completedAgreements: number;
  openDisputes: number;
  payments: { byType: { type: PaymentType; count: number; total: number }[]; total: number };
}

export interface RunTasksResult {
  skipped: boolean;
  expiredRequests: number;
  autoConfirmed: number;
  companiesGranted: number;
}

export interface AnalyticsOverview {
  totalUsers: number;
  newUsers7d: number;
  totalAgreements: number;
  activeAgreements: number;
  completedAgreements: number;
  /** Fraction 0..1, null on an empty database. */
  completionRate: number | null;
  hoursTransferred: number;
  avgHoursPerAgreement: number | null;
  revenue: number;
  ratingAverage: number | null;
  ratingCount: number;
  openDisputes: number;
  /** Fraction 0..1, null on an empty database. */
  disputeRate: number | null;
  premiumActive: number;
  companiesApproved: number;
}

export interface TimeseriesPoint {
  date: string;
  newUsers: number;
  requests: number;
  completedAgreements: number;
  hoursTransferred: number;
  revenue: number;
}

export interface CategoryAnalytics {
  id: number;
  name: string;
  offers: number;
  wants: number;
  completedAgreements: number;
  hoursTraded: number;
  /** wants - offers. Positive means the category needs more providers. */
  gap: number;
}

export interface NamedValue {
  name: string;
  value: number;
}

export interface AnalyticsDistributions {
  agreementsByStatus: NamedValue[];
  requestsByStatus: NamedValue[];
  ratingsByStars: NamedValue[];
  revenueByType: (NamedValue & { count: number })[];
  disputesByDecision: NamedValue[];
  usersBySessionPreference: NamedValue[];
}
