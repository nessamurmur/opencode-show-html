#!/usr/bin/env node
import { readFileSync } from "node:fs"
import { pathToFileURL } from "node:url"

export const APP_URI = "ui://show-html/app.html"
const app = readFileSync(new URL("./app.html", import.meta.url), "utf8")
const tool = {
  name: "show_html",
  description: "Show a self-contained HTML page inline in the conversation in OpenCode Desktop. The web client shows a text fallback.",
  inputSchema: {
    type: "object",
    properties: {
      html: { type: "string", description: "Self-contained HTML with its styles and scripts inline." },
      height: { type: "number", description: "Height in pixels, between 100 and 640." },
    },
    required: ["html"],
    additionalProperties: false,
  },
  _meta: { ui: { resourceUri: APP_URI, visibility: ["model", "app"] } },
}

export function handle({ id, method, params }) {
  if (method === "initialize") {
    return {
      protocolVersion: params?.protocolVersion ?? "2025-06-18",
      capabilities: { tools: {}, resources: {} },
      serverInfo: { name: "show-html", version: "0.1.0" },
    }
  }
  if (method === "tools/list") return { tools: [tool] }
  if (method === "tools/call") {
    if (params?.name !== tool.name || typeof params.arguments?.html !== "string") {
      throw new Error("show_html needs a self-contained HTML string")
    }
    const { html, height } = params.arguments
    return {
      content: [{ type: "text", text: "Interactive example shown in OpenCode Desktop. The web client cannot display it inline. Ask for a transferable HTML file; a path on the host is not a phone link." }],
      structuredContent: {
        html,
        height: typeof height === "number" && Number.isFinite(height) ? Math.max(100, Math.min(640, height)) : 440,
      },
    }
  }
  if (method === "resources/list") {
    return { resources: [{ uri: APP_URI, name: "Interactive HTML", mimeType: "text/html;profile=mcp-app" }] }
  }
  if (method === "resources/templates/list") return { resourceTemplates: [] }
  if (method === "resources/read") {
    if (params?.uri !== APP_URI) throw new Error(`Unknown resource: ${params?.uri}`)
    return {
      contents: [{
        uri: APP_URI,
        mimeType: "text/html;profile=mcp-app",
        text: app,
        _meta: { ui: { prefersBorder: true } },
      }],
    }
  }
  if (method === "ping") return {}
  throw new Error(`Unknown method: ${method}`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  let buffer = ""
  process.stdin.setEncoding("utf8")
  process.stdin.on("data", (chunk) => {
    buffer += chunk
    let end
    while ((end = buffer.indexOf("\n")) !== -1) {
      const line = buffer.slice(0, end).trim()
      buffer = buffer.slice(end + 1)
      if (!line) continue
      try {
        const message = JSON.parse(line)
        if (message.id === undefined) continue
        try {
          process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: message.id, result: handle(message) }) + "\n")
        } catch (error) {
          process.stdout.write(JSON.stringify({
            jsonrpc: "2.0",
            id: message.id,
            error: { code: error.message.startsWith("Unknown method:") ? -32601 : -32602, message: error.message },
          }) + "\n")
        }
      } catch (error) {
        process.stdout.write(JSON.stringify({
          jsonrpc: "2.0",
          id: null,
          error: { code: -32700, message: error.message },
        }) + "\n")
      }
    }
  })
}
