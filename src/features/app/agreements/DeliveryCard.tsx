import { useMutation } from '@tanstack/react-query';
import { Download, FileText } from 'lucide-react';
import { clientApi } from '@/api/client';
import type { OfferType } from '@/api/types';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { useToast } from '@/components/ui/Toast';
import { saveBlob } from '@/lib/download';
import { formatDateTime, formatFileSize } from '@/lib/format';

/** The parts of an agreement (or a dispute's agreement) that describe what was delivered. */
interface DeliveryInfo {
  id: number;
  type: OfferType;
  deliveredAt: string | null;
  deliveryNote: string | null;
  deliveryFileName: string | null;
  deliveryFileMime: string | null;
  deliveryFileSize: number | null;
  hasDeliveryFile: boolean;
}

function fileKind(name: string | null, mime: string | null): string {
  const ext = name?.split('.').pop();
  return ext && ext !== name ? ext.toUpperCase() : (mime ?? '');
}

/** The provider's note and, for a service, the delivered file with a download button. Lessons never have a file. */
export function DeliveryCard({ delivery, title = 'التسليم' }: { delivery: DeliveryInfo; title?: string }) {
  const toast = useToast();

  // The file endpoint needs the Authorization header, so it is fetched as a Blob and saved by hand.
  const download = useMutation({
    mutationFn: () => clientApi.downloadDeliveryFile(delivery.id),
    onSuccess: (blob) => saveBlob(blob, delivery.deliveryFileName ?? `delivery-${delivery.id}`),
    onError: (err) => toast.error(err),
  });

  const isLesson = delivery.type === 'LESSON';

  return (
    <Card className="mb-6">
      <CardHeader title={title} />
      <div className="space-y-4">
        {delivery.deliveredAt && (
          <p className="text-sm text-muted">
            {isLesson ? 'أكّد المقدّم انتهاء الجلسة في' : 'سُلّمت الخدمة في'} {formatDateTime(delivery.deliveredAt)}
          </p>
        )}

        <div className="rounded-xl bg-surface-2 p-4">
          <p className="text-sm text-muted">ملاحظة المقدّم</p>
          {delivery.deliveryNote ? (
            <p className="mt-1 whitespace-pre-line text-ink">{delivery.deliveryNote}</p>
          ) : (
            <p className="mt-1 text-sm text-muted">لم يكتب المقدّم ملاحظة.</p>
          )}
        </div>

        {isLesson ? (
          <p className="text-sm text-muted">الدرس بلا ملف تسليم.</p>
        ) : delivery.hasDeliveryFile && delivery.deliveryFileName ? (
          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-line p-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p dir="ltr" className="truncate text-end font-semibold text-ink-strong">
                {delivery.deliveryFileName}
              </p>
              <p className="text-xs text-muted">
                {fileKind(delivery.deliveryFileName, delivery.deliveryFileMime)}
                {delivery.deliveryFileSize !== null && ` · ${formatFileSize(delivery.deliveryFileSize)}`}
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => download.mutate()} loading={download.isPending}>
              {!download.isPending && <Download className="h-4 w-4" aria-hidden="true" />}
              تحميل الملف
            </Button>
          </div>
        ) : (
          <p className="text-sm text-muted">لا يوجد ملف تسليم.</p>
        )}
      </div>
    </Card>
  );
}
