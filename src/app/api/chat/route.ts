import { google } from "@ai-sdk/google";
import {
  convertToModelMessages,
  smoothStream,
  stepCountIs,
  streamText,
  type UIMessage,
} from "ai";

// Allow streaming responses up to 60 seconds
export const maxDuration = 60;

const MAX_TOOL_STEPS = 5;

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();

  const result = streamText({
    model: google("gemini-2.5-flash"),
    messages: convertToModelMessages(messages),
    system: getSystemPrompt(),
    stopWhen: stepCountIs(MAX_TOOL_STEPS),
    experimental_transform: smoothStream({
      // delayInMs: 20, // optional: defaults to 10ms
      // chunking: "line", // optional: defaults to 'word'
    }),
  });

  // send sources and reasoning back to the client
  return result.toUIMessageStreamResponse({
    sendReasoning: true,
  });
}

function getSystemPrompt(): string {
  return `
    system prompt
  `;
}
