"use client";

import dynamic from "next/dynamic";

const LdrRoom = dynamic(() => import("@/features/ldr/pages/LdrRoom"), { ssr: false });

export default function Page() {
  return <LdrRoom />;
}
