import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { clientApi } from '@/api/client';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';
import { disputeReasonSchema, type DisputeReasonValues } from '@/lib/validation';
import { useInvalidateWorkflow } from '../workflow';

/** Opens a dispute instead of confirming receipt. Hours stay reserved until the admin decides. */
export function OpenDisputeModal({ agreementId, onClose }: { agreementId: number; onClose: () => void }) {
  const toast = useToast();
  const navigate = useNavigate();
  const invalidate = useInvalidateWorkflow();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<DisputeReasonValues>({ resolver: zodResolver(disputeReasonSchema), defaultValues: { reason: '' } });

  const open = useMutation({
    mutationFn: (v: DisputeReasonValues) => clientApi.openDispute(agreementId, v.reason),
    onSuccess: async (dispute) => {
      await invalidate();
      toast.success('تم فتح الاعتراض وبانتظار رد المقدّم');
      navigate(`/app/disputes/${dispute.id}`);
    },
    onError: (err) => toast.error(err),
  });

  return (
    <Modal
      open
      onClose={onClose}
      title="الاعتراض على التسليم"
      description="تبقى الساعات محجوزة حتى يردّ المقدّم ويقرر مدير المنصة. القرار نهائي."
      dismissible={!open.isPending}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={open.isPending}>
            تراجع
          </Button>
          <Button type="submit" form="dispute-form" variant="danger" loading={open.isPending}>
            فتح الاعتراض
          </Button>
        </>
      }
    >
      <form id="dispute-form" noValidate onSubmit={handleSubmit((v) => open.mutate(v))}>
        <Textarea
          label="سبب الاعتراض"
          required
          rows={5}
          maxLength={1000}
          hint="نص فقط بين 10 و1000 حرف، بدون مرفقات."
          error={errors.reason?.message}
          {...register('reason')}
        />
      </form>
    </Modal>
  );
}
