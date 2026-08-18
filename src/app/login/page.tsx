import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/session";
import { LoginForm } from "@/components/login-form";

export default async function LoginPage() {
  const viewer = await getSessionUser();
  if (viewer) {
    redirect("/");
  }

  return (
    <main className="page">
      <h1>Brilliant Stars</h1>
      <p className="muted">Sign in to continue.</p>
      <div className="card">
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
