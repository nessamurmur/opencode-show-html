# opencode-show-html

An OpenCode 2.5.1 desktop plugin that shows self-contained interactive HTML inside the conversation.

One plugin entry registers two ways to display an example:

- The direct `show_html` MCP tool attaches an [MCP App](https://modelcontextprotocol.io/extensions/apps/overview) to its result. In OpenCode Desktop, the app shows HTML in an isolated iframe below the call.
- A fenced `show-html` block in assistant Markdown renders in an isolated iframe in OpenCode Desktop.

Both surfaces sandbox scripts without same-origin privileges. The MCP tool requires `experimental.mcp_apps: true` in `opencode.jsonc` and a running OpenCode service on 2.5.1 or later. The paired web client does not load either renderer in OpenCode 2.5.1; it shows the tool's fallback text or a code block. For phone access, ask the agent for a self-contained HTML file you can transfer to your phone. A host-local path is not a phone-accessible link. No public page hosting or download link is included.

Install from a local clone:

```jsonc
{
  "experimental": { "mcp_apps": true },
  "plugins": ["/absolute/path/to/opencode-show-html"]
}
```

Use `show_html` directly (not inside Code Mode's `execute`), with `html` containing a complete page and optional `height` in CSS pixels. Or write:

````markdown
```show-html
<!doctype html><button onclick="this.textContent='Clicked!'">Try it</button>
```
````

Build and test with `npm ci && npm run build && npm test`. The generated `dist/gui-experimental.cjs` is checked in so the plugin loads without a build step after installation.
