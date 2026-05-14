"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { usersService } from "@/services/users.service";
import { PageContainer } from "@/components/layout/page-container";
import { DataTable, Column } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { RoleGuard } from "@/components/shared/role-guard";
import { RoleBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Role, User, SortOrder, UserOrderBy } from "@/types";
import { formatDate, extractErrorMessage, getInitials } from "@/lib/utils";
import { toast } from "sonner";
import { MoreHorizontal, Plus, Search, Users } from "lucide-react";
import { useDebounce } from "@/hooks/use-debounce";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { UserFormDialog } from "@/modules/admin/user-form-dialog";
import { ResetPasswordDialog } from "@/modules/admin/reset-password-dialog";

export default function UsersPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<Role | "all">("all");
  const [orderBy, setOrderBy] = useState<UserOrderBy>(UserOrderBy.CREATED_AT);
  const [order, setOrder] = useState<SortOrder>(SortOrder.DESC);

  const [createOpen, setCreateOpen] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [deleteUser, setDeleteUser] = useState<User | null>(null);
  const [resetUser, setResetUser] = useState<User | null>(null);

  const debouncedSearch = useDebounce(search, 400);

  const params = {
    page,
    limit: 10,
    order,
    orderBy,
    ...(debouncedSearch && { query: debouncedSearch }),
    ...(roleFilter !== "all" && { role: roleFilter }),
  };

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: queryKeys.users(params),
    queryFn: () => usersService.getAll(params),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => usersService.delete(id),
    onSuccess: () => {
      toast.success("Usuario eliminado");
      queryClient.invalidateQueries({ queryKey: queryKeys.users() });
      setDeleteUser(null);
    },
    onError: (error) => toast.error(extractErrorMessage(error)),
  });

  const handleSort = (key: string) => {
    if (key === orderBy) {
      setOrder(order === SortOrder.ASC ? SortOrder.DESC : SortOrder.ASC);
    } else {
      setOrderBy(key as UserOrderBy);
      setOrder(SortOrder.DESC);
    }
    setPage(1);
  };

  const columns: Column<User>[] = [
    {
      key: "name",
      header: "Usuario",
      sortable: true,
      cell: (user) => (
        <div className="flex items-center gap-2.5">
          <Avatar className="h-7 w-7">
            <AvatarFallback className="text-xs">{getInitials(user.name)}</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium text-sm">{user.name}</p>
            <p className="text-xs text-muted-foreground">{user.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: "role",
      header: "Rol",
      sortable: true,
      cell: (user) => <RoleBadge role={user.role} />,
    },
    {
      key: "createdAt",
      header: "Creado",
      sortable: true,
      cell: (user) => (
        <span className="text-xs text-muted-foreground">{formatDate(user.createdAt)}</span>
      ),
    },
    {
      key: "status",
      header: "Estado",
      cell: (user) =>
        user.deletedAt ? (
          <Badge variant="destructive" className="text-[10px]">Eliminado</Badge>
        ) : (
          <Badge variant="success" className="text-[10px]">Activo</Badge>
        ),
    },
    {
      key: "actions",
      header: "",
      className: "w-12",
      cell: (user) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-7 w-7">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setEditUser(user)}>
              Editar
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setResetUser(user)}>
              Resetear contraseña
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onClick={() => setDeleteUser(user)}
            >
              Eliminar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <RoleGuard roles={[Role.admin]}>
      <PageContainer
        title="Usuarios"
        description="Gestiona los usuarios del sistema"
        actions={
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            Nuevo usuario
          </Button>
        }
      >
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar por nombre o email..."
              className="pl-8 h-8 text-sm"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <Select
            value={roleFilter}
            onValueChange={(v) => { setRoleFilter(v as Role | "all"); setPage(1); }}
          >
            <SelectTrigger className="h-8 w-36 text-sm">
              <SelectValue placeholder="Rol" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los roles</SelectItem>
              <SelectItem value={Role.admin}>Admin</SelectItem>
              <SelectItem value={Role.doctor}>Doctor</SelectItem>
              <SelectItem value={Role.patient}>Paciente</SelectItem>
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
              sortKey={orderBy}
              sortOrder={order}
              onSort={handleSort}
              emptyState={
                <EmptyState
                  icon={Users}
                  title="Sin usuarios"
                  description="No se encontraron usuarios con los filtros aplicados"
                  action={
                    <Button size="sm" variant="outline" onClick={() => setCreateOpen(true)}>
                      <Plus className="h-4 w-4" /> Crear usuario
                    </Button>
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

        {/* Dialogs */}
        <UserFormDialog
          open={createOpen || !!editUser}
          onOpenChange={(v) => { setCreateOpen(v); if (!v) setEditUser(null); }}
          user={editUser}
          onSuccess={() => {
            queryClient.invalidateQueries({ queryKey: queryKeys.users() });
            setCreateOpen(false);
            setEditUser(null);
          }}
        />

        <ResetPasswordDialog
          open={!!resetUser}
          onOpenChange={(v) => !v && setResetUser(null)}
          user={resetUser}
          onSuccess={() => setResetUser(null)}
        />

        <ConfirmDialog
          open={!!deleteUser}
          onOpenChange={(v) => !v && setDeleteUser(null)}
          title="Eliminar usuario"
          description={`¿Eliminar a "${deleteUser?.name}"? Esta acción no se puede deshacer.`}
          confirmLabel="Eliminar"
          variant="destructive"
          loading={deleteMutation.isPending}
          onConfirm={() => deleteUser && deleteMutation.mutate(deleteUser.id)}
        />
      </PageContainer>
    </RoleGuard>
  );
}
