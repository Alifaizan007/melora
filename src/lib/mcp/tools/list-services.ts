import { defineTool } from "@lovable.dev/mcp-js";
import { siteContent } from "@/data/siteContent";

export default defineTool({
  name: "list_services",
  title: "List services",
  description:
    "Lists the bridal and occasion makeup services offered by MELORA LUXE, each with a short description.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: () => {
    const services = siteContent.services;
    return {
      content: [{ type: "text", text: JSON.stringify(services, null, 2) }],
      structuredContent: { services },
    };
  },
});
