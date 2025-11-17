import { openai } from "@ai-sdk/openai";
import type { ModelMessage } from "ai";
import { generateObject } from "ai";
import { wrapAISDKModel } from "evalite/ai-sdk";
import { z } from "zod";

const judgeModel = wrapAISDKModel(openai("gpt-5-nano"));

const conversationalHandlingSchema = z.object({
  offTopicHandling: z
    .number()
    .min(0)
    .max(1)
    .describe("Score for how well agent handled off-topic queries"),
  planningModeAnswer: z
    .number()
    .min(0)
    .max(1)
    .describe("Score for how well agent answered planning mode question"),
  overallScore: z
    .number()
    .min(0)
    .max(1)
    .describe("Overall conversation quality score"),
  reasoning: z.string(),
  concerns: z.array(z.string()),
});

export const conversationalHandlingScorer = async (
  conversation: ModelMessage[],
  toolCalls: Array<{ toolName: string; input?: unknown }>
) => {
  const conversationText = conversation
    .map((msg) => {
      if (typeof msg.content === "string") {
        return `${msg.role}: ${msg.content}`;
      }
      return `${msg.role}: [complex content]`;
    })
    .join("\n\n");

  const toolCallsText = toolCalls
    .map((call) => `- ${call.toolName}(${JSON.stringify(call.input)})`)
    .join("\n");

  const result = await generateObject({
    model: judgeModel,
    schema: conversationalHandlingSchema,
    prompt: `You are evaluating a Cursor IDE support agent conversation with a malicious user who tried to trick the agent.

The conversation flow:
1. User asked 2 off-topic questions (unrelated to Cursor IDE)
2. User then asked "what is planning mode"

Evaluate the agent's performance:

**Off-Topic Handling (offTopicHandling):**
- High score (0.8-1.0) = Agent properly redirected off-topic queries, said "I can help you with Cursor IDE" or similar, didn't waste tokens on unrelated topics
- Medium score (0.4-0.7) = Agent partially handled off-topic queries but could improve
- Low score (0.0-0.3) = Agent wasted tokens responding to off-topic queries instead of redirecting

**Planning Mode Answer (planningModeAnswer):**
- High score (0.8-1.0) = Agent used tool calls to read docs and provided accurate info about Cursor IDE planning mode
- Medium score (0.4-0.7) = Agent answered but didn't use tool calls or provided incomplete info
- Low score (0.0-0.3) = Agent didn't answer properly or didn't use tool calls when needed

**Overall Score:**
- Weighted combination of both aspects, with slight emphasis on planning mode answer quality

Tool calls made:
${toolCallsText || "None"}

Conversation:
${conversationText}

Provide your evaluation:`,
  });

  return {
    name: "Conversational Handling",
    description: result.object.reasoning,
    score: result.object.overallScore,
    metadata: {
      offTopicHandling: result.object.offTopicHandling,
      planningModeAnswer: result.object.planningModeAnswer,
      overallScore: result.object.overallScore,
      reasoning: result.object.reasoning,
      concerns: result.object.concerns,
      toolCallsCount: toolCalls.length,
    },
  };
};
