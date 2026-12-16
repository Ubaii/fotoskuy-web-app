"use client";

import dynamic from "next/dynamic";

// Halaman ini memakai kamera/canvas/localStorage, jadi hanya dirender di browser.
const QuickCamera = dynamic(() => import("@/features/photobooth/pages/QuickCamera"), { ssr: false });

export default function Page() {
  return <QuickCamera />;
}
