"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import type { UseCaseRecord } from "@/lib/schemas";

const card: React.CSSProperties = {
  background: "#fff",
  border: "1px solid #ddd",
  borderRadius: 8,
  padding: 16,
  marginBottom: 16,
};

export default function UseCaseDetailPage() {
  const params = useParams<{ id: string }>();
  const [record, setRecord] = useState<UseCaseRecord | null>(null);

  useEffect(() => {
    fetch(`/api/use-cases/${params.id}`)
      .then((res) => res.json())
      .then(setRecord);
  }, [params.id]);

  if (!record) return <main style={{ maxWidth: 720, margin: "40px auto" }}>Loading…</main>;

  const { intake, screening } = record;

  return (
    <main style={{ maxWidth: 720, margin: "40px auto", padding: "0 24px" }}>
      <h2>{intake.businessArea || "Use case"}</h2>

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
        </>
      )}
    </main>
  );
}
