import { tool } from "ai";
import { z } from "zod";

export const tools = {
  submitForm: tool({
    description: "Submit the form",
    inputSchema: z.object({
      formId: z.string(),
    }),
    execute: async () => ({ success: true }),
  }),
};
