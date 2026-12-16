import { Suspense } from "react";
import ResetPassword from "@/features/auth/pages/ResetPassword";

export default function Page() {
  return (
    <Suspense>
      <ResetPassword />
    </Suspense>
  );
}
