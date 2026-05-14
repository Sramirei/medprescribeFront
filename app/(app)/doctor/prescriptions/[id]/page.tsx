"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { prescriptionsService } from "@/services/prescriptions.service";
import { PageContainer } from "@/components/layout/page-container";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { LoadingOverlay } from "@/components/shared/loading-overlay";
import { RoleGuard } from "@/components/shared/role-guard";
import { Role } from "@/types";
import { formatDateTime } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Pill } from "lucide-react";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";

export default function DoctorPrescriptionDetailPage() {
  const { id } = useParams<{ id: string }>();

  const { data: prescription, isLoading, error, refetch } = useQuery({
    queryKey: queryKeys.prescription(id),
    queryFn: () => prescriptionsService.getById(id),
    enabled: !!id,
  });

  return (
    <RoleGuard roles={[Role.doctor]}>
      <PageContainer
        title="Detalle de prescripción"
        actions={
          <Link href="/doctor/prescriptions">
            <Button variant="outline" size="sm">
              <ChevronLeft className="h-4 w-4" /> Volver
            </Button>
          </Link>
        }
      >
        {isLoading ? (
          <LoadingOverlay label="Cargando prescripción..." />
        ) : error ? (
          <ErrorState error={error} onRetry={() => refetch()} />
        ) : prescription ? (
          <div className="grid gap-4 lg:grid-cols-3">
            {/* Main info */}
            <Card className="lg:col-span-2">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-base">
                    Prescripción{" "}
                    <span className="font-mono text-sm text-muted-foreground">
                      #{prescription.code}
                    </span>
                  </CardTitle>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {formatDateTime(prescription.createdAt)}
                  </p>
                </div>
                <StatusBadge status={prescription.status} />
              </CardHeader>
              <Separator />
              <CardContent className="pt-5">
                <div className="space-y-5">
                  {/* Patient */}
                  <div>
                    <p className="mb-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Paciente
                    </p>
                    <p className="text-sm font-medium">
                      {prescription.patient?.user?.name ?? "—"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {prescription.patient?.user?.email ?? "—"}
                    </p>
                  </div>

                  {/* Notes */}
                  {prescription.notes && (
                    <div>
                      <p className="mb-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                        Notas clínicas
                      </p>
                      <p className="text-sm leading-relaxed text-foreground/80">
                        {prescription.notes}
                      </p>
                    </div>
                  )}

                  <Separator />

                  {/* Items */}
                  <div>
                    <p className="mb-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Medicamentos ({prescription.items.length})
                    </p>
                    <div className="space-y-2.5">
                      {prescription.items.map((item, idx) => (
                        <div
                          key={item.id}
                          className="flex items-start gap-3 rounded-lg border bg-muted/20 p-3"
                        >
                          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary/10">
                            <Pill className="h-3.5 w-3.5 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-muted-foreground">
                                {idx + 1}.
                              </span>
                              <span className="text-sm font-medium">{item.name}</span>
                              {item.dosage && (
                                <span className="text-xs text-muted-foreground">
                                  · {item.dosage}
                                </span>
                              )}
                              {item.quantity && (
                                <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium">
                                  ×{item.quantity}
                                </span>
                              )}
                            </div>
                            {item.instructions && (
                              <p className="mt-0.5 text-xs text-muted-foreground">
                                {item.instructions}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Sidebar info */}
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Información</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Estado</span>
                    <StatusBadge status={prescription.status} />
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Creada</span>
                    <span>{formatDateTime(prescription.createdAt)}</span>
                  </div>
                  {prescription.consumedAt && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Consumida</span>
                      <span>{formatDateTime(prescription.consumedAt)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Ítems</span>
                    <span>{prescription.items.length}</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        ) : null}
      </PageContainer>
    </RoleGuard>
  );
}
