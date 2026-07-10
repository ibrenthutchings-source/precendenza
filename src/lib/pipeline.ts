import Anthropic from "@anthropic-ai/sdk";
import { getAnthropicClient, CLAUDE_MODEL } from "@/lib/anthropic";
import { INTAKE_SYSTEM_PROMPT, SUBMIT_INTAKE_TOOL } from "@/lib/prompts/intakeAgent";
import { buildScreeningSystemPrompt, SUBMIT_SCREENING_TOOL, SCREENING_DISCLAIMER } from "@/lib/prompts/screening";
import { WORKFLOW_STAGES } from "@/config/workflowStages";
import {
  UseCaseIntakeSchema,
  ScreeningResultSchema,
  type ChatMessage,
  type UseCaseIntake,
  type ScreeningResult,
} from "@/lib/schemas";

export interface IntakeTurnResult {
  reply: string;
  intake?: UseCaseIntake;
}

export async function runIntakeTurn(conversation: ChatMessage[]): Promise<IntakeTurnResult> {
  const client = getAnthropicClient();

  const messages: Anthropic.MessageParam[] = conversation.map((m) => ({
    role: m.role,
    content: m.content,
  }));

  const response = await client.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 4096,
    system: INTAKE_SYSTEM_PROMPT,
    tools: [SUBMIT_INTAKE_TOOL],
    messages,
  });

  let reply = "";
  let intake: UseCaseIntake | undefined;

  for (const block of response.content) {
    if (block.type === "text") {
      reply += block.text;
    } else if (block.type === "tool_use" && block.name === "submit_use_case_intake") {
      intake = UseCaseIntakeSchema.parse(block.input);
    }
  }

  return { reply, intake };
}

export async function runScreening(intake: UseCaseIntake): Promise<ScreeningResult> {
  const client = getAnthropicClient();

  const response = await client.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 4096,
    system: buildScreeningSystemPrompt(WORKFLOW_STAGES),
    tools: [SUBMIT_SCREENING_TOOL],
    tool_choice: { type: "tool", name: "submit_screening_result" },
    messages: [
      {
        role: "user",
        content: `Screen this use case intake:\n\n${JSON.stringify(intake, null, 2)}`,
      },
    ],
  });

  const toolUse = response.content.find(
    (block): block is Anthropic.ToolUseBlock => block.type === "tool_use" && block.name === "submit_screening_result"
  );

  if (!toolUse) {
    throw new Error("Screening pipeline did not return a structured result.");
  }

  const parsed = ScreeningResultSchema.parse(toolUse.input);
  return {
    ...parsed,
    modelUsed: CLAUDE_MODEL,
    disclaimer: parsed.disclaimer || SCREENING_DISCLAIMER,
  };
}
