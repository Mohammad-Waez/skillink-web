import type { AgreementStatus, DisputeStatus, OfferType, RequestStatus } from '@/api/types';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { AGREEMENT_STATUS_LABEL, DISPUTE_STATUS_LABEL, OFFER_TYPE_LABEL, REQUEST_STATUS_LABEL } from '@/lib/labels';

const REQUEST_TONE: Record<RequestStatus, BadgeTone> = {
  PENDING: 'warning',
  OFFERED: 'brand',
  ACCEPTED: 'success',
  REJECTED: 'danger',
  CANCELLED: 'neutral',
  EXPIRED: 'neutral',
};

const AGREEMENT_TONE: Record<AgreementStatus, BadgeTone> = {
  ACTIVE: 'brand',
  DELIVERED: 'warning',
  COMPLETED: 'success',
  CANCELLED: 'neutral',
  DISPUTED: 'danger',
};

const DISPUTE_TONE: Record<DisputeStatus, BadgeTone> = {
  AWAITING_PROVIDER: 'warning',
  OPEN: 'danger',
  RESOLVED: 'success',
};

export const RequestStatusBadge = ({ status }: { status: RequestStatus }) => (
  <Badge tone={REQUEST_TONE[status]}>{REQUEST_STATUS_LABEL[status]}</Badge>
);
export const AgreementStatusBadge = ({ status }: { status: AgreementStatus }) => (
  <Badge tone={AGREEMENT_TONE[status]}>{AGREEMENT_STATUS_LABEL[status]}</Badge>
);
export const DisputeStatusBadge = ({ status }: { status: DisputeStatus }) => (
  <Badge tone={DISPUTE_TONE[status]}>{DISPUTE_STATUS_LABEL[status]}</Badge>
);

/** "درس" or "خدمة", shown wherever an offer or agreement appears. */
export const OfferTypeBadge = ({ type }: { type: OfferType }) => (
  <Badge tone={type === 'LESSON' ? 'premium' : 'brand'}>{OFFER_TYPE_LABEL[type]}</Badge>
);
