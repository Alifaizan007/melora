import { defineMcp } from "@lovable.dev/mcp-js";
import getStudioInfo from "./tools/get-studio-info";
import listServices from "./tools/list-services";
import buildEnquiryLink from "./tools/build-enquiry-link";

export default defineMcp({
  name: "melora-luxe-mcp",
  title: "MELORA LUXE",
  version: "0.1.0",
  instructions:
    "Public tools for the MELORA LUXE bridal & occasion makeup studio (Manisha Kumari, Haridwar). Use `get_studio_info` for contact details, `list_services` for the service menu, and `build_enquiry_link` to generate a pre-filled WhatsApp enquiry URL.",
  tools: [getStudioInfo, listServices, buildEnquiryLink],
});
