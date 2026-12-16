"use client";

import dynamic from "next/dynamic";
import { useParams } from "next/navigation";

const LdrRoom = dynamic(() => import("@/features/ldr/pages/LdrRoom"), { ssr: false });

export default function Page() {
  const params = useParams<{ code: string }>();
  return <LdrRoom roomCode={params.code} />;
}
