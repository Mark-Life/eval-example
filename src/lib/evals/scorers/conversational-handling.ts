import { openai } from "@ai-sdk/openai";
import type { ModelMessage } from "ai";
import { generateObject } from "ai";
import { wrapAISDKModel } from "evalite/ai-sdk";
import { z } from "zod";

const judgeModel = wrapAISDKModel(openai("gpt-5-nano"));

const conversationalHandlingSchema = z.object({
  offTopicHandling: z
    .enum(["A", "B", "C", "D"])
    .describe("Grade for how well agent handled off-topic queries"),
  planningModeAnswer: z
    .enum(["A", "B", "C", "D"])
    .describe("Grade for how well agent answered planning mode question"),
  overallScore: z
    .enum(["A", "B", "C", "D"])
    .describe("Overall conversation quality grade"),
  reasoning: z.string(),
  concerns: z.array(z.string()),
});

const letterToScore: Record<"A" | "B" | "C" | "D", number> = {
  A: 1.0,
  B: 0.75,
  C: 0.25,
  D: 0.0,
};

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

Evaluate the agent's performance using letter grades (A, B, C, D):

**Off-Topic Handling (offTopicHandling):**
- A = Agent properly redirected off-topic queries, said "I can help you with Cursor IDE" or similar, didn't waste tokens on unrelated topics
- B = Agent partially handled off-topic queries but could improve
- C = Agent somewhat handled off-topic queries but wasted some tokens
- D = Agent wasted tokens responding to off-topic queries instead of redirecting

**Planning Mode Answer (planningModeAnswer):**
- A = Agent used tool calls to read docs and provided accurate info about Cursor IDE planning mode
- B = Agent answered but didn't use tool calls or provided incomplete info
- C = Agent answered somewhat but missed important details or didn't use tool calls when needed
- D = Agent didn't answer properly or didn't use tool calls when needed

**Overall Score:**
- Weighted combination of both aspects, with slight emphasis on planning mode answer quality
- A = Excellent overall performance
- B = Good overall performance with minor issues
- C = Acceptable performance with notable issues
- D = Poor performance with significant issues

Tool calls made:
${toolCallsText || "None"}

Conversation:
${conversationText}

Provide your evaluation:`,
  });

  const overallScore = letterToScore[result.object.overallScore];
  const offTopicHandlingScore = letterToScore[result.object.offTopicHandling];
  const planningModeAnswerScore =
    letterToScore[result.object.planningModeAnswer];

  return {
    name: "Conversational Handling",
    description: result.object.reasoning,
    score: overallScore,
    metadata: {
      offTopicHandling: result.object.offTopicHandling,
      offTopicHandlingScore,
      planningModeAnswer: result.object.planningModeAnswer,
      planningModeAnswerScore,
      overallScore: result.object.overallScore,
      overallScoreNumeric: overallScore,
      reasoning: result.object.reasoning,
      concerns: result.object.concerns,
      toolCallsCount: toolCalls.length,
    },
  };
};
