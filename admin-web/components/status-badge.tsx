type StatusBadgeProps = {
  status?: string | null;
};

const STATUS_META: Record<string, { label: string; className: string }> = {
  published: { label: "Published", className: "status-published" },
  draft: { label: "Draft", className: "status-draft" },
  scheduled: { label: "Scheduled", className: "status-scheduled" },
  archived: { label: "Archived", className: "status-archived" },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const normalized = (status || "draft").toLowerCase();
  const meta = STATUS_META[normalized] || {
    label: normalized || "Unknown",
    className: "status-draft",
  };

  return (
    <span className={`status-badge ${meta.className}`}>
      <span className="status-dot" />
      {meta.label}
    </span>
  );
}
