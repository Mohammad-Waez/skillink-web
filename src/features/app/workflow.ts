import type { Agreement, Dispute, SkillRequest } from '@/api/types';
import { useQueryClient, type QueryClient } from '@tanstack/react-query';
import { useAuth } from '@/auth/AuthContext';

/** Which actions the current person may take, per the request and agreement state machines. */

export function requestActions(r: SkillRequest, userId: number) {
  const isProvider = r.providerId === userId;
  const isStudent = r.studentId === userId;
  return {
    isProvider,
    isStudent,
    canOffer: isProvider && r.status === 'PENDING',
    canReject: isProvider && r.status === 'PENDING',
    canCancel: isStudent && r.status === 'PENDING',
    canAccept: isStudent && r.status === 'OFFERED',
    canDecline: isStudent && r.status === 'OFFERED',
  };
}

export function isOverdue(a: Pick<Agreement, 'deliveryDate'>): boolean {
  return new Date(a.deliveryDate).getTime() < Date.now();
}

export function agreementActions(a: Agreement, userId: number) {
  const isProvider = a.providerId === userId;
  const isStudent = a.studentId === userId;
  return {
    isProvider,
    isStudent,
    // A service is delivered with a file; a lesson is simply marked done after its time.
    canDeliverService: isProvider && a.status === 'ACTIVE' && a.type === 'SERVICE',
    canMarkLessonDone: isProvider && a.status === 'ACTIVE' && a.type === 'LESSON',
    canProviderCancel: isProvider && a.status === 'ACTIVE',
    // The student may cancel only once the delivery date has passed.
    canStudentCancel: isStudent && a.status === 'ACTIVE' && isOverdue(a),
    studentMustWait: isStudent && a.status === 'ACTIVE' && !isOverdue(a),
    canConfirm: isStudent && a.status === 'DELIVERED',
    canDispute: isStudent && a.status === 'DELIVERED',
    // Contact details are shown only while the agreement is not CANCELLED.
    showContact: a.status !== 'CANCELLED',
  };
}

export function canReplyToDispute(d: Dispute, userId: number): boolean {
  return d.status === 'AWAITING_PROVIDER' && d.agreement?.providerId === userId;
}

/** After any workflow mutation, hours, lists and the pending counts may all have changed. */
function invalidateWorkflow(queryClient: QueryClient) {
  return Promise.all(
    ['requests', 'agreements', 'disputes', 'ratings', 'hours', 'pending'].map((key) =>
      queryClient.invalidateQueries({ queryKey: [key] }),
    ),
  );
}

/** Hook form of the above that also refreshes the account hours shown in the shell. */
export function useInvalidateWorkflow() {
  const queryClient = useQueryClient();
  const { refreshUser } = useAuth();
  return async () => {
    await Promise.all([invalidateWorkflow(queryClient), refreshUser()]);
  };
}

/** True for the server's "Insufficient available hours" failure when accepting an offer. */
export function isInsufficientHours(messages: string[]): boolean {
  return messages.some((m) => /insufficient available hours/i.test(m));
}
