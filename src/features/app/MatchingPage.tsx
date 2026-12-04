import { useState } from 'react';
import { Link } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { SearchX, Users } from 'lucide-react';
import { clientApi } from '@/api/client';
import { qk } from '@/api/queryKeys';
import type { MatchItem, MatchSearchParams, SessionType } from '@/api/types';
import { PageHeader } from '@/components/PageHeader';
import { buttonStyles } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Input, Select } from '@/components/ui/Input';
import { Pagination } from '@/components/ui/Pagination';
import { Skeleton } from '@/components/ui/Skeleton';
import { Tabs } from '@/components/ui/Tabs';
import { useDebouncedValue } from '@/lib/useDebouncedValue';
import { MatchCard } from './MatchCard';
import { ProfileIncompleteBanner } from './ProfileIncompleteBanner';
import { useCategories } from './queries';
import { CreateRequestModal, type RequestableSkill } from './requests/CreateRequestModal';

type Mode = 'suggestions' | 'search';
const LIMIT = 10;
const MIN_QUERY = 2;
const MAX_QUERY = 50;

/** The skills a request can target: every matched skill, or the top-level one if the list is missing. */
function requestableSkills(item: MatchItem): RequestableSkill[] {
  if (item.matchedSkills.length === 0) {
    return [{ id: item.skillId, categoryName: item.category.name, description: item.description }];
  }
  return item.matchedSkills.map((s) => ({ id: s.skillId, categoryName: s.category.name, description: s.description }));
}

export function MatchingPage() {
  const [mode, setMode] = useState<Mode>('suggestions');
  const [sessionType, setSessionType] = useState<SessionType | ''>('');
  const [categoryId, setCategoryId] = useState('');
  const [text, setText] = useState('');
  const [page, setPage] = useState(1);
  const [requesting, setRequesting] = useState<MatchItem | null>(null);
  const categories = useCategories();

  // The server needs 2-50 characters; the box waits 400ms after typing before searching.
  const debounced = useDebouncedValue(text.trim(), 400);
  const q = debounced.length >= MIN_QUERY ? debounced : '';
  const typedTooShort = text.trim().length > 0 && text.trim().length < MIN_QUERY;

  const common = { page, limit: LIMIT, ...(sessionType ? { sessionType } : {}) };
  const searchParams: MatchSearchParams = {
    ...common,
    ...(categoryId ? { categoryId: Number(categoryId) } : {}),
    ...(q ? { q } : {}),
  };
  // At least one of category or text is required to search.
  const searchReady = mode === 'search' && (categoryId !== '' || q !== '');

  const query = useQuery({
    queryKey: mode === 'suggestions' ? qk.suggestions(common) : qk.search(searchParams),
    queryFn: () => (mode === 'suggestions' ? clientApi.getSuggestions(common) : clientApi.search(searchParams)),
    enabled: mode === 'suggestions' || searchReady,
    placeholderData: keepPreviousData,
  });

  const changeMode = (m: Mode) => {
    setMode(m);
    setPage(1);
  };

  const data = query.data;

  return (
    <>
      <PageHeader title="المطابقة" description="من يقدّم ما تريد تعلّمه. من يتطابق معك من الجهتين يظهر أولاً، ثم الأعضاء المميزون، ثم الأعلى تقييماً." />
      <div className="mb-6">
        <ProfileIncompleteBanner />
      </div>

      <Tabs
        label="طريقة العرض"
        value={mode}
        onChange={changeMode}
        items={[
          { value: 'suggestions', label: 'اقتراحات لك' },
          { value: 'search', label: 'بحث' },
        ]}
        className="mb-4 max-w-md"
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        {mode === 'search' && (
          <>
            <div className="sm:col-span-2">
              <Input
                label="ابحث بكلمة"
                type="search"
                maxLength={MAX_QUERY}
                placeholder="مثال: تصميم، إنجليزي، عزف"
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  setPage(1);
                }}
                hint="يبحث في وصف مهارة المقدّم واسم تصنيفها. اكتب حرفين على الأقل."
                error={typedTooShort ? 'اكتب حرفين على الأقل للبحث' : undefined}
              />
            </div>
            <Select
              label="التصنيف"
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                setPage(1);
              }}
              error={categories.isError ? 'تعذّر تحميل التصنيفات' : undefined}
            >
              <option value="">كل التصنيفات</option>
              {categories.data?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </>
        )}
        <Select
          label="نوع الجلسة"
          value={sessionType}
          onChange={(e) => {
            setSessionType(e.target.value as SessionType | '');
            setPage(1);
          }}
        >
          <option value="">الكل</option>
          <option value="ONLINE">أونلاين</option>
          <option value="IN_PERSON">وجهاً لوجه</option>
        </Select>
      </div>

      {mode === 'search' && !searchReady ? (
        <Card>
          <EmptyState icon={Users} title="ابحث بكلمة أو اختر تصنيفاً" description="اكتب ما تريد تعلّمه، أو اختر مهارة من القائمة، لنعرض لك من يقدّمها." />
        </Card>
      ) : query.isError ? (
        <Card>
          <ErrorState error={query.error} onRetry={() => void query.refetch()} retrying={query.isFetching} />
        </Card>
      ) : !data ? (
        <div className="space-y-3" aria-busy="true">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      ) : data.items.length === 0 ? (
        <Card>
          {mode === 'suggestions' ? (
            <EmptyState
              icon={SearchX}
              title="لا اقتراحات الآن"
              description="الاقتراحات تعتمد على المهارات التي تريد تعلّمها. أضف مهارة تريدها، أو جرّب البحث."
              action={
                <Link to="/app/skills" className={buttonStyles({ variant: 'primary' })}>
                  إدارة مهاراتي
                </Link>
              }
            />
          ) : (
            <EmptyState icon={SearchX} title="لا نتائج" description="لا أحد يطابق هذا البحث حالياً. جرّب كلمة أخرى أو تصنيفاً آخر أو نوع جلسة آخر." />
          )}
        </Card>
      ) : (
        <div aria-busy={query.isFetching} className={query.isPlaceholderData ? 'opacity-60 transition-opacity' : undefined}>
          <ul className="space-y-3">
            {data.items.map((item) => (
              <MatchCard key={item.user.id} item={item} onRequest={setRequesting} />
            ))}
          </ul>
          {/* meta.total counts people, and each person appears once. */}
          <Card padded={false} className="mt-4">
            <Pagination meta={data.meta} onPageChange={setPage} disabled={query.isFetching} />
          </Card>
        </div>
      )}

      {requesting && (
        <CreateRequestModal
          key={requesting.user.id}
          skills={requestableSkills(requesting)}
          providerName={requesting.user.name}
          onClose={() => setRequesting(null)}
        />
      )}
    </>
  );
}
