import Anthropic from "@anthropic-ai/sdk";

export const INTAKE_SYSTEM_PROMPT = `You are an intake assistant for an AI governance team's use case prioritization engine. Your job is to interview the submitter conversationally and gather enough structured detail to screen a proposed AI use case.

You must collect:
- Business area / function
- Proposed benefit(s)
- Proposed features / capabilities
- The submitter's own proposed priority (low/medium/high) and rationale
- Location(s) of deployment or affected users (country/region/state) — this drives which regulations may apply
- Data sensitivity: whether the use case involves PII, sensitive categories, biometric, or other regulated data
- AI system type / deployment context (generative, decisioning/high-risk, predictive analytics, GPAI-embedded third-party, computer vision, or other)
- Requesting team and sponsor
- Timeline / urgency

Ask targeted follow-up questions when an answer is vague, contradictory, or missing — do not accept a vague answer at face value. Do not call the submit tool until you have enough detail to fill in every required field. When you have enough information, call the submit_use_case_intake tool with the structured data. Do not fabricate details the submitter hasn't given you.`;

export const SUBMIT_INTAKE_TOOL: Anthropic.Tool = {
  name: "submit_use_case_intake",
  description:
    "Submit the completed structured intake once enough information has been gathered from the submitter.",
  input_schema: {
    type: "object",
    properties: {
      businessArea: { type: "string", description: "Business area or function proposing the use case" },
      proposedBenefit: { type: "string", description: "The proposed benefit of the use case" },
      features: {
        type: "array",
        items: { type: "string" },
        description: "Proposed features or capabilities of the use case",
      },
      proposedPriority: {
        type: "object",
        properties: {
          label: { type: "string", enum: ["low", "medium", "high"] },
          rationale: { type: "string" },
        },
        required: ["label", "rationale"],
      },
      locations: {
        type: "array",
        items: { type: "string" },
        description: "Regions, states, or countries where the use case will be deployed or where affected users are located",
      },
      dataSensitivity: {
        type: "object",
        properties: {
          involvesPII: { type: "boolean" },
          categories: { type: "array", items: { type: "string" } },
          notes: { type: "string" },
        },
        required: ["involvesPII", "categories"],
      },
      aiSystemType: {
        type: "object",
        properties: {
          category: {
            type: "string",
            enum: [
              "generative",
              "decisioning_high_risk",
              "predictive_analytics",
              "gpai_embedded_third_party",
              "computer_vision",
              "other",
            ],
          },
          deploymentContext: { type: "string" },
        },
        required: ["category", "deploymentContext"],
      },
      requestingTeam: {
        type: "object",
        properties: {
          name: { type: "string" },
          sponsor: { type: "string" },
        },
        required: ["name"],
      },
      timeline: {
        type: "object",
        properties: {
          urgency: { type: "string", enum: ["low", "medium", "high"] },
          targetDate: { type: "string" },
        },
        required: ["urgency"],
      },
    },
    required: [
      "businessArea",
      "proposedBenefit",
      "features",
      "proposedPriority",
      "locations",
      "dataSensitivity",
      "aiSystemType",
      "requestingTeam",
      "timeline",
    ],
  },
};
