"use client";

import dynamic from "next/dynamic";

// Halaman ini memakai kamera/canvas/localStorage, jadi hanya dirender di browser.
const Preview = dynamic(() => import("@/features/photobooth/pages/Preview"), { ssr: false });

export default function Page() {
  return <Preview />;
}
