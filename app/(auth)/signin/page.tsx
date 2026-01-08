"use client";

import { useEffect } from "react";
import { signIn } from "next-auth/react";
import LoadingPage from "@/components/common/Loading";

export default function LoginPage() {
  useEffect(() => {
    signIn("keycloak", {
      callbackUrl: "/",
    });
  }, []);

  return <LoadingPage title="Navigating to sign in page..." />; // no UI, no button
}
