import { del, downloadBlob, get, patch, post } from './http';
import type {
  Agreement,
  AgreementRatings,
  AgreementStatus,
  BuyHoursResult,
  BuyPremiumResult,
  Category,
  CreateRequestBody,
  CreateSkillBody,
  Dispute,
  DisputeStatus,
  HoursSummary,
  HourTransaction,
  LessonOfferBody,
  MatchItem,
  MatchParams,
  MatchSearchParams,
  MyProfile,
  PageParams,
  Paginated,
  PendingActions,
  Payment,
  PaymentType,
  Prices,
  PublicProfile,
  RateBody,
  Rating,
  RequestStatus,
  ServiceOfferBody,
  Skill,
  SkillRequest,
  StatusListParams,
  UpdateProfileBody,
  UpdateSkillBody,
  UserRatings,
} from './types';

type Id = number | string;

/** Endpoints for the USER role (a user is both provider and student). */
export const clientApi = {
  /* Profile */
  getMyProfile: () => get<MyProfile>('/users/me'),
  updateMyProfile: (body: UpdateProfileBody) => patch<MyProfile>('/users/me', body),
  uploadAvatar: (file: File) => {
    const form = new FormData();
    form.append('avatar', file);
    return post<{ avatarUrl: string }>('/users/me/avatar', form);
  },
  getPublicProfile: (id: Id) => get<PublicProfile>(`/users/${id}`),

  /* Categories (visible only) */
  listCategories: () => get<Category[]>('/categories'),

  /* Skills */
  listMySkills: () => get<Skill[]>('/skills/me'),
  addSkill: (body: CreateSkillBody) => post<Skill>('/skills', body),
  updateSkill: (id: Id, body: UpdateSkillBody) => patch<Skill>(`/skills/${id}`, body),
  deleteSkill: (id: Id) => del<{ message: string }>(`/skills/${id}`),

  /* Matching */
  getSuggestions: (params: MatchParams = {}) => get<Paginated<MatchItem>>('/matching/suggestions', params),
  /** Needs categoryId or q (2-50 characters), or both. Each person appears once. */
  search: (params: MatchSearchParams) => get<Paginated<MatchItem>>('/matching/search', params),

  /* Requests */
  createRequest: (body: CreateRequestBody) => post<SkillRequest>('/requests', body),
  listSentRequests: (params: StatusListParams<RequestStatus> = {}) =>
    get<Paginated<SkillRequest>>('/requests/sent', params),
  listReceivedRequests: (params: StatusListParams<RequestStatus> = {}) =>
    get<Paginated<SkillRequest>>('/requests/received', params),
  getRequest: (id: Id) => get<SkillRequest>(`/requests/${id}`),
  makeServiceOffer: (id: Id, body: Omit<ServiceOfferBody, 'type'>) =>
    post<SkillRequest>(`/requests/${id}/offer`, { type: 'SERVICE', ...body } satisfies ServiceOfferBody),
  makeLessonOffer: (id: Id, body: Omit<LessonOfferBody, 'type'>) =>
    post<SkillRequest>(`/requests/${id}/offer`, { type: 'LESSON', ...body } satisfies LessonOfferBody),
  rejectRequest: (id: Id) => post<SkillRequest>(`/requests/${id}/reject`),
  cancelRequest: (id: Id) => post<SkillRequest>(`/requests/${id}/cancel`),
  declineOffer: (id: Id) => post<SkillRequest>(`/requests/${id}/decline-offer`),

  /* Agreements */
  acceptOffer: (requestId: Id) => post<Agreement>('/agreements', { requestId }),
  listAgreements: (params: StatusListParams<AgreementStatus> = {}) =>
    get<Paginated<Agreement>>('/agreements', params),
  getAgreement: (id: Id) => get<Agreement>(`/agreements/${id}`),
  /** Service delivery: multipart with a required "file" and an optional "note" (max 1000 characters). */
  deliverService: (id: Id, input: { file: File; note?: string }, onProgress?: (percent: number) => void) => {
    const form = new FormData();
    form.append('file', input.file);
    if (input.note) form.append('note', input.note);
    return post<Agreement>(`/agreements/${id}/deliver`, form, {
      timeout: 120_000, // a 10 MB upload can outlast the default 20 seconds
      onUploadProgress: (e) => {
        if (onProgress && e.total) onProgress(Math.round((e.loaded / e.total) * 100));
      },
    });
  },
  /** Lesson delivery: no body and no file. The server refuses it before the lesson time. */
  markLessonDone: (id: Id) => post<Agreement>(`/agreements/${id}/deliver`),
  /** Returns the delivery file as a Blob (client, provider and admin may call it). */
  downloadDeliveryFile: (id: Id) => downloadBlob(`/agreements/${id}/delivery-file`),
  confirmReceipt: (id: Id) => post<Agreement>(`/agreements/${id}/confirm`),
  cancelAgreement: (id: Id) => post<Agreement>(`/agreements/${id}/cancel`),

  /* Hours */
  getHoursSummary: () => get<HoursSummary>('/hours/me'),
  listHourTransactions: (params: PageParams = {}) =>
    get<Paginated<HourTransaction>>('/hours/transactions', params),

  /* Disputes */
  openDispute: (agreementId: Id, reason: string) => post<Dispute>('/disputes', { agreementId, reason }),
  listMyDisputes: (params: StatusListParams<DisputeStatus> = {}) =>
    get<Paginated<Dispute>>('/disputes/mine', params),
  getDispute: (id: Id) => get<Dispute>(`/disputes/${id}`),
  replyToDispute: (id: Id, reply: string) => post<Dispute>(`/disputes/${id}/reply`, { reply }),

  /* Ratings */
  rateAgreement: (body: RateBody) => post<Rating>('/ratings', body),
  getAgreementRatings: (agreementId: Id) => get<AgreementRatings>(`/ratings/agreement/${agreementId}`),
  getUserRatings: (userId: Id, params: PageParams = {}) =>
    get<UserRatings>(`/ratings/user/${userId}`, params),

  /* Payments (simulated) */
  getPrices: () => get<Prices>('/payments/prices'),
  buyPremium: () => post<BuyPremiumResult>('/payments/premium'),
  buyHours: (hours: number) => post<BuyHoursResult>('/payments/hours', { hours }),
  listMyPayments: (params: PageParams & { type?: PaymentType } = {}) =>
    get<Paginated<Payment>>('/payments/me', params),

  /* Pending actions (poll every 30 seconds) */
  getPending: () => get<PendingActions>('/me/pending'),
};
