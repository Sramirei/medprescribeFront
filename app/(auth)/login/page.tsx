"use client";

import { Suspense } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/store/auth.store";
import { Role } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Stethoscope, Eye, EyeOff, Loader2, ShieldCheck, Activity } from "lucide-react";
import { extractErrorMessage } from "@/lib/utils";

const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(3, "Mínimo 3 caracteres"),
});

type LoginForm = z.infer<typeof loginSchema>;

const DEMO_CREDENTIALS = [
  {
    role: "Admin",
    email: "admin@test.com",
    password: "admin123",
    color: "bg-sky-50 border-sky-200 hover:bg-sky-100 dark:bg-sky-900/20 dark:border-sky-800",
    icon: ShieldCheck,
    iconColor: "text-sky-600 dark:text-sky-400",
  },
  {
    role: "Doctor",
    email: "dr@test.com",
    password: "dr123",
    color: "bg-purple-50 border-purple-200 hover:bg-purple-100 dark:bg-purple-900/20 dark:border-purple-800",
    icon: Stethoscope,
    iconColor: "text-purple-600 dark:text-purple-400",
  },
  {
    role: "Paciente",
    email: "patient@test.com",
    password: "patient123",
    color: "bg-emerald-50 border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-900/20 dark:border-emerald-800",
    icon: Activity,
    iconColor: "text-emerald-600 dark:text-emerald-400",
  },
];

const ROLE_REDIRECTS: Record<Role, string> = {
  [Role.admin]: "/admin",
  [Role.doctor]: "/doctor/prescriptions",
  [Role.patient]: "/patient/prescriptions",
};

// Inner component that uses useSearchParams — must be inside Suspense
function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    try {
      const response = await authService.login(data);
      login(response.user, response.accessToken, response.refreshToken);
      toast.success(`Bienvenido, ${response.user.name}`);
      const redirect = searchParams.get("redirect") ?? ROLE_REDIRECTS[response.user.role];
      router.push(redirect);
    } catch (error) {
      toast.error(extractErrorMessage(error));
    }
  };

  const fillCredentials = (email: string, password: string) => {
    setValue("email", email, { shouldValidate: true });
    setValue("password", password, { shouldValidate: true });
  };

  return (
    <div className="w-full max-w-sm space-y-7">
      {/* Header */}
      <div className="space-y-1">
        <div className="mb-4 flex items-center gap-2 lg:hidden">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary">
            <Stethoscope className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="text-sm font-semibold">MedPrescribe</span>
        </div>
        <h1 className="text-xl font-semibold tracking-tight">Iniciar sesión</h1>
        <p className="text-sm text-muted-foreground">
          Ingresa tus credenciales para continuar
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="tu@email.com"
            autoComplete="email"
            aria-invalid={!!errors.email}
            {...register("email")}
          />
          {errors.email && (
            <p className="text-xs text-destructive">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">Contraseña</Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              autoComplete="current-password"
              aria-invalid={!!errors.password}
              className="pr-9"
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              tabIndex={-1}
              aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="text-xs text-destructive">{errors.password.message}</p>
          )}
        </div>

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Ingresando...
            </>
          ) : (
            "Ingresar"
          )}
        </Button>
      </form>

      {/* Demo credentials */}
      <div className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground">Credenciales de demo</p>
        <div className="grid gap-2">
          {DEMO_CREDENTIALS.map((cred) => (
            <button
              key={cred.role}
              type="button"
              onClick={() => fillCredentials(cred.email, cred.password)}
              className={`flex items-center gap-3 rounded-lg border p-2.5 text-left text-xs transition-colors ${cred.color}`}
            >
              <cred.icon className={`h-4 w-4 shrink-0 ${cred.iconColor}`} />
              <div className="min-w-0 flex-1">
                <span className="font-medium">{cred.role}</span>
                <span className="ml-2 text-muted-foreground">{cred.email}</span>
              </div>
              <span className="text-[10px] text-muted-foreground/60">click para llenar</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left panel — branding */}
      <div className="hidden flex-col justify-between bg-[#0c4a6e] p-10 lg:flex">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15">
            <Stethoscope className="h-4 w-4 text-white" />
          </div>
          <span className="text-sm font-semibold text-white/90">MedPrescribe</span>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-widest text-sky-300/70">
              Plataforma clínica
            </p>
            <h2 className="text-3xl font-light leading-snug text-white">
              Gestión de prescripciones
              <br />
              <span className="font-semibold">médicas moderna</span>
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-sky-100/60">
            Flujo completo para doctores y pacientes. Crea, gestiona y descarga prescripciones con trazabilidad total.
          </p>
        </div>
      </div>

      {/* Right panel — form wrapped in Suspense (required by Next.js for useSearchParams) */}
      <div className="flex items-center justify-center p-8">
        <Suspense fallback={<div className="w-full max-w-sm animate-pulse space-y-4">
          <div className="h-6 rounded bg-muted w-1/2" />
          <div className="h-10 rounded bg-muted" />
          <div className="h-10 rounded bg-muted" />
          <div className="h-10 rounded bg-muted" />
        </div>}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
