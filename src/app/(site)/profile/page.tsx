"use client";

import dynamic from "next/dynamic";

// Halaman ini memakai kamera/canvas/localStorage, jadi hanya dirender di browser.
const Profile = dynamic(() => import("@/features/profile/pages/Profile"), { ssr: false });

export default function Page() {
  return <Profile />;
}
