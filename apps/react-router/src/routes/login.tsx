import { useNavigate, href } from "react-router";

import { signIn } from "@comparison/dashboard/auth/session";
import { SignIn } from "@comparison/dashboard/auth/components";

export default function Login() {
  const navigate = useNavigate();

  return (
    <SignIn
      action={() => {
        signIn();
        void navigate(href("/admin"));
      }}
    />
  );
}
