import { CodeBlock, Plugin } from "@opencode/plugin/gui"

export default Plugin.define({
  setup(ctx) {
    ctx.add(CodeBlock, {
      languages: ["show-html"],
      render: (props) => (
        <iframe
          title="Interactive example"
          sandbox="allow-scripts"
          referrerpolicy="no-referrer"
          srcdoc={props.code}
          style={{
            width: "100%",
            height: "min(60vh, 480px)",
            border: "1px solid var(--border-muted, #888)",
            "border-radius": "8px",
            background: "#fff",
          }}
        />
      ),
    })
  },
})
