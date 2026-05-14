"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { prescriptionsService } from "@/services/prescriptions.service";
import { PageContainer } from "@/components/layout/page-container";
import { DataTable, Column } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { RoleGuard } from "@/components/shared/role-guard";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Prescription, PrescriptionStatus, Role, SortOrder } from "@/types";
import { formatDate } from "@/lib/utils";
import { ClipboardList, Plus } from "lucide-react";
import Link from "next/link";

export default function DoctorPrescriptionsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<PrescriptionStatus | "all">("all");
  const [order] = useState<SortOrder>(SortOrder.DESC);

  const params = {
    page,
    limit: 10,
    order,
    ...(status !== "all" && { status }),
  };

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: queryKeys.prescriptions(params),
    queryFn: () => prescriptionsService.getAll(params),
  });

  const columns: Column<Prescription>[] = [
    {
      key: "code",
      header: "Código",
      cell: (p) => (
        <span className="font-mono text-xs text-muted-foreground">#{p.code}</span>
      ),
    },
    {
      key: "patient",
      header: "Paciente",
      cell: (p) => (
        <span className="text-sm font-medium">
          {p.patient?.user?.name ?? "—"}
        </span>
      ),
    },
    {
      key: "items",
      header: "Medicamentos",
      cell: (p) => (
        <span className="text-sm text-muted-foreground">
          {p.items.length} {p.items.length === 1 ? "ítem" : "ítems"}
        </span>
      ),
    },
    {
      key: "status",
      header: "Estado",
      cell: (p) => <StatusBadge status={p.status} />,
    },
    {
      key: "createdAt",
      header: "Fecha",
      cell: (p) => (
        <span className="text-xs text-muted-foreground">{formatDate(p.createdAt)}</span>
      ),
    },
    {
      key: "actions",
      header: "",
      className: "w-20",
      cell: (p) => (
        <Link href={`/doctor/prescriptions/${p.id}`}>
          <Button variant="ghost" size="sm" className="h-7 text-xs">
            Ver
          </Button>
        </Link>
      ),
    },
  ];

  return (
    <RoleGuard roles={[Role.doctor]}>
      <PageContainer
        title="Prescripciones"
        description="Historial de prescripciones emitidas"
        actions={
          <Link href="/doctor/prescriptions/new">
            <Button size="sm">
              <Plus className="h-4 w-4" />
              Nueva prescripción
            </Button>
          </Link>
        }
      >
        <div className="flex flex-wrap items-center gap-3">
          <Select
            value={status}
            onValueChange={(v) => { setStatus(v as PrescriptionStatus | "all"); setPage(1); }}
          >
            <SelectTrigger className="h-8 w-40 text-sm">
              <SelectValue placeholder="Estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los estados</SelectItem>
              <SelectItem value={PrescriptionStatus.pending}>Pendiente</SelectItem>
              <SelectItem value={PrescriptionStatus.consumed}>Consumida</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {error ? (
          <ErrorState error={error} onRetry={() => refetch()} />
        ) : (
          <>
            <DataTable
              columns={columns}
              data={data?.data ?? []}
              loading={isLoading}
              emptyState={
                <EmptyState
                  icon={ClipboardList}
                  title="Sin prescripciones"
                  description="Aún no has emitido prescripciones"
                  action={
                    <Link href="/doctor/prescriptions/new">
                      <Button size="sm">
                        <Plus className="h-4 w-4" /> Crear prescripción
                      </Button>
                    </Link>
                  }
                />
              }
            />
            {data && (
              <Pagination
                page={data.meta.page}
                totalPages={data.meta.totalPages}
                total={data.meta.total}
                limit={data.meta.limit}
                onPageChange={setPage}
              />
            )}
          </>
        )}
      </PageContainer>
    </RoleGuard>
  );
}
