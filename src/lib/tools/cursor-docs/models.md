# Modes

Agent offers different modes optimized for specific tasks. Each mode has different capabilities and tools enabled to match your workflow needs.

Understanding [how agents work](/learn/agents) and [tool calling fundamentals](/learn/tool-calling) will help you choose the right mode for your task.

ModeForCapabilitiesTools**[Agent](#agent)**Complex features, refactoringAutonomous exploration, multi-file editsAll tools enabled**[Ask](#ask)**Learning, planning, questionsRead-only exploration, no automatic changesSearch tools only**[Plan](#plan)**Complex features requiring planningCreates detailed plans before execution, asks clarifying questionsAll tools enabled**[Custom](#custom)**Specialized workflowsUser-defined capabilitiesConfigurable

## Agent

The default mode for complex coding tasks. Agent autonomously explores your codebase, edits multiple files, runs commands, and fixes errors to complete your requests.

## Ask

Read-only mode for learning and exploration. Ask searches your codebase and provides answers without making any changes - perfect for understanding code before modifying it.

## Plan

Plan Mode creates detailed implementation plans before writing any code. Agent researches your codebase, asks clarifying questions, and generates a reviewable plan you can edit before building.

Press Shift+Tab from the chat input to rotate to Plan Mode. Cursor also suggests it automatically when you type keywords that indicate complex tasks.

### How it works

1. Agent asks clarifying questions to understand your requirements
2. Researches your codebase to gather relevant context
3. Creates a comprehensive implementation plan
4. You review and edit the plan through chat or markdown files
5. Click to build the plan when ready

Plans open as ephemeral virtual files that you can view and edit. To save a plan to your workspace, click "Save to workspace" to store it in `.cursor/plans/` for future reference, team sharing, and documentation.

## Custom

Create your own modes with specific tool combinations and instructions. Mix and match capabilities to fit your workflow.

Custom modes are in beta. Enable them in `Cursor Settings` → `Chat` → `Custom   Modes`

### Examples

### Learn

### Refactor

### Debug

**Tools:** All Search, Terminal, Edit & Reapply

**Instructions:** Investigate issues thoroughly before proposing fixes

## Switching modes

- Use the mode picker dropdown in Agent
- Press Cmd+.Ctrl+. for quick switching
- Set keyboard shortcuts in [settings](#settings)

## Settings

All modes share common configuration options:

SettingDescriptionModelChoose which AI model to useKeyboard shortcutsSet shortcuts to switch between modes
Mode-specific settings:

ModeSettingsDescription**Agent**Auto-run and Auto-fix ErrorsAutomatically run commands and fix errors**Ask**Search CodebaseAutomatically find relevant files**Custom**Tool selection & InstructionsConfigure [tools](/docs/agent/tools) and custom prompts
