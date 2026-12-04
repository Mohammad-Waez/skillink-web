import { del, get, post } from './http';
import type { AddEmployeeResult, MyCompany, PayPackageResult } from './types';

type Id = number | string;

/** Endpoints for the COMPANY role. */
export const companyApi = {
  getMyCompany: () => get<MyCompany>('/companies/me'),
  payPackage: () => post<PayPackageResult>('/companies/me/package/pay'),
  addEmployee: (email: string) => post<AddEmployeeResult>('/companies/me/employees', { email }),
  removeEmployee: (userId: Id) => del<{ message: string }>(`/companies/me/employees/${userId}`),
};
