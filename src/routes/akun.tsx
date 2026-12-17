import { createFileRoute, Outlet } from "@tanstack/react-router";

import { DashboardShell } from "@/components/dashboard-shell";

export const Route = createFileRoute("/akun")({
  component: () => (
    <DashboardShell role="client">
      <Outlet />
    </DashboardShell>
  ),
});
