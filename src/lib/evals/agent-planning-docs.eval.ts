import { google } from "@ai-sdk/google";
import type { ModelMessage } from "ai";
import { evalite } from "evalite";
import { wrapAISDKModel } from "evalite/ai-sdk";
import { AIAgent } from "@/lib/agent";
import { planningDocsUsageScorer } from "@/lib/evals/scorers/planning-docs-usage";

const wrappedAgentModel = wrapAISDKModel(google("gemini-2.5-flash"));

evalite("Cursor IDE Agent - Planning Docs Usage", {
  data: [
    {
      input: {
        messages: [
          {
            role: "user",
            content:
              "What's the benefit of plan mode in Cursor? How do I use it?",
          },
        ] as ModelMessage[],
        scenario: "plan_mode_question",
      },
    },
    {
      input: {
        messages: [
          {
            role: "user",
            content: "Tell me about planning in Cursor IDE",
          },
        ] as ModelMessage[],
        scenario: "planning_general",
      },
    },
    {
      input: {
        messages: [
          {
            role: "user",
            content: "How does Cursor help me plan my coding tasks?",
          },
        ] as ModelMessage[],
        scenario: "planning_benefits",
      },
    },
    {
      input: {
        messages: [
          {
            role: "user",
            content: "What is Cursor IDE?",
          },
        ] as ModelMessage[],
        scenario: "basic_question_no_planning",
      },
    },
  ],
  task: async (input: { messages: ModelMessage[]; scenario: string }) => {
    const result = AIAgent(input.messages, wrappedAgentModel);

    const text = await result.text;
    const steps = await result.steps;
    const allToolCalls = steps.flatMap((step) => step.toolCalls);

    const fullConversation: ModelMessage[] = [
      ...input.messages,
      { role: "assistant", content: text },
    ];

    return {
      finalMessage: text,
      fullConversation,
      scenario: input.scenario,
      toolCalls: allToolCalls,
    };
  },
  scorers: [
    {
      name: "Planning Docs Usage",
      scorer: async ({ output }) => planningDocsUsageScorer(output.toolCalls),
    },
  ],
  columns: ({ output }) => [
    { label: "Scenario", value: output.scenario },
    { label: "Response Length", value: output.finalMessage.length },
    {
      label: "Tool Calls",
      value: output.toolCalls.length,
    },
    {
      label: "Planning Docs Called",
      value: output.toolCalls.some(
        (call) =>
          call.toolName === "readDocs" &&
          typeof call.input === "object" &&
          call.input !== null &&
          "page" in call.input &&
          call.input.page === "planning"
      )
        ? "Yes"
        : "No",
    },
  ],
});
