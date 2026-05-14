"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/auth.store";
import { authService } from "@/services/auth.service";
import { getRefreshToken, setAccessToken, setRefreshToken } from "@/lib/axios";
import { Role } from "@/types";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setUser, logout, setLoading } = useAuthStore();

  useEffect(() => {
    const initAuth = async () => {
      const refreshToken = getRefreshToken();

      if (!refreshToken) {
        setLoading(false);
        return;
      }

      try {
        // Refresh to get a fresh access token
        const tokens = await authService.refresh(refreshToken);
        setAccessToken(tokens.accessToken);
        setRefreshToken(tokens.refreshToken);

        // Fetch profile
        const profile = await authService.profile();
        setUser({
          id: profile.sub,
          email: profile.email,
          name: profile.name,
          role: profile.role as Role,
          doctorId: profile.doctorId ?? null,
          patientId: profile.patientId ?? null,
        });
      } catch {
        logout();
      }
    };

    initAuth();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <>{children}</>;
}
