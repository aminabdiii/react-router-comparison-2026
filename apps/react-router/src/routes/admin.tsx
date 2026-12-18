import { redirect, useNavigate, href } from "react-router";

import {
  isSignedIn,
  signOut,
} from "@comparison/dashboard/auth/session";
import { Admin } from "@comparison/dashboard/auth/components";

export function clientLoader() {
  if (!isSignedIn()) throw redirect(href("/login"));

  return null;
}

export default function AdminPage() {
  const navigate = useNavigate();

  return (
    <Admin
      action={() => {
        signOut();
        void navigate(href("/login"));
      }}
    />
  );
}
