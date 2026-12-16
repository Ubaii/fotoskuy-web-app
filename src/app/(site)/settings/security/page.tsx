import { Suspense } from "react";
import SettingsSecurity from "@/features/profile/pages/SettingsSecurity";

export default function Page() {
  return (
    <Suspense>
      <SettingsSecurity />
    </Suspense>
  );
}
