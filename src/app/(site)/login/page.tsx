import { Suspense } from "react";
import Login from "@/features/auth/pages/Login";

export default function Page() {
  return (
    <Suspense>
      <Login />
    </Suspense>
  );
}
