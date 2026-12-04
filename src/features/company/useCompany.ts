import { useQuery } from '@tanstack/react-query';
import { companyApi } from '@/api/company';
import { qk } from '@/api/queryKeys';

export const useMyCompany = () => useQuery({ queryKey: qk.company, queryFn: companyApi.getMyCompany });
