"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/auth/select-avatar");
  }, [router]);

  return null;
}
// EOF: src/app/page.tsx
