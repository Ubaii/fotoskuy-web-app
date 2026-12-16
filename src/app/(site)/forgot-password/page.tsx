import { Suspense } from "react";
import ForgotPassword from "@/features/auth/pages/ForgotPassword";

export default function Page() {
  return (
    <Suspense>
      <ForgotPassword />
    </Suspense>
  );
}
