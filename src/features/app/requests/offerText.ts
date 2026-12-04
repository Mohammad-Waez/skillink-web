import type { SkillRequest } from '@/api/types';
import { formatDateTime } from '@/lib/format';

/** "موعد الدرس: ..." for a lesson offer, "تسليم خلال N يوماً" for a service offer. */
export function offerWhen(r: Pick<SkillRequest, 'offerType' | 'offerLessonAt' | 'offerDeliveryDays'>): string {
  if (r.offerType === 'LESSON' && r.offerLessonAt) return `موعد الدرس: ${formatDateTime(r.offerLessonAt)}`;
  return r.offerDeliveryDays !== null ? `تسليم خلال ${r.offerDeliveryDays} يوماً` : '';
}

/** A lesson offer whose time has already gone cannot be accepted any more. */
export function isLessonPast(r: Pick<SkillRequest, 'offerType' | 'offerLessonAt'>, now = Date.now()): boolean {
  return r.offerType === 'LESSON' && r.offerLessonAt !== null && new Date(r.offerLessonAt).getTime() <= now;
}
