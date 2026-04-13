# CrimDefense AI — MCP Server

An MCP (Model Context Protocol) server that exposes CrimDefense AI's Discovery Manager and Motion Drafter as tools for any MCP client (Claude Desktop, Cursor, etc.).

## Tools

| Tool | Description |
|------|-------------|
| `categorize_discovery` | Categorize a discovery document into one of 18 standard criminal defense categories |
| `run_gap_analysis` | Compare received discovery against legal requirements for given charges |
| `draft_motion` | Draft a complete motion using the 4-agent AI pipeline |
| `generate_demand_letter` | Generate a formal discovery demand letter to the DA |

## Setup

1. Install dependencies:

```bash
cd mcp-server
npm install
```

2. Add to your Claude Desktop config (`~/Library/Application Support/Claude/claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "crimdefense": {
      "command": "npx",
      "args": ["ts-node", "mcp-server/index.ts"],
      "env": {
        "ANTHROPIC_API_KEY": "your-key-here"
      }
    }
  }
}
```

3. Restart Claude Desktop. The CrimDefense tools will appear in the tool list.

## Environment Variables

- `ANTHROPIC_API_KEY` (required) — Your Anthropic API key for Claude API calls

## Supported Motion Types

- `PC_1001_36` — Mental Health Diversion
- `humphrey_bail` — Bail Reduction (In re Humphrey)
- `PC_995` — Motion to Dismiss
- `PC_1050` — Motion to Continue
- `marsden` — Substitute Counsel
- `pitchess` — Officer Records
