import { Suspense } from "react";
import SettingsProfile from "@/features/profile/pages/SettingsProfile";

export default function Page() {
  return (
    <Suspense>
      <SettingsProfile />
    </Suspense>
  );
}
