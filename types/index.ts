// ─── Enums ────────────────────────────────────────────────────────────────────

export enum Role {
  admin = "admin",
  doctor = "doctor",
  patient = "patient",
}

export enum PrescriptionStatus {
  pending = "pending",
  consumed = "consumed",
}

export enum SortOrder {
  ASC = "asc",
  DESC = "desc",
}

export enum UserOrderBy {
  CREATED_AT = "createdAt",
  NAME = "name",
  EMAIL = "email",
  ROLE = "role",
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export interface LoginDto {
  email: string;
  password: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse extends AuthTokens {
  user: AuthUser;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  doctorId: string | null;
  patientId: string | null;
}

export interface JwtPayload {
  sub: string;
  email: string;
  role: Role;
  name: string;
  doctorId?: string | null;
  patientId?: string | null;
}

// ─── Pagination ───────────────────────────────────────────────────────────────

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  order?: SortOrder;
}

// ─── User ─────────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  doctorId: string | null;
  patientId: string | null;
  doctor?: Doctor;
  patient?: Patient;
}

export interface CreateUserDto {
  name: string;
  email: string;
  password: string;
  role: Role;
  specialty?: string;
  birthDate?: string;
}

export interface UpdateUserDto {
  name?: string;
  email?: string;
  password?: string;
  role?: Role;
  specialty?: string;
  birthDate?: string;
}

export interface ResetPasswordDto {
  newPassword: string;
}

export interface QueryUsersParams extends PaginationParams {
  query?: string;
  role?: Role;
  orderBy?: UserOrderBy;
}

// ─── Doctor ───────────────────────────────────────────────────────────────────

export interface Doctor {
  id: string;
  userId: string;
  specialty: string | null;
  user?: User;
}

export interface UpdateDoctorDto {
  specialty?: string;
}

export interface QueryDoctorsParams extends PaginationParams {
  query?: string;
}

// ─── Patient ──────────────────────────────────────────────────────────────────

export interface Patient {
  id: string;
  userId: string;
  birthDate: string | null;
  user?: User;
}

export interface UpdatePatientDto {
  birthDate?: string;
}

export interface QueryPatientsParams extends PaginationParams {
  query?: string;
}

// ─── Prescription ─────────────────────────────────────────────────────────────

export interface PrescriptionItem {
  id: string;
  prescriptionId: string;
  name: string;
  dosage: string | null;
  quantity: number | null;
  instructions: string | null;
}

export interface Prescription {
  id: string;
  code: string;
  status: PrescriptionStatus;
  notes: string | null;
  createdAt: string;
  consumedAt: string | null;
  patientId: string;
  authorId: string;
  patient?: Patient & { user?: User };
  author?: Doctor & { user?: User };
  items: PrescriptionItem[];
}

export interface CreatePrescriptionItemDto {
  name: string;
  dosage?: string;
  quantity?: number;
  instructions?: string;
}

export interface CreatePrescriptionDto {
  patientId: string;
  notes?: string;
  items: CreatePrescriptionItemDto[];
}

export interface QueryPrescriptionParams extends PaginationParams {
  status?: PrescriptionStatus;
  from?: string;
  to?: string;
}

// ─── Admin Metrics ────────────────────────────────────────────────────────────

export interface AdminMetrics {
  totals: {
    doctors: number;
    patients: number;
    prescriptions: number;
  };
  byStatus: {
    pending: number;
    consumed: number;
  };
  byDay: Array<{
    day: string;
    count: number;
  }>;
  topDoctors: Array<{
    id: string;
    name: string;
    email: string;
    specialty: string | null;
    prescriptionsCount: number;
  }>;
}

// ─── API Error ────────────────────────────────────────────────────────────────

export interface ApiError {
  message: string | string[];
  error: string;
  statusCode: number;
}
