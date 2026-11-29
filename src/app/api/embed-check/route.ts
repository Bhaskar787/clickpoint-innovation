import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Checks whether a URL can be displayed inside an <iframe>.
 * Sites refuse with the response headers:
 *   - X-Frame-Options: DENY | SAMEORIGIN
 *   - Content-Security-Policy: frame-ancestors 'none' | 'self' | <other origins>
 * The browser cannot read these cross-origin, so we read them server-side.
 */

function isPrivateHost(host: string) {
  return (
    host === "localhost" ||
    host.endsWith(".local") ||
    /^127\./.test(host) ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
    host === "0.0.0.0" ||
    host === "::1"
  );
}

export async function GET(req: Request) {
  const { searchParams, origin } = new URL(req.url);
  const target = searchParams.get("url") || "";

  let url: URL;
  try {
    url = new URL(target);
    if (!/^https?:$/.test(url.protocol)) throw new Error("bad protocol");
  } catch {
    return NextResponse.json({ embeddable: false, reason: "invalid-url" });
  }

  // SSRF protection: never probe internal addresses
  if (isPrivateHost(url.hostname)) {
    return NextResponse.json({ embeddable: false, reason: "private-host" });
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(url.toString(), {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      cache: "no-store",
      headers: { "User-Agent": "Mozilla/5.0 (compatible; ClickPointEmbedCheck/1.0)" },
    });
    clearTimeout(timer);
    // we only need headers
    res.body?.cancel().catch(() => {});

    const xfo = (res.headers.get("x-frame-options") || "").toLowerCase();
    const csp = res.headers.get("content-security-policy") || "";
    const fa = /frame-ancestors\s+([^;]+)/i.exec(csp)?.[1]?.trim().toLowerCase();

    let blocked = false;
    let reason = "";

    if (xfo.includes("deny") || xfo.includes("sameorigin")) {
      blocked = true;
      reason = "x-frame-options";
    } else if (fa) {
      const allowsUs =
        fa.includes("*") ||
        fa.includes(origin.toLowerCase()) ||
        fa.includes(new URL(origin).host.toLowerCase());
      if (fa.includes("'none'") || !allowsUs) {
        blocked = true;
        reason = "csp-frame-ancestors";
      }
    }

    return NextResponse.json(
      { embeddable: !blocked, reason, status: res.status, finalUrl: res.url },
      { headers: { "Cache-Control": "public, max-age=300" } }
    );
  } catch (err: any) {
    // Unreachable / timeout / DNS failure => the iframe would fail too
    return NextResponse.json({
      embeddable: false,
      reason: err?.name === "AbortError" ? "timeout" : "unreachable",
    });
  }
}