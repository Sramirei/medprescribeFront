"use client";

import { RoleGuard } from "@/components/shared/role-guard";
import { Role } from "@/types";
import { PageContainer } from "@/components/layout/page-container";
import { PrescriptionForm } from "@/modules/doctor/prescription-form";
import { Button } from "@/components/ui/button";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";

export default function NewPrescriptionPage() {
  return (
    <RoleGuard roles={[Role.doctor]}>
      <PageContainer
        title="Nueva prescripción"
        description="Crea una nueva prescripción médica para un paciente"
        actions={
          <Link href="/doctor/prescriptions">
            <Button variant="outline" size="sm">
              <ChevronLeft className="h-4 w-4" />
              Volver
            </Button>
          </Link>
        }
      >
        <PrescriptionForm />
      </PageContainer>
    </RoleGuard>
  );
}
