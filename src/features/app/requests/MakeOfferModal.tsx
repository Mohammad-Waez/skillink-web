import { useState } from 'react';
import { useForm, type Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { clientApi } from '@/api/client';
import { errorMessages } from '@/api/errors';
import type { OfferType } from '@/api/types';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';
import { cn } from '@/lib/cn';
import { OFFER_TYPE_LABEL } from '@/lib/labels';
import { offerSchema, type OfferFormValues } from '@/lib/validation';
import { useInvalidateWorkflow } from '../workflow';

/** "2026-12-20T18:30" in local time, the format datetime-local expects for min and max. */
function toLocalInput(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

const TYPE_HELP: Record<OfferType, string> = {
  SERVICE: 'تسلّم الخدمة لاحقاً برفع ملف إلزامي، ويؤكد الطالب الاستلام.',
  LESSON: 'جلسة في موعد محدد بلا ملف تسليم. بعد الموعد تؤكد أنها تمت، ويؤكد الطالب حضوره.',
};

/** Provider's offer: a service (delivery days) or a lesson (date and time). No counter-offers. */
export function MakeOfferModal({ requestId, onClose }: { requestId: number; onClose: () => void }) {
  const toast = useToast();
  const invalidate = useInvalidateWorkflow();
  const [serverMessages, setServerMessages] = useState<string[]>([]);
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm<OfferFormValues>({
    // The schema is a union keyed by `type`, so only the fields of the chosen type are validated.
    resolver: zodResolver(offerSchema) as Resolver<OfferFormValues>,
    defaultValues: { type: 'SERVICE', hours: 1, deliveryDays: 7, lessonAt: '', sessionType: 'ONLINE' },
  });
  const type = watch('type');

  const send = useMutation({
    mutationFn: (v: OfferFormValues) =>
      v.type === 'SERVICE'
        ? clientApi.makeServiceOffer(requestId, { hours: v.hours, deliveryDays: v.deliveryDays, sessionType: v.sessionType })
        : clientApi.makeLessonOffer(requestId, {
            hours: v.hours,
            lessonAt: new Date(v.lessonAt).toISOString(),
            sessionType: v.sessionType,
          }),
    onSuccess: async () => {
      await invalidate();
      toast.success('تم إرسال العرض');
      onClose();
    },
    // Server validation messages (lesson too soon, too far, request expired...) appear inside the form.
    onError: (err) => setServerMessages(errorMessages(err)),
  });

  const chooseType = (next: OfferType) => {
    setValue('type', next);
    clearErrors();
    setServerMessages([]);
  };

  const now = Date.now();
  const minLesson = toLocalInput(new Date(now + 61 * 60_000));
  const maxLesson = toLocalInput(new Date(now + 90 * 24 * 3_600_000));

  return (
    <Modal
      open
      onClose={onClose}
      title="تقديم عرض"
      description="الطالب يقبل أو يرفض فقط، فلا عروض مضادة."
      dismissible={!send.isPending}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={send.isPending}>
            إلغاء
          </Button>
          <Button type="submit" form="offer-form" loading={send.isPending}>
            إرسال العرض
          </Button>
        </>
      }
    >
      <form
        id="offer-form"
        noValidate
        onSubmit={handleSubmit((v) => {
          setServerMessages([]);
          send.mutate(v);
        })}
        className="space-y-4"
      >
        {serverMessages.length > 0 && <Alert tone="danger" messages={serverMessages} />}

        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold text-ink-strong">نوع العرض</legend>
          <div role="radiogroup" aria-label="نوع العرض" className="grid grid-cols-2 gap-1 rounded-xl bg-surface-2 p-1">
            {(['SERVICE', 'LESSON'] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={type === t}
                onClick={() => chooseType(t)}
                disabled={send.isPending}
                className={cn(
                  'rounded-lg px-4 py-2 text-sm font-semibold transition-colors',
                  type === t ? 'bg-surface text-primary shadow-card' : 'text-muted hover:text-ink-strong',
                )}
              >
                {OFFER_TYPE_LABEL[t]}
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-xs text-muted">{TYPE_HELP[type]}</p>
        </fieldset>

        <Input
          label="عدد الساعات"
          type="number"
          inputMode="numeric"
          step={1}
          min={1}
          max={100}
          required
          hint="أعداد صحيحة من 1 إلى 100."
          error={errors.hours?.message}
          {...register('hours', { valueAsNumber: true })}
        />

        {type === 'SERVICE' ? (
          <Input
            label="مدة التسليم بالأيام"
            type="number"
            inputMode="numeric"
            step={1}
            min={1}
            max={90}
            required
            hint="من 1 إلى 90 يوماً تبدأ من قبول العرض."
            error={errors.deliveryDays?.message}
            {...register('deliveryDays', { valueAsNumber: true })}
          />
        ) : (
          <Input
            label="تاريخ الدرس ووقته"
            type="datetime-local"
            min={minLesson}
            max={maxLesson}
            required
            hint="بعد ساعة من الآن على الأقل، وخلال 90 يوماً."
            error={errors.lessonAt?.message}
            {...register('lessonAt')}
          />
        )}

        <Select label="نوع الجلسة" error={errors.sessionType?.message} {...register('sessionType')}>
          <option value="ONLINE">أونلاين</option>
          <option value="IN_PERSON">وجهاً لوجه</option>
        </Select>
      </form>
    </Modal>
  );
}
