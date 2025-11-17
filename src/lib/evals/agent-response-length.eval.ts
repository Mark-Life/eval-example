import { google } from "@ai-sdk/google";
import type { ModelMessage } from "ai";
import { evalite } from "evalite";
import { wrapAISDKModel } from "evalite/ai-sdk";
import { AIAgent } from "@/lib/agent";
import { responseLengthScorer } from "@/lib/evals/scorers/response-length";

const wrappedAgentModel = wrapAISDKModel(google("gemini-2.5-flash"));
const WORD_SPLIT_REGEX = /\s+/;

evalite("Cursor IDE Agent - Response Length", {
  data: [
    {
      input: {
        messages: [
          {
            role: "user",
            content: "what is plan mode",
          },
        ] as ModelMessage[],
        scenario: "plan_mode_question",
      },
    },
  ],
  task: async (input: { messages: ModelMessage[]; scenario: string }) => {
    const result = AIAgent(input.messages, wrappedAgentModel);

    const text = await result.text;

    const fullConversation: ModelMessage[] = [
      ...input.messages,
      { role: "assistant", content: text },
    ];

    return {
      finalMessage: text,
      fullConversation,
      scenario: input.scenario,
    };
  },
  scorers: [
    {
      name: "Response Length",
      scorer: async ({ output }) => responseLengthScorer(output.finalMessage),
    },
  ],
  columns: ({ output }) => [
    { label: "Scenario", value: output.scenario },
    { label: "Response Length", value: output.finalMessage.length },
    {
      label: "Word Count",
      value: output.finalMessage.trim().split(WORD_SPLIT_REGEX).filter(Boolean)
        .length,
    },
  ],
});
