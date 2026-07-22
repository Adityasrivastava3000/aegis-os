# 10. Frontend Explanation: Client Portals & Design System

Aegis OS features four user-facing web portals built inside a single Next.js 15 monorepo using TailwindCSS and Shadcn UI.

---

## 1. Portals Monorepo Layout

```
aegis-platform/
├── apps/
│   ├── citizen-portal/           # Citizens dashboard
│   ├── investigator-dashboard/   # Forensic police interface
│   ├── admin-dashboard/          # System telemetry console
│   └── bank-portal/              # Bank analysts hold manager
└── packages/
    ├── theme/                    # HSL variables design tokens
    ├── api/                      # Unified Axios API clients
    └── ui/                       # Shared component package
```

---

## 2. Directory Layout of Next.js Applications

Each dashboard uses Next.js App Router conventions:
*   `app/`: Routing pages and endpoints.
    *   `auth/login/page.tsx`: Keycloak authentication screen.
    *   `dashboard/page.tsx`: Primary metrics and controls dashboard.
    *   `layout.tsx`: Root HTML wrapper containing layout states.
    *   `providers.tsx`: React Query and Zustand state containers.
*   `components/`: Reusable interface widgets.
*   `lib/`: Network client utilities and data parsers.

---

## 3. Client State Management & API Layer

### 3.1 Global State (Zustand)
Zustand is used for lightweight global state (e.g. managing UI states, tracking active websocket payloads, and caching current user profiles):

```typescript
import { create } from 'zustand';

interface AuthState {
  token: string | null;
  role: string | null;
  setAuth: (token: string, role: string) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  role: null,
  setAuth: (token, role) => set({ token, role }),
  clearAuth: () => set({ token: null, role: null }),
}));
```

### 3.2 Server State Sync (React Query)
React Query (TanStack Query) handles fetching, caching, and auto-syncing remote API endpoints:

```typescript
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

export function useCaseDetails(caseId: string) {
  return useQuery({
    queryKey: ['case', caseId],
    queryFn: async () => {
      const { data } = await axios.get(`/api/v1/cases/${caseId}`);
      return data;
    },
  });
}
```

### 3.3 Axios Request Interceptors
Axios is configured with interceptors to append the authorization header and track request latencies:

```typescript
import axios from 'axios';

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

---

## 4. Visual Components

*   **Interactive Graphs (Cytoscape.js)**: Displays node transactions and fraud clusters inside the Investigator dashboard.
*   **Charts (Recharts)**: Visualizes microservices CPU usage, alert volumes, and latency spikes in the Admin dashboard.
*   **Geospatial Maps (Mapbox GL)**: Highlights scam geographic distribution vectors inside the Citizen and Police dashboards.
