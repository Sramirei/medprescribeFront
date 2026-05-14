import { api } from "@/lib/axios";
import { AdminMetrics } from "@/types";

export const adminService = {
  getMetrics: async (): Promise<AdminMetrics> => {
    const { data } = await api.get<AdminMetrics>("/admin/metrics");
    return data;
  },
};
