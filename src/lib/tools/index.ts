import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { tool } from "ai";
import { z } from "zod";

const DOCS_DIR = join(process.cwd(), "src/lib/tools/cursor-docs");

export const DocsPage = {
  Planning: "planning",
  Models: "models",
  Tools: "tools",
} as const;

export type DocsPageType = (typeof DocsPage)[keyof typeof DocsPage];

export const tools = {
  readDocs: tool({
    description:
      "Load documentation content from local Cursor IDE docs files. Available pages: planning, models, tools",
    inputSchema: z.object({
      page: z
        .enum([DocsPage.Planning, DocsPage.Models, DocsPage.Tools])
        .describe("Page identifier"),
    }),
    execute: async ({ page }) => {
      const filePath = join(DOCS_DIR, `${page}.md`);

      try {
        const content = await readFile(filePath, "utf-8");
        return {
          page,
          content,
        };
      } catch {
        throw new Error(`Failed to read documentation file: ${filePath}`);
      }
    },
  }),
};
