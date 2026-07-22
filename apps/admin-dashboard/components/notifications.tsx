"use client";

import { useAdminStore } from "@/store/adminStore";
import SharedNotifications from "@shared/ui/notifications";

export default function NotificationsAlerts() {
  const { user, isAuthenticated } = useAdminStore();

  return (
    <SharedNotifications
      role="ADMIN"
      userId={user?.id}
      isAuthenticated={isAuthenticated}
      title="Admin System Alert"
    />
  );
}
