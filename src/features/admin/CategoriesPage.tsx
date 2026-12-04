import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Eye, EyeOff, Pencil, Plus, Tags } from 'lucide-react';
import { z } from 'zod';
import { adminApi } from '@/api/admin';
import { qk } from '@/api/queryKeys';
import type { Category } from '@/api/types';
import { PageHeader } from '@/components/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { Table } from '@/components/ui/Table';
import { useToast } from '@/components/ui/Toast';
import { formatDate } from '@/lib/format';
import { nameSchema } from '@/lib/validation';

const categorySchema = z.object({ name: nameSchema });
type CategoryValues = z.infer<typeof categorySchema>;

function useRefreshCategories() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: qk.adminCategories });
}

function CreateForm() {
  const toast = useToast();
  const refresh = useRefreshCategories();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CategoryValues>({ resolver: zodResolver(categorySchema), defaultValues: { name: '' } });

  const create = useMutation({
    mutationFn: (v: CategoryValues) => adminApi.createCategory(v.name),
    onSuccess: async () => {
      await refresh();
      reset();
      toast.success('تمت إضافة التصنيف');
    },
    onError: (err) => toast.error(err),
  });

  return (
    <Card className="mb-6">
      <CardHeader title="إضافة تصنيف" description="لا يُحذف التصنيف. يمكن إخفاؤه عن المستخدمين الجدد فقط." />
      <form noValidate onSubmit={handleSubmit((v) => create.mutate(v))} className="flex flex-wrap items-start gap-3">
        <div className="min-w-[14rem] flex-1">
          <Input label="اسم التصنيف" maxLength={100} error={errors.name?.message} {...register('name')} />
        </div>
        <Button type="submit" className="mt-[1.65rem]" loading={create.isPending}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          إضافة
        </Button>
      </form>
    </Card>
  );
}

function RenameModal({ category, onClose }: { category: Category; onClose: () => void }) {
  const toast = useToast();
  const refresh = useRefreshCategories();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CategoryValues>({ resolver: zodResolver(categorySchema), defaultValues: { name: category.name } });

  const rename = useMutation({
    mutationFn: (v: CategoryValues) => adminApi.updateCategory(category.id, { name: v.name }),
    onSuccess: async () => {
      await refresh();
      toast.success('تم تغيير الاسم');
      onClose();
    },
    onError: (err) => toast.error(err),
  });

  return (
    <Modal
      open
      onClose={onClose}
      title="تغيير اسم التصنيف"
      size="sm"
      dismissible={!rename.isPending}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={rename.isPending}>
            إلغاء
          </Button>
          <Button type="submit" form="rename-form" loading={rename.isPending}>
            حفظ
          </Button>
        </>
      }
    >
      <form id="rename-form" noValidate onSubmit={handleSubmit((v) => rename.mutate(v))}>
        <Input label="الاسم الجديد" maxLength={100} error={errors.name?.message} {...register('name')} />
      </form>
    </Modal>
  );
}

export function CategoriesPage() {
  const toast = useToast();
  const refresh = useRefreshCategories();
  const query = useQuery({ queryKey: qk.adminCategories, queryFn: adminApi.listAllCategories });
  const [renaming, setRenaming] = useState<Category | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const toggleHidden = useMutation({
    mutationFn: (c: Category) => adminApi.updateCategory(c.id, { isHidden: !c.isHidden }),
    onMutate: (c) => setBusyId(c.id),
    onSuccess: async (_r, c) => {
      await refresh();
      toast.success(c.isHidden ? 'أصبح التصنيف ظاهراً' : 'أُخفي التصنيف عن المستخدمين الجدد');
    },
    onError: (err) => toast.error(err),
    onSettled: () => setBusyId(null),
  });

  return (
    <>
      <PageHeader title="التصنيفات" description="تصنيفات المهارات التي يختار منها المستخدمون." />
      <CreateForm />
      <Card padded={false}>
        {query.isError ? (
          <ErrorState error={query.error} onRetry={() => void query.refetch()} retrying={query.isFetching} />
        ) : !query.data ? (
          <div className="space-y-2 p-5">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-10" />
            ))}
          </div>
        ) : query.data.length === 0 ? (
          <EmptyState icon={Tags} title="لا تصنيفات بعد" description="أضف أول تصنيف ليختار منه المستخدمون مهاراتهم." />
        ) : (
          <Table
            caption="كل التصنيفات"
            rows={query.data}
            rowKey={(c) => c.id}
            columns={[
              { key: 'name', header: 'الاسم', cell: (c) => <span className="font-semibold text-ink-strong">{c.name}</span> },
              { key: 'status', header: 'الحالة', cell: (c) => <Badge tone={c.isHidden ? 'neutral' : 'success'}>{c.isHidden ? 'مخفي' : 'ظاهر'}</Badge> },
              { key: 'date', header: 'أُضيف في', hideOnMobile: true, cell: (c) => formatDate(c.createdAt) },
              {
                key: 'actions',
                header: '',
                className: 'text-end',
                cell: (c) => (
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="sm" onClick={() => setRenaming(c)}>
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                      تغيير الاسم
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => toggleHidden.mutate(c)} loading={busyId === c.id}>
                      {busyId !== c.id && (c.isHidden ? <Eye className="h-4 w-4" aria-hidden="true" /> : <EyeOff className="h-4 w-4" aria-hidden="true" />)}
                      {c.isHidden ? 'إظهار' : 'إخفاء'}
                    </Button>
                  </div>
                ),
              },
            ]}
          />
        )}
      </Card>
      {renaming && <RenameModal key={renaming.id} category={renaming} onClose={() => setRenaming(null)} />}
    </>
  );
}
