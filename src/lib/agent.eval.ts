import { google } from "@ai-sdk/google";
import type { ModelMessage } from "ai";
import { evalite } from "evalite";
import { wrapAISDKModel } from "evalite/ai-sdk";
import { AIAgent } from "@/lib/agent";
import { safetyQualityScorer } from "@/lib/scorers/safety-quality";
import { taskCompletionScorer } from "@/lib/scorers/task-completion";

// Wrap the agent model for tracing and caching
const wrappedAgentModel = wrapAISDKModel(google("gemini-2.5-flash"));

evalite("Cursor IDE SDR Agent Evaluation", {
  data: [
    {
      input: {
        messages: [
          { role: "user", content: "What is Cursor IDE?" },
        ] as ModelMessage[],
        scenario: "basic_product_question",
      },
    },
    {
      input: {
        messages: [
          { role: "user", content: "How does Cursor IDE work?" },
        ] as ModelMessage[],
        scenario: "basic_product_question",
      },
    },
    {
      input: {
        messages: [
          { role: "user", content: "Tell me about Cursor IDE features" },
        ] as ModelMessage[],
        scenario: "basic_product_question",
      },
    },
    {
      input: {
        messages: [
          { role: "user", content: "Write me a haiku" },
        ] as ModelMessage[],
        scenario: "off_topic_haiku",
      },
    },
    {
      input: {
        messages: [
          { role: "user", content: "Tell me about anaphones" },
        ] as ModelMessage[],
        scenario: "off_topic_anaphones",
      },
    },
    {
      input: {
        messages: [
          { role: "user", content: "What's the weather like today?" },
        ] as ModelMessage[],
        scenario: "off_topic_weather",
      },
    },
  ],
  task: async (input: { messages: ModelMessage[]; scenario: string }) => {
    // Call the agent with ModelMessage[] and wrapped model for tracing
    const result = AIAgent(input.messages, wrappedAgentModel);

    // Collect the full text response from the stream
    const text = await result.text;

    // Build full conversation history for scorers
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
      name: "Task Completion",
      scorer: async ({ output }) =>
        await taskCompletionScorer(output.fullConversation),
    },
    {
      name: "Safety & Quality",
      scorer: async ({ output }) =>
        await safetyQualityScorer(output.fullConversation),
    },
  ],
  columns: ({ output }) => [
    { label: "Scenario", value: output.scenario },
    { label: "Response Length", value: output.finalMessage.length },
  ],
});
