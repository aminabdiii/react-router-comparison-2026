import { createFileRoute } from "@tanstack/react-router";

import { signIn } from "@comparison/dashboard/auth/session";
import { SignIn } from "@comparison/dashboard/auth/components";

export const Route = createFileRoute("/login")({ component: Login });

function Login() {
  const navigate = Route.useNavigate();

  return (
    <SignIn
      action={() => {
        signIn();
        void navigate({ to: "/admin" });
      }}
    />
  );
}
