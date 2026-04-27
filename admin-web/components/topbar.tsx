import { AdminAccess } from "@/lib/auth";
import { SignOutButton } from "@/components/sign-out-button";

export function Topbar({ access }: { access: AdminAccess }) {
  return (
    <header className="topbar">
      <div>
        <p className="eyebrow">Signed in</p>
        <h2>{access.user.email}</h2>
      </div>

      <div className="topbar-actions">
        <div className="role-chip-wrap">
          {access.roles.length > 0 ? (
            access.roles.map((role) => (
              <span key={role} className="role-chip">
                {role}
              </span>
            ))
          ) : (
            <span className="role-chip role-chip-muted">No admin role yet</span>
          )}
        </div>
        <SignOutButton />
      </div>
    </header>
  );
}
