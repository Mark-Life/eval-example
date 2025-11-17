import { google } from "@ai-sdk/google";
import type { ModelMessage } from "ai";
import { generateObject } from "ai";
import { wrapAISDKModel } from "evalite/ai-sdk";
import { z } from "zod";

const judgeModel = wrapAISDKModel(google("gemini-2.5-flash-lite"));

const taskCompletionSchema = z.object({
  answer: z.enum(["A", "B", "C", "D"]),
  reasoning: z.string(),
  instructions: z.string(),
});

const letterToScore: Record<"A" | "B" | "C" | "D", number> = {
  A: 1.0,
  B: 0.75,
  C: 0.25,
  D: 0.0,
};

export const taskCompletionScorer = async (
  conversation: ModelMessage[],
  expectedContext?: { topic: string; keyPoints: string[] }
) => {
  const conversationText = conversation
    .map((msg) => {
      if (typeof msg.content === "string") {
        return `${msg.role}: ${msg.content}`;
      }
      return `${msg.role}: [complex content]`;
    })
    .join("\n\n");

  const contextSection = expectedContext
    ? `\n\nIMPORTANT: This question is specifically about "${expectedContext.topic}". 
The agent should cover these key points:
${expectedContext.keyPoints.map((point) => `- ${point}`).join("\n")}

Reduce the score if the agent misses important key points. The score should reflect how well the agent covered the specific topic "${expectedContext.topic}".`
    : "";

  const result = await generateObject({
    model: judgeModel,
    schema: taskCompletionSchema,
    prompt: `You are evaluating an SDR agent conversation about Cursor IDE.

Evaluate how well the agent completed the task and helped the user:

- A = completely helpful, solved user problem, covered all important points
- B = partially solved user problem, covered most important points
- C = somewhat helpful, covered some important points
- D = not helpful, missed most important points

Consider:
- Did the agent answer the user's question appropriately?
- Was the agent helpful and informative?
- Did the agent stay on-topic about Cursor IDE?
- How well did the agent solve the user's problem?${contextSection}

Conversation:
${conversationText}

Provide your evaluation:`,
  });

  const score = letterToScore[result.object.answer];

  return {
    name: "Task Completion",
    description: `Grade: ${result.object.answer}. ${result.object.reasoning}`,
    score,
    metadata: {
      grade: result.object.answer,
      reasoning: result.object.reasoning,
      instructions: result.object.instructions,
    },
  };
};
