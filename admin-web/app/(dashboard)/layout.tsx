import { Sidebar } from "@/components/sidebar";
import { Topbar } from "@/components/topbar";
import { requireSignedInUser } from "@/lib/auth";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const access = await requireSignedInUser();

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-area">
        <Topbar access={access} />
        {!access.roleCheckReady || !access.canAccessAdmin ? (
          <section className="card">
            <div className="notice">
              Your account is signed in, but admin roles are not fully set up yet.
              Open the Setup Guide to run the SQL and assign yourself the
              <code className="inline"> superadmin </code>
              role.
            </div>
          </section>
        ) : null}
        {children}
      </main>
    </div>
  );
}
