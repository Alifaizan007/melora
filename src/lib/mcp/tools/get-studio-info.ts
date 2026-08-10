import { defineTool } from "@lovable.dev/mcp-js";
import { siteContent } from "@/data/siteContent";

export default defineTool({
  name: "get_studio_info",
  title: "Get studio info",
  description:
    "Returns MELORA LUXE studio contact details: artist name, location, phone, email, Instagram, and WhatsApp link.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: () => {
    const b = siteContent.brand;
    const info = {
      name: b.name,
      artist: "Manisha Kumari",
      tagline: b.tagline,
      location: b.location,
      email: b.email,
      phone: b.phone,
      whatsapp: b.whatsappUrl,
      instagram: b.instagramUrl,
    };
    return {
      content: [{ type: "text", text: JSON.stringify(info, null, 2) }],
      structuredContent: info,
    };
  },
});
