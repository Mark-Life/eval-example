const PERFECT_SCORE = 1.0;
const FAIL_SCORE = 0.0;

type ToolCall = {
  toolName: string;
  input?: unknown;
};

export const planningDocsUsageScorer = (toolCalls: ToolCall[]) => {
  const planningDocsCall = toolCalls.find(
    (call) =>
      call.toolName === "readDocs" &&
      typeof call.input === "object" &&
      call.input !== null &&
      "page" in call.input &&
      call.input.page === "planning"
  );

  const score = planningDocsCall ? PERFECT_SCORE : FAIL_SCORE;

  return {
    name: "Planning Docs Usage",
    description: planningDocsCall
      ? "Agent successfully called readDocs with page='planning'"
      : "Agent did not call readDocs with page='planning'",
    score,
    metadata: {
      planningDocsCalled: !!planningDocsCall,
      totalToolCalls: toolCalls.length,
      toolCalls: toolCalls.map((call) => ({
        toolName: call.toolName,
        input: call.input,
      })),
    },
  };
};
