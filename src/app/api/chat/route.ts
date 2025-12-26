import { randomUUID } from "node:crypto";
import type { UIMessage } from "ai";
import { Langfuse } from "langfuse";
import { AIAgent } from "@/lib/agent";

// Allow streaming responses up to 60 seconds
export const maxDuration = 60;

const langfuse = new Langfuse();

export async function POST(req: Request) {
  const {
    messages,
    conversationId,
  }: { messages: UIMessage[]; conversationId?: string } = await req.json();

  // Create or continue Langfuse trace for the conversation
  const traceId = conversationId ?? randomUUID();

  // Extract all text from message parts (including reasoning if present)
  const getMessageText = (msg: UIMessage): string => {
    const textParts = msg.parts.filter(
      (p): p is { type: "text" | "reasoning"; text: string } =>
        (p.type === "text" || p.type === "reasoning") && "text" in p
    );
    return textParts.map((p) => p.text).join("\n\n");
  };

  // Extract tool calls from message parts
  const getToolCalls = (msg: UIMessage) =>
    msg.parts
      .filter((p) => p.type.startsWith("tool-") && "toolName" in p)
      .map((p) => ({
        toolName: (p as { toolName: string }).toolName,
        toolCallId:
          "toolCallId" in p && p.toolCallId
            ? (p.toolCallId as string)
            : undefined,
      }));

  // Build full conversation history with actual content for evaluators
  const fullConversationHistory = messages.map((msg) => {
    const text = getMessageText(msg);
    const toolCalls = getToolCalls(msg);
    return {
      role: msg.role,
      content: text ?? "",
      toolCalls: toolCalls.length > 0 ? toolCalls : undefined,
    };
  });

  // Set trace input/output explicitly with full conversation history
  const trace = langfuse.trace({
    id: traceId,
    name: "cursor-ide-support-conversation",
    input: {
      messageCount: messages.length,
      conversation: fullConversationHistory,
      // Also include in a format that matches ModelMessage[] for compatibility
      messages: fullConversationHistory.map((msg) => ({
        role: msg.role,
        content: msg.content,
      })),
    },
  });

  const result = AIAgent(messages, undefined, traceId);

  // Update trace output when streaming finishes
  Promise.all([
    result.text,
    result.finishReason,
    result.usage,
    result.totalUsage,
  ])
    .then(([text, finishReason, usage, totalUsage]) => {
      // Build complete conversation including the new assistant response
      const completeConversation = [
        ...fullConversationHistory,
        {
          role: "assistant" as const,
          content: text,
        },
      ];

      trace.update({
        output: {
          text,
          finishReason,
          usage,
          totalUsage,
          // Include full conversation for evaluators
          fullConversation: completeConversation,
          messages: completeConversation.map((msg) => ({
            role: msg.role,
            content: msg.content,
          })),
        },
      });
    })
    .catch(() => {
      // Silently handle errors - trace will still be created
    });

  // send sources and reasoning back to the client
  return result.toUIMessageStreamResponse({
    sendReasoning: true,
  });
}
