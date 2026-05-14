"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { usersService } from "@/services/users.service";
import { User, Role } from "@/types";
import { extractErrorMessage } from "@/lib/utils";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";

const baseSchema = z.object({
  name: z.string().min(1, "Requerido"),
  email: z.string().email("Email inválido"),
  password: z.string().optional(),
  role: z.nativeEnum(Role),
  specialty: z.string().optional(),
  birthDate: z.string().optional(),
});

// password is required only on create — validated at submit time via isEdit flag
const schema = baseSchema;

type FormValues = z.infer<typeof schema>;

interface UserFormDialogProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  user: User | null;
  onSuccess: () => void;
}

export function UserFormDialog({ open, onOpenChange, user, onSuccess }: UserFormDialogProps) {
  const isEdit = !!user;

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { role: Role.patient },
  });

  const selectedRole = watch("role");

  useEffect(() => {
    if (open) {
      if (user) {
        reset({
          name: user.name,
          email: user.email,
          role: user.role,
          specialty: user.doctor?.specialty ?? "",
          birthDate: user.patient?.birthDate
            ? user.patient.birthDate.split("T")[0]
            : "",
        });
      } else {
        reset({ role: Role.patient });
      }
    }
  }, [open, user, reset]);

  const mutation = useMutation({
    mutationFn: async (values: FormValues) => {
      // Strip empty optional strings so the backend never receives "" for ISO date fields
      const clean = {
        ...values,
        specialty: values.specialty || undefined,
        birthDate: values.birthDate || undefined,
      };

      if (isEdit && user) {
        return usersService.update(user.id, clean);
      }
      if (!clean.password) throw new Error("Contraseña requerida");
      return usersService.create({
        ...clean,
        password: clean.password,
      });
    },
    onSuccess: () => {
      toast.success(isEdit ? "Usuario actualizado" : "Usuario creado");
      onSuccess();
    },
    onError: (error) => toast.error(extractErrorMessage(error)),
  });

  const onSubmit = (values: FormValues) => mutation.mutate(values);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Editar usuario" : "Nuevo usuario"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2 space-y-1.5">
              <Label>Nombre completo</Label>
              <Input placeholder="Juan Pérez" {...register("name")} />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>

            <div className="col-span-2 space-y-1.5">
              <Label>Email</Label>
              <Input type="email" placeholder="juan@ejemplo.com" {...register("email")} />
              {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            </div>

            {!isEdit && (
              <div className="col-span-2 space-y-1.5">
                <Label>Contraseña</Label>
                <Input type="password" placeholder="Mínimo 6 caracteres" {...register("password")} />
                {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
              </div>
            )}

            <div className="col-span-2 space-y-1.5">
              <Label>Rol</Label>
              <Select
                value={selectedRole}
                onValueChange={(v) => setValue("role", v as Role)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={Role.admin}>Admin</SelectItem>
                  <SelectItem value={Role.doctor}>Doctor</SelectItem>
                  <SelectItem value={Role.patient}>Paciente</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {selectedRole === Role.doctor && (
              <div className="col-span-2 space-y-1.5">
                <Label>Especialidad</Label>
                <Input placeholder="Ej: Cardiología" {...register("specialty")} />
              </div>
            )}

            {selectedRole === Role.patient && (
              <div className="col-span-2 space-y-1.5">
                <Label>Fecha de nacimiento</Label>
                <Input type="date" {...register("birthDate")} />
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={mutation.isPending}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Guardando...</>
              ) : isEdit ? (
                "Guardar cambios"
              ) : (
                "Crear usuario"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
