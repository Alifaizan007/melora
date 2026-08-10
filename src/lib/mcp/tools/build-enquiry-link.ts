import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { siteContent } from "@/data/siteContent";

export default defineTool({
  name: "build_enquiry_link",
  title: "Build WhatsApp enquiry link",
  description:
    "Builds a pre-filled WhatsApp enquiry link to MELORA LUXE with the caller's event details. Returns a URL the user can open to send the enquiry.",
  inputSchema: {
    name: z.string().min(1).describe("Full name of the person enquiring."),
    phone: z.string().min(5).describe("Contact phone number."),
    date: z.string().min(1).describe("Event date (any human-readable format)."),
    eventType: z.string().min(1).describe("Type of event, e.g. Bridal, Engagement, Reception."),
    service: z.string().min(1).describe("Preferred service, e.g. Bridal Makeup."),
    location: z.string().min(1).describe("Event location / city."),
    message: z.string().optional().describe("Optional additional notes."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
  handler: (input) => {
    const lines = [
      `Hi MELORA LUXE, I'd like to check availability.`,
      ``,
      `Name: ${input.name}`,
      `Phone: ${input.phone}`,
      `Event date: ${input.date}`,
      `Event type: ${input.eventType}`,
      `Service: ${input.service}`,
      `Location: ${input.location}`,
    ];
    if (input.message) lines.push(`Notes: ${input.message}`);
    const url = `${siteContent.brand.whatsappUrl}?text=${encodeURIComponent(lines.join("\n"))}`;
    return {
      content: [{ type: "text", text: url }],
      structuredContent: { url },
    };
  },
});
