import { api } from "@/lib/axios";
import {
  Doctor,
  PaginatedResponse,
  QueryDoctorsParams,
  UpdateDoctorDto,
} from "@/types";

export const doctorsService = {
  getAll: async (params?: QueryDoctorsParams): Promise<PaginatedResponse<Doctor>> => {
    const { data } = await api.get<PaginatedResponse<Doctor>>("/doctors", { params });
    return data;
  },

  getById: async (id: string): Promise<Doctor> => {
    const { data } = await api.get<Doctor>(`/doctors/${id}`);
    return data;
  },

  update: async (id: string, dto: UpdateDoctorDto): Promise<Doctor> => {
    const { data } = await api.patch<Doctor>(`/doctors/${id}`, dto);
    return data;
  },
};
