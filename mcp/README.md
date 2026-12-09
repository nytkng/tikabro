# HADAF MCP server

Free AI sports predictions for any AI agent. Every pick is **sealed before kick-off** in a public hash chain, so you can check that it was never changed: https://hadafbro.pages.dev

- Zero dependencies, one file, Node 18+.
- Read-only. Uses HADAF's public function `hadaf_today`. No keys to set, no account.
- Sport filter names: `football` (= soccer), `basketball`, `hockey`, `american` (American football), `baseball`, `rugby`, `volleyball`, `handball`, `lacrosse`.
- Sports: football, basketball, hockey, American football, baseball, rugby, volleyball, handball and more.
- Data licence CC BY 4.0: show "HADAF" with a link when you use it. Code licence AGPL-3.0.
- Predictions are information, not betting advice.

## Tools
| Tool | What it returns |
|---|---|
| `hadaf_today` | Matches in the next 30 hours (optionally one sport) with AI home/draw/away %, state, score and the HADAF page link |
| `hadaf_match` | Same, for one team name (e.g. `Liverpool`, `Lakers`) |

## Install
**One click:** download `hadaf-mcp.mcpb` from the latest [`mcp-v*` release](https://github.com/nytkng/tikabro/releases) and open it in any app that supports MCP Bundles (e.g. Claude Desktop).
Also listed in the official MCP Registry as `io.github.nytkng/hadaf`.

**Manual:**
1. Download one file: https://raw.githubusercontent.com/nytkng/tikabro/main/mcp/hadaf-mcp.mjs
2. Claude Desktop / Claude Code / Cursor (`mcpServers` in their config):
```json
{ "mcpServers": { "hadaf": { "command": "node", "args": ["/path/to/hadaf-mcp.mjs"] } } }
```
Claude Code one-liner: `claude mcp add hadaf -- node /path/to/hadaf-mcp.mjs`

Ask: *"What does HADAF's AI predict for tonight's NBA games?"*
