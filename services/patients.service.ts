import { api } from "@/lib/axios";
import {
  PaginatedResponse,
  Patient,
  QueryPatientsParams,
  UpdatePatientDto,
} from "@/types";

export const patientsService = {
  getAll: async (params?: QueryPatientsParams): Promise<PaginatedResponse<Patient>> => {
    const { data } = await api.get<PaginatedResponse<Patient>>("/patients", { params });
    return data;
  },

  getById: async (id: string): Promise<Patient> => {
    const { data } = await api.get<Patient>(`/patients/${id}`);
    return data;
  },

  update: async (id: string, dto: UpdatePatientDto): Promise<Patient> => {
    const { data } = await api.patch<Patient>(`/patients/${id}`, dto);
    return data;
  },
};
