import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import { once } from "node:events"
import { test } from "node:test"
import plugin from "../src/index.js"
import { APP_URI, handle } from "../mcp/server.mjs"

test("one plugin entry registers a direct MCP tool", async () => {
  let config
  await plugin.setup({
    mcp: { transform: async (fn) => fn({ set: (name, value) => { config = { name, ...value } } }) },
  })
  assert.equal(config.name, "show-html")
  assert.equal(config.codemode, false)
  assert.equal(config.protocol, "legacy")
  assert.equal(config.command[0], "node")
  assert.match(config.command[1], /mcp\/server\.mjs$/)
})

test("tool advertises its app and returns the HTML to the host", () => {
  const [{ _meta, name }] = handle({ method: "tools/list" }).tools
  assert.equal(name, "show_html")
  assert.equal(_meta.ui.resourceUri, APP_URI)
  const result = handle({ method: "tools/call", params: { name, arguments: { html: "<button>Try</button>", height: 200 } } })
  assert.equal(result.structuredContent.html, "<button>Try</button>")
  assert.equal(result.structuredContent.height, 200)
  assert.match(result.content[0].text, /web client/)
  const resource = handle({ method: "resources/read", params: { uri: APP_URI } }).contents[0]
  assert.match(resource.text, /ui\/notifications\/tool-result/)
  assert.match(resource.text, /sandbox="allow-scripts"/)
})

test("stdio MCP exchange", async () => {
  const child = spawn("node", [new URL("../mcp/server.mjs", import.meta.url).pathname], { stdio: ["pipe", "pipe", "pipe"] })
  const response = once(child.stdout, "data")
  child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }) + "\n")
  const [data] = await response
  assert.equal(JSON.parse(String(data)).result.tools[0].name, "show_html")
  child.kill()
  await once(child, "exit")
})
