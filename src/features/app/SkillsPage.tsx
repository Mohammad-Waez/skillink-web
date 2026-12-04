import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Lightbulb, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { clientApi } from '@/api/client';
import { qk } from '@/api/queryKeys';
import type { Category, Skill, SkillKind } from '@/api/types';
import { PageHeader } from '@/components/PageHeader';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Select, Textarea } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import { skillSchema, type SkillValues } from '@/lib/validation';
import { ProfileIncompleteBanner } from './ProfileIncompleteBanner';
import { useCategories, useMySkills } from './queries';

type ModalState = { mode: 'add'; kind: SkillKind } | { mode: 'edit'; skill: Skill } | null;

const KIND_TITLE: Record<SkillKind, string> = { OFFER: 'مهارات أقدّمها', WANT: 'مهارات أريد تعلّمها' };
const KIND_EMPTY: Record<SkillKind, { title: string; text: string }> = {
  OFFER: { title: 'لم تضف مهارة تقدّمها بعد', text: 'أضف ما تتقنه ليجدك من يحتاجه. أول مهارة تضيفها تصبح الأساسية.' },
  WANT: { title: 'لم تضف مهارة تريد تعلّمها', text: 'أضف ما تريد تعلّمه لنقترح عليك من يقدّمه.' },
};

function SkillFormModal({
  state,
  categories,
  skills,
  onClose,
}: {
  state: NonNullable<ModalState>;
  categories: Category[];
  skills: Skill[];
  onClose: () => void;
}) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const editing = state.mode === 'edit' ? state.skill : null;
  const kind: SkillKind = editing ? editing.kind : (state as { kind: SkillKind }).kind;

  // The same category cannot be added twice for the same kind (the server answers 409).
  const takenIds = new Set(skills.filter((s) => s.kind === kind && s.id !== editing?.id).map((s) => s.categoryId));
  const options = categories.filter((c) => !takenIds.has(c.id));

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SkillValues>({
    resolver: zodResolver(skillSchema),
    defaultValues: {
      categoryId: editing ? String(editing.categoryId) : '',
      description: editing?.description ?? '',
    },
  });

  const save = useMutation({
    mutationFn: (values: SkillValues) => {
      const categoryId = Number(values.categoryId);
      if (editing) {
        return clientApi.updateSkill(editing.id, {
          ...(categoryId !== editing.categoryId ? { categoryId } : {}),
          ...(values.description !== editing.description ? { description: values.description } : {}),
        });
      }
      return clientApi.addSkill({ categoryId, kind, description: values.description });
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: qk.skills }),
        queryClient.invalidateQueries({ queryKey: qk.profile }),
      ]);
      toast.success(editing ? 'تم تعديل المهارة' : 'تمت إضافة المهارة');
      onClose();
    },
    onError: (err) => toast.error(err),
  });

  const title = editing ? 'تعديل المهارة' : kind === 'OFFER' ? 'إضافة مهارة أقدّمها' : 'إضافة مهارة أريد تعلّمها';

  return (
    <Modal
      open
      onClose={onClose}
      title={title}
      dismissible={!save.isPending}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={save.isPending}>
            إلغاء
          </Button>
          <Button type="submit" form="skill-form" loading={save.isPending}>
            {editing ? 'حفظ' : 'إضافة'}
          </Button>
        </>
      }
    >
      <form id="skill-form" noValidate onSubmit={handleSubmit((v) => save.mutate(v))} className="space-y-4">
        <Select label="التصنيف" required error={errors.categoryId?.message} {...register('categoryId')}>
          <option value="">اختر التصنيف</option>
          {options.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
        {options.length === 0 && <p className="text-sm text-muted">أضفت كل التصنيفات المتاحة لهذا النوع.</p>}
        <Textarea
          label="وصف قصير"
          required
          maxLength={500}
          rows={4}
          placeholder={kind === 'OFFER' ? 'مثال: أعلّم الإنجليزية للمبتدئين' : 'مثال: أريد تعلّم تصميم الهوية البصرية'}
          error={errors.description?.message}
          {...register('description')}
        />
        {editing && <p className="text-xs text-muted">لا يمكن تغيير نوع المهارة بعد إضافتها.</p>}
      </form>
    </Modal>
  );
}

function SkillCard({
  skill,
  canDelete,
  onEdit,
  onDelete,
}: {
  skill: Skill;
  canDelete: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <li className="rounded-xl border border-line p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="brand">{skill.category.name}</Badge>
        {skill.isPrimary && (
          <Badge tone="premium">
            <Star className="h-3 w-3 fill-current" aria-hidden="true" />
            أساسية
          </Badge>
        )}
      </div>
      <p className="mt-2 text-ink">{skill.description}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button variant="outline" size="sm" onClick={onEdit}>
          <Pencil className="h-4 w-4" aria-hidden="true" />
          تعديل
        </Button>
        <Button variant="ghost" size="sm" onClick={onDelete} disabled={!canDelete} className="text-danger hover:bg-danger-soft">
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          حذف
        </Button>
        {!canDelete && <span className="text-xs text-muted">أضف مهارة أخرى تقدّمها أولاً لتتمكن من حذفها.</span>}
      </div>
    </li>
  );
}

export function SkillsPage() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const skillsQ = useMySkills();
  const categoriesQ = useCategories();
  const [modal, setModal] = useState<ModalState>(null);
  const [toDelete, setToDelete] = useState<Skill | null>(null);

  const remove = useMutation({
    mutationFn: (id: number) => clientApi.deleteSkill(id),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: qk.skills }),
        queryClient.invalidateQueries({ queryKey: qk.profile }),
      ]);
      toast.success('تم حذف المهارة');
      setToDelete(null);
    },
    onError: (err) => {
      toast.error(err);
      setToDelete(null);
    },
  });

  const failed = skillsQ.isError || categoriesQ.isError;
  const skills = skillsQ.data;
  const categories = categoriesQ.data;
  const offerCount = skills?.filter((s) => s.kind === 'OFFER').length ?? 0;

  const renderColumn = (kind: SkillKind) => {
    const list = skills?.filter((s) => s.kind === kind) ?? [];
    return (
      <Card>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">{KIND_TITLE[kind]}</h2>
          <Button size="sm" onClick={() => setModal({ mode: 'add', kind })} disabled={!categories}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            إضافة
          </Button>
        </div>
        {!skills ? (
          <Skeleton className="h-24" />
        ) : list.length === 0 ? (
          <EmptyState className="py-8" title={KIND_EMPTY[kind].title} description={KIND_EMPTY[kind].text} />
        ) : (
          <ul className="space-y-3">
            {list.map((s) => (
              <SkillCard
                key={s.id}
                skill={s}
                canDelete={!(s.isPrimary && offerCount <= 1)}
                onEdit={() => setModal({ mode: 'edit', skill: s })}
                onDelete={() => setToDelete(s)}
              />
            ))}
          </ul>
        )}
      </Card>
    );
  };

  return (
    <>
      <PageHeader title="مهاراتي" description="ما تقدّمه وما تريد تعلّمه. عليهما تقوم المطابقة." />
      <div className="mb-6">
        <ProfileIncompleteBanner />
      </div>

      {failed ? (
        <Card>
          <ErrorState
            error={skillsQ.error ?? categoriesQ.error}
            onRetry={() => {
              void skillsQ.refetch();
              void categoriesQ.refetch();
            }}
          />
        </Card>
      ) : (
        <>
          <Alert tone="info" title="قواعد المهارات" className="mb-6">
            <ul className="list-disc space-y-1 ps-5">
              <li>أول مهارة تقدّمها تصبح المهارة الأساسية تلقائياً.</li>
              <li>المهارة الأساسية تُعدَّل ولا تُحذف إلا بعد أن تضيف مهارة أخرى تقدّمها.</li>
              <li>لا يتكرر التصنيف نفسه في النوع نفسه.</li>
              <li>لا يكتمل ملفك قبل أن تضيف مهارة واحدة على الأقل تقدّمها.</li>
            </ul>
          </Alert>
          <div className="grid gap-6 lg:grid-cols-2">
            {renderColumn('OFFER')}
            {renderColumn('WANT')}
          </div>
          <p className="mt-6 flex items-center gap-2 text-sm text-muted">
            <Lightbulb className="h-4 w-4 shrink-0" aria-hidden="true" />
            تظهر لك اقتراحات من يقدّم ما تريد تعلّمه، ويتقدّم أولاً من يريد ما تقدّمه.
          </p>
        </>
      )}

      {modal && categories && skills && (
        <SkillFormModal
          key={modal.mode === 'edit' ? `edit-${modal.skill.id}` : `add-${modal.kind}`}
          state={modal}
          categories={categories}
          skills={skills}
          onClose={() => setModal(null)}
        />
      )}

      <ConfirmDialog
        open={toDelete !== null}
        title="حذف المهارة؟"
        description={toDelete ? `ستُحذف مهارة «${toDelete.category.name}» من ملفك.` : undefined}
        confirmLabel="حذف"
        loading={remove.isPending}
        onConfirm={() => toDelete && remove.mutate(toDelete.id)}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
