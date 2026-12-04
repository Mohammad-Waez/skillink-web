import { useRef, useState, type ChangeEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { FileText, Upload } from 'lucide-react';
import { clientApi } from '@/api/client';
import { errorMessages } from '@/api/errors';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';
import { formatFileSize, formatNumber } from '@/lib/format';
import { useInvalidateWorkflow } from '../workflow';

const ALLOWED_EXTENSIONS = ['pdf', 'png', 'jpg', 'jpeg', 'webp', 'zip', 'docx', 'xlsx', 'pptx'];
const ACCEPT = ALLOWED_EXTENSIONS.map((e) => `.${e}`).join(',');
const MAX_BYTES = 10 * 1024 * 1024;
const MAX_NOTE = 1000;

/** First-line check only: the server also checks the real file content. */
function checkFile(file: File): string | null {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (!ALLOWED_EXTENSIONS.includes(ext)) return 'الملفات المسموحة: PDF وPNG وJPG وWEBP وZIP وDOCX وXLSX وPPTX.';
  if (file.size > MAX_BYTES) return 'الملف أكبر من 10 ميغابايت.';
  if (file.size === 0) return 'الملف فارغ.';
  return null;
}

/** Provider's service delivery: a required file, an optional note, and a progress bar while uploading. */
export function DeliverServiceModal({ agreementId, onClose }: { agreementId: number; onClose: () => void }) {
  const toast = useToast();
  const invalidate = useInvalidateWorkflow();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [note, setNote] = useState('');
  const [fileError, setFileError] = useState<string | null>(null);
  const [serverMessages, setServerMessages] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);

  const upload = useMutation({
    mutationFn: (input: { file: File; note: string }) =>
      clientApi.deliverService(agreementId, { file: input.file, note: input.note.trim() || undefined }, setProgress),
    onSuccess: async () => {
      await invalidate();
      toast.success('تم تسليم الخدمة. بانتظار تأكيد الطالب.');
      onClose();
    },
    onError: (err) => {
      setProgress(0);
      setServerMessages(errorMessages(err));
    },
  });

  const onPick = (e: ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0];
    e.target.value = '';
    if (!picked) return;
    setServerMessages([]);
    const problem = checkFile(picked);
    setFile(problem ? null : picked);
    setFileError(problem);
  };

  const submit = () => {
    if (!file) {
      setFileError('اختر ملف التسليم. الملف إلزامي للخدمات.');
      return;
    }
    if (note.length > MAX_NOTE) return;
    setServerMessages([]);
    setProgress(0);
    upload.mutate({ file, note });
  };

  const uploading = upload.isPending;

  return (
    <Modal
      open
      onClose={onClose}
      title="تسليم الخدمة"
      description="ارفع ملف التسليم. يراه الطالب، ويراه مدير المنصة إن نشأ نزاع."
      dismissible={!uploading}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={uploading}>
            إلغاء
          </Button>
          <Button onClick={submit} loading={uploading}>
            {!uploading && <Upload className="h-4 w-4" aria-hidden="true" />}
            رفع وتسليم
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {serverMessages.length > 0 && <Alert tone="danger" messages={serverMessages} />}

        <div>
          <p className="mb-1.5 text-sm font-semibold text-ink-strong">
            ملف التسليم{' '}
            <span className="text-danger" aria-hidden="true">
              *
            </span>
          </p>
          <input ref={inputRef} type="file" accept={ACCEPT} className="sr-only" onChange={onPick} aria-label="اختيار ملف التسليم" />
          {file ? (
            <div className="flex items-center gap-3 rounded-xl border border-line p-3">
              <FileText className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p dir="ltr" className="truncate text-end text-sm font-semibold">
                  {file.name}
                </p>
                <p className="text-xs text-muted">{formatFileSize(file.size)}</p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => inputRef.current?.click()} disabled={uploading}>
                تغيير
              </Button>
            </div>
          ) : (
            <Button variant="outline" onClick={() => inputRef.current?.click()} disabled={uploading}>
              <Upload className="h-4 w-4" aria-hidden="true" />
              اختيار ملف
            </Button>
          )}
          <p className={fileError ? 'mt-1.5 text-xs font-medium text-danger' : 'mt-1.5 text-xs text-muted'} role={fileError ? 'alert' : undefined}>
            {fileError ?? 'PDF أو PNG أو JPG أو WEBP أو ZIP أو DOCX أو XLSX أو PPTX، بحد أقصى 10 ميغابايت. يفحص الخادم محتوى الملف الفعلي.'}
          </p>
        </div>

        <Textarea
          label="ملاحظة للطالب (اختيارية)"
          rows={3}
          maxLength={MAX_NOTE}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          hint={`${formatNumber(note.length)} / ${formatNumber(MAX_NOTE)}`}
          disabled={uploading}
        />

        {uploading && (
          <div aria-live="polite">
            <div className="h-2 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} aria-label="تقدّم الرفع">
              <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${progress}%` }} />
            </div>
            <p className="mt-1 text-xs text-muted">جارٍ الرفع… {formatNumber(progress)}%</p>
          </div>
        )}
      </div>
    </Modal>
  );
}
