"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import type { UseCaseRecord, StageApproval } from "@/lib/schemas";
import { WORKFLOW_STAGES } from "@/config/workflowStages";
import StatusBadge from "@/components/StatusBadge";

const card: React.CSSProperties = {
  background: "#fff",
  border: "1px solid #ddd",
  borderRadius: 8,
  padding: 16,
  marginBottom: 16,
};

const DECISION_COLORS: Record<StageApproval["decision"], { bg: string; fg: string }> = {
  approved: { bg: "#d4f4dd", fg: "#1a7431" },
  needs_more_info: { bg: "#d6e4ff", fg: "#1a3d8f" },
  rejected: { bg: "#fbd5d5", fg: "#9b1c1c" },
};

function DecisionBadge({ decision }: { decision: StageApproval["decision"] }) {
  const colors = DECISION_COLORS[decision];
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
      {decision.replace(/_/g, " ")}
    </span>
  );
}

interface SessionInfo {
  email: string;
  name: string;
  role: string;
}

export default function UseCaseDetailPage() {
  const params = useParams<{ id: string }>();
  const [record, setRecord] = useState<UseCaseRecord | null>(null);
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [submittingStage, setSubmittingStage] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/use-cases/${params.id}`)
      .then((res) => res.json())
      .then(setRecord);
    fetch("/api/session")
      .then((res) => res.json())
      .then(setSession);
  }, [params.id]);

  async function decide(stageId: string, decision: StageApproval["decision"]) {
    setSubmittingStage(stageId);
    const res = await fetch(`/api/use-cases/${params.id}/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stageId, decision, notes: notesDraft[stageId] }),
    });
    if (res.ok) {
      const updated: UseCaseRecord = await res.json();
      setRecord(updated);
    }
    setSubmittingStage(null);
  }

  if (!record) return <main style={{ maxWidth: 720, margin: "40px auto" }}>Loading…</main>;

  const { intake, screening } = record;

  return (
    <main style={{ maxWidth: 720, margin: "40px auto", padding: "0 24px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 4 }}>
        <h2 style={{ margin: 0 }}>{intake.businessArea || "Use case"}</h2>
        <StatusBadge status={record.status} />
      </div>

      <section style={card}>
        <h3>Intake summary</h3>
        <p><strong>Benefit:</strong> {intake.proposedBenefit}</p>
        <p><strong>Features:</strong> {intake.features?.join(", ")}</p>
        <p><strong>Locations:</strong> {intake.locations?.join(", ")}</p>
        <p><strong>Data sensitivity:</strong> {intake.dataSensitivity?.involvesPII ? "Involves PII" : "No PII"} — {intake.dataSensitivity?.categories?.join(", ")}</p>
        <p><strong>AI system type:</strong> {intake.aiSystemType?.category} ({intake.aiSystemType?.deploymentContext})</p>
        <p><strong>Requesting team:</strong> {intake.requestingTeam?.name} {intake.requestingTeam?.sponsor ? `(sponsor: ${intake.requestingTeam.sponsor})` : ""}</p>
        <p><strong>Timeline:</strong> {intake.timeline?.urgency} urgency {intake.timeline?.targetDate ? `— target ${intake.timeline.targetDate}` : ""}</p>
        <p><strong>Proposed priority:</strong> {intake.proposedPriority?.label} — {intake.proposedPriority?.rationale}</p>
      </section>

      {!screening && (
        <section style={card}>
          <p style={{ color: "#666" }}>Screening has not completed yet — continue the intake conversation.</p>
        </section>
      )}

      {screening && (
        <>
          <section style={{ ...card, background: "#fff8e6", borderColor: "#e8d9a0" }}>
            <strong>Disclaimer:</strong> {screening.disclaimer}
          </section>

          <section style={card}>
            <h3>Regulatory mapping</h3>
            {screening.regulatoryMapping.map((reg, i) => (
              <div key={i} style={{ marginBottom: 12 }}>
                <div><strong>{reg.regulation}</strong> — confidence: {reg.confidence}</div>
                <div style={{ color: "#555" }}>{reg.applicabilityReason}</div>
                {reg.openQuestions.length > 0 && (
                  <ul style={{ color: "#888", margin: "4px 0" }}>
                    {reg.openQuestions.map((q, j) => <li key={j}>{q}</li>)}
                  </ul>
                )}
              </div>
            ))}
          </section>

          <section style={card}>
            <h3>Workflow mapping</h3>
            <p><strong>Risk tier:</strong> {screening.workflowMapping.riskTier}</p>
            {screening.workflowMapping.stages.map((s, i) => (
              <div key={i} style={{ marginBottom: 8 }}>
                <strong>{s.stage}</strong> {s.required ? "(required)" : "(optional)"}
                <div style={{ color: "#555" }}>{s.reason}</div>
              </div>
            ))}
          </section>

          <section style={card}>
            <h3>Plausibility findings</h3>
            {screening.plausibilityFindings.length === 0 && <p style={{ color: "#666" }}>No issues flagged.</p>}
            {screening.plausibilityFindings.map((f, i) => (
              <div key={i} style={{ marginBottom: 8 }}>
                <strong>{f.type}</strong> ({f.relatedField})
                <div style={{ color: "#555" }}>{f.description}</div>
              </div>
            ))}
          </section>

          <section style={card}>
            <h3>Prioritization</h3>
            <p><strong>User proposed:</strong> {screening.prioritization.userProposedPriority}</p>
            <p><strong>Adjusted priority:</strong> {screening.prioritization.adjustedPriority}</p>
            <p><strong>Quadrant:</strong> {screening.prioritization.quadrant}</p>
            <p>{screening.prioritization.rationale}</p>
          </section>

          <section style={card}>
            <h3>Governance review</h3>
            {screening.workflowMapping.stages.map((s) => {
              const stageConfig = WORKFLOW_STAGES.find((w) => w.id === s.stage);
              const existing = record.stageApprovals.find((a) => a.stageId === s.stage);
              const canDecide =
                !!session && (session.role === "admin" || session.role === stageConfig?.approverRole);

              return (
                <div key={s.stage} style={{ borderTop: "1px solid #eee", paddingTop: 12, marginTop: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                    <strong>{stageConfig?.name || s.stage}</strong>
                    <span style={{ fontSize: 12, color: "#888" }}>
                      approver role: {stageConfig?.approverRole || "unknown"}
                    </span>
                  </div>

                  {existing ? (
                    <div style={{ marginTop: 6, fontSize: 14 }}>
                      <DecisionBadge decision={existing.decision} />{" "}
                      by {existing.decidedByName} ({existing.decidedByRole}) on{" "}
                      {new Date(existing.decidedAt).toLocaleString()}
                      {existing.notes && <div style={{ color: "#555", marginTop: 4 }}>“{existing.notes}”</div>}
                    </div>
                  ) : (
                    <div style={{ marginTop: 4, color: "#999", fontSize: 14 }}>No decision yet.</div>
                  )}

                  {canDecide && (
                    <div style={{ marginTop: 8, display: "flex", gap: 8, alignItems: "center" }}>
                      <input
                        placeholder="Notes (optional)"
                        value={notesDraft[s.stage] || ""}
                        onChange={(e) => setNotesDraft({ ...notesDraft, [s.stage]: e.target.value })}
                        style={{ flex: 1, padding: 6, borderRadius: 6, border: "1px solid #ccc", fontSize: 13 }}
                      />
                      <button
                        onClick={() => decide(s.stage, "approved")}
                        disabled={submittingStage === s.stage}
                        style={{ padding: "6px 12px", borderRadius: 6, border: "none", background: "#1a7431", color: "#fff" }}
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => decide(s.stage, "needs_more_info")}
                        disabled={submittingStage === s.stage}
                        style={{ padding: "6px 12px", borderRadius: 6, border: "1px solid #ccc", background: "#fff" }}
                      >
                        Needs info
                      </button>
                      <button
                        onClick={() => decide(s.stage, "rejected")}
                        disabled={submittingStage === s.stage}
                        style={{ padding: "6px 12px", borderRadius: 6, border: "none", background: "#9b1c1c", color: "#fff" }}
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        </>
      )}
    </main>
  );
}
