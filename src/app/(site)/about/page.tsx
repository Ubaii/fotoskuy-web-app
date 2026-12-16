"use client";

import dynamic from "next/dynamic";

// Halaman ini memakai kamera/canvas/localStorage, jadi hanya dirender di browser.
const About = dynamic(() => import("@/features/about/pages/About"), { ssr: false });

export default function Page() {
  return <About />;
}
