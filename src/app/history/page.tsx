"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { UseCaseRecord } from "@/lib/schemas";
import StatusBadge from "@/components/StatusBadge";

export default function HistoryPage() {
  const [records, setRecords] = useState<UseCaseRecord[]>([]);

  useEffect(() => {
    fetch("/api/use-cases")
      .then((res) => res.json())
      .then(setRecords);
  }, []);

  return (
    <main style={{ maxWidth: 720, margin: "40px auto", padding: "0 24px" }}>
      <h2>Use case history</h2>
      {records.length === 0 && <p style={{ color: "#666" }}>No use cases submitted yet.</p>}
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {records
          .slice()
          .reverse()
          .map((r) => (
            <Link
              key={r.id}
              href={`/history/${r.id}`}
              style={{
                display: "block",
                padding: 16,
                background: "#fff",
                border: "1px solid #ddd",
                borderRadius: 8,
                textDecoration: "none",
                color: "#111",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
                <div style={{ fontWeight: 600 }}>{r.intake.businessArea || "(intake in progress)"}</div>
                <StatusBadge status={r.status} />
              </div>
              <div style={{ color: "#666", fontSize: 14 }}>
                {r.intake.proposedBenefit || "No benefit captured yet"}
              </div>
              <div style={{ color: "#999", fontSize: 12, marginTop: 4 }}>
                Updated {new Date(r.updatedAt).toLocaleString()}
              </div>
            </Link>
          ))}
      </div>
    </main>
  );
}
