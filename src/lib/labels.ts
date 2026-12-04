import type {
  AgreementStatus,
  DisputeDecision,
  DisputeStatus,
  HourTransactionType,
  OfferType,
  PaymentType,
  RequestStatus,
  Role,
  SessionPreference,
  SessionType,
} from '@/api/types';

export const ROLE_LABEL: Record<Role, string> = {
  USER: 'مستخدم',
  COMPANY: 'شركة',
  ADMIN: 'مدير المنصة',
};

export const SESSION_LABEL: Record<SessionPreference, string> = {
  ONLINE: 'أونلاين',
  IN_PERSON: 'وجهاً لوجه',
  BOTH: 'الاثنان معاً',
};

export const SESSION_TYPE_LABEL: Record<SessionType, string> = {
  ONLINE: 'أونلاين',
  IN_PERSON: 'وجهاً لوجه',
};

export const REQUEST_STATUS_LABEL: Record<RequestStatus, string> = {
  PENDING: 'قيد الانتظار',
  OFFERED: 'عرض مقدَّم',
  REJECTED: 'مرفوض',
  ACCEPTED: 'مقبول',
  CANCELLED: 'ملغى',
  EXPIRED: 'منتهي',
};

export const AGREEMENT_STATUS_LABEL: Record<AgreementStatus, string> = {
  ACTIVE: 'نشطة',
  DELIVERED: 'تم التسليم',
  COMPLETED: 'مكتملة',
  CANCELLED: 'ملغاة',
  DISPUTED: 'متنازع عليها',
};

export const DISPUTE_STATUS_LABEL: Record<DisputeStatus, string> = {
  AWAITING_PROVIDER: 'بانتظار رد المقدّم',
  OPEN: 'مفتوح لدى المدير',
  RESOLVED: 'محسوم',
};

export const DISPUTE_DECISION_LABEL: Record<DisputeDecision, string> = {
  FOR_PROVIDER: 'لصالح المقدّم',
  FOR_STUDENT: 'لصالح الطالب',
  SPLIT: 'تقسيم',
};

export const TRANSACTION_TYPE_LABEL: Record<HourTransactionType, string> = {
  GIFT: 'هدية ترحيبية',
  PURCHASE: 'شراء ساعات',
  RESERVE: 'حجز لاتفاقية',
  TRANSFER: 'تحويل ساعات',
  REFUND: 'استرداد ساعات',
  MONTHLY_GRANT: 'منحة شهرية',
};

export const PAYMENT_TYPE_LABEL: Record<PaymentType, string> = {
  SUBSCRIPTION: 'العضوية المميزة',
  HOURS: 'شراء ساعات',
  COMPANY_PACKAGE: 'باقة شركة',
};


export const OFFER_TYPE_LABEL: Record<OfferType, string> = {
  SERVICE: 'خدمة',
  LESSON: 'درس',
};

/** The agreement date means different things: a deadline for a service, a session time for a lesson. */
export const AGREEMENT_DATE_LABEL: Record<OfferType, string> = {
  SERVICE: 'موعد التسليم',
  LESSON: 'موعد الجلسة',
};
