"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { adminService } from "@/services/admin.service";
import { PageContainer } from "@/components/layout/page-container";
import { MetricCard } from "@/components/shared/metric-card";
import { ErrorState } from "@/components/shared/error-state";
import { RoleGuard } from "@/components/shared/role-guard";
import { Role } from "@/types";
import {
  Stethoscope,
  Heart,
  FileText,
  ClipboardCheck,
  Clock,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

export default function AdminDashboard() {
  const { data: metrics, isLoading, error, refetch } = useQuery({
    queryKey: queryKeys.adminMetrics,
    queryFn: adminService.getMetrics,
  });

  return (
    <RoleGuard roles={[Role.admin]}>
      <PageContainer title="Dashboard" description="Resumen general del sistema">
        {error ? (
          <ErrorState error={error} onRetry={() => refetch()} />
        ) : (
          <>
            {/* Metric cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <MetricCard
                title="Doctores"
                value={metrics?.totals.doctors ?? 0}
                icon={Stethoscope}
                color="purple"
                loading={isLoading}
                description="activos"
              />
              <MetricCard
                title="Pacientes"
                value={metrics?.totals.patients ?? 0}
                icon={Heart}
                color="green"
                loading={isLoading}
                description="registrados"
              />
              <MetricCard
                title="Prescripciones"
                value={metrics?.totals.prescriptions ?? 0}
                icon={FileText}
                color="default"
                loading={isLoading}
                description="total emitidas"
              />
              <MetricCard
                title="Pendientes"
                value={metrics?.byStatus.pending ?? 0}
                icon={Clock}
                color="amber"
                loading={isLoading}
                description="sin consumir"
              />
              <MetricCard
                title="Consumidas"
                value={metrics?.byStatus.consumed ?? 0}
                icon={ClipboardCheck}
                color="green"
                loading={isLoading}
                description="procesadas"
              />
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              {/* Prescriptions chart */}
              <Card>
                <CardHeader>
                  <CardTitle>Estado de prescripciones</CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div className="h-48 animate-pulse rounded bg-muted" />
                  ) : (
                    <ResponsiveContainer width="100%" height={180}>
                      <PieChart>
                        <Pie
                          data={[
                            { name: "Pendientes", value: metrics?.byStatus.pending ?? 0 },
                            { name: "Consumidas", value: metrics?.byStatus.consumed ?? 0 },
                          ]}
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={80}
                          paddingAngle={4}
                          dataKey="value"
                        >
                          <Cell fill="#f59e0b" />
                          <Cell fill="#10b981" />
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            background: "hsl(var(--popover))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "6px",
                            fontSize: "12px",
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                  <div className="mt-2 flex justify-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-amber-400" /> Pendientes
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" /> Consumidas
                    </span>
                  </div>
                </CardContent>
              </Card>

              {/* Top doctors */}
              <Card>
                <CardHeader>
                  <CardTitle>Top doctores</CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div className="space-y-3">
                      {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="h-8 animate-pulse rounded bg-muted" />
                      ))}
                    </div>
                  ) : !metrics?.topDoctors?.length ? (
                    <p className="text-sm text-muted-foreground">Sin datos aún</p>
                  ) : (
                    <ResponsiveContainer width="100%" height={180}>
                      <BarChart
                        data={metrics.topDoctors.map((d) => ({
                          name: d.name?.split(" ")[0] ?? "Doctor",
                          prescripciones: d.prescriptionsCount,
                        }))}
                        layout="vertical"
                        margin={{ left: 0, right: 10 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                        <XAxis type="number" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                        <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={60} />
                        <Tooltip
                          contentStyle={{
                            background: "hsl(var(--popover))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "6px",
                            fontSize: "12px",
                          }}
                        />
                        <Bar dataKey="prescripciones" fill="hsl(var(--primary))" radius={[0, 3, 3, 0]} maxBarSize={20} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </CardContent>
              </Card>
            </div>

          </>
        )}
      </PageContainer>
    </RoleGuard>
  );
}
