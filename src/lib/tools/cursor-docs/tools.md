# Tools

A list of all tools available to modes within the [Agent](/docs/agent/overview), which you can enable or disable when building your own [custom modes](/docs/agent/modes#custom).

To understand how tool calling works under the hood, see our [tool calling fundamentals](/learn/tool-calling).

There is no limit on the number of tool calls Agent can make during a task.
Agent will continue using tools as needed to complete your request.

## Search

Tools used to search your codebase and the web to find relevant information.

### Read File

### List Directory

### Codebase

### Grep

### Search Files

### Web

### Fetch Rules

Retrieve specific [rules](/docs/context/rules) based on type and
description.

## Edit

Tools used to make specific edits to your files and codebase.

### Edit & Reapply

### Delete File

Delete files autonomously (can be disabled in settings).

## Run

Chat can interact with your terminal.

### Terminal

Execute terminal commands and monitor output.

By default, Cursor uses the first terminal profile available.
To set your preferred terminal profile:

1. Open Command Palette (`Cmd/Ctrl+Shift+P`)
2. Search for "Terminal: Select Default Profile"
3. Choose your desired profile

## MCP

Chat can use configured MCP servers to interact with external services, such as databases or 3rd party APIs.

### Toggle MCP Servers

Toggle available MCP servers. Respects auto-run configuration.

Learn more about [Model Context Protocol](/docs/context/mcp) and explore available servers in the [MCP directory](/docs/context/mcp/directory).

## Advanced options

### Auto-apply Edits

### Auto-run

### Guardrails

### Auto-fix Errors

Automatically resolve linter errors and warnings when encountered by Agent.
