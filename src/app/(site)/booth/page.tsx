"use client";

import dynamic from "next/dynamic";

// Halaman ini memakai kamera/canvas/localStorage, jadi hanya dirender di browser.
const Booth = dynamic(() => import("@/features/photobooth/pages/Booth"), { ssr: false });

export default function Page() {
  return <Booth />;
}
