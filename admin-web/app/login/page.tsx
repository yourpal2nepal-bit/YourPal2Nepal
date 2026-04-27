import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { getAdminAccess } from "@/lib/auth";

export default async function LoginPage() {
  const access = await getAdminAccess();

  if (access?.user) {
    redirect("/dashboard");
  }

  return (
    <main className="login-screen">
      <LoginForm />
    </main>
  );
}
