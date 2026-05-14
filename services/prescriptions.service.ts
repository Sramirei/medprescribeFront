import { api } from "@/lib/axios";
import {
  CreatePrescriptionDto,
  PaginatedResponse,
  Prescription,
  QueryPrescriptionParams,
} from "@/types";

export const prescriptionsService = {
  create: async (dto: CreatePrescriptionDto): Promise<Prescription> => {
    const { data } = await api.post<Prescription>("/prescriptions", dto);
    return data;
  },

  getAll: async (params?: QueryPrescriptionParams): Promise<PaginatedResponse<Prescription>> => {
    const { data } = await api.get<PaginatedResponse<Prescription>>("/prescriptions", { params });
    return data;
  },

  getById: async (id: string): Promise<Prescription> => {
    const { data } = await api.get<Prescription>(`/prescriptions/${id}`);
    return data;
  },

  consume: async (id: string): Promise<Prescription> => {
    const { data } = await api.put<Prescription>(`/prescriptions/${id}/consume`);
    return data;
  },

  downloadPdf: async (id: string): Promise<void> => {
    const response = await api.get(`/prescriptions/${id}/pdf`, {
      responseType: "blob",
    });

    const blob = new Blob([response.data], { type: "application/pdf" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `prescription-${id}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  },
};
