"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";

export function AdminTrigger({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === "a") {
        e.preventDefault();
        router.push("/admin");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [router]);

  return (
    <span
      onDoubleClick={() => router.push("/admin")}
      className="select-none"
    >
      {children}
    </span>
  );
}