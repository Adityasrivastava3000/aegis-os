"use client";

import { useAuthStore } from "@/store/authStore";
import SharedNotifications from "@shared/ui/notifications";

export default function NotificationsAlerts() {
  const { user, isAuthenticated } = useAuthStore();

  return (
    <SharedNotifications
      role="CITIZEN"
      userId={user?.id}
      isAuthenticated={isAuthenticated}
      title="Emergency Threat Alert"
    />
  );
}
