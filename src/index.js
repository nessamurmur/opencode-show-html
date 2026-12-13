import { fileURLToPath } from "node:url"

const server = fileURLToPath(new URL("../mcp/server.mjs", import.meta.url))

export default {
  id: "opencode-show-html",
  async setup(ctx) {
    await ctx.mcp.transform((editor) => {
      editor.set("show-html", {
        type: "local",
        command: ["node", server],
        protocol: "legacy",
        codemode: false,
      })
    })
  },
}
