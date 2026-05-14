"use client";

import { useAuthStore } from "@/store/auth.store";
import { Role } from "@/types";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { FullPageLoader } from "./loading-overlay";

interface RoleGuardProps {
  roles: Role[];
  children: React.ReactNode;
  redirectTo?: string;
}

export function RoleGuard({ roles, children, redirectTo = "/login" }: RoleGuardProps) {
  const { user, isAuthenticated, isLoading } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated) {
      router.replace(redirectTo);
      return;
    }

    if (user && !roles.includes(user.role)) {
      const roleRedirects: Record<Role, string> = {
        [Role.admin]: "/admin",
        [Role.doctor]: "/doctor/prescriptions",
        [Role.patient]: "/patient/prescriptions",
      };
      router.replace(roleRedirects[user.role]);
    }
  }, [isLoading, isAuthenticated, user, roles, router, redirectTo]);

  if (isLoading) return <FullPageLoader label="Verificando sesión..." />;
  if (!isAuthenticated) return null;
  if (user && !roles.includes(user.role)) return null;

  return <>{children}</>;
}
