"use client";

import { useDashboardStore } from "@/store/dashboardStore";
import SharedNotifications from "@shared/ui/notifications";

export default function NotificationsAlerts() {
  const { user, isAuthenticated } = useDashboardStore();

  return (
    <SharedNotifications
      role="POLICE"
      userId={user?.id}
      isAuthenticated={isAuthenticated}
      title="Command Center Notification"
    />
  );
}
