// 从任意网址自动发现 RSS/Atom 订阅地址，供后台「新建信源」页一键填充配置。
// 走 guardedFetch：SSRF 防护、重定向与地址检查、出口代理都由统一出口处理。
import { guardedFetch } from "../lib/http-fetch.ts";
import { normalizeUrl } from "../lib/url.ts";

export interface DiscoveredFeed {
  feedUrl: string;
  name: string;
  id: string;
  count: number;
  via: "link" | "guess";
}

const CANDIDATE_PATHS = ["/feed", "/rss", "/rss.xml", "/feed.xml", "/atom.xml", "/rss/", "/feed/", "/index.xml"];
const ALT_RE = /<link\b[^>]*>/gi;
const HREF_RE = /\bhref\s*=\s*["']([^"']+)["']/i;
const TYPE_RE = /\btype\s*=\s*["'](application\/(?:rss|atom)\+xml|text\/xml|application\/xml)["']/i;
const REL_RE = /\brel\s*=\s*["']([^"']+)["']/i;

function idFromHost(host: string): string {
  const clean = host.replace(/^www\./, "").split(".").filter(Boolean);
  const parts = clean.length > 1 ? clean.slice(0, -1) : clean;
  return "rss-" + (parts.join("-") || "feed").replace(/[^a-z0-9-]/gi, "").toLowerCase().slice(0, 40);
}

function isFeed(body: string): boolean {
  return /<rss\b|<feed\b|<channel\b/i.test(body) && /<(item|entry)\b/i.test(body);
}

function countEntries(body: string): number {
  return (body.match(/<(item|entry)\b/gi) ?? []).length;
}

/** 从一个网址发现订阅源。失败抛错，由路由转成 problem+json。 */
export async function discoverFeed(rawUrl: string): Promise<DiscoveredFeed> {
  const input = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
  const url = normalizeUrl(input);
  if (!url) throw Object.assign(new Error("网址无效，请填完整的 http(s) 地址"), { statusCode: 400 });
  const parsed = new URL(url);
  if (parsed.username || parsed.password) throw Object.assign(new Error("网址不应包含账号密码"), { statusCode: 400 });

  // 1) 首页 <link rel=alternate> 优先
  let html = "";
  try {
    const res = await guardedFetch(url, { timeoutMs: 12_000, maxBytes: 2 * 1024 * 1024 });
    if (res.status === 200) html = await res.text();
  } catch { /* 首页取不到就走猜测路径 */ }

  const found: string[] = [];
  if (html) {
    for (const m of html.matchAll(ALT_RE)) {
      const tag = m[0];
      if (!TYPE_RE.test(tag)) continue;
      const rel = tag.match(REL_RE)?.[1] ?? "";
      if (!/alternate/i.test(rel)) continue;
      const href = tag.match(HREF_RE)?.[1];
      if (href) {
        try { found.push(new URL(href, url).toString()); } catch { /* 跳过坏地址 */ }
      }
    }
  }

  // 2) 没找到就试常见路径
  let via: "link" | "guess" = "link";
  const tries = found.length ? found : CANDIDATE_PATHS.map((p) => new URL(p, url).toString());
  if (!found.length) via = "guess";

  for (const candidate of tries) {
    try {
      const res = await guardedFetch(candidate, { timeoutMs: 12_000, maxBytes: 4 * 1024 * 1024 });
      if (res.status !== 200) continue;
      const body = await res.text();
      if (!isFeed(body)) continue;
      const count = countEntries(body);
      if (count === 0) continue;
      const host = new URL(candidate).hostname;
      return { feedUrl: candidate, name: host.replace(/^www\./, ""), id: idFromHost(parsed.hostname), count, via };
    } catch { /* 换下一个候选 */ }
  }
  throw Object.assign(new Error("没有在这个网址找到可用的 RSS/Atom 订阅，该站可能只提供网页列表"), { statusCode: 422 });
}
