import type { Role } from "@/lib/schemas";

export interface WorkflowStageConfig {
  id: string;
  name: string;
  description: string;
  /** Role required to approve/reject this stage (see lib/schemas.ts Role). "admin" can always approve any stage. */
  approverRole: Role;
}

/**
 * Organization-specific AI governance workflow stages. Edit this list to match
 * your actual review process - the screening pipeline selects from these by id,
 * and each stage's approverRole gates who can sign off on it.
 */
export const WORKFLOW_STAGES: WorkflowStageConfig[] = [
  {
    id: "intake_review",
    name: "Intake Review",
    description: "Initial governance team review of the submitted use case for completeness.",
    approverRole: "governance",
  },
  {
    id: "risk_tiering",
    name: "Risk Tiering",
    description: "Formal risk classification based on data sensitivity, AI system type, and impact.",
    approverRole: "governance",
  },
  {
    id: "privacy_review",
    name: "Privacy Review",
    description: "Privacy team assessment when the use case involves PII or other regulated data.",
    approverRole: "privacy",
  },
  {
    id: "model_review",
    name: "Model Review",
    description: "Technical review of model behavior, bias, and performance for higher-risk use cases.",
    approverRole: "model_risk",
  },
  {
    id: "legal_signoff",
    name: "Legal Sign-off",
    description: "Legal/compliance validation of regulatory applicability and required controls.",
    approverRole: "legal",
  },
  {
    id: "deployment_approval",
    name: "Deployment Approval",
    description: "Final approval gate before the use case can move to production deployment.",
    approverRole: "governance",
  },
];
