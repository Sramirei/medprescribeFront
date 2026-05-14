import { api } from "@/lib/axios";
import { AuthResponse, AuthTokens, JwtPayload, LoginDto } from "@/types";

export const authService = {
  login: async (dto: LoginDto): Promise<AuthResponse> => {
    const { data } = await api.post<AuthResponse>("/auth/login", dto);
    return data;
  },

  refresh: async (refreshToken: string): Promise<AuthTokens> => {
    const { data } = await api.post<AuthTokens>("/auth/refresh", {
      refreshToken,
    });
    return data;
  },

  profile: async (): Promise<JwtPayload> => {
    const { data } = await api.get<JwtPayload>("/auth/profile");
    return data;
  },

  logout: async (): Promise<void> => {
    await api.post("/auth/logout");
  },
};
