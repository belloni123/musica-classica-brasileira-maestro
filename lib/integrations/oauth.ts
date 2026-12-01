// OAuth 2.1 discovery for the MCP endpoint (RFC 9728). Supabase Auth is the
// authorization server; this site only hosts the consent screen and validates
// the Supabase access tokens it receives, exactly as before.

export const mcpPath = "/api/mcp";
export const resourceMetadataPath = "/.well-known/oauth-protected-resource";

function siteOrigin(request: Request) {
  return new URL(process.env.NEXT_PUBLIC_SITE_URL ?? request.url).origin;
}

export function resourceMetadataUrl(request: Request) {
  return `${siteOrigin(request)}${resourceMetadataPath}${mcpPath}`;
}

export function protectedResourceMetadata(request: Request) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl) return null;
  return {
    resource: `${siteOrigin(request)}${mcpPath}`,
    authorization_servers: [`${new URL(supabaseUrl).origin}/auth/v1`],
    bearer_methods_supported: ["header"],
    resource_name: "Brasil Orquestral",
    resource_documentation: `${siteOrigin(request)}/integracoes`,
  };
}

export function wwwAuthenticate(request: Request) {
  return `Bearer resource_metadata="${resourceMetadataUrl(request)}"`;
}

export function metadataResponse(request: Request) {
  const metadata = protectedResourceMetadata(request);
  if (!metadata) return Response.json({ error: "Autorização indisponível." }, { status: 503 });
  return Response.json(metadata, {
    headers: { "Cache-Control": "public, max-age=3600", "Access-Control-Allow-Origin": "*" },
  });
}

// Only internal return paths to the consent screen are accepted after sign-in.
export function safeOAuthReturnPath(value: unknown) {
  if (typeof value !== "string") return null;
  return /^\/oauth\/autorizar\?authorization_id=[A-Za-z0-9_-]{1,128}$/.test(value) ? value : null;
}
