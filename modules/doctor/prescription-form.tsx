"use client";

import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { prescriptionsService } from "@/services/prescriptions.service";
import { patientsService } from "@/services/patients.service";
import { extractErrorMessage } from "@/lib/utils";
import { queryKeys } from "@/lib/query-keys";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Loader2, Plus, Trash2, Pill, AlertCircle } from "lucide-react";

const prescriptionItemSchema = z.object({
  name: z.string().min(1, "Nombre del medicamento requerido"),
  dosage: z.string().optional(),
  quantity: z.coerce.number().int().min(1).optional().or(z.literal(undefined)),
  instructions: z.string().optional(),
});

const prescriptionSchema = z.object({
  patientId: z.string().min(1, "Selecciona un paciente"),
  notes: z.string().optional(),
  items: z
    .array(prescriptionItemSchema)
    .min(1, "Agrega al menos un medicamento"),
});

type PrescriptionFormValues = z.infer<typeof prescriptionSchema>;

export function PrescriptionForm() {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    formState: { errors },
  } = useForm<PrescriptionFormValues>({
    resolver: zodResolver(prescriptionSchema),
    defaultValues: {
      items: [{ name: "", dosage: "", instructions: "" }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  const selectedPatientId = watch("patientId");

  const { data: patientsData, isLoading: loadingPatients } = useQuery({
    queryKey: queryKeys.patients({ limit: 100 }),
    queryFn: () => patientsService.getAll({ limit: 100 }),
  });

  const mutation = useMutation({
    mutationFn: prescriptionsService.create,
    onSuccess: () => {
      toast.success("Prescripción creada exitosamente");
      router.push("/doctor/prescriptions");
    },
    onError: (error) => toast.error(extractErrorMessage(error)),
  });

  const onSubmit = (values: PrescriptionFormValues) => {
    mutation.mutate({
      ...values,
      items: values.items.map((item) => ({
        ...item,
        quantity: item.quantity ?? undefined,
      })),
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 max-w-3xl">
      {/* Patient + Notes */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Información del paciente</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label>
              Paciente <span className="text-destructive">*</span>
            </Label>
            <Select
              value={selectedPatientId}
              onValueChange={(v) => setValue("patientId", v, { shouldValidate: true })}
              disabled={loadingPatients}
            >
              <SelectTrigger className={errors.patientId ? "border-destructive" : ""}>
                <SelectValue
                  placeholder={
                    loadingPatients ? "Cargando pacientes..." : "Selecciona un paciente"
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {patientsData?.data.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    <div className="flex flex-col">
                      <span>{p.user?.name ?? p.id}</span>
                      {p.user?.email && (
                        <span className="text-xs text-muted-foreground">{p.user.email}</span>
                      )}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.patientId && (
              <p className="flex items-center gap-1 text-xs text-destructive">
                <AlertCircle className="h-3 w-3" /> {errors.patientId.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label>Notas clínicas</Label>
            <Textarea
              placeholder="Alergias, observaciones, indicaciones especiales..."
              className="resize-none"
              rows={3}
              {...register("notes")}
            />
          </div>
        </CardContent>
      </Card>

      {/* Medications */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-sm">
            Medicamentos
            <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
              {fields.length}
            </span>
          </CardTitle>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              append({ name: "", dosage: "", instructions: "" })
            }
          >
            <Plus className="h-3.5 w-3.5" />
            Agregar medicamento
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {errors.items && !Array.isArray(errors.items) && (
            <p className="flex items-center gap-1 text-xs text-destructive">
              <AlertCircle className="h-3 w-3" />
              {errors.items.message}
            </p>
          )}

          {fields.map((field, index) => (
            <div key={field.id}>
              {index > 0 && <Separator className="mb-3" />}
              <div className="rounded-lg border bg-muted/10 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10">
                      <Pill className="h-3 w-3 text-primary" />
                    </div>
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      Medicamento {index + 1}
                    </span>
                  </div>
                  {fields.length > 1 && (
                    <button
                      type="button"
                      onClick={() => remove(index)}
                      className="flex h-6 w-6 items-center justify-center rounded text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                      aria-label="Eliminar medicamento"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-12 gap-3">
                  {/* Name */}
                  <div className="col-span-12 sm:col-span-5 space-y-1.5">
                    <Label className="text-xs">
                      Medicamento <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      placeholder="Ej: Amoxicilina"
                      className={
                        errors.items?.[index]?.name ? "border-destructive" : ""
                      }
                      {...register(`items.${index}.name`)}
                    />
                    {errors.items?.[index]?.name && (
                      <p className="text-xs text-destructive">
                        {errors.items[index]?.name?.message}
                      </p>
                    )}
                  </div>

                  {/* Dosage */}
                  <div className="col-span-6 sm:col-span-3 space-y-1.5">
                    <Label className="text-xs">Dosis</Label>
                    <Input
                      placeholder="Ej: 500mg"
                      {...register(`items.${index}.dosage`)}
                    />
                  </div>

                  {/* Quantity */}
                  <div className="col-span-6 sm:col-span-2 space-y-1.5">
                    <Label className="text-xs">Cantidad</Label>
                    <Input
                      type="number"
                      min={1}
                      placeholder="21"
                      {...register(`items.${index}.quantity`, {
                        valueAsNumber: true,
                      })}
                    />
                  </div>

                  {/* Instructions */}
                  <div className="col-span-12 sm:col-span-10 space-y-1.5">
                    <Label className="text-xs">Instrucciones</Label>
                    <Input
                      placeholder="Ej: Tomar 1 cada 8 horas con alimentos"
                      {...register(`items.${index}.instructions`)}
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/doctor/prescriptions")}
          disabled={mutation.isPending}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={mutation.isPending} className="min-w-[140px]">
          {mutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Creando...
            </>
          ) : (
            "Emitir prescripción"
          )}
        </Button>
      </div>
    </form>
  );
}
