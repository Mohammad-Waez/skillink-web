import { Banknote, CircleAlert, Gavel, Inbox, PackageCheck, PackageOpen, Star, type LucideIcon } from 'lucide-react';
import type { PendingActions } from '@/api/types';

type PendingKey = Exclude<keyof PendingActions, 'total'>;

interface PendingMeta {
  key: PendingKey;
  label: string;
  hint: string;
  icon: LucideIcon;
  /** Filtered list this count links to. */
  to: string;
  /** Toast shown when the count goes up. */
  toast: string;
  urgent?: boolean;
}

export const PENDING_META: PendingMeta[] = [
  {
    key: 'receivedRequests',
    label: 'طلبات واردة',
    hint: 'تنتظر عرضك أو رفضك',
    icon: Inbox,
    to: '/app/requests?tab=received&status=PENDING',
    toast: 'وصلك طلب جديد',
  },
  {
    key: 'offersToDecide',
    label: 'عروض بانتظار قرارك',
    hint: 'اقبلها أو ارفضها',
    icon: Banknote,
    to: '/app/requests?tab=sent&status=OFFERED',
    toast: 'وصلك عرض جديد بانتظار قرارك',
  },
  {
    key: 'toDeliver',
    label: 'اتفاقيات للتسليم',
    hint: 'سلّم الخدمة أو أكّد انتهاء الجلسة',
    icon: PackageOpen,
    to: '/app/agreements?status=ACTIVE&role=provider',
    toast: 'اتفاقية جديدة بانتظار تسليمك',
  },
  {
    key: 'toConfirm',
    label: 'تسليمات لتأكيدها',
    hint: 'أكّد الاستلام أو اعترض',
    icon: PackageCheck,
    to: '/app/agreements?status=DELIVERED',
    toast: 'تم تسليم خدمة، أكّد الاستلام',
  },
  {
    key: 'disputesToReply',
    label: 'اعتراضات بانتظار ردك',
    hint: 'اكتب ردك قبل انتهاء المهلة',
    icon: Gavel,
    to: '/app/disputes?status=AWAITING_PROVIDER',
    toast: 'اعتراض بانتظار ردك',
    urgent: true,
  },
  {
    key: 'overdueDeliveries',
    label: 'مواعيد تسليم متأخرة',
    hint: 'يمكنك إلغاء الاتفاقية واسترداد ساعاتك',
    icon: CircleAlert,
    to: '/app/agreements?status=ACTIVE&overdue=1',
    toast: 'تأخر موعد تسليم',
    urgent: true,
  },
  {
    key: 'toRate',
    label: 'تقييمات بانتظارك',
    hint: 'قيّم الطرف الآخر بعد الاكتمال',
    icon: Star,
    to: '/app/agreements?status=COMPLETED&toRate=1',
    toast: 'بانتظارك تقييم',
  },
];
