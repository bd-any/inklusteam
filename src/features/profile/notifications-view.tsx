"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { EmptyState } from "@/components/shared/empty-state";
import { LoadingGrid } from "@/components/shared/loading-grid";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { adminService, sharedService } from "@/lib/api/services";
import { formatDate } from "@/lib/utils";
import type { Role } from "@/types";

const variantByLevel = {
  info: "primary",
  success: "success",
  warning: "warning",
  danger: "danger",
} as const;

export function NotificationsView({ role }: { role: Role }) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["notifications", role],
    queryFn: () =>
      role === "admin"
        ? adminService.getNotificationFeed()
        : sharedService.getNotificationFeed(),
  });

  const mutation = useMutation({
    mutationFn: (notificationId: string) =>
      sharedService.markNotificationRead(notificationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications", role] });
      queryClient.invalidateQueries({ queryKey: ["topbar-notifications"] });
    },
  });

  const markAllMutation = useMutation({
    mutationFn: () => sharedService.markAllNotificationsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications", role] });
      queryClient.invalidateQueries({ queryKey: ["topbar-notifications"] });
    },
  });

  if (query.isLoading) {
    return <LoadingGrid count={2} />;
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Bildirishnomalar"
        description="Muhim yangilanishlar, eslatmalar va tizim xabarlari."
        action={
          <div className="flex flex-wrap gap-2">
            <Button
              disabled={query.isFetching}
              onClick={() => void query.refetch()}
              variant="outline"
            >
              {query.isFetching ? "Yangilanmoqda..." : "Qo'lda yangilash"}
            </Button>
            {query.data?.unreadCount ? (
              <Button
                disabled={markAllMutation.isPending}
                onClick={() => markAllMutation.mutate()}
                variant="outline"
              >
                {markAllMutation.isPending
                  ? "Belgilanmoqda..."
                  : "Hammasini o'qilgan deb belgilash"}
              </Button>
            ) : null}
          </div>
        }
      />
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <p className="text-sm text-muted-foreground">Yangi bildirishnomalar</p>
            <p className="text-2xl font-semibold">{query.data?.unreadCount ?? 0}</p>
          </div>
        </CardContent>
      </Card>
      {query.data?.items.length ? (
        <div className="space-y-3">
          {query.data.items.map((notification) => (
            <Card key={notification.id}>
              <CardContent className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold">{notification.title}</h3>
                    <Badge variant={variantByLevel[notification.level]}>
                      {notification.level}
                    </Badge>
                    {!notification.read ? <Badge variant="warning">Yangi</Badge> : null}
                  </div>
                  <p className="text-sm leading-6 text-muted-foreground">{notification.body}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatDate(notification.createdAt)}
                  </p>
                </div>
                {!notification.read ? (
                  <Button
                    disabled={mutation.isPending}
                    onClick={() => mutation.mutate(notification.id)}
                    variant="outline"
                  >
                    O'qildi deb belgilash
                  </Button>
                ) : (
                  <div className="text-sm text-muted-foreground">O'qilgan</div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          title="Hozircha bildirishnomalar yo'q"
          description="Yangi yangilanishlar paydo bo'lganda ular shu yerda ko'rinadi."
        />
      )}
    </div>
  );
}
