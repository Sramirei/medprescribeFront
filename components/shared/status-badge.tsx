import { Badge } from "@/components/ui/badge";
import { PrescriptionStatus, Role } from "@/types";

interface StatusBadgeProps {
  status: PrescriptionStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  if (status === PrescriptionStatus.pending) {
    return <Badge variant="warning">Pendiente</Badge>;
  }
  return <Badge variant="success">Consumida</Badge>;
}

interface RoleBadgeProps {
  role: Role;
}

export function RoleBadge({ role }: RoleBadgeProps) {
  const variants: Record<Role, "info" | "purple" | "secondary"> = {
    [Role.admin]: "info",
    [Role.doctor]: "purple",
    [Role.patient]: "secondary",
  };

  const labels: Record<Role, string> = {
    [Role.admin]: "Admin",
    [Role.doctor]: "Doctor",
    [Role.patient]: "Paciente",
  };

  return <Badge variant={variants[role]}>{labels[role]}</Badge>;
}
