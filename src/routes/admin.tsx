import { createFileRoute, Outlet } from "@tanstack/react-router";

import { DashboardShell } from "@/components/dashboard-shell";

export const Route = createFileRoute("/admin")({
  component: () => (
    <DashboardShell role="admin">
      <Outlet />
    </DashboardShell>
  ),
});
