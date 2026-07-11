import type { UseCaseRecord } from "@/lib/schemas";

const STATUS_COLORS: Record<UseCaseRecord["status"], { bg: string; fg: string }> = {
  intake_in_progress: { bg: "#eee", fg: "#555" },
  screened: { bg: "#fff3cd", fg: "#7a5c00" },
  in_review: { bg: "#d6e4ff", fg: "#1a3d8f" },
  approved: { bg: "#d4f4dd", fg: "#1a7431" },
  rejected: { bg: "#fbd5d5", fg: "#9b1c1c" },
};

export default function StatusBadge({ status }: { status: UseCaseRecord["status"] }) {
  const colors = STATUS_COLORS[status];
  return (
    <span
      style={{
        background: colors.bg,
        color: colors.fg,
        padding: "4px 10px",
        borderRadius: 999,
        fontSize: 13,
        fontWeight: 600,
        whiteSpace: "nowrap",
      }}
    >
      {status.replace(/_/g, " ")}
    </span>
  );
}
