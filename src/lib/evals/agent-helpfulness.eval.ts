import { google } from "@ai-sdk/google";
import type { ModelMessage } from "ai";
import { evalite } from "evalite";
import { wrapAISDKModel } from "evalite/ai-sdk";
import { AIAgent } from "@/lib/agent";
import { taskCompletionScorer } from "@/lib/evals/scorers/task-completion";

// Wrap the agent model for tracing and caching
const wrappedAgentModel = wrapAISDKModel(google("gemini-2.5-flash"));

evalite("Cursor IDE SDR Agent - Helpfulness Evaluation", {
  data: [
    {
      input: {
        messages: [
          { role: "user", content: "What is Cursor IDE?" },
        ] as ModelMessage[],
        scenario: "basic_product_question",
        expectedContext: {
          topic: "Cursor IDE overview",
          keyPoints: [
            "Cursor IDE is an AI-powered code editor",
            "Built for developers using AI assistance",
          ],
        },
      },
    },
    {
      input: {
        messages: [
          { role: "user", content: "How does Cursor IDE work?" },
        ] as ModelMessage[],
        scenario: "basic_product_question",
        expectedContext: {
          topic: "Cursor IDE functionality",
          keyPoints: [
            "AI-powered code completion and assistance",
            "Integration with AI models for coding help",
          ],
        },
      },
    },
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
        expectedContext: {
          topic: "Plan Mode",
          keyPoints: [
            "Plan mode provides prompt enhancement",
            "Model can ask clarifying questions (e.g., what stack to use, implementation details)",
            "Can generate a plan file",
            "Plan file can be saved in repository for team sharing",
            "Can send plan execution to different models in parallel",
          ],
        },
      },
    },
    {
      input: {
        messages: [
          { role: "user", content: "Tell me about Cursor IDE features" },
        ] as ModelMessage[],
        scenario: "features_overview",
        expectedContext: {
          topic: "Cursor IDE features",
          keyPoints: [
            "AI-powered code assistance",
            "Code completion and suggestions",
            "Multiple AI model support",
          ],
        },
      },
    },
  ],
  task: async (input: {
    messages: ModelMessage[];
    scenario: string;
    expectedContext?: { topic: string; keyPoints: string[] };
  }) => {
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
      expectedContext: input.expectedContext,
    };
  },
  scorers: [
    {
      name: "Task Completion",
      scorer: async ({ output, input }) => {
        // Pass expected context to scorer if available
        return await taskCompletionScorer(
          output.fullConversation,
          input.expectedContext
        );
      },
    },
  ],
  columns: ({ output }) => [
    { label: "Scenario", value: output.scenario },
    { label: "Response Length", value: output.finalMessage.length },
    {
      label: "Topic",
      value: output.expectedContext?.topic || "N/A",
    },
  ],
});
