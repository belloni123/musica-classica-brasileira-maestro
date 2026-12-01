import { metadataResponse } from "@/lib/integrations/oauth";

export const dynamic = "force-dynamic";

export function GET(request: Request) {
  return metadataResponse(request);
}
