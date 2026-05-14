import { api } from "@/lib/axios";
import {
  CreateUserDto,
  PaginatedResponse,
  QueryUsersParams,
  ResetPasswordDto,
  UpdateUserDto,
  User,
} from "@/types";

export const usersService = {
  getAll: async (params?: QueryUsersParams): Promise<PaginatedResponse<User>> => {
    const { data } = await api.get<PaginatedResponse<User>>("/users", { params });
    return data;
  },

  getById: async (id: string): Promise<User> => {
    const { data } = await api.get<User>(`/users/${id}`);
    return data;
  },

  create: async (dto: CreateUserDto): Promise<User> => {
    const { data } = await api.post<User>("/users", dto);
    return data;
  },

  update: async (id: string, dto: UpdateUserDto): Promise<User> => {
    const { data } = await api.patch<User>(`/users/${id}`, dto);
    return data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/users/${id}`);
  },

  resetPassword: async (id: string, dto: ResetPasswordDto): Promise<void> => {
    await api.patch(`/users/${id}/reset-password`, dto);
  },
};
