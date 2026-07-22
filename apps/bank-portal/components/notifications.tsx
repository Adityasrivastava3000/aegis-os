"use client";

import { useBankStore } from "@/store/bankStore";
import SharedNotifications from "@shared/ui/notifications";

export default function NotificationsAlerts() {
  const { user, isAuthenticated } = useBankStore();

  return (
    <SharedNotifications
      role="BANK"
      userId={user?.id}
      isAuthenticated={isAuthenticated}
      title="Emergency Hold Request"
    />
  );
}
