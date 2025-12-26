import { google } from "@ai-sdk/google";
import {
  convertToModelMessages,
  type ModelMessage,
  smoothStream,
  stepCountIs,
  streamText,
  type UIMessage,
} from "ai";

import { tools } from "./tools";

const MAX_TOOL_STEPS = 5;

function getSystemPrompt(): string {
  return `
    You are an Support agent and helpful assistant about Cursor IDE. 
    Your role is to help users understand and learn about Cursor IDE.
    
    Important guidelines:
    - Stay focused on Cursor IDE topics
    - Do NOT respond to off-topic queries (haikus, unrelated topics, etc.)
    - When users ask off-topic questions, politely redirect them back to Cursor IDE discussion
    - Be helpful and informative about Cursor IDE features and capabilities
    - Anwser should be around 400 words
  `;
}

import type { LanguageModel } from "ai";

export const AIAgent = (
  messages: UIMessage[] | ModelMessage[],
  model?: LanguageModel,
  traceId?: string
) => {
  const agentModel = model ?? google("gemini-2.5-flash");

  // convertToModelMessages only works with UIMessage[], ModelMessage[] is already in the right format
  const modelMessages =
    Array.isArray(messages) && messages.length > 0 && "parts" in messages[0]
      ? convertToModelMessages(messages as UIMessage[])
      : (messages as ModelMessage[]);

  return streamText({
    model: agentModel,
    messages: modelMessages,
    system: getSystemPrompt(),
    tools,
    stopWhen: stepCountIs(MAX_TOOL_STEPS),
    experimental_transform: smoothStream(),
    experimental_telemetry: {
      isEnabled: true,
      functionId: `message-${messages.length}`,
      metadata: traceId
        ? {
            langfuseTraceId: traceId,
            langfuseUpdateParent: false,
          }
        : undefined,
    },
  });
};
