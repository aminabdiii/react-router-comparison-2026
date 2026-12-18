import { createFileRoute, redirect } from "@tanstack/react-router";

import {
  isSignedIn,
  signOut,
} from "@comparison/dashboard/auth/session";
import { Admin } from "@comparison/dashboard/auth/components";

export const Route = createFileRoute("/admin")({
  beforeLoad: () => {
    if (!isSignedIn()) throw redirect({ to: "/login" });
  },
  component: AdminPage,
});

function AdminPage() {
  const navigate = Route.useNavigate();

  return (
    <Admin
      action={() => {
        signOut();
        void navigate({ to: "/login" });
      }}
    />
  );
}
