import { useQuery } from '@tanstack/react-query';
import { clientApi } from '@/api/client';
import { qk } from '@/api/queryKeys';

export const useMyProfile = () => useQuery({ queryKey: qk.profile, queryFn: clientApi.getMyProfile });

export const useMySkills = () => useQuery({ queryKey: qk.skills, queryFn: clientApi.listMySkills });

export const useCategories = () =>
  useQuery({ queryKey: qk.categories, queryFn: clientApi.listCategories, staleTime: 60_000 });

export const useHoursSummary = () => useQuery({ queryKey: qk.hours, queryFn: clientApi.getHoursSummary });
