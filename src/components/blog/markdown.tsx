import Link from "next/link";
import type { ReactNode } from "react";
import s from "./blog.module.css";

/**
 * Small safe markdown renderer (no dependency, no dangerouslySetInnerHTML): headings, paragraphs, bullet/numbered
 * lists, blockquotes, fenced code, GFM tables, hr, and inline `code`, **bold**, *italic*, ~~strike~~, [links](url),
 * ![images](src). Raw HTML is never parsed; everything is rendered as React text. Link targets are limited to
 * http(s), mailto and site-relative paths; image sources to https and site-relative paths.
 */
type Block =
  | { t: "h"; level: 2 | 3 | 4; id: string; text: string }
  | { t: "p"; text: string }
  | { t: "ul" | "ol"; items: string[] }
  | { t: "quote"; text: string }
  | { t: "code"; text: string }
  | { t: "table"; head: string[]; rows: string[][]; align: ("left" | "center" | "right" | undefined)[] }
  | { t: "hr" };

export interface Heading { id: string; text: string; level: 2 | 3 | 4 }

const slugify = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "") || "section";

// GFM table: a row of cells followed by a delimiter row such as `| --- | :-: |`.
const TABLE_RULE = /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/;
const cells = (row: string) => row.trim().replace(/^\|/, "").replace(/\|$/, "").split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, "|"));
// The delimiter row must contain a pipe, or a plain `---` rule after a line with "|" would start a table.
const isTable = (lines: string[], i: number) => lines[i].includes("|") && i + 1 < lines.length && lines[i + 1].includes("|") && TABLE_RULE.test(lines[i + 1]);

function parse(md: string): Block[] {
  const blocks: Block[] = [];
  const seen = new Map<string, number>();
  const lines = md.replace(/\r\n?/g, "\n").split("\n");
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }

    if (line.startsWith("```")) {
      const code: string[] = [];
      for (i++; i < lines.length && !lines[i].startsWith("```"); i++) code.push(lines[i]);
      i++;
      blocks.push({ t: "code", text: code.join("\n") });
      continue;
    }
    const h = /^(#{1,6})\s+(.+?)\s*#*$/.exec(line);
    if (h) {
      const text = h[2];
      const base = slugify(text);
      const n = seen.get(base) ?? 0;
      seen.set(base, n + 1);
      blocks.push({ t: "h", level: Math.min(Math.max(h[1].length, 2), 4) as 2 | 3 | 4, id: n ? `${base}-${n}` : base, text });
      i++;
      continue;
    }
    if (/^(-{3,}|\*{3,})\s*$/.test(line)) { blocks.push({ t: "hr" }); i++; continue; }
    if (line.startsWith(">")) {
      const q: string[] = [];
      for (; i < lines.length && lines[i].startsWith(">"); i++) q.push(lines[i].replace(/^>\s?/, ""));
      blocks.push({ t: "quote", text: q.join(" ") });
      continue;
    }
    const list = /^(\s*)([-*]|\d+\.)\s+/.exec(line);
    if (list) {
      const ordered = /\d/.test(list[2]);
      const items: string[] = [];
      for (; i < lines.length; i++) {
        const m = /^\s*(?:[-*]|\d+\.)\s+(.*)$/.exec(lines[i]);
        if (!m || /\d/.test(/^\s*([-*]|\d+\.)/.exec(lines[i])![1]) !== ordered) break;
        items.push(m[1]);
      }
      blocks.push({ t: ordered ? "ol" : "ul", items });
      continue;
    }
    if (isTable(lines, i)) {
      const head = cells(line);
      const align = cells(lines[i + 1]).map((c) => (c.startsWith(":") && c.endsWith(":") ? "center" : c.endsWith(":") ? "right" : c.startsWith(":") ? "left" : undefined));
      const rows: string[][] = [];
      for (i += 2; i < lines.length && lines[i].trim() && lines[i].includes("|"); i++) rows.push(cells(lines[i]));
      blocks.push({ t: "table", head, rows, align });
      continue;
    }
    const para: string[] = [];
    for (; i < lines.length && lines[i].trim() && !isTable(lines, i) && !/^(#{1,6}\s|```|>|(-{3,}|\*{3,})\s*$|\s*([-*]|\d+\.)\s)/.test(lines[i]); i++) para.push(lines[i].trim());
    blocks.push({ t: "p", text: para.join(" ") });
  }
  return blocks;
}

const SAFE_HREF = /^(https?:\/\/|mailto:|\/(?!\/)|#)/i;
const SAFE_SRC = /^(https:\/\/|\/(?!\/))/i;
const INLINE = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\*[^*\s][^*]*\*)|(~~[^~]+~~)|(!\[[^\]]*\]\([^)\s]+\))|(\[[^\]]+\]\([^)\s]+\))/g;

function inline(text: string, key = ""): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(INLINE)) {
    const at = m.index!;
    if (at > last) out.push(text.slice(last, at));
    const k = `${key}${at}`;
    const tok = m[0];
    if (m[1]) out.push(<code key={k}>{tok.slice(1, -1)}</code>);
    else if (m[2]) out.push(<strong key={k}>{inline(tok.slice(2, -2), k)}</strong>);
    else if (m[3]) out.push(<em key={k}>{inline(tok.slice(1, -1), k)}</em>);
    else if (m[4]) out.push(<del key={k}>{inline(tok.slice(2, -2), k)}</del>);
    else if (m[5]) {
      const [, alt, src] = /^!\[([^\]]*)\]\(([^)\s]+)\)$/.exec(tok)!;
      // Images load only over https or from this site; anything else falls back to its alt text.
      // eslint-disable-next-line @next/next/no-img-element
      out.push(SAFE_SRC.test(src) ? <img key={k} src={src} alt={alt} loading="lazy" decoding="async" referrerPolicy="no-referrer" /> : alt);
    } else {
      const [, label, href] = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(tok)!;
      if (!SAFE_HREF.test(href)) out.push(label);
      else if (href.startsWith("/") || href.startsWith("#")) out.push(<Link key={k} href={href}>{inline(label, k)}</Link>);
      else out.push(<a key={k} href={href} target="_blank" rel="noopener noreferrer">{inline(label, k)}</a>);
    }
    last = at + tok.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** Headings for the sticky table of contents (ids match ArticleBody). */
export const getHeadings = (md: string): Heading[] =>
  parse(md).flatMap((b) => (b.t === "h" && b.level <= 3 ? [{ id: b.id, text: b.text, level: b.level }] : []));

export function ArticleBody({ markdown }: { markdown: string }) {
  return (
    <div className={s.article}>
      {parse(markdown).map((b, i) => {
        switch (b.t) {
          case "h": {
            const H = `h${b.level}` as "h2" | "h3" | "h4";
            return <H key={i} id={b.id}>{inline(b.text)}</H>;
          }
          case "p": return <p key={i}>{inline(b.text)}</p>;
          case "ul": return <ul key={i}>{b.items.map((x, j) => <li key={j}>{inline(x)}</li>)}</ul>;
          case "ol": return <ol key={i}>{b.items.map((x, j) => <li key={j}>{inline(x)}</li>)}</ol>;
          case "quote": return <blockquote key={i}>{inline(b.text)}</blockquote>;
          case "code": return <pre key={i}><code>{b.text}</code></pre>;
          case "table":
            return (
              <div key={i} className={s.tableWrap} tabIndex={0} role="group" aria-label="Table">
                <table>
                  <thead>
                    <tr>{b.head.map((c, j) => <th key={j} scope="col" style={{ textAlign: b.align[j] }}>{inline(c)}</th>)}</tr>
                  </thead>
                  <tbody>
                    {b.rows.map((r, j) => (
                      <tr key={j}>{b.head.map((_, c) => <td key={c} style={{ textAlign: b.align[c] }}>{inline(r[c] ?? "")}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "hr": return <hr key={i} />;
        }
      })}
    </div>
  );
}
