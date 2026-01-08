"use client";

import { Toaster } from "@/components/ui/sonner";
import { useTheme } from "next-themes";

export function ThemeToaster() {
  const { resolvedTheme } = useTheme();

  return (
    <Toaster
      richColors
      position="top-right"
      theme={resolvedTheme === "dark" ? "dark" : "light"}
    />
  );
}
