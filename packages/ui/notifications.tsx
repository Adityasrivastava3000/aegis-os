"use client";

import { useEffect, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import { Bell, AlertTriangle } from "lucide-react";

interface NotificationAlert {
  event: string;
  timestamp: string;
  details?: {
    message?: string;
  };
}

interface SharedNotificationsProps {
  role: "CITIZEN" | "POLICE" | "ADMIN" | "BANK";
  userId?: string;
  isAuthenticated: boolean;
  title: string;
}

export default function SharedNotifications({ role, userId, isAuthenticated, title }: SharedNotificationsProps) {
  const [notifications, setNotifications] = useState<NotificationAlert[]>([]);

  useEffect(() => {
    if (!isAuthenticated || !userId) return;

    const wsUrl = `ws://localhost:8086/api/v1/notifications/connect?role=${role}&client_id=${userId}`;
    let socket: WebSocket;

    function connect() {
      socket = new WebSocket(wsUrl);

      socket.onopen = () => {
        console.log(`[WebSocket] Connection established to Aegis Notification hub for ${role}`);
      };

      socket.onmessage = (event) => {
        try {
          const alert = JSON.parse(event.data);
          setNotifications((prev) => [alert, ...prev].slice(0, 10));

          toast.custom((t) => (
            <div
              className={`${
                t.visible ? "animate-enter" : "animate-leave"
              } max-w-md w-full bg-[hsl(224,60%,12%)] border border-state-danger/40 p-4 rounded-xl shadow-2xl flex gap-3 text-xs`}
            >
              <AlertTriangle className="w-5 h-5 text-state-danger shrink-0 animate-bounce" />
              <div>
                <span className="font-bold text-white block uppercase">{title}</span>
                <span className="text-gray-300">{alert.details?.message || "Incident logged near you."}</span>
              </div>
            </div>
          ), { duration: 5000 });

        } catch (err) {
          console.warn("Failed to parse WebSocket alert message", err);
        }
      };

      socket.onclose = () => {
        console.log("[WebSocket] Connection closed. Attempting reconnection...");
        setTimeout(connect, 5000);
      };
    }

    connect();

    return () => {
      if (socket) socket.close();
    };
  }, [isAuthenticated, userId, role, title]);

  return (
    <>
      <Toaster position="top-right" />
      {notifications.length > 0 && (
        <div className="fixed bottom-6 right-6 p-4 rounded-full bg-brand-primary text-white shadow-2xl cursor-pointer hover:bg-brand-primary/80 transition animate-bounce">
          <Bell className="w-5 h-5" />
          <span className="absolute top-0 right-0 w-3 h-3 rounded-full bg-state-danger border-2 border-brand-primary"></span>
        </div>
      )}
    </>
  );
}
