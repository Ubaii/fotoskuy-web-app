import { Suspense } from "react";
import Register from "@/features/auth/pages/Register";

export default function Page() {
  return (
    <Suspense>
      <Register />
    </Suspense>
  );
}
