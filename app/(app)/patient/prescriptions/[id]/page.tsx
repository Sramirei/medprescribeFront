"use client";

import { useParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { prescriptionsService } from "@/services/prescriptions.service";
import { PageContainer } from "@/components/layout/page-container";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { LoadingOverlay } from "@/components/shared/loading-overlay";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { RoleGuard } from "@/components/shared/role-guard";
import { Role, PrescriptionStatus } from "@/types";
import { formatDateTime } from "@/lib/utils";
import { extractErrorMessage } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ChevronLeft,
  Download,
  CheckCircle2,
  Loader2,
  Pill,
} from "lucide-react";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { useState } from "react";

export default function PatientPrescriptionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [confirmConsume, setConfirmConsume] = useState(false);
  const [downloadLoading, setDownloadLoading] = useState(false);

  const { data: prescription, isLoading, error, refetch } = useQuery({
    queryKey: queryKeys.prescription(id),
    queryFn: () => prescriptionsService.getById(id),
    enabled: !!id,
  });

  const consumeMutation = useMutation({
    mutationFn: () => prescriptionsService.consume(id),
    onSuccess: () => {
      toast.success("Prescripción marcada como consumida");
      queryClient.invalidateQueries({ queryKey: queryKeys.prescription(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.prescriptions() });
      setConfirmConsume(false);
    },
    onError: (error) => toast.error(extractErrorMessage(error)),
  });

  const handleDownloadPdf = async () => {
    setDownloadLoading(true);
    try {
      await prescriptionsService.downloadPdf(id);
      toast.success("PDF descargado");
    } catch {
      toast.error("No se pudo descargar el PDF");
    } finally {
      setDownloadLoading(false);
    }
  };

  const isPending = prescription?.status === PrescriptionStatus.pending;

  return (
    <RoleGuard roles={[Role.patient]}>
      <PageContainer
        title="Detalle de prescripción"
        actions={
          <Link href="/patient/prescriptions">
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
          <>
            <div className="grid gap-4 lg:grid-cols-3">
              {/* Main */}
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
                <CardContent className="pt-5 space-y-5">
                  {/* Doctor info */}
                  <div>
                    <p className="mb-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Médico tratante
                    </p>
                    <p className="text-sm font-medium">
                      {prescription.author?.user?.name ?? "—"}
                    </p>
                    {prescription.author?.specialty && (
                      <p className="text-xs text-muted-foreground">
                        {prescription.author.specialty}
                      </p>
                    )}
                  </div>

                  {/* Notes */}
                  {prescription.notes && (
                    <div>
                      <p className="mb-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                        Indicaciones
                      </p>
                      <p className="rounded-lg bg-muted/30 p-3 text-sm leading-relaxed">
                        {prescription.notes}
                      </p>
                    </div>
                  )}

                  <Separator />

                  {/* Items */}
                  <div>
                    <p className="mb-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Medicamentos prescriptos ({prescription.items.length})
                    </p>
                    <div className="space-y-2.5">
                      {prescription.items.map((item, idx) => (
                        <div
                          key={item.id}
                          className="flex items-start gap-3 rounded-lg border p-3.5"
                        >
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                            <Pill className="h-4 w-4 text-primary" />
                          </div>
                          <div className="flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-semibold">
                                {item.name}
                              </span>
                              {item.dosage && (
                                <span className="rounded-full border bg-muted px-2 py-0.5 text-xs">
                                  {item.dosage}
                                </span>
                              )}
                              {item.quantity && (
                                <span className="rounded-full border bg-muted px-2 py-0.5 text-xs">
                                  {item.quantity} unidades
                                </span>
                              )}
                            </div>
                            {item.instructions && (
                              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                                📋 {item.instructions}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Sidebar */}
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Acciones</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2.5">
                    <Button
                      className="w-full"
                      variant="outline"
                      onClick={handleDownloadPdf}
                      disabled={downloadLoading}
                    >
                      {downloadLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Download className="h-4 w-4" />
                      )}
                      {downloadLoading ? "Descargando..." : "Descargar PDF"}
                    </Button>

                    {isPending && (
                      <Button
                        className="w-full"
                        onClick={() => setConfirmConsume(true)}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Marcar como consumida
                      </Button>
                    )}
                  </CardContent>
                </Card>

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
                      <span className="text-muted-foreground">Emitida</span>
                      <span className="text-right text-xs">
                        {formatDateTime(prescription.createdAt)}
                      </span>
                    </div>
                    {prescription.consumedAt && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Consumida</span>
                        <span className="text-right text-xs">
                          {formatDateTime(prescription.consumedAt)}
                        </span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>

            <ConfirmDialog
              open={confirmConsume}
              onOpenChange={setConfirmConsume}
              title="Confirmar consumo"
              description="¿Estás seguro de que quieres marcar esta prescripción como consumida? Esta acción no se puede deshacer."
              confirmLabel="Confirmar consumo"
              loading={consumeMutation.isPending}
              onConfirm={() => consumeMutation.mutate()}
            />
          </>
        ) : null}
      </PageContainer>
    </RoleGuard>
  );
}
