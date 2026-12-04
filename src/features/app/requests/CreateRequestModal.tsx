import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { clientApi } from '@/api/client';
import { Button } from '@/components/ui/Button';
import { Select, Textarea } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';
import { createRequestSchema, type CreateRequestValues } from '@/lib/validation';
import { useInvalidateWorkflow } from '../workflow';

export interface RequestableSkill {
  id: number;
  categoryName: string;
  description: string;
}

interface CreateRequestModalProps {
  /** One or more of the provider's skills. With more than one, the person picks (the first is the default). */
  skills: RequestableSkill[];
  providerName: string;
  onClose: () => void;
}

export function CreateRequestModal({ skills, providerName, onClose }: CreateRequestModalProps) {
  const [skillId, setSkillId] = useState(skills[0].id);
  const chosen = skills.find((s) => s.id === skillId) ?? skills[0];
  const toast = useToast();
  const navigate = useNavigate();
  const invalidate = useInvalidateWorkflow();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateRequestValues>({ resolver: zodResolver(createRequestSchema), defaultValues: { description: '' } });

  const create = useMutation({
    mutationFn: (v: CreateRequestValues) => clientApi.createRequest({ skillId, description: v.description }),
    onSuccess: async (request) => {
      await invalidate();
      toast.success('تم إرسال طلبك. بانتظار عرض المقدّم.');
      navigate(`/app/requests/${request.id}`);
    },
    onError: (err) => toast.error(err),
  });

  return (
    <Modal
      open
      onClose={onClose}
      title={`طلب خدمة من ${providerName}`}
      description={`المهارة: ${chosen.categoryName}. إن لم يرد خلال 3 أيام يُلغى الطلب تلقائياً.`}
      dismissible={!create.isPending}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={create.isPending}>
            إلغاء
          </Button>
          <Button type="submit" form="request-form" loading={create.isPending}>
            إرسال الطلب
          </Button>
        </>
      }
    >
      <form id="request-form" noValidate onSubmit={handleSubmit((v) => create.mutate(v))} className="space-y-4">
        {skills.length > 1 && (
          <Select label="أي مهارة تريد؟" value={skillId} onChange={(e) => setSkillId(Number(e.target.value))}>
            {skills.map((s) => (
              <option key={s.id} value={s.id}>
                {s.categoryName}: {s.description}
              </option>
            ))}
          </Select>
        )}
        <Textarea
          label="ما الذي تريده؟"
          required
          rows={5}
          maxLength={1000}
          placeholder="مثال: أريد شعاراً وهوية بصرية لمشروعي"
          hint="لا تتفق على الساعات هنا. المقدّم هو من يحدد عدد الساعات وموعد التسليم في عرضه."
          error={errors.description?.message}
          {...register('description')}
        />
      </form>
    </Modal>
  );
}
