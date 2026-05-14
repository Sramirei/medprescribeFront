# MedPrescribe — Frontend

Plataforma profesional de gestión de prescripciones médicas. Stack moderno con Next.js 15, TypeScript, TailwindCSS, shadcn/ui, TanStack Query y Zustand.

## Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript (strict)
- **Styles:** TailwindCSS + CSS variables
- **UI Components:** shadcn/ui (Radix UI)
- **State:** Zustand (auth) + TanStack Query (server state)
- **Forms:** React Hook Form + Zod
- **HTTP:** Axios con interceptors auto-refresh
- **Charts:** Recharts
- **Notifications:** Sonner
- **Theme:** next-themes (dark/light)

## Setup

```bash
# 1. Instalar dependencias
npm install

# 2. Variables de entorno
cp .env.example .env.local
# editar NEXT_PUBLIC_API_URL=http://localhost:3000

# 3. Iniciar backend
cd ../Back && npm run start:dev

# 4. Iniciar frontend
npm run dev
```

Abrir [http://localhost:3001](http://localhost:3001)

## Estructura

```
├── app/
│   ├── (auth)/login/          # Página de login
│   └── (app)/
│       ├── layout.tsx          # Layout protegido con sidebar
│       ├── admin/              # Dashboard + gestión usuarios
│       ├── doctor/             # Prescripciones doctor
│       └── patient/            # Prescripciones paciente
├── components/
│   ├── ui/                     # Primitivos shadcn/ui
│   ├── layout/                 # Sidebar, Header, PageContainer
│   └── shared/                 # DataTable, EmptyState, StatusBadge...
├── modules/
│   ├── admin/                  # UserFormDialog, ResetPasswordDialog
│   └── doctor/                 # PrescriptionForm
├── services/                   # API calls (auth, users, prescriptions...)
├── store/                      # Zustand stores
├── hooks/                      # Custom hooks
├── lib/                        # axios, utils, query-keys
├── providers/                  # QueryProvider, AuthProvider, ThemeProvider
├── types/                      # TypeScript types & enums
└── middleware.ts                # RBAC route protection
```

## Auth Flow

1. Usuario entra a `/login` con email + password
2. Backend devuelve `accessToken` + `refreshToken` + `user`
3. `accessToken` → memoria (Zustand)
4. `refreshToken` → cookie segura (js-cookie)
5. Axios interceptor: en cada request adjunta `accessToken`
6. En 401: interceptor refresca automáticamente, reinvoca la request original
7. Si refresh falla → logout automático + redirect a `/login`
8. Al recargar: `AuthProvider` lee la cookie y refresca los tokens silenciosamente

## RBAC

| Rol     | Rutas                        |
|---------|------------------------------|
| admin   | `/admin`, `/admin/users`     |
| doctor  | `/doctor/prescriptions`      |
| patient | `/patient/prescriptions`     |

- `middleware.ts` protege las rutas SSR
- `RoleGuard` protege los componentes client-side
- Redirects automáticos según rol

## Credenciales de demo

| Rol     | Email             | Password   |
|---------|-------------------|------------|
| Admin   | admin@test.com    | admin123   |
| Doctor  | dr@test.com       | dr123      |
| Paciente| patient@test.com  | patient123 |

## Comandos

```bash
npm run dev      # Desarrollo (puerto 3001 si 3000 está ocupado)
npm run build    # Build producción
npm run start    # Iniciar producción
npm run lint     # Linting
```

## Deployment

```bash
# Vercel (recomendado)
vercel deploy

# Variables de entorno requeridas:
NEXT_PUBLIC_API_URL=https://tu-backend.com
```
