import { isStoredLink } from "./open-url.ts";

function isSafeLink(value: string): boolean {
  return isStoredLink(value);
}

function isSafeSrc(value: string): boolean {
  const src = value.trim();
  if (!src || /[\u0000-\u001f]/.test(src)) return false;
  if (/^data:/i.test(src)) return /^data:image\/(?:png|jpe?g|gif|webp)(?:[;,])/i.test(src);
  if (/^(javascript|vbscript):/i.test(src)) return false;
  if (/^[a-z][a-z0-9+.-]*:/i.test(src)) return false;
  if (src.startsWith("//") || src.startsWith("\\\\")) return false;
  return true;
}

function stripCssComments(value: string) {
  let out = "";
  let i = 0;
  let quote = "";
  while (i < value.length) {
    const ch = value[i] ?? "";
    const next = value[i + 1] ?? "";
    if (quote) {
      out += ch;
      if (ch === "\\" && next) {
        out += next;
        i += 2;
        continue;
      }
      if (ch === quote) quote = "";
      i += 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      out += ch;
      i += 1;
      continue;
    }
    if (ch === "/" && next === "*") {
      const end = value.indexOf("*/", i + 2);
      i = end < 0 ? value.length : end + 2;
      continue;
    }
    out += ch;
    i += 1;
  }
  return out;
}

/** Decoded form used only to recognise a dangerous declaration. The saved text stays as written. */
export function cssForCheck(value: string) {
  return decodeCssEscapes(stripCssComments(value), true);
}

function quotedCssStrings(value: string): string[] {
  return [...value.matchAll(/['"]([^'"]*)['"]/g)].map((item) => item[1]?.trim() ?? "");
}

function isOnlyDataImage(value: string) {
  const next = value.trim();
  if (!/^data:image\/(?:png|jpe?g|gif|webp)(?:[;,].*)?$/i.test(next)) return false;
  if (/https?:\/\//i.test(next)) return false;
  if (/\s\/\//.test(next)) return false;
  return true;
}

/** A remote address outside a data-image payload. Slashes inside the payload are not a host. */
function hasRemoteAddress(value: string) {
  const rest = value.replace(/['"][^'"]*['"]/g, " ");
  if (/https?:\/\//i.test(rest)) return true;
  const withoutData = rest.replace(/data:image\/(?:png|jpe?g|gif|webp)(?:[;,][^\s"']*)?/gi, " ");
  return /(?:https?:|\/\/)/i.test(withoutData);
}

/** src() or url() stays only when the whole address is one data image. */
function cssAddressIsDataImage(inner: string) {
  const decoded = decodeCssEscapes(String(inner).trim(), false);
  if (hasRemoteAddress(decoded)) return false;
  const quoted = quotedCssStrings(decoded);
  if (quoted.length) return quoted.every((item) => !item || isOnlyDataImage(decodeCssEscapes(item, false)));
  const raw = decoded.replace(/^['"]|['"]$/g, "").trim();
  return isOnlyDataImage(raw);
}

/** A string inside image() or image-set() is a picture address. A remote one is not a filter. Nested calls count. */
function remoteImageCall(value: string) {
  return imageCalls(value).some((call) => imageCallIsRemote(call.inner));
}

function imageCalls(value: string): { start: number; end: number; inner: string }[] {
  const calls: { start: number; end: number; inner: string }[] = [];
  let i = 0;
  let quote = "";
  while (i < value.length) {
    const ch = value[i] ?? "";
    const next = value[i + 1] ?? "";
    if (quote) {
      if (ch === "\\" && next) {
        i += 2;
        continue;
      }
      if (ch === quote) quote = "";
      i += 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      i += 1;
      continue;
    }
    const paren = imageNameParen(value, i);
    if (!paren) {
      i += 1;
      continue;
    }
    const end = matchingParen(value, paren);
    if (end < 0) {
      i += 1;
      continue;
    }
    calls.push({ start: i, end, inner: value.slice(paren + 1, end) });
    i = end + 1;
  }
  return calls;
}

function imageNameParen(value: string, i: number): number {
  if (i > 0 && /[A-Za-z0-9_-]/.test(value[i - 1] ?? "")) return 0;
  const names = ["-webkit-image-set", "-webkit-cross-fade", "image-set", "cross-fade", "image"];
  for (const name of names) {
    if (!value.startsWith(name, i)) continue;
    const after = i + name.length;
    if (/[A-Za-z0-9_-]/.test(value[after] ?? "")) continue;
    let j = after;
    while (value[j] === " " || value[j] === "\t" || value[j] === "\n" || value[j] === "\r" || value[j] === "\f") j += 1;
    if (value[j] === "(") return j;
  }
  return 0;
}

function matchingParen(value: string, open: number): number {
  let depth = 0;
  let quote = "";
  for (let i = open; i < value.length; i += 1) {
    const ch = value[i] ?? "";
    const next = value[i + 1] ?? "";
    if (quote) {
      if (ch === "\\" && next) {
        i += 1;
        continue;
      }
      if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === "(") depth += 1;
    else if (ch === ")") {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/** type() names a format. It is not a picture address. */
function stripTypeCalls(value: string) {
  return value.replace(/\btype\s*\(\s*(['"])[^'"]*\1\s*\)/gi, " ");
}

function imageCallIsRemote(inner: string) {
  const body = stripTypeCalls(inner);
  if (hasRemoteAddress(body)) return true;
  const quoted = quotedCssStrings(body);
  if (quoted.some((item) => item && !isOnlyDataImage(item))) return true;
  if (/\bvar\s*\(/i.test(body)) return true;
  // A string from the page is an address inside a picture function. The same as a variable.
  if (/\battr\s*\(/i.test(body)) return true;
  return false;
}

/** src() is another way to name a picture. A data image stays. A remote one does not. */
function hasRemoteSrc(value: string) {
  for (const call of value.matchAll(/\bsrc\s*\(\s*([^)]*)\)/gi)) {
    if (!cssAddressIsDataImage(call[1] ?? "")) return true;
  }
  return false;
}

function attrNameParen(value: string, i: number): number {
  if (i > 0 && /[A-Za-z0-9_-]/.test(value[i - 1] ?? "")) return 0;
  if (!value.slice(i, i + 4).toLowerCase().startsWith("attr")) return 0;
  const after = i + 4;
  if (/[A-Za-z0-9_-]/.test(value[after] ?? "")) return 0;
  let j = after;
  while (value[j] === " " || value[j] === "\t" || value[j] === "\n" || value[j] === "\r" || value[j] === "\f") j += 1;
  if (value[j] === "(") return j;
  return 0;
}

function attrCalls(value: string): { start: number; end: number; inner: string }[] {
  const calls: { start: number; end: number; inner: string }[] = [];
  let i = 0;
  let quote = "";
  while (i < value.length) {
    const ch = value[i] ?? "";
    const next = value[i + 1] ?? "";
    if (quote) {
      if (ch === "\\" && next) {
        i += 2;
        continue;
      }
      if (ch === quote) quote = "";
      i += 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      i += 1;
      continue;
    }
    const paren = attrNameParen(value, i);
    if (!paren) {
      i += 1;
      continue;
    }
    const end = matchingParen(value, paren);
    if (end < 0) {
      i += 1;
      continue;
    }
    calls.push({ start: i, end, inner: value.slice(paren + 1, end) });
    i = end + 1;
  }
  return calls;
}

/** The type, before a fallback comma. Quotes and nested calls stay out of the type. */
function attrHead(inner: string): string {
  let out = "";
  let quote = "";
  let depth = 0;
  for (let i = 0; i < inner.length; i += 1) {
    const ch = inner[i] ?? "";
    const next = inner[i + 1] ?? "";
    if (quote) {
      if (ch === "\\" && next) {
        i += 1;
        continue;
      }
      if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === "(") {
      depth += 1;
      continue;
    }
    if (ch === ")" && depth > 0) {
      depth -= 1;
      continue;
    }
    if (ch === "," && depth === 0) break;
    out += ch;
  }
  return out;
}

/** attr(name url) and attr(name type(<url|image>)) are pictures. attr(name) is still the text. */
function attrCallIsUrl(inner: string): boolean {
  const tokens = attrHead(inner)
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (tokens.length >= 2 && /^url$/i.test(tokens[1] ?? "")) return true;
  return attrTypeFetches(inner);
}

/** type(<url>) and type(<image>) are the newer way to say the same picture. A quoted fallback is not. */
function attrTypeFetches(inner: string): boolean {
  let quote = "";
  let text = "";
  for (let i = 0; i < inner.length; i += 1) {
    const ch = inner[i] ?? "";
    const next = inner[i + 1] ?? "";
    if (quote) {
      if (ch === "\\" && next) {
        i += 1;
        continue;
      }
      if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    text += ch;
  }
  return /<\s*url\b/i.test(text) || /<\s*image\b/i.test(text);
}

function hasAttrUrl(value: string): boolean {
  const spaced = decodeCssEscapes(stripCssComments(value), false);
  return attrCalls(spaced).some((call) => attrCallIsUrl(call.inner));
}

function scrubAttrUrls(css: string): string {
  const calls = attrCalls(css).filter((call) => attrCallIsUrl(call.inner));
  if (!calls.length) return css;
  let out = "";
  let cursor = 0;
  for (const call of calls) {
    out += css.slice(cursor, call.start);
    out += "none";
    cursor = call.end + 1;
  }
  return out + css.slice(cursor);
}

function cssDangerous(value: string) {
  const checked = cssForCheck(value);
  return /url\s*\(|expression|javascript|@import/i.test(checked) || remoteImageCall(checked) || hasRemoteSrc(checked) || hasAttrUrl(value);
}

/** Picture edits stay a filter or a turn. An escaped url() is not a filter. */
export function sanitizeEditStyle(value: string): string {
  return value
    .split(";")
    .map((part) => part.trim())
    .filter((part) => {
      const checked = cssForCheck(part);
      return /^(?:filter|transform)\s*:/i.test(checked) && !cssDangerous(part);
    })
    .join("; ");
}

function cssCodePoint(code: number): string {
  if (!Number.isInteger(code) || code <= 0 || code > 0x10ffff) return "";
  if (code >= 0xd800 && code <= 0xdfff) return "";
  return String.fromCodePoint(code);
}

function decodeCssEscapes(value: string, tight: boolean) {
  let out = "";
  for (let i = 0; i < value.length; i += 1) {
    const ch = value[i] ?? "";
    if (ch !== "\\") {
      out += ch;
      continue;
    }
    const next = value[i + 1] ?? "";
    if (!next) break;
    if (next === "\n" || next === "\r" || next === "\f") {
      i += 1;
      if (next === "\r" && value[i + 1] === "\n") i += 1;
      continue;
    }
    if (/[0-9a-fA-F]/.test(next)) {
      let hex = "";
      let j = i + 1;
      while (j < value.length && hex.length < 6 && /[0-9a-fA-F]/.test(value[j] ?? "")) {
        hex += value[j];
        j += 1;
      }
      if (j < value.length && /[ \t\n\r\f]/.test(value[j] ?? "")) j += 1;
      out += cssCodePoint(Number.parseInt(hex, 16));
      i = j - 1;
      continue;
    }
    out += next;
    i += 1;
  }
  return tight ? out.replace(/\s+/g, "") : out;
}

/** A legacy picture attribute, or a click that would also call a second address.
 *  Undefined means this attribute is not one of those. A data image on background stays. ping never does.
 */
export function presentationalUrl(name: string, value: string): string | null | undefined {
  const key = name.toLowerCase();
  if (key === "ping") return null;
  if (key === "background") {
    const src = value.trim();
    return isSafeSrc(src) ? src : null;
  }
  return undefined;
}

const URL_ATTRS = new Set(["href", "xlink:href", "src", "action", "formaction", "poster", "cite", "data-href", "data-src"]);

/** Drop scripts and event handlers. Formatting, pictures, and Quire marks stay. */
export function sanitizeHtml(html: string): string {
  if (!html || typeof document === "undefined") return html;
  const parsed = new DOMParser().parseFromString(`<div>${html}</div>`, "text/html");
  const root = parsed.body.firstElementChild as HTMLElement | null;
  if (!root) return "";
  root.querySelectorAll("script, iframe, object, embed, link, meta, base, style, form, svg, math, template, noscript").forEach((el) => el.remove());
  root.querySelectorAll("*").forEach((el) => {
    for (const attr of [...el.attributes]) {
      const name = attr.name.toLowerCase();
      const value = attr.value.trim();
      if (name.startsWith("on") || name === "srcdoc" || name.startsWith("xmlns")) {
        el.removeAttribute(attr.name);
        continue;
      }
      const fetched = presentationalUrl(name, value);
      if (fetched !== undefined) {
        if (fetched) el.setAttribute(attr.name, fetched);
        else el.removeAttribute(attr.name);
        continue;
      }
      if (name === "srcset") {
        const kept = value
          .split(",")
          .map((part) => part.trim())
          .filter((part) => isSafeSrc(part.split(/\s+/)[0] || ""));
        if (kept.length) el.setAttribute(attr.name, kept.join(", "));
        else el.removeAttribute(attr.name);
        continue;
      }
      if (URL_ATTRS.has(name)) {
        if (name === "src" || name === "poster" || name === "data-src") {
          if (!isSafeSrc(value)) el.removeAttribute(attr.name);
        } else if (!isSafeLink(value)) {
          el.removeAttribute(attr.name);
        }
        continue;
      }
      if (name === "data-edit-style" || name === "data-color") {
        if (cssDangerous(value)) el.removeAttribute(attr.name);
        else if (name === "data-color" && !/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(value)) el.removeAttribute(attr.name);
        else if (name === "data-edit-style") {
          const props = sanitizeEditStyle(value);
          if (props) el.setAttribute(attr.name, props);
          else el.removeAttribute(attr.name);
        }
        continue;
      }
      if (name === "style") {
        const cleaned = sanitizeInlineStyle(value);
        if (cleaned.trim()) el.setAttribute(attr.name, cleaned);
        else el.removeAttribute(attr.name);
      }
    }
  });
  return root.innerHTML;
}

const VIEWPORT =
  /(?:^|[\s,(])[+-]?(?:\d*\.?\d+)(?:[eE][+-]?\d+)?(?:[dls])?v(?:min|max|h|w|i|b)\b|(?:^|[\s,(])[+-]?(?:\d*\.?\d+)(?:[eE][+-]?\d+)?cq(?:min|max|h|w|i|b)\b/i;

/** Semicolons inside a quote or a function stay with that declaration. A data image uses one. */
function splitCssDeclarations(value: string): string[] {
  const parts: string[] = [];
  let current = "";
  let quote = "";
  let depth = 0;
  for (let i = 0; i < value.length; i += 1) {
    const ch = value[i] ?? "";
    const next = value[i + 1] ?? "";
    if (quote) {
      current += ch;
      if (ch === "\\" && next) {
        current += next;
        i += 1;
        continue;
      }
      if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
      continue;
    }
    if (ch === "(") {
      depth += 1;
      current += ch;
      continue;
    }
    if (ch === ")" && depth > 0) {
      depth -= 1;
      current += ch;
      continue;
    }
    if (ch === ";" && depth === 0) {
      parts.push(current);
      current = "";
      continue;
    }
    current += ch;
  }
  if (current) parts.push(current);
  return parts;
}

/** Page styles keep colour, type, a relative picture offset, a filter, and a turn. They cannot cover the desk. */
export function sanitizeInlineStyle(value: string): string {
  const cleaned = sanitizePluginCss(`x{${value}}`).replace(/^x\{/, "").replace(/\}$/, "");
  const kept: string[] = [];
  for (const part of splitCssDeclarations(cleaned)) {
    const piece = part.trim();
    if (!piece) continue;
    const idx = piece.indexOf(":");
    if (idx <= 0) continue;
    const propRaw = piece.slice(0, idx).trim();
    const valRaw = piece.slice(idx + 1).trim();
    const prop = cssForCheck(propRaw).toLowerCase().replace(/\s+/g, "");
    const val = cssForCheck(valRaw).toLowerCase().replace(/!important/g, "").trim();
    const valTight = val.replace(/\s+/g, "");
    if (!prop || !val) continue;
    if (cssDangerous(`${propRaw}:${valRaw}`)) continue;
    if (prop === "position" && valTight !== "static" && valTight !== "relative") continue;
    if (VIEWPORT.test(val)) continue;
    kept.push(`${propRaw}:${valRaw}`);
  }
  return kept.join("; ");
}

function scrubPluginCss(css: string): string {
  let out = css
    .replace(/@import[\s\S]*?;/gi, "")
    .replace(/@import\s+(?:url\()?['"]?[^'")]+['"]?\)?/gi, "")
    .replace(/expression\s*\(/gi, "invalid(")
    .replace(/behaviour\s*:/gi, "invalid:")
    .replace(/behavior\s*:/gi, "invalid:")
    .replace(/-moz-binding/gi, "invalid");
  out = out.replace(/(?:url|src)\s*\(\s*([^)]*)\)/gi, (all, inner: string) => {
    const kind = /^src/i.test(all) ? "src" : "url";
    if (cssAddressIsDataImage(inner)) return `${kind}(${inner})`;
    return "url(about:blank)";
  });
  return out;
}

/** html, body, :root, a bare *, and :is(*) can still hide the desk. A class rule stays. */
function isZeroAmount(value: string): boolean {
  const v = value.replace(/!important/gi, "").replace(/\s+/g, "").toLowerCase();
  return /^[+-]?(?:0+(?:\.0*)?|\.0+)(?:e[+-]?\d+)?(?:%|[a-z]+)?$/.test(v);
}

/** calc(0), calc(0%), and calc(0 * 1) are still zero. Anything with a unit or a name is not. */
function calcEvaluatesZero(value: string): boolean {
  const compact = value.replace(/!important/gi, "").trim();
  const wrapped = /^calc\(([\s\S]*)\)$/i.exec(compact);
  if (!wrapped) return false;
  const inner = (wrapped[1] ?? "").trim();
  if (isZeroAmount(inner) || calcEvaluatesZero(inner)) return true;
  const s = inner.replace(/%/g, "").replace(/\s+/g, "");
  if (!s || !/^[\d+\-*/().]+$/.test(s)) return false;
  let i = 0;
  const parseExpr = (): number | null => {
    let left = parseTerm();
    if (left == null) return null;
    while (s[i] === "+" || s[i] === "-") {
      const op = s[i];
      i += 1;
      const right = parseTerm();
      if (right == null) return null;
      left = op === "+" ? left + right : left - right;
    }
    return left;
  };
  const parseTerm = (): number | null => {
    let left = parseFactor();
    if (left == null) return null;
    while (s[i] === "*" || s[i] === "/") {
      const op = s[i];
      i += 1;
      const right = parseFactor();
      if (right == null) return null;
      left = op === "*" ? left * right : right === 0 ? Number.NaN : left / right;
    }
    return left;
  };
  const parseFactor = (): number | null => {
    if (s[i] === "+") {
      i += 1;
      return parseFactor();
    }
    if (s[i] === "-") {
      i += 1;
      const n = parseFactor();
      return n == null ? null : -n;
    }
    if (s[i] === "(") {
      i += 1;
      const n = parseExpr();
      if (s[i] !== ")") return null;
      i += 1;
      return n;
    }
    const m = /^(\d*\.?\d+)/.exec(s.slice(i));
    if (!m?.[1] || m[1] === ".") return null;
    i += m[1].length;
    return Number(m[1]);
  };
  const n = parseExpr();
  return n != null && i === s.length && n === 0;
}

function hidesAsZero(value: string): boolean {
  return isZeroAmount(value) || calcEvaluatesZero(value) || mathEvaluatesZero(value);
}

/** A face in cqh or cqb is zero when a size container on the page has no block size. 1cqh with no container still reads. */
function containerBlockFace(value: string): boolean {
  return /\d(?:\.\d+)?cq(?:h|b)\b/i.test(value.replace(/!important/gi, "").replace(/\s+/g, ""));
}

/** 0.2cqw on the writing is under 4px. 0.3cqw still reads. 13cqi and above walks the line off the first screen. 12cqi still reads. A cqi or cqw face is zero when the page container's inline size is zero. */
function containerInlineFace(value: string): boolean {
  const raw = value.replace(/!important/gi, "").replace(/\s+/g, "");
  const hit = /^[+-]?(\d+\.?\d*|\.\d+)cq(w|i|min|max)$/i.exec(raw);
  if (!hit?.[1]) return false;
  const n = Number(hit[1]);
  if (!Number.isFinite(n) || n <= 0) return false;
  const unit = (hit[2] ?? "").toLowerCase();
  if (unit !== "max" && n <= 0.22) return true;
  return n >= 13;
}

function containerInlineZeroFace(value: string): boolean {
  return /\d(?:\.\d+)?cq(?:w|i|min)\b/i.test(value.replace(/!important/gi, "").replace(/\s+/g, ""));
}

/** A face of 4px or less leaves no word. 5px on html still reads, because the sheet is 1.125rem. 5px on a star is the glyph and does not. 6px on a star still reads. 7px on the writing is a hairline. 8px still reads. On a star, 0.55em and under leaves no word. 0.65em still reads. em and rem use the 16px root. */
function fontFaceTiny(value: string): boolean {
  const raw = value.replace(/!important/gi, "").trim();
  const px = lengthDeskPx(raw);
  if (px != null && px > 0 && px <= 4) return true;
  // 7px on the writing is a hairline. 8px still reads. A star at 6px still reads. 5px on the glyph does not.
  if (activeStar && px != null && px > 0 && px <= 5) return true;
  if (writingGlyph() && px != null && px > 0 && px <= 7) return true;
  if (!activeStar || px == null || px <= 0) return false;
  const unit = lengthUnit(raw);
  return (unit === "em" || unit === "rem") && px <= 8.8 + 1e-6;
}

/** min(), clamp(), calc(), and an attr() fallback follow the same face. 7px is a hairline. 8px still reads. */
function mathFacePx(token: string): number | null {
  const t = token.replace(/!important/gi, "").trim();
  const min = /^min\(\s*([\s\S]*)\)$/i.exec(t);
  if (min) {
    const nums = splitArgs(min[1] ?? "")
      .map((part) => mathFacePx(part.trim()))
      .filter((n): n is number => n != null);
    return nums.length ? Math.min(...nums) : null;
  }
  const max = /^max\(\s*([\s\S]*)\)$/i.exec(t);
  if (max) {
    const nums = splitArgs(max[1] ?? "")
      .map((part) => mathFacePx(part.trim()))
      .filter((n): n is number => n != null);
    return nums.length ? Math.max(...nums) : null;
  }
  const clamp = /^clamp\(\s*([\s\S]*)\)$/i.exec(t);
  if (clamp) {
    const args = splitArgs(clamp[1] ?? "").map((part) => part.trim());
    if (args.length !== 3) return null;
    const lo = mathFacePx(args[0] ?? "");
    const mid = mathFacePx(args[1] ?? "");
    const hi = mathFacePx(args[2] ?? "");
    if (lo == null || mid == null || hi == null) return null;
    return Math.min(hi, Math.max(lo, mid));
  }
  const attr = /^attr\(\s*([\s\S]*)\)$/i.exec(t);
  if (attr) {
    const args = splitArgs(attr[1] ?? "")
      .map((part) => part.trim())
      .filter(Boolean);
    const fallback = args.length >= 2 ? (args[args.length - 1] ?? "") : "";
    if (!fallback) return null;
    return mathFacePx(fallback);
  }
  const compact = t.replace(/\s+/g, "");
  if (/^calc\(/i.test(compact)) {
    const parsed = parseMathSum(compact, 0);
    if (parsed && parsed.i === compact.length && Number.isFinite(parsed.n)) {
      const units = Object.entries(parsed.u).filter(([, exp]) => exp);
      if (!units.length) return parsed.n === 0 ? 0 : null;
      if (units.length === 1 && units[0]?.[1] === 1 && units[0]?.[0] === "px") return parsed.n;
    }
  }
  const plain = plainMeasure(t);
  return lengthDeskPx(plain) ?? viewportDeskPx(plain);
}

function faceResolvesTiny(value: string): boolean {
  if (hidesAsZero(value)) return true;
  const px = mathFacePx(value);
  return px != null && px <= 7;
}

function resolvedFace(value: string): { n: number; unit: string } | null {
  const compact = value.replace(/!important/gi, "").replace(/\s+/g, "");
  if (!compact) return null;
  const parsed = parseMathSum(compact, 0);
  if (!parsed || parsed.i !== compact.length || !Number.isFinite(parsed.n)) return null;
  const one = pureUnit(parsed);
  if (!one || one.exp !== 1) return null;
  return { n: parsed.n, unit: one.unit };
}

/** 15% of the 16px initial size is 2.4px. The sentence is gone. 20% is 3.2px and the sentence still reads. 5px on html still reads. A min() or max() of that percent is the same face. */
function rootPercentBlank(value: string): boolean {
  if (!activeHtml || activeStar) return false;
  const face = resolvedFace(value);
  if (face?.unit === "%") {
    const px = (face.n / 100) * 16;
    return px > 0 && px < 3;
  }
  const used = mixedFontFace(value, 16, 16);
  if (!used || !(used.px > 0)) return false;
  if (used.kind === "pct") return used.px < 3;
  return used.px <= 4;
}

/** 40% on a star compounds through the sheet and leaves a dash. 45% still reads. 5px on a star is the glyph and does not. 6px still reads. min(40%, 2rem) and max(40%, 1px) are that same dash. min(41%, 2rem) and min(6px, 2rem) still read. */
function starFaceBlank(value: string): boolean {
  if (!activeStar) return false;
  const face = resolvedFace(value);
  if (face?.unit === "%") return face.n > 0 && face.n <= 40;
  if (face?.unit === "px") return face.n > 0 && face.n <= 5;
  const root = mixedFontFace(value, 16, 16);
  if (!root || !(root.px > 0)) return false;
  if (root.kind === "pct") return (root.px / 16) * 100 <= 40;
  const line = mixedFontFace(value, root.px * 1.125, root.px);
  if (!line || !(line.px > 0)) return false;
  return line.px <= 5;
}

/** A font size written as min(), max(), clamp(), or calc(), in pixels on this desk. Percent is a share of the parent. rem follows the root. */
function mixedFontFace(value: string, parentPx: number, rootPx: number): { px: number; kind: "pct" | "abs" } | null {
  const s = value.replace(/!important/gi, "").trim().replace(/\s+/g, "");
  if (!s || !/^(?:min|max|clamp|calc)\(/i.test(s)) return null;
  return fontFnFace(s, parentPx, rootPx);
}

function fontFnFace(s: string, parentPx: number, rootPx: number): { px: number; kind: "pct" | "abs" } | null {
  const wrapped = /^(min|max|clamp|calc)\(/i.exec(s);
  if (wrapped && s.endsWith(")")) {
    const name = (wrapped[1] ?? "").toLowerCase();
    const inner = s.slice(name.length + 1, -1);
    const faces = splitArgs(inner).map((part) => fontFnFace(part.trim(), parentPx, rootPx));
    if (!faces.length || faces.some((face) => face == null)) return null;
    const args = faces as { px: number; kind: "pct" | "abs" }[];
    if (name === "min") return args.reduce((a, b) => (a.px <= b.px ? a : b));
    if (name === "max") return args.reduce((a, b) => (a.px >= b.px ? a : b));
    if (name === "calc") return args.length === 1 ? (args[0] ?? null) : null;
    if (name === "clamp") {
      if (args.length !== 3) return null;
      const lo = args[0];
      const mid = args[1];
      const hi = args[2];
      if (!lo || !mid || !hi || lo.px > hi.px) return null;
      const px = Math.min(Math.max(mid.px, lo.px), hi.px);
      const kind = px === mid.px ? mid.kind : px === lo.px ? lo.kind : hi.kind;
      return { px, kind };
    }
  }
  const parsed = parseMathSum(s, 0);
  if (!parsed || parsed.i !== s.length || !Number.isFinite(parsed.n)) return null;
  const units = Object.entries(parsed.u).filter(([, exp]) => exp);
  if (!units.length) return parsed.n === 0 ? { px: 0, kind: "abs" } : null;
  if (units.length !== 1 || units[0]?.[1] !== 1) return null;
  const unit = units[0]?.[0] ?? "";
  if (unit === "%") return { px: (parsed.n / 100) * parentPx, kind: "pct" };
  if (unit === "em") return { px: parsed.n * parentPx, kind: "abs" };
  if (unit === "rem") return { px: parsed.n * rootPx, kind: "abs" };
  const one = lengthDeskPx(`1${unit}`);
  if (one == null) return null;
  return { px: parsed.n * one, kind: "abs" };
}

/** 170px on the writing still wraps into a sentence. 180px leaves a single word in the sheet. 12vi is 154px on this desk and still reads. 14vi is 179px and leaves two words. */
function fontFaceHuge(value: string): boolean {
  if (!writingGlyph() && !activeInk) return false;
  const raw = value.replace(/!important/gi, "").trim();
  const px = lengthDeskPx(raw) ?? viewportDeskPx(raw);
  return px != null && px >= 176;
}

function cqAmount(value: string, axis: "inline" | "block"): number | null {
  const raw = value.replace(/!important/gi, "").replace(/\s+/g, "");
  const hit = axis === "inline" ? /^[+-]?(\d+\.?\d*|\.\d+)cq(?:w|i|min|max)$/i.exec(raw) : /^[+-]?(\d+\.?\d*|\.\d+)cq(?:h|b|min|max)$/i.exec(raw);
  if (!hit?.[1]) return null;
  const n = Number(hit[1]);
  return Number.isFinite(n) ? n : null;
}

/** A cqi face on a 8px inline container is under 4px. The same 8cqw on a container with no set width still reads. */
function cqFaceTooSmall(value: string, px: number | null | undefined, axis: "inline" | "block"): boolean {
  if (px == null || px <= 0) return false;
  if (!writingGlyph() && !activeInk && !activePage) return false;
  const n = cqAmount(value, axis);
  if (n == null) return false;
  return (n / 100) * px <= 4;
}

/** A negative opacity, brightness, or contrast is clamped to zero. A negative scale is a flip and is not. */
function clampsToZero(value: string): boolean {
  if (hidesAsZero(value)) return true;
  const s = value.replace(/!important/gi, "").replace(/\s+/g, "");
  if (!s) return false;
  const parsed = parseMathSum(s, 0);
  if (!parsed || parsed.i !== s.length || !Number.isFinite(parsed.n) || parsed.n >= 0) return false;
  const units = Object.keys(parsed.u).filter((key) => parsed.u[key]);
  return units.length === 0 || (units.length === 1 && units[0] === "%");
}

/** scale(0.5) and scale(-1) still show the line. scale(0.2) and zoom(0.26) shrink it to a speck. zoom(0.28) and zoom(0.3) still read. On the page, scale(0.15) and zoom(0.15) are a speck. 0.2 still reads. A star compounds, so scale(0.7) is already gone. scale(0.85) on a star still reads. A calculation of that speck does too. */
function scaleFactorHides(value: string): boolean {
  const token = value.replace(/!important/gi, "").trim();
  if (!token || /^(?:none|auto|initial|inherit|unset)$/i.test(token)) return false;
  const limit = activeStar ? 0.95 : activeRepeat ? 0.93 : activeInk ? 0.85 : activePaint ? 0.28 : activePage ? 0.2 : 0.4;
  const pct = percentOf(token);
  if (pct != null) return Math.abs(pct) < limit;
  const n = Number(token);
  if (Number.isFinite(n)) return Math.abs(n) < limit;
  const amount = filterAmount(token);
  return amount != null && Math.abs(amount) < limit;
}

function scaleNumber(token: string): number | null {
  const t = token.replace(/!important/gi, "").trim();
  if (!t || /^(?:none|auto|initial|inherit|unset)$/i.test(t)) return null;
  return filterAmount(t);
}

/** scale(1.4) from the centre walks The fox ke off the sheet. scale(1.2) still reads. scale(1.5) still walks off. scaleY(0.5) is a ghost. scaleY(0.55) still reads. A stack of divs compounds at 1.15. scale(1.1) on that stack still reads. section scale(1.16) walks the sheet off the first screen. section scale(1.15) still reads. html scale(2) does the same. html scale(1.9) still reads. */
function axesBlow(x: number, y: number): boolean {
  const writing = (activePaint || activeInk) && !activeStar && !activeRepeat;
  if (writing) {
    // The open line ghosts under 0.55. On the editor line, 0.5 still reads. Flatter than that does not.
    if (y > 0 && y < (activeEditorLine ? 0.5 : 0.55)) return true;
    if (x >= 1.4 || y >= 1.5) return true;
  }
  if (activeRepeat && activeDivs >= 4 && (x >= 1.15 || y >= 1.15)) return true;
  if (!activeStar && !activePaint && (activeHtml || activeRoot) && (x >= 2 || y >= 2)) return true;
  if (activePage && !activePaint && !activeRoot && !activeHtml && (x >= 1.16 || y >= 1.7)) return true;
  return false;
}

function scaleCallBlows(name: string, inner: string): boolean {
  const raw = splitArgs(inner).map((part) => part.trim()).filter(Boolean);
  const nums = raw.map((part) => scaleNumber(part));
  if (!raw.length || nums.some((n) => n == null)) return false;
  const values = nums as number[];
  if (name === "scaley") return axesBlow(1, values[0] ?? 1);
  if (name === "scalex") return axesBlow(values[0] ?? 1, 1);
  const x = values[0] ?? 1;
  const y = (name === "scale" || name === "scale3d") && values.length > 1 ? (values[1] ?? x) : x;
  return axesBlow(x, y);
}

function scaleListBlows(value: string): boolean {
  const parts = splitScaleParts(value.replace(/!important/gi, ""));
  const nums = parts.map((part) => scaleNumber(part));
  if (!nums.length || nums.some((n) => n == null)) return false;
  const x = nums[0] ?? 1;
  const y = nums.length > 1 ? (nums[1] ?? x) : x;
  return axesBlow(x, y);
}

/** div { zoom: 1.08 } loses the first word. zoom: 1.05 still shows the sentence. html { zoom: 2 } and section { zoom: 2 } shove the start off. zoom: 1.8 still reads. */
function zoomBlows(value: string): boolean {
  const token = (splitTopWords(value.replace(/!important/gi, "")).find(Boolean) ?? "").trim();
  const n = scaleNumber(token);
  if (n == null || n <= 1) return false;
  if (activeRepeat && activeDivs >= 4 && n > 1.05) return true;
  if ((activeHtml || activeRoot || (activePage && !activePaint && !activeStar)) && n >= 2) return true;
  return false;
}

function matrixBlows(value: string, hidden: Set<string>): boolean {
  return namedFunctionCalls(value, ["matrix"]).some((call) => {
    const nums = splitArgs(call.inner).map((arg) => coeffOf(arg, hidden));
    if (nums.length < 4) return false;
    const a = nums[0];
    const b = nums[1];
    const c = nums[2];
    const d = nums[3];
    if (a == null || b == null || c == null || d == null) return false;
    return axesBlow(Math.hypot(a, b), Math.hypot(c, d));
  });
}

function varNameParen(value: string, i: number): number {
  if (i > 0 && /[A-Za-z0-9_-]/.test(value[i - 1] ?? "")) return 0;
  if (value.slice(i, i + 3).toLowerCase() !== "var") return 0;
  const after = i + 3;
  if (/[A-Za-z0-9_-]/.test(value[after] ?? "")) return 0;
  let j = after;
  while (value[j] === " " || value[j] === "\t" || value[j] === "\n" || value[j] === "\r" || value[j] === "\f") j += 1;
  if (value[j] === "(") return j;
  return 0;
}

function splitTopComma(value: string): { head: string; tail: string } {
  let quote = "";
  let depth = 0;
  for (let i = 0; i < value.length; i += 1) {
    const ch = value[i] ?? "";
    const next = value[i + 1] ?? "";
    if (quote) {
      if (ch === "\\" && next) {
        i += 1;
        continue;
      }
      if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === "(") {
      depth += 1;
      continue;
    }
    if (ch === ")" && depth > 0) {
      depth -= 1;
      continue;
    }
    if (ch === "," && depth === 0) return { head: value.slice(0, i), tail: value.slice(i + 1) };
  }
  return { head: value, tail: "" };
}

function varCalls(value: string): { name: string; fallback: string }[] {
  const calls: { name: string; fallback: string }[] = [];
  let i = 0;
  let quote = "";
  while (i < value.length) {
    const ch = value[i] ?? "";
    const next = value[i + 1] ?? "";
    if (quote) {
      if (ch === "\\" && next) {
        i += 2;
        continue;
      }
      if (ch === quote) quote = "";
      i += 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      i += 1;
      continue;
    }
    const paren = varNameParen(value, i);
    if (!paren) {
      i += 1;
      continue;
    }
    const end = matchingParen(value, paren);
    if (end < 0) {
      i += 1;
      continue;
    }
    const parts = splitTopComma(value.slice(paren + 1, end));
    const name = parts.head.trim();
    if (name.startsWith("--")) calls.push({ name, fallback: parts.tail.trim() });
    i = end + 1;
  }
  return calls;
}

function wholeFunction(value: string, name: string): boolean {
  const trimmed = value.trim();
  const calls = namedFunctionCalls(trimmed, [name]);
  if (calls.length !== 1 || !calls[0]) return false;
  return trimmed.replace(/\s+/g, "").toLowerCase() === `${name}(${calls[0].inner})`.replace(/\s+/g, "").toLowerCase();
}

function valueCanHide(value: string, hidden: Set<string>, pred: (v: string) => boolean, seen?: Set<string>): boolean {
  value = value.replace(/!important/gi, "");
  if (wholeFunction(value, "if")) return ifCanHide(value, hidden, pred, seen);
  if (pred(value)) return true;
  if (ifCanHide(value, hidden, pred, seen)) return true;
  const trail = seen ?? new Set<string>();
  const defined = (hidden as HideVars).defined;
  for (const call of varCalls(value)) {
    if (hidden.has(call.name)) return true;
    const raw = defined?.get(call.name);
    if (raw && !trail.has(call.name)) {
      const next = new Set(trail);
      next.add(call.name);
      if (valueCanHide(raw, hidden, pred, next)) return true;
    }
    if (call.fallback && valueCanHide(call.fallback, hidden, pred, trail)) return true;
  }
  return false;
}

function functionCallsNamed(value: string, names: string[]): string[] {
  const wanted = [...names].sort((a, b) => b.length - a.length);
  const found: string[] = [];
  let i = 0;
  let quote = "";
  while (i < value.length) {
    const ch = value[i] ?? "";
    const next = value[i + 1] ?? "";
    if (quote) {
      if (ch === "\\" && next) {
        i += 2;
        continue;
      }
      if (ch === quote) quote = "";
      i += 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      i += 1;
      continue;
    }
    let matched = "";
    if (i === 0 || !/[A-Za-z0-9_-]/.test(value[i - 1] ?? "")) {
      for (const name of wanted) {
        if (!value.slice(i, i + name.length).toLowerCase().startsWith(name)) continue;
        const after = i + name.length;
        if (/[A-Za-z0-9_-]/.test(value[after] ?? "")) continue;
        matched = name;
        break;
      }
    }
    if (!matched) {
      i += 1;
      continue;
    }
    let j = i + matched.length;
    while (value[j] === " " || value[j] === "\t" || value[j] === "\n" || value[j] === "\r" || value[j] === "\f") j += 1;
    if (value[j] !== "(") {
      i += 1;
      continue;
    }
    const end = matchingParen(value, j);
    if (end < 0) {
      i += 1;
      continue;
    }
    found.push(value.slice(j + 1, end));
    i = end + 1;
  }
  return found;
}

function splitScaleParts(value: string): string[] {
  const parts: string[] = [];
  let current = "";
  let quote = "";
  let depth = 0;
  const flush = () => {
    if (current.trim()) parts.push(current.trim());
    current = "";
  };
  for (let i = 0; i < value.length; i += 1) {
    const ch = value[i] ?? "";
    const next = value[i + 1] ?? "";
    if (quote) {
      current += ch;
      if (ch === "\\" && next) {
        current += next;
        i += 1;
        continue;
      }
      if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
      continue;
    }
    if (ch === "(") {
      depth += 1;
      current += ch;
      continue;
    }
    if (ch === ")" && depth > 0) {
      depth -= 1;
      current += ch;
      continue;
    }
    if (depth === 0 && (ch === "," || /\s/.test(ch))) {
      flush();
      continue;
    }
    current += ch;
  }
  flush();
  return parts;
}

function splitArgs(value: string): string[] {
  const args: string[] = [];
  let current = "";
  let quote = "";
  let depth = 0;
  for (let i = 0; i < value.length; i += 1) {
    const ch = value[i] ?? "";
    const next = value[i + 1] ?? "";
    if (quote) {
      current += ch;
      if (ch === "\\" && next) {
        current += next;
        i += 1;
        continue;
      }
      if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
      continue;
    }
    if (ch === "(") {
      depth += 1;
      current += ch;
      continue;
    }
    if (ch === ")" && depth > 0) {
      depth -= 1;
      current += ch;
      continue;
    }
    if (ch === "," && depth === 0) {
      args.push(current);
      current = "";
      continue;
    }
    current += ch;
  }
  if (current.trim()) args.push(current);
  return args;
}

/** A slit thinner than a line misses the writing. A triangle, and a strip tall enough to hold the line, stay. */
function coordSpanHides(inner: string): boolean {
  const body = inner.trim().replace(/^(?:evenodd|nonzero)\s*,?\s*/i, "");
  if (/\b(?:curve|arc|smooth)\b/i.test(body)) return false;
  const nums = [...body.matchAll(/([+-]?(?:\d*\.?\d+)(?:e[+-]?\d+)?)(%|px|em|rem)?/gi)];
  if (nums.length < 4 || nums.length % 2 !== 0) return false;
  const xs: { n: number; u: string }[] = [];
  const ys: { n: number; u: string }[] = [];
  for (let i = 0; i < nums.length; i += 2) {
    xs.push({ n: Number(nums[i]?.[1]), u: (nums[i]?.[2] ?? "").toLowerCase() });
    ys.push({ n: Number(nums[i + 1]?.[1]), u: (nums[i + 1]?.[2] ?? "").toLowerCase() });
  }
  const x = axisIsSliver(xs);
  const y = axisIsSliver(ys);
  const chip = activeRoot
    ? x.px <= 8 && y.px <= 8
    : (activePaint && x.px <= 12 && y.px <= 12) || ((activeStar || activeRepeat || activePage) && x.px <= 16 && y.px <= 16);
  return (x.sliver && y.wide) || (y.sliver && x.wide) || chip;
}

function axisIsSliver(coords: { n: number; u: string }[]): { sliver: boolean; wide: boolean; px: number } {
  if (coords.some((coord) => !Number.isFinite(coord.n))) return { sliver: false, wide: false, px: Number.POSITIVE_INFINITY };
  const nonzero = coords.filter((coord) => coord.n !== 0);
  const units = new Set((nonzero.length ? nonzero : coords).map((coord) => coord.u));
  const span = Math.max(...coords.map((coord) => coord.n)) - Math.min(...coords.map((coord) => coord.n));
  const px = coords.map((coord) => {
    if (coord.u === "%") return (coord.n / 100) * 800;
    if (coord.u === "em" || coord.u === "rem") return coord.n * 16;
    return coord.n;
  });
  const pxSpan = Math.max(...px) - Math.min(...px);
  if (units.size === 1) {
    const unit = [...units][0] ?? "";
    if (unit === "%") return { sliver: span <= 8, wide: span >= 50, px: pxSpan };
    if (unit === "em" || unit === "rem") return { sliver: span <= 2, wide: span >= 25, px: pxSpan };
    return { sliver: span <= 32, wide: pxSpan >= 400, px: pxSpan };
  }
  return { sliver: pxSpan <= 32, wide: pxSpan >= 400, px: pxSpan };
}
function polygonAreaZero(inner: string): boolean {
  let body = inner.trim().replace(/^(?:evenodd|nonzero)\s*,\s*/i, "");
  let prev = "";
  while (body !== prev) {
    prev = body;
    body = body.replace(/calc\([^()]*\)/gi, (all) => (hidesAsZero(all) ? "0" : all));
  }
  if (/[a-z]/i.test(body.replace(/(?:%|px|em|rem)/gi, ""))) return false;
  const nums = [...body.matchAll(/([+-]?(?:\d*\.?\d+)(?:e[+-]?\d+)?)(%|px|em|rem)?/gi)];
  if (nums.length < 6 || nums.length % 2 !== 0) return false;
  let unit = "";
  let bareNonZero = false;
  for (const item of nums) {
    const u = (item[2] ?? "").toLowerCase();
    const n = Number(item[1]);
    if (!Number.isFinite(n)) return false;
    if (!u) {
      if (n !== 0) bareNonZero = true;
      continue;
    }
    if (!unit) unit = u;
    else if (u !== unit) return false;
  }
  if (bareNonZero && unit) return false;
  const pts: [number, number][] = [];
  for (let i = 0; i < nums.length; i += 2) {
    const x = Number(nums[i]?.[1]);
    const y = Number(nums[i + 1]?.[1]);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
    pts.push([x, y]);
  }
  let area = 0;
  for (let i = 0; i < pts.length; i += 1) {
    const next = pts[(i + 1) % pts.length] ?? pts[0];
    const point = pts[i];
    if (!point || !next) return false;
    area += point[0] * next[1] - next[0] * point[1];
  }
  return area === 0;
}

function resolvedSide(token: string): { n: number; unit: string } | null {
  const t = token.replace(/!important/gi, "").replace(/\s+/g, "");
  if (!t || !/^[-+0-9.(a-z]/i.test(t)) return null;
  const parsed = parseMathSum(t, 0);
  if (!parsed || parsed.i !== t.length || !Number.isFinite(parsed.n)) return null;
  const units = Object.entries(parsed.u).filter(([, exp]) => exp);
  if (units.length > 1) return null;
  if (!units.length) return { n: parsed.n, unit: "" };
  const unit = units[0]?.[0] ?? "";
  const exp = units[0]?.[1] ?? 0;
  if (exp !== 1) return null;
  if (unit !== "%" && unit !== "px" && unit !== "em" && unit !== "rem") return null;
  return { n: parsed.n, unit };
}

type InsetSide = { kind: "pct" | "zero" | "len"; n: number };

function insetSide(token: string, hidden: Set<string>): InsetSide | null {
  const t = token.replace(/!important/gi, "").trim();
  if (!t) return null;
  if (valueCanHide(t, hidden, hidesAsZero)) return { kind: "zero", n: 0 };
  const resolved = resolvedSide(t);
  if (!resolved) return null;
  if (resolved.unit === "%") return { kind: "pct", n: resolved.n };
  if (resolved.n === 0) return { kind: "zero", n: 0 };
  if (!resolved.unit) return null;
  return { kind: "len", n: resolved.n };
}

function insetPairCovers(a: InsetSide, b: InsetSide): boolean {
  const aval = a.kind === "zero" ? 0 : a.kind === "pct" ? a.n : null;
  const bval = b.kind === "zero" ? 0 : b.kind === "pct" ? b.n : null;
  if (aval != null && bval != null) return aval + bval >= 84;
  if (a.kind === "pct" && a.n >= 100 && b.kind === "len" && b.n >= 0) return true;
  if (b.kind === "pct" && b.n >= 100 && a.kind === "len" && a.n >= 0) return true;
  return false;
}

function alphaIsClear(token: string): boolean {
  return /^none$/i.test(token.trim()) || hidesAsZero(token);
}

function fnAlphaClear(name: string, inner: string): boolean {
  const slash = inner.lastIndexOf("/");
  if (slash >= 0) return alphaIsClear(inner.slice(slash + 1));
  if (name === "rgb" || name === "rgba" || name === "hsl" || name === "hsla" || name === "hwb") {
    const parts = splitArgs(inner)
      .map((part) => part.trim())
      .filter(Boolean);
    const last = parts[parts.length - 1] ?? "";
    return parts.length >= 4 && alphaIsClear(last);
  }
  return false;
}

function blankColorFns(value: string): string {
  let out = "";
  let i = 0;
  while (i < value.length) {
    const m = /^(?:color-mix|light-dark|oklch|oklab|rgba|hsla|hwb|rgb|hsl|lab|lch|color)\b/i.exec(value.slice(i));
    if (m && (i === 0 || !/[A-Za-z0-9_-]/.test(value[i - 1] ?? ""))) {
      let j = i + m[0].length;
      while (/\s/.test(value[j] ?? "")) j += 1;
      if (value[j] === "(") {
        const end = matchingParen(value, j);
        if (end >= 0) {
          out += " ";
          i = end + 1;
          continue;
        }
      }
    }
    out += value[i] ?? "";
    i += 1;
  }
  return out;
}

const COLOR_FNS = ["color-mix", "light-dark", "oklch", "oklab", "rgba", "hsla", "hwb", "rgb", "hsl", "lab", "lch", "color"];

function pieceIsClearColor(value: string): boolean {
  const fallback = attrColorFallback(value);
  if (fallback != null) return pieceIsClearColor(fallback);
  const token = value.trim();
  if (!token) return false;
  if (/^transparent$/i.test(token)) return true;
  const hex = token.toLowerCase();
  if (/^#[0-9a-f]{3,8}$/.test(hex)) {
    return (/^#[0-9a-f]{4}$/.test(hex) && hex[4] === "0") || (/^#[0-9a-f]{8}$/.test(hex) && hex.slice(7) === "00");
  }
  const calls = namedFunctionCalls(token, COLOR_FNS);
  if (calls.length !== 1) return false;
  const call = calls[0];
  if (!call) return false;
  if (token.replace(/\s+/g, "").toLowerCase() !== `${call.name}(${call.inner.replace(/\s+/g, "")})`.toLowerCase()) return false;
  return colorCallIsClear(call.name, call.inner);
}

function colorCallIsClear(name: string, inner: string): boolean {
  const n = name.toLowerCase();
  if (n === "rgb" || n === "rgba" || n === "hsl" || n === "hsla" || n === "hwb") return fnAlphaClear(n, inner);
  if (n === "color" || n === "oklch" || n === "oklab" || n === "lab" || n === "lch") {
    const slash = inner.lastIndexOf("/");
    if (slash < 0) return false;
    return alphaIsClear(inner.slice(slash + 1));
  }
  if (n === "light-dark") {
    const parts = splitArgs(inner).map((part) => part.trim()).filter(Boolean);
    return parts.length === 2 && parts.every((part) => pieceIsClearColor(part));
  }
  if (n === "color-mix") {
    let body = inner.trim();
    if (/^in\b/i.test(body)) {
      const split = splitTopComma(body);
      if (!split.tail.trim()) return false;
      body = split.tail;
    }
    const colors = splitArgs(body).map((part) => part.trim()).filter(Boolean);
    if (colors.length < 2) return false;
    return colors.every((part) => pieceIsClearColor(part.replace(/\s+\d*\.?\d+%$/, "").trim()));
  }
  return false;
}

const MASK_SKIP = new Set(["to", "top", "bottom", "left", "right", "center", "at", "circle", "ellipse", "closest-side", "farthest-side", "closest-corner", "farthest-corner", "from", "deg", "rad", "turn", "grad", "in", "srgb"]);

function gradientIsClear(inner: string): boolean {
  const fns = namedFunctionCalls(inner, COLOR_FNS);
  if (fns.some((fn) => !colorCallIsClear(fn.name, fn.inner))) return false;
  const tokens = blankColorFns(inner).match(/#[0-9a-fA-F]{3,8}|[A-Za-z]+/g) ?? [];
  let saw = fns.length > 0;
  for (const token of tokens) {
    const lower = token.toLowerCase();
    if (MASK_SKIP.has(lower)) continue;
    if (lower === "transparent") {
      saw = true;
      continue;
    }
    if (token.startsWith("#")) {
      saw = true;
      const hex = token.toLowerCase();
      const clear = (/^#[0-9a-f]{4}$/.test(hex) && hex[4] === "0") || (/^#[0-9a-f]{8}$/.test(hex) && hex.slice(7) === "00");
      if (!clear) return false;
      continue;
    }
    return false;
  }
  return saw;
}

function maskIsClear(value: string): boolean {
  const grads = namedFunctionCalls(value, ["repeating-linear-gradient", "repeating-radial-gradient", "repeating-conic-gradient", "-webkit-linear-gradient", "-webkit-radial-gradient", "linear-gradient", "radial-gradient", "conic-gradient"]);
  if (!grads.length) return false;
  return grads.every((grad) => gradientIsClear(grad.inner));
}

/** A custom property set to a clear mask follows that mask. A gradient that still has black stays. A transparent band across the top of the stack does not. On the writing, a clear band through 60% ghosts the line. 58% still reads. A fade from clear to solid, or a window that closes before the line, does not either. */
function maskCutsTop(value: string): boolean {
  const stack = activeRepeat && activeDivs >= 2;
  const page = (activePage && !activePaint) || activeRoot;
  const writing = (activePaint || activeInk) && !activeStar && !page && !stack;
  if (!activeStar && !page && !stack && !writing) return false;
  const grads = namedFunctionCalls(value, ["linear-gradient", "-webkit-linear-gradient"]);
  return grads.some((grad) => {
    const inner = stripGradientDirection(grad.inner);
    const hit = /^transparent(?:\s+0%?)?\s+([0-9.]+)%/i.exec(inner);
    if (hit) {
      const n = Number(hit[1]);
      const limit = writing ? 60 : 40;
      if (Number.isFinite(n) && n >= limit) return true;
    }
    const windowN = maskWindowCloses(inner);
    if (writing) {
      if (windowN == null) return false;
      return windowN < 50;
    }
    if (maskFadesClear(inner)) return true;
    if (windowN == null) return false;
    if (activeStar) return windowN < 50;
    if (stack) return windowN < 40;
    return windowN < 20;
  });
}

/** A clear band from the left takes The at 3%. 2% and 2.5% only nick T, so the sentence still shows. A two-stop clear, transparent then transparent again, is the same band. #0000 and #00000000 are the same clear. From the right, 8% takes the end of page. 6% still shows it. A vertical clear is not this. */
function maskCutsInline(value: string): boolean {
  if (!writingGlyph()) return false;
  const grads = namedFunctionCalls(value, ["linear-gradient", "-webkit-linear-gradient"]);
  return grads.some((grad) => {
    const raw = grad.inner.trim();
    let side: "start" | "end" | null = null;
    if (/^(?:to\s+right|90deg)\b/i.test(raw)) side = "start";
    else if (/^(?:to\s+left|(?:-?270|270|-90)deg)\b/i.test(raw)) side = "end";
    else return false;
    const n = clearBandPercent(stripGradientDirection(raw));
    if (n == null) return false;
    return side === "start" ? n >= 3 : n >= 8;
  });
}

const CLEAR_STOP = String.raw`(?:transparent|#00000000|#0000)`;

/** transparent 0 5% is one stop. transparent 0%, transparent 5% is two. Both name the same clear band. A lone 0% is the start of the two-stop form, not a band of nothing. */
function clearBandPercent(inner: string): number | null {
  const text = inner.trim();
  const pair = new RegExp(`^${CLEAR_STOP}\\s+0%?\\s*,\\s*${CLEAR_STOP}\\s+([0-9.]+)%`, "i").exec(text);
  if (pair?.[1]) {
    const n = Number(pair[1]);
    return Number.isFinite(n) ? n : null;
  }
  const single = new RegExp(`^${CLEAR_STOP}(?:\\s+0%?)?\\s+([0-9.]+)%`, "i").exec(text);
  if (!single?.[1]) return null;
  const n = Number(single[1]);
  return Number.isFinite(n) ? n : null;
}

function stripGradientDirection(inner: string): string {
  return inner.trim().replace(/^(?:to\s+(?:top|bottom|left|right)(?:\s+(?:top|bottom|left|right))?|-?\d+(?:\.\d+)?(?:deg|turn|grad|rad))\s*,\s*/i, "");
}

/** transparent, #000 fades the first line off a tall box. A clear band that ends before 40% can still leave the line. */
function maskFadesClear(inner: string): boolean {
  if (!/^transparent\b/i.test(inner)) return false;
  const early = /^transparent(?:\s+0%?)?\s+([0-9.]+)%/i.exec(inner);
  if (early) {
    const n = Number(early[1]);
    if (Number.isFinite(n) && n < 40) return false;
  }
  return /#[0-9a-f]{3,8}\b|black|white/i.test(inner.replace(/^transparent\b/i, ""));
}

/** #000 0 8%, transparent closes the window before the line. #000, transparent is a fade the other way and still reads. */
function maskWindowCloses(inner: string): number | null {
  const hit = /^(?:#[0-9a-f]{3,8}|black)\s+(?:0%?\s+)?([0-9.]+)%\s*,\s*transparent\b/i.exec(inner);
  if (!hit) return null;
  const n = Number(hit[1]);
  return Number.isFinite(n) ? n : null;
}

/** A radial window under 64px leaves a sliver. A window of 40% still reads. */
function maskRadialSliver(value: string): boolean {
  const stack = activeRepeat && activeDivs >= 2;
  const page = (activePage && !activePaint) || activeRoot;
  const writing = (activePaint || activeInk || activeBoxWindow) && !activeStar && !page && !stack;
  if (!activeStar && !page && !stack && !writing) return false;
  const grads = namedFunctionCalls(value, ["repeating-radial-gradient", "-webkit-radial-gradient", "radial-gradient"]);
  return grads.some((grad) => {
    let solidPx = 0;
    let sawSolid = false;
    let big = false;
    for (const bit of splitArgs(grad.inner)) {
      const token = bit.trim();
      if (!token || (!coloredStop(token) && !/transparent/i.test(token))) continue;
      const pct = /([0-9.]+)%/.exec(token);
      if (pct && Number(pct[1]) >= 12) big = true;
      if (/transparent/i.test(token) && !/#[0-9a-f]/i.test(token)) continue;
      if (!coloredStop(token)) continue;
      sawSolid = true;
      const px = /([0-9.]+)px/i.exec(token);
      if (px) solidPx = Math.max(solidPx, Number(px[1]));
    }
    return sawSolid && !big && solidPx > 0 && solidPx <= 64;
  });
}

/** A transparent stop before the ink punches a hole. 2% takes firs out of first. 1% only nicks the i. A solid window of 40% still reads, because the ink comes first. */
function maskRadialHole(value: string): boolean {
  if (!writingGlyph()) return false;
  const grads = namedFunctionCalls(value, ["repeating-radial-gradient", "-webkit-radial-gradient", "radial-gradient"]);
  return grads.some((grad) => {
    let sawClear = false;
    let clearPct = 0;
    for (const bit of splitArgs(grad.inner)) {
      const token = bit.trim();
      if (!token) continue;
      const clear = /\btransparent\b/i.test(token) && !coloredStop(token);
      if (clear) {
        sawClear = true;
        const pcts = token.match(/([0-9.]+)%/g) ?? [];
        for (const pct of pcts) clearPct = Math.max(clearPct, Number.parseFloat(pct));
        continue;
      }
      if (!coloredStop(token)) continue;
      if (!sawClear) return false;
      return clearPct >= 2;
    }
    return false;
  });
}

function coloredStop(token: string): boolean {
  return /(?:#[0-9a-f]{3,8}|\b(?:black|white|rgb|hsl|hwb|lab|lch|oklch|oklab|color)\b)/i.test(token);
}

/** A conic wedge under three quarters of the circle misses the first line. 270deg still reads. A clear sweep through the first 60% of the turn, before any ink, misses it too. */
function maskConicSliver(value: string): boolean {
  const stack = activeRepeat && activeDivs >= 2;
  const page = (activePage && !activePaint) || activeRoot;
  const writing = (activePaint || activeInk || activeBoxWindow) && !activeStar && !page && !stack;
  if (!activeStar && !page && !stack && !writing) return false;
  const grads = namedFunctionCalls(value, ["repeating-conic-gradient", "conic-gradient"]);
  return grads.some((grad) => conicSweepHides(grad.inner));
}

function angleTurn(token: string): number | null {
  const t = token.trim().toLowerCase();
  const pct = percentOf(t);
  if (pct != null) return pct;
  const hit = /^([+-]?(?:\d+\.?\d*|\.\d+))(deg|turn|grad|rad)$/.exec(t);
  if (!hit?.[1]) return null;
  const n = Number(hit[1]);
  if (!Number.isFinite(n)) return null;
  const unit = hit[2] ?? "";
  if (unit === "turn") return n;
  if (unit === "deg") return n / 360;
  if (unit === "grad") return n / 400;
  return n / (2 * Math.PI);
}

function conicSweepHides(inner: string): boolean {
  let body = inner.trim();
  if (/^from\b/i.test(body)) {
    const comma = body.indexOf(",");
    if (comma < 0) return false;
    body = body.slice(comma + 1);
  }
  const bits = splitArgs(body).map((part) => part.trim()).filter(Boolean);
  let opaqueEnd = 0;
  let sawOpaque = false;
  for (const bit of bits) {
    const clear = /transparent/i.test(bit) && !/#[0-9a-f]{3,8}/i.test(bit);
    const positions = bit.match(/[+-]?(?:\d+\.?\d*|\.\d+)(?:deg|turn|grad|rad|%)/gi) ?? [];
    const turns = positions.map((token) => angleTurn(token)).filter((n): n is number => n != null);
    const end = turns.length ? Math.max(...turns) : null;
    if (clear) {
      if (!sawOpaque) {
        if (end != null && end >= 0.6 - 1e-9) return true;
        continue;
      }
      if (end == null || end < 0.75) return true;
      continue;
    }
    if (!coloredStop(bit)) continue;
    sawOpaque = true;
    if (end != null) opaqueEnd = Math.max(opaqueEnd, end);
  }
  return sawOpaque && opaqueEnd > 0 && opaqueEnd < 0.75;
}

/** A repeating mask under 4px wide is a ghost. Four pixels still reads. */
function maskRepeatHairline(value: string): boolean {
  const stack = activeRepeat && activeDivs >= 2;
  const page = (activePage && !activePaint) || activeRoot;
  const writing = (activePaint || activeInk) && !activeStar && !page && !stack;
  if (!activeStar && !page && !stack && !writing) return false;
  const grads = namedFunctionCalls(value, ["repeating-linear-gradient", "repeating-radial-gradient"]);
  return grads.some((grad) => {
    let solid = 0;
    let sawSolid = false;
    let sawClear = false;
    for (const bit of splitArgs(grad.inner)) {
      const token = bit.trim();
      if (/transparent/i.test(token) && !/#[0-9a-f]{3,8}/i.test(token)) {
        sawClear = true;
        continue;
      }
      if (!coloredStop(token)) continue;
      sawSolid = true;
      const px = /([0-9.]+)px/i.exec(token);
      if (px) solid = Math.max(solid, Number(px[1]));
    }
    return sawSolid && sawClear && solid > 0 && solid <= 3;
  });
}

/** attr(name type, fallback) uses the fallback when the attribute is missing. The fallback is the colour. */
function attrColorFallback(token: string): string | null {
  const raw = token.replace(/!important/gi, "").trim();
  const calls = namedFunctionCalls(raw, ["attr"]);
  if (calls.length !== 1 || !calls[0]) return null;
  const call = calls[0];
  if (raw.replace(/\s+/g, "").toLowerCase() !== `attr(${call.inner.replace(/\s+/g, "")})`.toLowerCase()) return null;
  const args = splitArgs(call.inner).map((part) => part.trim()).filter(Boolean);
  if (args.length < 2) return null;
  return args[args.length - 1] ?? null;
}

/** A radial ellipse 20% tall or shorter misses most of the line. A circle window is a different cut. */
function maskEllipseMisses(value: string): boolean {
  if (!writingGlyph()) return false;
  const grads = namedFunctionCalls(value, ["repeating-radial-gradient", "-webkit-radial-gradient", "radial-gradient"]);
  return grads.some((grad) => {
    const hit = /^ellipse\s+([0-9.]+)%\s+([0-9.]+)%/i.exec(grad.inner.trim());
    if (!hit?.[2]) return false;
    const ry = Number(hit[2]) / 100;
    return Number.isFinite(ry) && ry > 0 && ry <= 0.2 + 1e-9;
  });
}

/** A luminance mask of black blanks the line. #080808 still shows the sentence, dim. #060606 does not. A fade to white stays. Transparent and black are both dark in luminance, so that pair blanks the line too. */
function maskUniformDark(value: string): boolean {
  const body = value.replace(/!important/gi, "");
  if (/url\(/i.test(body)) return false;
  const colors: string[] = [];
  colors.push(...(body.match(/#[0-9a-fA-F]{3,8}/g) ?? []));
  for (const call of namedFunctionCalls(body, ["rgb", "rgba", "hsl", "hsla", "hwb", "lab", "lch", "oklab", "oklch", "color"])) colors.push(`${call.name}(${call.inner})`);
  const stripped = body.replace(/#[0-9a-fA-F]{3,8}/g, " ");
  for (const word of stripped.match(/[A-Za-z]+/g) ?? []) {
    const lower = word.toLowerCase();
    if (MASK_SKIP.has(lower) || /^(?:linear|radial|conic|gradient|repeating|url|none|to|luminance|alpha|match|source|deg|transparent)$/.test(lower)) continue;
    if (resolvedInk(word)) colors.push(word);
  }
  const clear = /\btransparent\b/i.test(body);
  if (!colors.length) return clear;
  return colors.every((token) => {
    const rgb = resolvedInk(token);
    if (!rgb) return false;
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2] <= 6;
  });
}

/** A custom property set to a clear mask follows that mask. A gradient that still has black stays. A transparent band across the top of the stack does not. */
function maskHides(value: string, hidden: Set<string>): boolean {
  if (maskIsClear(value) || maskCutsTop(value) || maskCutsInline(value) || maskRadialSliver(value) || maskRadialHole(value) || maskConicSliver(value) || maskRepeatHairline(value) || maskEllipseMisses(value)) return true;
  if (/\bluminance\b/i.test(value) && maskUniformDark(value)) return true;
  const masks = (hidden as HideVars).masks;
  if (!masks) return false;
  return varCalls(value).some((call) => masks.has(call.name) || (Boolean(call.fallback) && maskHides(call.fallback, hidden)));
}

function splitTopSemi(value: string): string[] {
  const parts: string[] = [];
  let current = "";
  let depth = 0;
  let quote = "";
  for (let i = 0; i < value.length; i += 1) {
    const ch = value[i] ?? "";
    const next = value[i + 1] ?? "";
    if (quote) {
      current += ch;
      if (ch === "\\" && next) {
        current += next;
        i += 1;
        continue;
      }
      if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
      continue;
    }
    if (ch === "(") depth += 1;
    if (ch === ")" && depth > 0) depth -= 1;
    if (ch === ";" && depth === 0) {
      if (current.trim()) parts.push(current.trim());
      current = "";
      continue;
    }
    current += ch;
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

const CSS_COLORS = new Set(
  "transparent currentcolor black silver gray grey white maroon red purple fuchsia green lime olive yellow navy blue teal aqua aliceblue antiquewhite aqua aquamarine azure beige bisque blanchedalmond blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgrey darkgreen darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen gainsboro ghostwhite gold goldenrod greenyellow honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgrey lightgreen lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow limegreen linen magenta mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite oldlace olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue rebeccapurple rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna skyblue slateblue slategray slategrey snow springgreen steelblue tan thistle tomato turquoise violet wheat whitesmoke yellowgreen".split(
    " ",
  ),
);

function supportsColor(cond: string): boolean {
  const m = /^supports\(color:(.+)\)$/.exec(cond);
  if (!m) return false;
  const value = m[1] ?? "";
  if (CSS_COLORS.has(value)) return true;
  if (/^#[0-9a-f]{3,8}$/.test(value)) return true;
  return /^(?:rgba?|hsla?)\((?:[0-9.]+%?,)*[0-9.]+%?\)$/.test(value);
}

/** A colour this page can already paint, including a modern function the compacted check misses. */
function supportsModernColor(cond: string): boolean {
  const m = /^supports\(\s*color\s*:\s*([\s\S]+)\)$/i.exec(cond.trim());
  if (!m) return false;
  const value = (m[1] ?? "").trim().toLowerCase();
  const flat = value.replace(/\s+/g, "");
  if (CSS_COLORS.has(flat) || /^#[0-9a-f]{3,8}$/.test(flat)) return true;
  const num = "none|-?\\d*\\.?\\d+%?";
  if (new RegExp(`^(?:rgba?|hsla?|hwb)\\(\\s*(?:${num})(?:[\\s,]+(?:${num})){2}(?:(?:[\\s,]+|\\s*/\\s*)(?:${num}))?\\s*\\)$`).test(value)) return true;
  if (new RegExp(`^color\\(\\s*(?:srgb|srgb-linear|display-p3|a98-rgb|prophoto-rgb|rec2020|xyz(?:-d(?:50|65))?)\\s+(?:${num})(?:\\s+(?:${num})){2}(?:\\s*\\/\\s*(?:${num}))?\\s*\\)$`).test(value)) return true;
  if (new RegExp(`^(?:oklch|oklab|lab|lch)\\(\\s*(?:${num})(?:\\s+(?:${num})){2}(?:\\s*\\/\\s*(?:${num}))?\\s*\\)$`).test(value)) return true;
  return false;
}

function definedMatches(defined: Map<string, string> | undefined, name: string, want: string): boolean {
  if (!defined) return false;
  const have = defined.get(name);
  if (have == null) return false;
  const norm = (value: string) => value.replace(/!important/gi, "").replace(/\s+/g, "").toLowerCase();
  return norm(have) === norm(want);
}

const DISPLAY_YES = /^(?:block|flex|inline-flex|grid|inline-grid|flow-root|inline|inline-block|contents|list-item|table|inline-table|table-row|table-cell|table-column|table-column-group|table-caption|table-header-group|table-row-group|table-footer-group|ruby|ruby-base|ruby-text|-webkit-box|-webkit-inline-box)$/;
const POSITION_YES = /^(?:static|relative|absolute|fixed|sticky)$/;
const OVERFLOW_YES = /^(?:visible|hidden|clip|scroll|auto)$/;
const SYSTEM_COLORS = new Set("canvas canvastext linktext visitedtext activetext buttonface buttontext buttonborder field fieldtext highlight highlighttext mark marktext graytext selecteditem selecteditemtext accentcolor accentcolortext".split(" "));

function unwrapMatchedParens(value: string): string {
  let v = value.trim();
  while (v.startsWith("(")) {
    const end = matchingParen(v, 0);
    if (end !== v.length - 1) break;
    v = v.slice(1, -1).trim();
  }
  return v;
}

function splitTopKeyword(value: string, keyword: string): string[] | null {
  const parts: string[] = [];
  let current = "";
  let depth = 0;
  let quote = "";
  const kw = keyword.toLowerCase();
  for (let i = 0; i < value.length; i += 1) {
    const ch = value[i] ?? "";
    const next = value[i + 1] ?? "";
    if (quote) {
      current += ch;
      if (ch === "\\" && next) {
        current += next;
        i += 1;
        continue;
      }
      if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
      continue;
    }
    if (ch === "(") {
      depth += 1;
      current += ch;
      continue;
    }
    if (ch === ")" && depth > 0) {
      depth -= 1;
      current += ch;
      continue;
    }
    if (depth === 0 && value.slice(i, i + kw.length).toLowerCase() === kw) {
      const before = i === 0 ? "" : (value[i - 1] ?? "");
      const after = value[i + kw.length] ?? "";
      if (!/[A-Za-z0-9_-]/.test(before) && !/[A-Za-z0-9_-]/.test(after)) {
        if (current.trim()) parts.push(current.trim());
        current = "";
        i += kw.length - 1;
        continue;
      }
    }
    current += ch;
  }
  if (!parts.length) return null;
  if (current.trim()) parts.push(current.trim());
  return parts.length > 1 ? parts : null;
}

type Cond = "yes" | "no" | "maybe" | "dead";

function combineBool(states: Cond[], op: "and" | "or"): Cond {
  if (op === "or") {
    if (states.some((state) => state === "yes")) return "yes";
    if (states.some((state) => state === "dead")) return "dead";
    if (states.every((state) => state === "no")) return "no";
    return "maybe";
  }
  if (states.some((state) => state === "dead")) return "dead";
  if (states.some((state) => state === "no")) return "no";
  if (states.every((state) => state === "yes")) return "yes";
  return "maybe";
}

function flipState(state: Cond): Cond {
  if (state === "yes") return "no";
  if (state === "no") return "yes";
  return state;
}

/** A zero length, including a sign, a power of ten, and calc() of zero. 0.01 stays. */
function mediaLengthIsZero(token: string): boolean {
  const t = token.trim().toLowerCase();
  if (calcEvaluatesZero(t) || mathEvaluatesZero(t)) return true;
  return /^[+-]?(?:0+(?:\.0*)?|\.0+)(?:e[+-]?\d+)?(?:px|em|rem|pt|pc|in|cm|mm|q|ch|ex|rcap|cap|ric|ic|rlh|lh|rex|rch|%|(?:[dls])?v(?:w|h|i|b|min|max)|cq(?:w|h|i|b|min|max))?$/.test(t);
}

/** This page is not an indexed screen. color-index is 0. */
function colorIndexState(inner: string): "yes" | "no" | null {
  const num = "([+-]?(?:\\d+\\.?\\d*|\\.\\d+))";
  const read = (token: string): number | null => {
    if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(token)) return null;
    const n = Number(token);
    return Number.isFinite(n) ? n : null;
  };
  const colon = new RegExp(`^(min-color-index|max-color-index|color-index):${num}$`).exec(inner);
  if (colon) {
    const n = read(colon[2] ?? "");
    if (n == null) return null;
    if (colon[1] === "min-color-index") return n <= 0 ? "yes" : "no";
    if (colon[1] === "max-color-index") return n >= 0 ? "yes" : "no";
    return n === 0 ? "yes" : "no";
  }
  const left = new RegExp(`^color-index(<=|>=|<|>|=)${num}$`).exec(inner);
  if (left) {
    const n = read(left[2] ?? "");
    if (n == null) return null;
    const op = left[1] ?? "";
    if (op === ">=") return 0 >= n ? "yes" : "no";
    if (op === "<=") return 0 <= n ? "yes" : "no";
    if (op === ">") return 0 > n ? "yes" : "no";
    if (op === "<") return 0 < n ? "yes" : "no";
    return n === 0 ? "yes" : "no";
  }
  const right = new RegExp(`^${num}(<=|>=|<|>|=)color-index$`).exec(inner);
  if (right) {
    const n = read(right[1] ?? "");
    if (n == null) return null;
    const op = right[2] ?? "";
    if (op === ">=") return n >= 0 ? "yes" : "no";
    if (op === "<=") return n <= 0 ? "yes" : "no";
    if (op === ">") return n > 0 ? "yes" : "no";
    if (op === "<") return n < 0 ? "yes" : "no";
    return n === 0 ? "yes" : "no";
  }
  return null;
}

function mediaLimitState(axis: "width" | "height", op: "<" | ">" | "<=" | ">=" | "=", token: string): "yes" | "no" | "maybe" {
  const raw = token.trim();
  const px = mediaLengthIsZero(raw) ? 0 : (lengthDeskPx(raw) ?? viewportDeskPx(raw));
  if (px == null) return "maybe";
  const actual = axis === "width" ? 1280 : 800;
  if (op === ">") return actual > px ? "yes" : "no";
  if (op === ">=") return actual >= px ? "yes" : "no";
  if (op === "<") return actual < px ? "yes" : "no";
  if (op === "<=") return actual <= px ? "yes" : "no";
  return actual === px ? "yes" : "no";
}

function mediaLeaf(inner: string): "yes" | "no" | "maybe" {
  if (inner === "all" || inner === "scripting:enabled" || inner === "grid:0" || inner === "min-color:0" || inner === "min-color:1" || inner === "color" || inner === "color-gamut:srgb") return "yes";
  if (inner === "scripting:none" || inner === "scripting:initial-only" || inner === "grid:1" || inner === "monochrome") return "no";
  if (inner === "scripting" || inner === "dynamic-range" || inner === "dynamic-range:standard" || inner === "resolution" || inner === "aspect-ratio" || inner === "horizontal-viewport-segments" || inner === "vertical-viewport-segments" || inner === "-webkit-transform-3d") return "yes";
  if (inner === "orientation" || inner === "display-mode" || inner === "prefers-color-scheme" || inner === "color-gamut" || inner === "width" || inner === "height" || inner === "device-width" || inner === "device-height" || inner === "-webkit-device-pixel-ratio" || inner === "device-aspect-ratio" || inner === "aspect-ratio") return "yes";
  if (inner === "grid" || inner === "color-index" || inner === "dynamic-range:high" || inner === "scan" || /^scan:/.test(inner)) return "no";
  if (/^grid(?:<=|>=|<|>|=)/.test(inner) || /^(?:0+(?:\.0*)?|\.0+|[1-9]\d*)(?:<=|>=|<|>|=)grid$/.test(inner) || /^scripting=/.test(inner)) return "no";
  if (/^monochrome[:=](?:0+(?:\.0*)?|\.0+)$/.test(inner) || /^(?:0+(?:\.0*)?|\.0+)=monochrome$/.test(inner)) return "yes";
  if (/^monochrome(?:>=|<=)(?:0+(?:\.0*)?|\.0+)$/.test(inner) || /^monochrome<1(?:\.0*)?$/.test(inner) || /^(?:0+(?:\.0*)?|\.0+)<=monochrome$/.test(inner)) return "yes";
  if (/^monochrome>(?:0+(?:\.0*)?|\.0+)$/.test(inner) || /^(?:0+(?:\.0*)?|\.0+)<monochrome$/.test(inner)) return "no";
  if (/^monochrome[:=]/.test(inner) || /=monochrome$/.test(inner) || /^monochrome(?:>=|<=|>|<)/.test(inner) || /(?:>=|<=|>|<)monochrome$/.test(inner)) return "no";
  const indexed = colorIndexState(inner);
  if (indexed) return indexed;
  let hit = /^(min-width|min-height):(.+)$/.exec(inner);
  if (hit) return mediaLimitState(hit[1] === "min-width" ? "width" : "height", ">=", hit[2] ?? "");
  hit = /^(max-width|max-height):(.+)$/.exec(inner);
  if (hit) return mediaLimitState(hit[1] === "max-width" ? "width" : "height", "<=", hit[2] ?? "");
  hit = /^(width|height)>=(.+)$/.exec(inner);
  if (hit) return mediaLimitState(hit[1] === "width" ? "width" : "height", ">=", hit[2] ?? "");
  hit = /^(width|height)<=(.+)$/.exec(inner);
  if (hit) return mediaLimitState(hit[1] === "width" ? "width" : "height", "<=", hit[2] ?? "");
  hit = /^(.+)<=(width|height)$/.exec(inner);
  if (hit) return mediaLimitState(hit[2] === "width" ? "width" : "height", ">=", hit[1] ?? "");
  hit = /^(.+)>=(width|height)$/.exec(inner);
  if (hit) return mediaLimitState(hit[2] === "width" ? "width" : "height", "<=", hit[1] ?? "");
  hit = /^(width|height)>(.+)$/.exec(inner);
  if (hit) return mediaLimitState(hit[1] === "width" ? "width" : "height", ">", hit[2] ?? "");
  hit = /^(.+)<(width|height)$/.exec(inner);
  if (hit) return mediaLimitState(hit[2] === "width" ? "width" : "height", ">", hit[1] ?? "");
  hit = /^(width|height)<(.+)$/.exec(inner);
  if (hit) return mediaLimitState(hit[1] === "width" ? "width" : "height", "<", hit[2] ?? "");
  hit = /^(.+)>(width|height)$/.exec(inner);
  if (hit) return mediaLimitState(hit[2] === "width" ? "width" : "height", "<", hit[1] ?? "");
  if (/^min-monochrome:0+(?:\.0+)?$/.test(inner) || /^max-monochrome:0+(?:\.0+)?$/.test(inner)) return "yes";
  if (/^min-monochrome:[1-9]/.test(inner)) return "no";
  if (/^color>=1$/.test(inner) || /^color>0+$/.test(inner) || /^1<=color$/.test(inner) || /^0+<color$/.test(inner)) return "yes";
  if (/^max-color:0+$/.test(inner) || /^color<=0+$/.test(inner) || /^color<1$/.test(inner)) return "no";
  if (/^min-resolution:0(?:dpi|dppx|dpcm|x)$/.test(inner) || /^min-resolution:1dpi$/.test(inner)) return "yes";
  if (/^max-resolution:0(?:dpi|dppx|dpcm|x)$/.test(inner)) return "no";
  if (/^resolution>=0(?:dpi|dppx|dpcm|x)$/.test(inner) || /^resolution>0+(?:\.0+)?(?:dpi|dppx|dpcm|x)$/.test(inner)) return "yes";
  if (/^0+(?:\.0+)?(?:dpi|dppx|dpcm|x)<resolution$/.test(inner)) return "yes";
  if (/^resolution<=0(?:dpi|dppx|dpcm|x)$/.test(inner)) return "no";
  if (/^resolution[:=](?:0+(?:\.0*)?|\.0+)(?:dpi|dppx|dpcm|x)$/.test(inner)) return "no";
  if ((/^(?:min-resolution|max-resolution):/.test(inner) || /^resolution(?:<=|>=|<|>|=)/.test(inner) || /(?:<=|>=|<|>|=)resolution$/.test(inner)) && !/(?:dpi|dppx|dpcm|x)$/.test(inner)) return "no";
  if (/^color>=0+(?:\.0*)?$/.test(inner) || /^0+(?:\.0*)?<=color$/.test(inner)) return "yes";
  const colorCeiling = /^(?:max-color:|color<=)(\d+)$/.exec(inner) ?? /^(\d+)>=color$/.exec(inner);
  if (colorCeiling && Number(colorCeiling[1]) >= 16) return "yes";
  if (/^color[:=](?:0+(?:\.0*)?|\.0+)$/.test(inner) || /^(?:0+(?:\.0*)?|\.0+)=color$/.test(inner)) return "no";
  const minColor = /^min-color:(\d+)$/.exec(inner);
  if (minColor && Number(minColor[1]) > 16) return "no";
  const colorGt = /^color>(\d+)$/.exec(inner);
  if (colorGt && Number(colorGt[1]) >= 16) return "no";
  const colorGe = /^color>=(\d+)$/.exec(inner);
  if (colorGe && Number(colorGe[1]) > 16) return "no";
  const colorEq = /^color[:=](\d+)$/.exec(inner);
  if (colorEq && Number(colorEq[1]) > 16) return "no";
  const colorFrom = /^(\d+)<=color$/.exec(inner);
  if (colorFrom && Number(colorFrom[1]) > 16) return "no";
  const colorBelow = /^(\d+)<color$/.exec(inner);
  if (colorBelow && Number(colorBelow[1]) >= 16) return "no";
  if (inner === "aspect-ratio" || /^min-aspect-ratio:(?:0+(?:\.0*)?|\.0+)\/[1-9]\d*$/.test(inner)) return "yes";
  if (/^aspect-ratio>=(?:0+(?:\.0*)?|\.0+)(?:\/[1-9]\d*)?$/.test(inner) || /^aspect-ratio>(?:0+(?:\.0*)?|\.0+)(?:\/[1-9]\d*)?$/.test(inner)) return "yes";
  if (/^(?:0+(?:\.0*)?|\.0+)(?:\/[1-9]\d*)?<=aspect-ratio$/.test(inner) || /^(?:0+(?:\.0*)?|\.0+)(?:\/[1-9]\d*)?<aspect-ratio$/.test(inner)) return "yes";
  if (/^max-aspect-ratio:(?:0+(?:\.0*)?|\.0+)(?:\/[1-9]\d*)?$/.test(inner) || /^aspect-ratio:(?:0+(?:\.0*)?|\.0+)(?:\/[1-9]\d*)?$/.test(inner)) return "no";
  if (/^(?:horizontal|vertical)-viewport-segments(?:>=1|>0+(?:\.0*)?)$/.test(inner)) return "yes";
  if (/^(?:1<=|0+(?:\.0*)?<)(?:horizontal|vertical)-viewport-segments$/.test(inner)) return "yes";
  if (/^min-(?:horizontal|vertical)-viewport-segments:/.test(inner)) return "no";
  if (/^min-device-(?:width|height):(?:0+(?:\.0*)?|\.0+)(?:px|em|rem|pt|pc|in|cm|mm|q|ch|ex|cap|ic|rlh|lh|rex|rch|vw|vh|vmin|vmax|vb|vi|%)?$/.test(inner)) return "yes";
  if (/^max-device-(?:width|height):(?:0+(?:\.0*)?|\.0+)(?:px|em|rem|pt|pc|in|cm|mm|q|ch|ex|cap|ic|rlh|lh|rex|rch|vw|vh|vmin|vmax|vb|vi|%)?$/.test(inner)) return "no";
  if (/^device-(?:width|height)>=(?:0+(?:\.0*)?|\.0+)(?:px|em|rem|pt|pc|in|cm|mm)?$/.test(inner)) return "yes";
  if (/^(?:0+(?:\.0*)?|\.0+)(?:px|em|rem|pt|pc|in|cm|mm)?<=device-(?:width|height)$/.test(inner)) return "yes";
  const deviceGt = /^device-(?:width|height)>(.+)$/.exec(inner);
  if (deviceGt) return mediaLengthIsZero(deviceGt[1] ?? "") ? "yes" : "maybe";
  const deviceLt = /^(.+)<device-(?:width|height)$/.exec(inner);
  if (deviceLt) return mediaLengthIsZero(deviceLt[1] ?? "") ? "yes" : "maybe";
  if (/^device-aspect-ratio>=(?:0+(?:\.0*)?|\.0+)\/[1-9]\d*$/.test(inner) || /^min-device-aspect-ratio:(?:0+(?:\.0*)?|\.0+)\/[1-9]\d*$/.test(inner)) return "yes";
  if (/^device-aspect-ratio>(?:0+(?:\.0*)?|\.0+)(?:\/[1-9]\d*)?$/.test(inner) || /^(?:0+(?:\.0*)?|\.0+)(?:\/[1-9]\d*)?<device-aspect-ratio$/.test(inner)) return "yes";
  if (/^max-device-aspect-ratio:(?:0+(?:\.0*)?|\.0+)(?:\/[1-9]\d*)?$/.test(inner) || /^device-aspect-ratio[:=](?:0+(?:\.0*)?|\.0+)(?:\/[1-9]\d*)?$/.test(inner)) return "no";
  if (/^-webkit-min-device-pixel-ratio:(?:0+(?:\.0*)?|\.0+)$/.test(inner)) return "yes";
  if (/^-webkit-device-pixel-ratio>=(?:0+(?:\.0*)?|\.0+)$/.test(inner) || /^-webkit-device-pixel-ratio>(?:0+(?:\.0*)?|\.0+)$/.test(inner)) return "yes";
  if (/^(?:0+(?:\.0*)?|\.0+)<=-webkit-device-pixel-ratio$/.test(inner) || /^(?:0+(?:\.0*)?|\.0+)<-webkit-device-pixel-ratio$/.test(inner)) return "yes";
  if (/^-webkit-max-device-pixel-ratio:(?:0+(?:\.0*)?|\.0+)$/.test(inner) || /^-webkit-device-pixel-ratio(?:<=|[:=])(?:0+(?:\.0*)?|\.0+)$/.test(inner)) return "no";
  if (/^(?:0+(?:\.0*)?|\.0+)(?:>=|=)-webkit-device-pixel-ratio$/.test(inner)) return "no";
  return "maybe";
}

/** A comma list is the same or as the word or. A closed set of one feature is still this page. */
const CLOSED_MEDIA: Record<string, string[]> = {
  orientation: ["portrait", "landscape"],
  hover: ["none", "hover"],
  "any-hover": ["none", "hover"],
  pointer: ["none", "coarse", "fine"],
  "any-pointer": ["none", "coarse", "fine"],
  update: ["none", "slow", "fast"],
  "overflow-block": ["none", "scroll", "optional-paged", "paged"],
  "overflow-inline": ["none", "scroll"],
  "dynamic-range": ["standard", "high"],
  "forced-colors": ["none", "active"],
  "prefers-reduced-motion": ["no-preference", "reduce"],
  "prefers-color-scheme": ["light", "dark"],
  "prefers-contrast": ["no-preference", "more", "less", "custom"],
  "prefers-reduced-transparency": ["no-preference", "reduce"],
  "display-mode": ["browser", "fullscreen", "standalone", "minimal-ui", "window-controls-overlay", "picture-in-picture"],
};

/** These names are not this page, even when every value is listed. A zero in the else is the value that is taken. */
const CLOSED_MEDIA_NO: Record<string, string[]> = {
  "video-dynamic-range": ["standard", "high"],
  "inverted-colors": ["none", "inverted"],
  "prefers-reduced-data": ["no-preference", "reduce"],
  "environment-blending": ["opaque", "additive", "subtractive"],
  scan: ["interlace", "progressive"],
  "nav-controls": ["none", "back"],
};

function splitTopCommaList(value: string): string[] | null {
  const parts: string[] = [];
  let current = "";
  let depth = 0;
  let quote = "";
  let saw = false;
  for (let i = 0; i < value.length; i += 1) {
    const ch = value[i] ?? "";
    const next = value[i + 1] ?? "";
    if (quote) {
      current += ch;
      if (ch === "\\" && next) {
        current += next;
        i += 1;
        continue;
      }
      if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
      continue;
    }
    if (ch === "(") {
      depth += 1;
      current += ch;
      continue;
    }
    if (ch === ")" && depth > 0) {
      depth -= 1;
      current += ch;
      continue;
    }
    if (ch === "," && depth === 0) {
      saw = true;
      if (current.trim()) parts.push(current.trim());
      current = "";
      continue;
    }
    current += ch;
  }
  if (!saw) return null;
  if (current.trim()) parts.push(current.trim());
  return parts.length > 1 ? parts : null;
}

function closedMediaOr(parts: string[]): "yes" | "no" | null {
  const pairs: { feature: string; value: string }[] = [];
  for (const part of parts) {
    const flat = unwrapMatchedParens(part).replace(/\s+/g, "").toLowerCase();
    const match = /^([a-z][a-z0-9-]*):([a-z0-9-]+)$/.exec(flat);
    if (!match) return null;
    pairs.push({ feature: match[1] ?? "", value: match[2] ?? "" });
  }
  const feature = pairs[0]?.feature ?? "";
  const yes = CLOSED_MEDIA[feature];
  const no = CLOSED_MEDIA_NO[feature];
  const set = yes ?? no;
  if (!set || pairs.some((pair) => pair.feature !== feature || !set.includes(pair.value))) return null;
  if (!set.every((value) => pairs.some((pair) => pair.value === value))) return null;
  return yes ? "yes" : "no";
}

/** if(media()) joins with and/or only when each side is in parentheses. A comma is not an or. */
function mediaPartWrapped(part: string): boolean {
  const trimmed = part.trim();
  return trimmed.startsWith("(") && matchingParen(trimmed, 0) === trimmed.length - 1;
}

function mediaBodyState(inner: string): Cond {
  const raw = unwrapMatchedParens(inner);
  if (splitTopCommaList(raw)) return "dead";
  const ors = splitTopKeyword(raw, "or");
  if (ors) {
    if (ors.some((part) => !mediaPartWrapped(part))) return "dead";
    const closed = closedMediaOr(ors);
    if (closed) return closed;
    return combineBool(ors.map((part) => mediaBodyState(part)), "or");
  }
  const ands = splitTopKeyword(raw, "and");
  if (ands) {
    if (ands.some((part) => !mediaPartWrapped(part))) return "dead";
    return combineBool(ands.map((part) => mediaBodyState(part)), "and");
  }
  if (raw.startsWith("not") && !/[a-z0-9_-]/i.test(raw[3] ?? "")) return flipState(mediaBodyState(raw.slice(3)));
  const typed = mediaTypeState(raw);
  if (typed) return typed;
  return mediaLeaf(unwrapMatchedParens(raw).replace(/\s+/g, "").toLowerCase());
}

/** if(media()) takes a feature, not a media type. A type makes the whole test false. */
function mediaTypeState(raw: string): "yes" | "no" | "maybe" | null {
  let body = unwrapMatchedParens(raw).trim().toLowerCase();
  if (/^only(?![a-z0-9_-])/.test(body)) body = body.slice(4).trim();
  const kind = /^(all|screen|print|speech|aural|tty|tv|projection|handheld|braille|embossed)$/.exec(body)?.[1] ?? "";
  if (!kind) return null;
  return "no";
}

function mediaState(test: string): Cond {
  const trimmed = test.trim();
  const calls = namedFunctionCalls(trimmed, ["media"]);
  if (calls.length !== 1 || !calls[0]) return "maybe";
  const call = calls[0];
  if (trimmed.replace(/\s+/g, "").toLowerCase() !== `media(${call.inner})`.replace(/\s+/g, "").toLowerCase()) return "maybe";
  if (/\b(?:only|all|screen|print|speech|aural|tty|tv|projection|handheld|braille|embossed)\b/i.test(call.inner)) return "no";
  return mediaBodyState(call.inner.trim());
}

function selectorSyntaxOk(sel: string): boolean {
  if (!sel || sel.length > 240) return false;
  if (/[^a-z0-9_#.:[\]()>*+~=|"',^-]/i.test(sel)) return false;
  let depth = 0;
  let bracket = 0;
  for (const ch of sel) {
    if (ch === "(") depth += 1;
    else if (ch === ")") {
      depth -= 1;
      if (depth < 0) return false;
    } else if (ch === "[") bracket += 1;
    else if (ch === "]") {
      bracket -= 1;
      if (bracket < 0) return false;
    }
  }
  if (depth !== 0 || bracket !== 0) return false;
  if (!/^[.#:[*a-z_]/i.test(sel)) return false;
  if (/\(\)/.test(sel) || sel.includes(":::") || /:$/.test(sel)) return false;
  if (/::(?!before|after|first-line|first-letter|placeholder|marker|selection|backdrop|cue)/.test(sel)) return false;
  return true;
}

function cssWideYes(flat: string): "yes" | "maybe" {
  const idx = flat.indexOf(":");
  if (idx <= 0) return "maybe";
  const prop = flat.slice(0, idx);
  const value = flat.slice(idx + 1);
  if (!/^(?:initial|inherit|unset|revert|revert-layer)$/.test(value)) return "maybe";
  if (/^(?:display|position|opacity|color|aspect-ratio|overflow(?:-[xy])?|width|height|inline-size|block-size|min-width|max-width|min-height|max-height|min-inline-size|max-inline-size|min-block-size|max-block-size|font-size|gap|margin|padding|top|left|right|bottom|inset)$/.test(prop)) return "yes";
  return "maybe";
}

const SUPPORT_LEN_NUM = String.raw`[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?`;
const SUPPORT_LEN_UNIT = String.raw`px|em|rem|pt|pc|in|cm|mm|q|ch|ex|cap|ic|rlh|lh|rex|rch|%|vw|vh|vmin|vmax|vb|vi|svw|svh|svmin|svmax|lvw|lvh|lvmin|lvmax|dvw|dvh|dvmin|dvmax|cqw|cqh|cqi|cqb|cqmin|cqmax`;

function supportedLengthToken(value: string): boolean {
  if (/^(?:auto|none|fit-content|min-content|max-content|medium|small|large|x-large|xx-large|xxx-large|smaller|larger|xx-small|x-small)$/.test(value)) return true;
  return new RegExp(`^${SUPPORT_LEN_NUM}(?:${SUPPORT_LEN_UNIT})?$`).test(value);
}

function supportedLengthExpr(value: string): boolean {
  if (supportedLengthToken(value)) return true;
  const wrapped = /^(?:calc|min|max|clamp)\(([\s\S]+)\)$/.exec(value);
  if (!wrapped) return false;
  const inner = (wrapped[1] ?? "").replace(/\s+/g, "");
  if (!inner || !new RegExp(`^(?:${SUPPORT_LEN_NUM}(?:${SUPPORT_LEN_UNIT})?|[,+\\-*/()])+$`).test(inner)) return false;
  return new RegExp(SUPPORT_LEN_NUM).test(inner);
}

function keywordSupport(flat: string, yes: RegExp): "yes" | "no" | "maybe" {
  const value = flat.slice(flat.indexOf(":") + 1);
  if (yes.test(value) || cssWideYes(flat) === "yes") return "yes";
  if (/^[a-z][a-z-]*$/.test(value)) return "no";
  return "maybe";
}

/** A declaration this page can already use. A made-up keyword is not. */
function plainSupportYes(flat: string): boolean {
  if (/^box-sizing:(?:border-box|content-box)$/.test(flat)) return true;
  if (/^(?:transform|translate|rotate|scale|filter|clip-path|float|clear|outline|border|background|list-style|contain):none$/.test(flat)) return true;
  if (/^font-weight:(?:normal|bold|lighter|bolder|[1-9]00)$/.test(flat)) return true;
  if (/^font-style:(?:normal|italic|oblique)$/.test(flat)) return true;
  if (/^white-space:(?:normal|nowrap|pre|pre-wrap|pre-line|break-spaces)$/.test(flat)) return true;
  if (/^text-align:(?:left|right|center|start|end|justify)$/.test(flat)) return true;
  if (/^cursor:(?:auto|default|pointer|none|text)$/.test(flat)) return true;
  if (/^z-index:(?:auto|-?\d+)$/.test(flat)) return true;
  if (/^appearance:(?:none|auto)$/.test(flat)) return true;
  if (/^accent-color:auto$/.test(flat)) return true;
  if (/^caret-color:auto$/.test(flat)) return true;
  if (/^content-visibility:(?:visible|hidden|auto)$/.test(flat)) return true;
  if (/^visibility:(?:visible|hidden|collapse)$/.test(flat)) return true;
  if (/^pointer-events:(?:auto|none)$/.test(flat)) return true;
  if (/^flex-direction:(?:row|column|row-reverse|column-reverse)$/.test(flat)) return true;
  if (/^justify-content:(?:flex-start|center|flex-end|space-between|space-around|space-evenly|start|end)$/.test(flat)) return true;
  if (/^align-items:(?:stretch|center|flex-start|flex-end|baseline|start|end)$/.test(flat)) return true;
  if (/^line-height:(?:normal|\d+\.?\d*|\.\d+)$/.test(flat)) return true;
  if (/^vertical-align:(?:baseline|top|middle|bottom|sub|super|text-top|text-bottom)$/.test(flat)) return true;
  if (/^mix-blend-mode:normal$/.test(flat)) return true;
  if (/^isolation:(?:auto|isolate)$/.test(flat)) return true;
  if (/^object-fit:(?:fill|contain|cover|none|scale-down)$/.test(flat)) return true;
  if (/^overflow-wrap:(?:normal|anywhere|break-word)$/.test(flat)) return true;
  if (/^word-break:(?:normal|break-all|keep-all|break-word)$/.test(flat)) return true;
  if (/^will-change:auto$/.test(flat)) return true;
  if (/^gap:normal$/.test(flat)) return true;
  if (/^opacity:\d+(?:\.\d+)?%$/.test(flat)) return true;
  if (/^scale:(?:none|[+-]?(?:\d+\.?\d*|\.\d+)(?:%)?)$/.test(flat)) return true;
  if (/^font-family:(?:serif|sans-serif|monospace|cursive|fantasy|system-ui|math|emoji|fangsong|ui-serif|ui-sans-serif|ui-monospace|ui-rounded)$/.test(flat)) return true;
  if (/^font-variant:(?:normal|none|small-caps)$/.test(flat)) return true;
  if (/^(?:text-decoration|text-decoration-line):(?:none|underline|overline|line-through)$/.test(flat)) return true;
  if (/^text-transform:(?:none|capitalize|uppercase|lowercase|full-width)$/.test(flat)) return true;
  if (/^(?:letter-spacing|word-spacing):normal$/.test(flat)) return true;
  if (/^float:(?:left|right|none|inline-start|inline-end)$/.test(flat)) return true;
  if (/^clear:(?:left|right|both|none|inline-start|inline-end)$/.test(flat)) return true;
  if (/^flex-wrap:(?:nowrap|wrap|wrap-reverse)$/.test(flat)) return true;
  if (/^order:[+-]?\d+$/.test(flat)) return true;
  if (/^flex:(?:none|auto|[+-]?(?:\d+\.?\d*|\.\d+))$/.test(flat)) return true;
  return false;
}

/** An ordinary property this page can already use. A made-up keyword on that property is not. */
function knownSupportState(flat: string): "yes" | "no" | null {
  const colon = flat.indexOf(":");
  if (colon <= 0) return null;
  const prop = flat.slice(0, colon).trim();
  const value = flat.slice(colon + 1).trim().replace(/\s+/g, " ");
  if (!prop || !value || /[()]/.test(value) || value.includes("--")) return null;
  if (prop === "font-family") return "yes";
  if ((prop === "color-scheme" || prop === "container-name" || prop === "view-transition-name" || prop === "anchor-name" || prop === "animation-name" || prop === "scroll-timeline-name" || prop === "view-timeline-name" || prop === "position-anchor" || prop === "font-palette" || prop === "page") && /^(?:[a-z-][a-z0-9-]*)(?:\s+[a-z-][a-z0-9-]*)*$/.test(value)) return "yes";
  const ident = (allowed: string) => new RegExp(`^(?:${allowed})$`);
  const repeat = (allowed: string, max = 4) => new RegExp(`^(?:${allowed})(?:\\s+(?:${allowed})){0,${max - 1}}$`);
  const keywords: Record<string, RegExp> = {
    "user-select": ident("none|auto|text|all|contain"),
    "-webkit-user-select": ident("none|auto|text|all|contain"),
    "touch-action": repeat("auto|none|manipulation|pan-x|pan-y|pan-left|pan-right|pan-up|pan-down|pinch-zoom"),
    "overscroll-behavior": ident("auto|contain|none"),
    "overscroll-behavior-x": ident("auto|contain|none"),
    "overscroll-behavior-y": ident("auto|contain|none"),
    "scroll-behavior": ident("auto|smooth"),
    resize: ident("none|both|horizontal|vertical|block|inline"),
    quotes: ident("none|auto"),
    "list-style-type": ident("disc|circle|square|decimal|none|disclosure-open|disclosure-closed"),
    "list-style-position": ident("inside|outside"),
    "list-style": repeat("none|disc|circle|square|decimal|inside|outside"),
    "caption-side": ident("top|bottom"),
    "empty-cells": ident("show|hide"),
    "table-layout": ident("auto|fixed"),
    "border-collapse": ident("separate|collapse"),
    "font-kerning": ident("auto|normal|none"),
    "font-optical-sizing": ident("auto|none"),
    "font-synthesis": /^(?:none|(?:weight|style|small-caps)(?:\s+(?:weight|style|small-caps)){0,2})$/,
    "font-synthesis-weight": ident("auto|none"),
    "font-synthesis-style": ident("auto|none"),
    "font-synthesis-small-caps": ident("auto|none"),
    "font-stretch": ident("normal|ultra-condensed|extra-condensed|condensed|semi-condensed|semi-expanded|expanded|extra-expanded|ultra-expanded"),
    "font-size-adjust": ident("none"),
    "font-variant-numeric": repeat("normal|ordinal|slashed-zero|lining-nums|oldstyle-nums|proportional-nums|tabular-nums|diagonal-fractions|stacked-fractions"),
    "font-variant-caps": ident("normal|small-caps|all-small-caps|petite-caps|all-petite-caps|unicase|titling-caps"),
    "font-variant-east-asian": repeat("normal|jis78|jis83|jis90|jis04|simplified|traditional|full-width|proportional-width|ruby"),
    "font-variant-position": ident("normal|sub|super"),
    "font-feature-settings": ident("normal"),
    "font-variation-settings": ident("normal"),
    "font-language-override": ident("normal"),
    hyphens: ident("manual|none|auto"),
    "overflow-anchor": ident("auto|none"),
    "box-decoration-break": ident("slice|clone"),
    "border-style": repeat("none|hidden|dotted|dashed|solid|double|groove|ridge|inset|outset"),
    "outline-style": ident("none|hidden|dotted|dashed|solid|double|groove|ridge|inset|outset|auto"),
    "border-inline-style": repeat("none|hidden|dotted|dashed|solid|double|groove|ridge|inset|outset"),
    "background-repeat": repeat("repeat|no-repeat|repeat-x|repeat-y|space|round"),
    "background-size": repeat("auto|cover|contain"),
    "background-position": repeat("center|top|bottom|left|right"),
    "background-clip": ident("border-box|padding-box|content-box|text"),
    "background-origin": ident("border-box|padding-box|content-box"),
    "background-attachment": ident("scroll|fixed|local"),
    "background-blend-mode": ident("normal|multiply|screen|overlay|darken|lighten|color-dodge|color-burn|hard-light|soft-light|difference|exclusion|hue|saturation|color|luminosity"),
    "object-position": repeat("center|top|bottom|left|right"),
    direction: ident("ltr|rtl"),
    "unicode-bidi": ident("normal|embed|isolate|bidi-override|isolate-override|plaintext"),
    "writing-mode": ident("horizontal-tb|vertical-rl|vertical-lr|sideways-rl|sideways-lr"),
    "text-orientation": ident("mixed|upright|sideways"),
    "text-combine-upright": ident("none|all"),
    "align-content": ident("normal|stretch|center|flex-start|flex-end|space-between|space-around|space-evenly|start|end"),
    "justify-items": ident("normal|stretch|center|start|end|left|right|legacy"),
    "justify-self": ident("auto|normal|stretch|center|start|end|self-start|self-end|left|right|flex-start|flex-end"),
    "align-self": ident("auto|normal|stretch|center|start|end|self-start|self-end|flex-start|flex-end"),
    "place-items": repeat("normal|stretch|center|start|end|self-start|self-end|flex-start|flex-end|baseline"),
    "place-content": repeat("normal|center|start|end|stretch|space-between|space-around|space-evenly"),
    "place-self": repeat("auto|normal|stretch|center|start|end"),
    "grid-auto-flow": /^(?:row|column|dense|row\s+dense|column\s+dense)$/,
    "grid-template-columns": ident("none"),
    "grid-template-rows": ident("none"),
    "grid-area": ident("auto"),
    "break-inside": ident("auto|avoid|avoid-page|avoid-column"),
    "break-before": ident("auto|avoid|avoid-page|avoid-column|always|page|left|right|column"),
    "break-after": ident("auto|avoid|avoid-page|avoid-column|always|page|left|right|column"),
    "page-break-inside": ident("auto|avoid"),
    "image-rendering": ident("auto|crisp-edges|pixelated"),
    "backface-visibility": ident("visible|hidden"),
    "transform-style": ident("flat|preserve-3d"),
    "transform-box": ident("content-box|border-box|fill-box|stroke-box|view-box"),
    "transform-origin": repeat("center|top|bottom|left|right"),
    "offset-path": ident("none"),
    "offset-rotate": ident("auto|reverse"),
    "offset-anchor": ident("auto"),
    offset: ident("none"),
    "scroll-snap-type": /^(?:none|(?:x|y|block|inline|both)(?:\s+(?:mandatory|proximity))?)$/,
    "scroll-snap-align": repeat("none|start|end|center"),
    "scroll-snap-stop": ident("normal|always"),
    "scrollbar-width": ident("auto|thin|none"),
    "scrollbar-gutter": /^(?:auto|stable|both-edges|stable\s+both-edges)$/,
    "scrollbar-color": ident("auto"),
    "print-color-adjust": ident("economy|exact"),
    "color-interpolation": ident("auto|srgb|linearrgb"),
    "color-interpolation-filters": ident("auto|srgb|linearrgb"),
    "font-variant-ligatures": ident("normal|none"),
    "text-align-last": ident("auto|start|end|left|right|center|justify"),
    "border-width": repeat("thin|medium|thick"),
    "outline-width": ident("thin|medium|thick"),
    "border-block-width": repeat("thin|medium|thick"),
    "text-underline-offset": ident("auto"),
    "text-underline-position": repeat("auto|from-font|under|left|right"),
    "text-decoration-thickness": ident("auto|from-font"),
    "text-decoration-skip-ink": ident("auto|none|all"),
    "text-wrap": ident("wrap|nowrap|balance|pretty|stable"),
    "text-wrap-mode": ident("wrap|nowrap"),
    "text-wrap-style": ident("auto|balance|pretty|stable"),
    "white-space-collapse": ident("collapse|preserve|preserve-breaks|preserve-spaces|break-spaces"),
    "line-break": ident("auto|loose|normal|strict|anywhere"),
    "text-emphasis-style": ident("none|filled|open|dot|circle|double-circle|triangle|sesame"),
    "text-shadow": ident("none"),
    "box-shadow": ident("none"),
    "backdrop-filter": ident("none"),
    "mask-image": ident("none"),
    perspective: ident("none"),
    "perspective-origin": repeat("center|top|bottom|left|right"),
    "column-count": ident("auto"),
    "column-span": ident("none|all"),
    "column-fill": ident("balance|auto"),
    "column-rule": ident("none"),
    "column-rule-style": ident("none|hidden|dotted|dashed|solid|double|groove|ridge|inset|outset"),
    "column-rule-width": ident("thin|medium|thick"),
    "row-gap": ident("normal"),
    "column-gap": ident("normal"),
    contain: repeat("none|strict|content|size|layout|style|paint"),
    "contain-intrinsic-size": ident("none|auto"),
    "container-type": ident("normal|size|inline-size"),
    "forced-color-adjust": ident("auto|none"),
    "image-orientation": ident("none|from-image"),
    "object-view-box": ident("none"),
    "math-style": ident("normal|compact"),
    "text-rendering": ident("auto|optimizespeed|optimizelegibility|geometricprecision"),
    "field-sizing": ident("fixed|content"),
    "interpolate-size": ident("numeric-only|allow-keywords"),
    "reading-flow": ident("normal"),
    "flex-flow": /^(?:row|column|row-reverse|column-reverse|nowrap|wrap|wrap-reverse)(?:\s+(?:row|column|row-reverse|column-reverse|nowrap|wrap|wrap-reverse))?$/,
    animation: ident("none"),
    "animation-timeline": ident("auto|none"),
    "animation-composition": ident("replace|add|accumulate"),
    "transition-behavior": ident("normal|allow-discrete"),
    transition: ident("none"),
    "transition-property": ident("none|all"),
    "shape-outside": ident("none"),
    "caret-shape": ident("auto|bar|block|underscore"),
    "ruby-position": ident("over|under|alternate|inter-character"),
    "line-clamp": ident("none"),
    "margin-trim": ident("none"),
    "border-image": ident("none"),
    content: ident("none|normal"),
    "counter-reset": ident("none"),
    "counter-increment": ident("none"),
    "position-try-fallbacks": ident("none"),
    "position-visibility": ident("always|anchors-valid|anchors-visible|no-overflow"),
    "-webkit-appearance": ident("none|auto"),
    "-webkit-box-orient": ident("horizontal|vertical|inline-axis|block-axis"),
    zoom: ident("normal"),
  };
  const rule = keywords[prop];
  if (rule?.test(value)) return "yes";
  if ((prop === "flex-grow" || prop === "flex-shrink") && /^(?:\d+\.?\d*|\.\d+)$/.test(value)) return "yes";
  if ((prop === "column-count" || prop === "orphans" || prop === "widows" || prop === "-webkit-line-clamp" || prop === "math-depth") && /^[1-9]\d*$/.test(value)) return "yes";
  if (prop === "math-depth" && /^0$/.test(value)) return "yes";
  if (prop === "columns" && (/^(?:auto|[1-9]\d*)$/.test(value) || supportedLengthExpr(value.replace(/\s+/g, "")))) return "yes";
  if (prop === "flex" && /^(?:none|auto|\d+(?:\.\d+)?(?:\s+\d+(?:\.\d+)?)?(?:\s+(?:auto|none|\d+(?:\.\d+)?(?:px|em|rem|%)?))?)$/.test(value)) return "yes";
  if (prop === "tab-size" && (/^(?:\d+\.?\d*|\.\d+)$/.test(value) || supportedLengthExpr(value.replace(/\s+/g, "")))) return "yes";
  if ((prop === "border-width" || prop === "outline-width" || prop === "border-spacing" || prop === "text-underline-offset" || prop === "text-decoration-thickness" || prop === "perspective" || prop === "column-width" || prop === "column-rule-width" || prop === "border-block-width" || prop === "row-gap" || prop === "column-gap" || prop === "scroll-margin" || prop === "scroll-padding" || prop === "overflow-clip-margin" || prop === "offset-distance" || prop === "shape-margin" || prop === "-webkit-text-size-adjust" || prop === "zoom") && supportedLengthExpr(value.replace(/\s+/g, ""))) return "yes";
  if (rule && /^[a-z][a-z0-9-]*$/.test(value)) return "no";
  if ((prop === "flex-grow" || prop === "flex-shrink" || prop === "column-count" || prop === "orphans" || prop === "widows" || prop === "tab-size" || prop === "zoom") && /^[a-z][a-z0-9-]*$/.test(value) && value !== "normal") return "no";
  return null;
}

function supportsFeatureState(body: string, raw: string): Cond {
  const feature = unwrapMatchedParens(body);
  const ors = splitTopKeyword(feature, "or");
  if (ors) return combineBool(ors.map((part) => supportsFeatureState(part, `supports(${part.trim()})`)), "or");
  const ands = splitTopKeyword(feature, "and");
  if (ands) return combineBool(ands.map((part) => supportsFeatureState(part, `supports(${part.trim()})`)), "and");
  if (/^\s*not(?![a-z0-9_-])/i.test(feature)) return flipState(supportsFeatureState(feature.replace(/^\s*not(?![a-z0-9_-])/i, ""), raw));
  const spaced = feature.replace(/\s+/g, " ").trim().toLowerCase().replace(/\s*!important$/, "");
  const flat = spaced.replace(/\s+/g, "");
  if (flat.startsWith("display:")) {
    const value = flat.slice("display:".length);
    if (value === "none" || DISPLAY_YES.test(value) || cssWideYes(flat) === "yes") return "yes";
    if (/^[a-z][a-z-]*$/.test(value)) return "no";
    return "maybe";
  }
  if (flat.startsWith("position:")) return keywordSupport(flat, POSITION_YES);
  if (/^(?:overflow|overflow-x|overflow-y):/.test(flat)) return keywordSupport(flat, OVERFLOW_YES);
  if (/^opacity:(?:0|1|0?\.\d+|\d+(?:\.\d+)?%)$/.test(flat)) return "yes";
  const colon = flat.indexOf(":");
  const propName = colon > 0 ? flat.slice(0, colon) : "";
  const propValue = colon > 0 ? flat.slice(colon + 1) : "";
  if (/^(?:width|height|inline-size|block-size|min-width|max-width|min-height|max-height|min-inline-size|max-inline-size|min-block-size|max-block-size|font-size|gap|row-gap|column-gap|margin|padding|top|left|right|bottom|inset|text-indent|letter-spacing|word-spacing|border-radius|outline-offset|flex-basis|column-width|scroll-margin|scroll-padding|overflow-clip-margin|offset-distance|shape-margin|column-rule-width|border-block-width)$/.test(propName) && supportedLengthExpr(propValue)) return "yes";
  if (/^aspect-ratio:(?:auto|[+-]?(?:\d+\.?\d*|\.\d+)(?:\/[+-]?(?:\d+\.?\d*|\.\d+))?)$/.test(flat)) return "yes";
  if (cssWideYes(flat) === "yes" || plainSupportYes(flat)) return "yes";
  const known = knownSupportState(spaced);
  if (known) return known;
  if (flat.startsWith("selector(") && flat.endsWith(")")) return selectorSyntaxOk(flat.slice("selector(".length, -1)) ? "yes" : "maybe";
  if (/^--[a-z_][\w-]*:.+$/.test(flat)) return "yes";
  const colorProp = /^(color|background-color|border-color|outline-color|text-decoration-color|caret-color|accent-color|column-rule-color):(.+)$/.exec(flat);
  if (colorProp) {
    const prop = colorProp[1] ?? "color";
    const colorValue = colorProp[2] ?? "";
    const synthetic = `supports(color:${colorValue})`;
    const syntheticRaw = raw.replace(new RegExp(`(^supports\\(\\s*)${prop}(\\s*:)`, "i"), "$1color$2");
    if (supportsColor(synthetic) || SYSTEM_COLORS.has(colorValue)) return "yes";
    if (supportsModernColor(prop === "color" ? raw : syntheticRaw)) return "yes";
    const loosened = (prop === "color" ? raw : syntheticRaw).replace(/^supports\(\s*\(/i, "supports(").replace(/\)\s*\)$/, ")");
    if (loosened !== raw && supportsModernColor(loosened)) return "yes";
    if (/^(?:initial|inherit|unset|revert|revert-layer|currentcolor|transparent)$/.test(colorValue) || (prop === "outline-color" && colorValue === "invert")) return "yes";
    if (/^[a-z][a-z-]*$/.test(colorValue)) return "no";
    return "maybe";
  }
  return "maybe";
}

function liveSupportsState(test: string): "yes" | "no" | null {
  const cssApi = (globalThis as { CSS?: { supports?: (query: string) => boolean } }).CSS;
  if (typeof cssApi?.supports !== "function") return null;
  const trimmed = test.trim();
  const calls = namedFunctionCalls(trimmed, ["supports"]);
  if (calls.length !== 1 || !calls[0]) return null;
  const call = calls[0];
  if (trimmed.replace(/\s+/g, "").toLowerCase() !== `supports(${call.inner})`.replace(/\s+/g, "").toLowerCase()) return null;
  const query = unwrapMatchedParens(call.inner).trim();
  if (!query) return null;
  try {
    return cssApi.supports(query) ? "yes" : "no";
  } catch {
    return null;
  }
}

function supportsTestState(test: string): Cond {
  const live = liveSupportsState(test);
  if (live) return live;
  const trimmed = test.trim();
  const calls = namedFunctionCalls(trimmed, ["supports"]);
  if (calls.length !== 1 || !calls[0]) return "maybe";
  const call = calls[0];
  if (trimmed.replace(/\s+/g, "").toLowerCase() !== `supports(${call.inner})`.replace(/\s+/g, "").toLowerCase()) return "maybe";
  return supportsFeatureState(unwrapMatchedParens(call.inner), trimmed);
}

function ifConditionState(cond: string, defined?: Map<string, string>): Cond {
  const raw = unwrapMatchedParens(cond.trim());
  if (!raw) return "maybe";
  const ors = splitTopKeyword(raw, "or");
  if (ors) return combineBool(ors.map((part) => ifConditionState(part, defined)), "or");
  const ands = splitTopKeyword(raw, "and");
  if (ands) return combineBool(ands.map((part) => ifConditionState(part, defined)), "and");
  const notted = /^not\b([\s\S]+)$/i.exec(raw);
  if (notted) return flipState(ifConditionState((notted[1] ?? "").trim(), defined));
  if (/^else$/i.test(raw)) return "yes";
  const style = /^style\((--[A-Za-z_][\w-]*)\s*:\s*([\s\S]+)\)$/i.exec(raw);
  if (style) return definedMatches(defined, style[1] ?? "", style[2] ?? "") ? "yes" : "no";
  if (/^style\(/i.test(raw)) return "no";
  if (/^media\(/i.test(raw)) return mediaState(raw);
  if (/^supports\(/i.test(raw)) return supportsTestState(raw);
  return "maybe";
}

function ifBranchList(inner: string): { cond: string; value: string }[] {
  return splitTopSemi(inner)
    .map((part) => {
      let depth = 0;
      let quote = "";
      for (let i = 0; i < part.length; i += 1) {
        const ch = part[i] ?? "";
        const next = part[i + 1] ?? "";
        if (quote) {
          if (ch === "\\" && next) {
            i += 1;
            continue;
          }
          if (ch === quote) quote = "";
          continue;
        }
        if (ch === '"' || ch === "'") {
          quote = ch;
          continue;
        }
        if (ch === "(") depth += 1;
        if (ch === ")" && depth > 0) depth -= 1;
        if (ch === ":" && depth === 0) return { cond: part.slice(0, i).trim(), value: part.slice(i + 1).trim() };
      }
      return null;
    })
    .filter((part): part is { cond: string; value: string } => Boolean(part?.value));
}

/** if(media(min-width: 0px): 21vw; else: 100%) is 21vw. An open test is not replaced. A style() test needs the custom properties, so it stays an if() until those are known. */
function definiteIfValue(value: string, hidden: Set<string>): string | null {
  const trimmed = value.trim();
  const calls = namedFunctionCalls(trimmed, ["if"]);
  if (calls.length !== 1 || !calls[0]) return null;
  const call = calls[0];
  if (trimmed.replace(/\s+/g, "").toLowerCase() !== `if(${call.inner})`.replace(/\s+/g, "").toLowerCase()) return null;
  const parts = ifBranchList(call.inner);
  if (!parts.length) return null;
  const defined = (hidden as HideVars).defined ?? activeDefined;
  for (const part of parts) {
    if (!defined && /style\s*\(/i.test(part.cond)) return null;
    const state = ifConditionState(part.cond, defined);
    if (state === "yes") return part.value;
    if (state === "no" || state === "dead") continue;
    return null;
  }
  return null;
}

function unwrapTakenIf(value: string, hidden: Set<string>): string {
  let out = "";
  let i = 0;
  let quote = "";
  while (i < value.length) {
    const ch = value[i] ?? "";
    const next = value[i + 1] ?? "";
    if (quote) {
      out += ch;
      if (ch === "\\" && next) {
        out += next;
        i += 2;
        continue;
      }
      if (ch === quote) quote = "";
      i += 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      out += ch;
      i += 1;
      continue;
    }
    if ((ch === "i" || ch === "I") && value.slice(i, i + 3).toLowerCase() === "if(" && (i === 0 || !/[A-Za-z0-9_-]/.test(value[i - 1] ?? ""))) {
      const end = matchingParen(value, i + 2);
      if (end > i) {
        const taken = definiteIfValue(value.slice(i, end + 1), hidden);
        if (taken != null) {
          out += unwrapTakenIf(taken, hidden);
          i = end + 1;
          continue;
        }
      }
    }
    out += ch;
    i += 1;
  }
  return out;
}

function ifCanHide(value: string, hidden: Set<string>, pred: (v: string) => boolean, seen?: Set<string>): boolean {
  const trimmed = value.trim();
  const calls = namedFunctionCalls(trimmed, ["if"]);
  if (calls.length !== 1) return false;
  const call = calls[0];
  if (!call) return false;
  if (trimmed.replace(/\s+/g, "").toLowerCase() !== `if(${call.inner})`.replace(/\s+/g, "").toLowerCase()) return false;
  const parts = ifBranchList(call.inner);
  if (!parts.length) return false;
  const defined = (hidden as HideVars).defined;
  for (const part of parts) {
    const state = ifConditionState(part.cond, defined);
    if (state === "yes") return valueCanHide(part.value, hidden, pred, seen);
    if (state === "no" || state === "dead") continue;
    break;
  }
  return parts.every((part) => valueCanHide(part.value, hidden, pred, seen));
}

/** shape() with no area hides the element. A curve or an arc stays. A triangle stays. */
function shapeHides(inner: string): boolean {
  const body = inner.trim().replace(/^(?:evenodd|nonzero)\s*,?\s*/i, "");
  if (/\b(?:curve|arc|smooth)\b/i.test(body)) return false;
  const tokens = body.match(/[a-zA-Z]+|[+-]?(?:\d*\.?\d+)(?:e[+-]?\d+)?(?:%|px|em|rem)?/gi);
  if (!tokens) return false;
  let i = 0;
  let cx = 0;
  let cy = 0;
  let unit = "";
  let bareNonZero = false;
  const pts: [number, number][] = [];
  const acceptUnit = (n: number, next: string): boolean => {
    if (!next) {
      if (n !== 0) bareNonZero = true;
      return !(bareNonZero && unit);
    }
    if (bareNonZero) return false;
    if (!unit) unit = next;
    return next === unit;
  };
  const num = (): { n: number; unit: string } | null => {
    const token = tokens[i];
    if (token == null || /^[a-z]/i.test(token)) return null;
    i += 1;
    const m = /^([+-]?(?:\d*\.?\d+)(?:e[+-]?\d+)?)(%|px|em|rem)?$/i.exec(token);
    if (!m?.[1] || m[1] === "." || m[1] === "+" || m[1] === "-") return null;
    const n = Number(m[1]);
    if (!Number.isFinite(n)) return null;
    return { n, unit: (m[2] ?? "").toLowerCase() };
  };
  const takePair = (rel: boolean): boolean => {
    const x = num();
    const y = num();
    if (!x || !y || !acceptUnit(x.n, x.unit) || !acceptUnit(y.n, y.unit)) return false;
    cx = rel ? cx + x.n : x.n;
    cy = rel ? cy + y.n : y.n;
    pts.push([cx, cy]);
    return true;
  };
  while (i < tokens.length) {
    const word = (tokens[i] ?? "").toLowerCase();
    if (!/^[a-z]/i.test(word)) return false;
    i += 1;
    if (word === "close") continue;
    if (word === "from" || word === "move" || word === "line") {
      const rel = word !== "from" && (tokens[i] ?? "").toLowerCase() === "by";
      const abs = (tokens[i] ?? "").toLowerCase() === "to";
      if (word !== "from") {
        if (!rel && !abs) return false;
        i += 1;
      }
      if (!takePair(rel)) return false;
      continue;
    }
    if (word === "hline" || word === "vline") {
      const rel = (tokens[i] ?? "").toLowerCase() === "by";
      const abs = (tokens[i] ?? "").toLowerCase() === "to";
      if (!rel && !abs) return false;
      i += 1;
      const axis = num();
      if (!axis || !acceptUnit(axis.n, axis.unit)) return false;
      if (word === "hline") cx = rel ? cx + axis.n : axis.n;
      else cy = rel ? cy + axis.n : axis.n;
      pts.push([cx, cy]);
      continue;
    }
    return false;
  }
  if (pts.length < 3) return true;
  let area = 0;
  for (let p = 0; p < pts.length; p += 1) {
    const next = pts[(p + 1) % pts.length] ?? pts[0];
    const point = pts[p];
    if (!point || !next) return false;
    area += point[0] * next[1] - next[0] * point[1];
  }
  return area === 0;
}

/** inset(), a zero circle, or a shape with no area covers the element. A class can still clip. A partial inset stays. */
function splitTopWords(value: string): string[] {
  const tokens: string[] = [];
  let current = "";
  let depth = 0;
  let quote = "";
  const flush = () => {
    if (current.trim()) tokens.push(current.trim());
    current = "";
  };
  for (let i = 0; i < value.length; i += 1) {
    const ch = value[i] ?? "";
    const next = value[i + 1] ?? "";
    if (quote) {
      current += ch;
      if (ch === "\\" && next) {
        current += next;
        i += 1;
        continue;
      }
      if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
      continue;
    }
    if (ch === "(") depth += 1;
    else if (ch === ")" && depth > 0) depth -= 1;
    if (depth === 0 && /\s/.test(ch)) {
      flush();
      continue;
    }
    current += ch;
  }
  flush();
  return tokens;
}

/** A centred circle of 60% or less clips a run of words on a wide line. circle(62%) only shortens the first word. circle(68%) still shows the sentence. A circle parked off to the side is a different cut. */
function circleClipsLine(inner: string): boolean {
  if (!writingGlyph() && !activeInk) return false;
  const tokens = splitTopWords(inner).filter(Boolean);
  const radius = percentOf((tokens[0] ?? "").replace(/!important/gi, ""));
  if (radius == null || radius <= 0.1 || radius > 0.6) return false;
  const at = tokens.findIndex((token) => /^at$/i.test(token));
  if (at < 0) return true;
  const place = (tokens[at + 1] ?? "").replace(/!important/gi, "").trim().toLowerCase();
  const cx = place === "left" ? 0 : place === "right" ? 1 : place === "center" ? 0.5 : percentOf(place);
  return cx != null && cx >= 0.35 && cx <= 0.65;
}

/** A circle parked on the right misses the line. circle(46% at 78% 50%) and ellipse(40% 60% at 75% 50%) leave nothing. A centred circle(68%) still shows the sentence. circle(60%) and circle(46%) take a run of words off the left of a wide line. An ellipse parked under the line does the same: ellipse(50% 20% at 50% 75%) leaves a sliver. ellipse(50% 22% at 50% 70%) still shows the sentence. An ellipse parked over the line does it too: ellipse(50% 22% at 50% 10%) and ellipse(50% 20% at 50% 22%) leave nothing. ellipse(50% 30% at 50% 40%) still shows the sentence. */
function shapeParkedOffLine(inner: string): boolean {
  if (!writingGlyph() && !activeInk) return false;
  const tokens = splitTopWords(inner).filter(Boolean);
  const at = tokens.findIndex((token) => /^at$/i.test(token));
  if (at < 0) return false;
  const radii = tokens.slice(0, at);
  const rx = percentOf((radii[0] ?? "").replace(/!important/gi, ""));
  const ry = percentOf((radii[1] ?? "").replace(/!important/gi, ""));
  const place = (tokens[at + 1] ?? "").replace(/!important/gi, "").trim().toLowerCase();
  const cx = place === "left" ? 0 : place === "right" ? 1 : place === "center" ? 0.5 : percentOf(place);
  const placeY = (tokens[at + 2] ?? "").replace(/!important/gi, "").trim().toLowerCase();
  const cy = placeY ? (placeY === "top" ? 0 : placeY === "bottom" ? 1 : placeY === "center" ? 0.5 : percentOf(placeY)) : null;
  if (rx != null && cx != null && cx - rx * 0.707 >= 0.25 - 1e-9) return true;
  if (ry == null || cy == null) return false;
  if (cy - ry >= 0.55 - 1e-9) return true;
  return cy + ry <= 0.42 + 1e-9;
}

/** A circle or ellipse small enough to miss the writing. 100px and 10% miss the line. A centred circle on html or body is a different cut. */
function clipRadiusHides(token: string, hidden: Set<string>): boolean {
  const t = token.trim();
  if (!t || /^at$/i.test(t)) return false;
  return valueCanHide(t, hidden, (raw) => {
    const next = raw.replace(/!important/gi, "").trim();
    if (!next || /^(?:closest-side|farthest-side)$/i.test(next)) return false;
    if (hidesAsZero(next)) return true;
    const pct = percentOf(next);
    if (pct != null) return pct >= 0 && pct <= 0.1;
    const px = lengthDeskPx(next);
    return px != null && px >= 0 && px <= 100;
  });
}

function clipRadiusFlat(token: string, hidden: Set<string>): boolean {
  return valueCanHide(token, hidden, (raw) => {
    const next = raw.replace(/!important/gi, "").trim();
    if (!next) return false;
    if (hidesAsZero(next)) return true;
    const pct = percentOf(next);
    if (pct != null) return pct >= 0 && pct <= 0.08;
    const px = lengthDeskPx(next);
    return px != null && px >= 0 && px <= 32;
  });
}

function ellipseHides(inner: string, hidden: Set<string>): boolean {
  if (shapeParkedOffLine(inner)) return true;
  const tokens = splitTopWords(inner).filter(Boolean);
  const at = tokens.findIndex((token) => /^at$/i.test(token));
  const radii = (at >= 0 ? tokens.slice(0, at) : tokens).slice(0, 2);
  const rx = radii[0] ?? "";
  const ry = radii[1] ?? "";
  if (!rx) return false;
  if (!ry) return clipRadiusHides(rx, hidden);
  if (clipRadiusHides(rx, hidden)) return true;
  return clipRadiusFlat(ry, hidden) || ellipseMissesLine(inner);
}

/** ellipse(55% 12% at 15% 20%) misses the line. A centred ellipse(50% 12% at 50% 50%) still shows it. */
function ellipseMissesLine(inner: string): boolean {
  if (!writingGlyph() && !activeInk) return false;
  const tokens = splitTopWords(inner).filter(Boolean);
  const at = tokens.findIndex((token) => /^at$/i.test(token));
  if (at < 0) return false;
  const radii = tokens.slice(0, at);
  const ry = percentOf((radii[1] ?? radii[0] ?? "").replace(/!important/gi, ""));
  const place = (tokens[at + 2] ?? tokens[at + 1] ?? "").replace(/!important/gi, "").trim().toLowerCase();
  const cy = place === "top" ? 0 : place === "bottom" ? 1 : place === "center" ? 0.5 : percentOf(place);
  if (ry == null || cy == null || ry > 0.14) return false;
  return cy <= 0.3 || cy >= 0.7;
}

/** ellipse(38% 50% at 0 50%) is a left window. page. is gone. 40% still leaves a scrap. 21vw is the same window. A centred ellipse stays. */
function ellipseLeftWindow(inner: string): boolean {
  if (!writingGlyph() && !activeInk) return false;
  const tokens = splitTopWords(inner).filter(Boolean);
  const at = tokens.findIndex((token) => /^at$/i.test(token));
  if (at < 0) return false;
  const radii = tokens.slice(0, at);
  const rxToken = (radii[0] ?? "").replace(/!important/gi, "");
  const ry = percentOf((radii[1] ?? radii[0] ?? "").replace(/!important/gi, ""));
  const place = (tokens[at + 1] ?? "").replace(/!important/gi, "").trim().toLowerCase();
  const cx = place === "left" || hidesAsZero(place) ? 0 : spanPercent(place);
  const placeY = (tokens[at + 2] ?? "").replace(/!important/gi, "").trim().toLowerCase();
  const cy = !placeY ? null : placeY === "center" ? 0.5 : placeY === "top" ? 0 : placeY === "bottom" ? 1 : hidesAsZero(placeY) ? 0 : spanPercent(placeY);
  const rxPx = writingSpanPx(rxToken);
  if (rxPx == null || ry == null || cx == null || cy == null) return false;
  if (cx > 0.02) return false;
  if (cy - ry > 0.5 || cy + ry < 0.5) return false;
  const right = cx * WRITING_W + rxPx;
  return right > 0 && right <= WRITING_W * 0.38 + 0.5;
}

function thinStrip(token: string): boolean {
  const t = token.replace(/!important/gi, "").trim();
  if (!t) return false;
  const pct = percentOf(t);
  if (pct != null) return pct >= 0 && pct <= 0.08;
  const px = lengthDeskPx(t);
  return px != null && px >= 0 && px <= 40;
}

function spanEnds(vals: { n: number; unit: string }[]): { thin: boolean; long: boolean } | null {
  if (vals.length < 2) return null;
  let unit = "";
  const nums: number[] = [];
  for (const val of vals) {
    const next = val.unit || (val.n === 0 ? "" : "bare");
    if (next === "bare") return null;
    if (!unit && next) unit = next;
    if (next && unit && next !== unit) return null;
    nums.push(val.n);
  }
  const span = Math.max(...nums) - Math.min(...nums);
  if (!unit) return { thin: span === 0, long: false };
  if (unit === "%") return { thin: span <= 8, long: span >= 50 };
  const px = lengthDeskPx(`${span}${unit}`);
  if (px == null) return null;
  return { thin: px >= 0 && px <= 72, long: px >= 400 };
}

function stripAcross(xs: { n: number; unit: string }[], ys: { n: number; unit: string }[]): boolean {
  const x = spanEnds(xs);
  const y = spanEnds(ys);
  if (!x || !y) return false;
  return (x.thin && y.long) || (y.thin && x.long);
}

function polygonStrips(inner: string): boolean {
  const body = inner.trim().replace(/^(?:evenodd|nonzero)\s*,?\s*/i, "");
  const even = /^\s*evenodd\b/i.test(inner);
  const bits = splitArgs(body).map((part) => part.trim()).filter(Boolean);
  const pts: { x: number; xu: string; y: number; yu: string }[] = [];
  for (const bit of bits) {
    const pair = splitTopWords(bit);
    if (pair.length < 2) continue;
    const read = (token: string) => {
      const resolved = resolvedSide(token);
      if (!resolved) return null;
      return { n: resolved.n, unit: resolved.unit };
    };
    const x = read(pair[0] ?? "");
    const y = read(pair[1] ?? "");
    if (!x || !y || !Number.isFinite(x.n) || !Number.isFinite(y.n)) continue;
    pts.push({ x: x.n, xu: x.unit, y: y.n, yu: y.unit });
  }
  if (pts.length < 3) return false;
  if (stripAcross(pts.map((pt) => ({ n: pt.x, unit: pt.xu })), pts.map((pt) => ({ n: pt.y, unit: pt.yu })))) return true;
  if (!even) return false;
  const sub: typeof pts[] = [];
  let cur: typeof pts = [];
  for (const pt of pts) {
    if (cur.length >= 3 && pt.x === cur[0]?.x && pt.xu === cur[0]?.xu && pt.y === cur[0]?.y && pt.yu === cur[0]?.yu) {
      sub.push(cur);
      cur = [];
      continue;
    }
    cur.push(pt);
  }
  if (cur.length) sub.push(cur);
  if (sub.length < 2) return false;
  const frame = (outer: { n: number; unit: string }[], inner: { n: number; unit: string }[]) => {
    const axisUnit = (vals: { n: number; unit: string }[]) => vals.find((val) => val.unit)?.unit ?? "";
    const unit = axisUnit(outer);
    if (!unit || unit !== axisUnit(inner)) return false;
    const nums = (vals: { n: number; unit: string }[]) => vals.map((val) => val.n);
    const o0 = Math.min(...nums(outer));
    const o1 = Math.max(...nums(outer));
    const i0 = Math.min(...nums(inner));
    const i1 = Math.max(...nums(inner));
    const start = i0 - o0;
    const end = o1 - i1;
    const span = i1 - i0;
    if (start < 0 || end < 0) return false;
    if (unit === "%") return start <= 8 && end <= 8 && span >= 50;
    const startPx = lengthDeskPx(`${start}${unit}`);
    const endPx = lengthDeskPx(`${end}${unit}`);
    const spanPx = lengthDeskPx(`${span}${unit}`);
    return startPx != null && endPx != null && spanPx != null && startPx <= 40 && endPx <= 40 && spanPx >= 400;
  };
  const outer = sub[0] ?? [];
  const hole = sub[1] ?? [];
  return (
    frame(
      outer.map((pt) => ({ n: pt.x, unit: pt.xu })),
      hole.map((pt) => ({ n: pt.x, unit: pt.xu })),
    ) &&
    frame(
      outer.map((pt) => ({ n: pt.y, unit: pt.yu })),
      hole.map((pt) => ({ n: pt.y, unit: pt.yu })),
    )
  );
}

function shapeStrips(inner: string): boolean {
  const body = inner.trim().replace(/^(?:evenodd|nonzero)\s*,?\s*/i, "");
  if (/\bby\b/i.test(body)) {
    const pts = shapeCommandPoints(body);
    if (!pts) return false;
    return stripAcross(
      pts.map((pt) => ({ n: pt[0], unit: "px" })),
      pts.map((pt) => ({ n: pt[1], unit: "px" })),
    );
  }
  const nums = [...body.matchAll(/([+-]?(?:\d*\.?\d+)(?:e[+-]?\d+)?)(%|px|em|rem)?/gi)];
  if (nums.length < 4) return false;
  const xs: { n: number; unit: string }[] = [];
  const ys: { n: number; unit: string }[] = [];
  for (let i = 0; i + 1 < nums.length; i += 2) {
    xs.push({ n: Number(nums[i]?.[1]), unit: (nums[i]?.[2] ?? "").toLowerCase() });
    ys.push({ n: Number(nums[i + 1]?.[1]), unit: (nums[i + 1]?.[2] ?? "").toLowerCase() });
  }
  return stripAcross(xs, ys);
}

function windowSliver(token: string): boolean {
  const t = token.replace(/!important/gi, "").trim();
  if (!t) return false;
  const pct = percentOf(t);
  if (pct != null) return pct >= 0 && pct <= 0.1;
  const px = lengthDeskPx(t);
  return px != null && px >= 0 && px <= 80;
}

function polygonPercents(inner: string): { minX: number; minY: number; maxY: number; spanX: number } | null {
  const pctOrZero = (token: string): number | null => spanPercent(token);
  const bits = splitArgs(inner.trim().replace(/^(?:evenodd|nonzero)\s*,?\s*/i, ""))
    .map((part) => part.trim())
    .filter(Boolean);
  const xs: number[] = [];
  const ys: number[] = [];
  for (const bit of bits) {
    const pair = splitTopWords(bit);
    if (pair.length < 2) continue;
    const x = pctOrZero(pair[0] ?? "");
    const y = pctOrZero(pair[1] ?? "");
    if (x == null || y == null) return null;
    xs.push(x);
    ys.push(y);
  }
  if (ys.length < 3 || xs.length < 3) return null;
  return { minX: Math.min(...xs), minY: Math.min(...ys), maxY: Math.max(...ys), spanX: Math.max(...xs) - Math.min(...xs) };
}

/** A corner triangle of 36% or less misses the open line. 30% is a blank. 45% still leaves ink. */
function polygonCornerMisses(inner: string): boolean {
  if (!activeBoxWindow && !writingGlyph() && !(activePage && !activeRoot)) return false;
  const box = polygonPercents(inner);
  if (!box || box.minX > 0.02 || box.minY > 0.02) return false;
  return box.spanX <= 0.36 + 1e-6 && box.maxY <= 0.36 + 1e-6;
}

/** A polygon that keeps only the top of the stack covers the line. 20% on a stack of divs does. 22% still leaves it. On a star, 45% does. 50% still leaves it. On the writing, 40% is a sliver. 45% still shows the sentence. */
function polygonTopBand(inner: string): boolean {
  const limit = activeStar ? 0.45 : activeRepeat && activeDivs >= 6 ? 0.2 : writingGlyph() ? 0.4 : 0;
  if (!limit) return false;
  const box = polygonPercents(inner);
  if (!box || box.minY > 0.02 || box.spanX < 0.5) return false;
  return box.maxY <= limit + 1e-6;
}

/** A polygon that starts under the line and runs to the bottom covers the writing. 8% on a stack does that. 4% still leaves the line. A top band is a different cut. */
function polygonCutsTop(inner: string): boolean {
  if (!activeStar && !(activeRepeat && activeDivs >= 6)) return false;
  const box = polygonPercents(inner);
  if (!box || box.spanX < 0.5 || box.maxY < 0.9) return false;
  return box.minY >= 0.08 - 1e-9;
}

/** A polygon that keeps only the bottom of a paragraph leaves a descender. 60% does. 58% still shows the sentence. A heading is taller, so this is only the paragraph. */
function polygonBottoms(inner: string): boolean {
  if (!writingGlyph() || !activeLine) return false;
  const box = polygonPercents(inner);
  if (!box || box.spanX < 0.5 || box.maxY < 0.9) return false;
  return box.minY >= 0.6 - 1e-9;
}

/** A shape() window that keeps only the bottom of a paragraph leaves a descender. 60% does. 58% still shows the sentence. */
function shapeBottoms(inner: string): boolean {
  if (!writingGlyph() || !activeLine) return false;
  const nums = [...inner.matchAll(/([+-]?(?:\d*\.?\d+))%/g)].map((match) => Number(match[1]) / 100);
  if (nums.length < 4) return false;
  const ys = nums.filter((_, index) => index % 2 === 1);
  const xs = nums.filter((_, index) => index % 2 === 0);
  if (ys.length < 3) return false;
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const spanX = Math.max(...xs) - Math.min(...xs);
  return spanX >= 0.5 && maxY >= 0.9 && minY >= 0.6 - 1e-9;
}

function shapeLeftWindow(inner: string): boolean {
  if (!writingGlyph()) return false;
  const box = shapePercentBox(inner);
  if (!box || box.minX > 0.02 || box.minY > 0.02 || box.maxY < 0.9) return false;
  if (!(box.spanX > 0 && box.spanX <= 0.36 + 1e-9)) return false;
  const boxArea = box.spanX * (box.maxY - box.minY);
  return box.area != null && boxArea > 0 && box.area / boxArea >= 0.9;
}

function shapePercentBox(inner: string): { minX: number; minY: number; maxY: number; spanX: number; area: number } | null {
  const body = inner.trim().replace(/^(?:evenodd|nonzero)\s*,?\s*/i, "");
  if (/\b(?:curve|arc|smooth)\b/i.test(body)) return null;
  const tokens = body.match(/[a-zA-Z]+|[+-]?(?:\d*\.?\d+)(?:e[+-]?\d+)?%?/gi);
  if (!tokens) return null;
  const pct = (token: string): number | null => {
    if (token === "0" || token === "0%") return 0;
    if (!token.endsWith("%")) return null;
    const n = Number(token.slice(0, -1));
    return Number.isFinite(n) ? n / 100 : null;
  };
  let i = 0;
  const pts: [number, number][] = [];
  const take = (): number | null => {
    const token = tokens[i] ?? "";
    if (!token || /^[a-z]/i.test(token)) return null;
    i += 1;
    return pct(token);
  };
  while (i < tokens.length) {
    const word = (tokens[i] ?? "").toLowerCase();
    if (!/^[a-z]/i.test(word)) return null;
    i += 1;
    if (word === "close") continue;
    if (word === "from" || word === "move" || word === "line") {
      const dir = (tokens[i] ?? "").toLowerCase();
      if (word !== "from" && (dir === "to" || dir === "by")) i += 1;
      else if (word !== "from") return null;
      const x = take();
      const y = take();
      if (x == null || y == null) return null;
      pts.push([x, y]);
      continue;
    }
    if (word === "hline" || word === "vline") {
      const dir = (tokens[i] ?? "").toLowerCase();
      if (dir === "to" || dir === "by") i += 1;
      else return null;
      const axis = take();
      const prev = pts[pts.length - 1];
      if (axis == null || !prev) return null;
      pts.push(word === "hline" ? [axis, prev[1]] : [prev[0], axis]);
      continue;
    }
    return null;
  }
  if (pts.length < 3) return null;
  let area = 0;
  for (let p = 0; p < pts.length; p += 1) {
    const next = pts[(p + 1) % pts.length] ?? pts[0];
    const point = pts[p];
    if (!point || !next) return null;
    area += point[0] * next[1] - next[0] * point[1];
  }
  const xs = pts.map((pt) => pt[0]);
  const ys = pts.map((pt) => pt[1]);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  return { minX, minY, maxY, spanX: maxX - minX, area: Math.abs(area) / 2 };
}

/** A polygon that is a full-height box from the left, no wider than 36%, takes page. off. 38% still leaves a scrap of page. A triangle is not this box. The pixel window drops it, because the desk loses page. */
function polygonLeftWindow(inner: string): boolean {
  if (!writingGlyph()) return false;
  const box = polygonPercents(inner);
  if (!box || box.minX > 0.02 || box.minY > 0.02 || box.maxY < 0.9) return false;
  if (!(box.spanX > 0 && box.spanX <= 0.36 + 1e-9)) return false;
  const area = polygonPercentArea(inner);
  const boxArea = box.spanX * (box.maxY - box.minY);
  return area != null && boxArea > 0 && area / boxArea >= 0.9;
}

function polygonPercentArea(inner: string): number | null {
  const pctOrZero = (token: string): number | null => spanPercent(token);
  const bits = splitArgs(inner.trim().replace(/^(?:evenodd|nonzero)\s*,?\s*/i, ""))
    .map((part) => part.trim())
    .filter(Boolean);
  const pts: [number, number][] = [];
  for (const bit of bits) {
    const pair = splitTopWords(bit);
    if (pair.length < 2) continue;
    const x = pctOrZero(pair[0] ?? "");
    const y = pctOrZero(pair[1] ?? "");
    if (x == null || y == null) return null;
    pts.push([x, y]);
  }
  if (pts.length < 3) return null;
  let area = 0;
  for (let p = 0; p < pts.length; p += 1) {
    const next = pts[(p + 1) % pts.length] ?? pts[0];
    const point = pts[p];
    if (!point || !next) return null;
    area += point[0] * next[1] - next[0] * point[1];
  }
  return Math.abs(area) / 2;
}

/** The open line is 327px on a 744px paragraph. A window from the left through 270px takes page. off. Half a pixel past that is still that window. 300px still leaves a scrap. 38% is 283px, so it stays. 36% is 268px, so it goes. */
const WRITING_W = 744;
const WRITING_H = 31;
/** 270px takes page. off. 270.5px is the same window. 22vw is 281.6px and still leaves a scrap. The open line itself is 327px. */
const LINE_WINDOW = 270.5;
const OPEN_LINE = 327;

function writingAxisPx(token: string, axis: "x" | "y"): number | null {
  const t = token.replace(/!important/gi, "").trim();
  if (!t) return null;
  if (t === "0") return 0;
  const pct = percentOf(t);
  if (pct != null) return pct * (axis === "x" ? WRITING_W : WRITING_H);
  if (lengthUnit(t) === "em") return writingFacePx(t);
  return lengthDeskPx(t) ?? viewportDeskPx(t);
}

/** Absolute points for a shape() that is only lines. A curve is not this. `by` is a step from the previous point. */
function shapeCommandPoints(body: string): [number, number][] | null {
  if (/\b(?:curve|arc|smooth)\b/i.test(body)) return null;
  const tokens = body.match(/[a-zA-Z]+|[+-]?(?:\d*\.?\d+)(?:e[+-]?\d+)?(?:%|px|em|rem)?/gi);
  if (!tokens) return null;
  let i = 0;
  let cx = 0;
  let cy = 0;
  const pts: [number, number][] = [];
  const num = (axis: "x" | "y"): number | null => {
    const token = tokens[i];
    if (token == null || /^[a-z]/i.test(token)) return null;
    i += 1;
    return writingAxisPx(token, axis);
  };
  while (i < tokens.length) {
    const word = (tokens[i] ?? "").toLowerCase();
    if (!/^[a-z]/i.test(word)) return null;
    i += 1;
    if (word === "close") continue;
    if (word === "from" || word === "move" || word === "line") {
      let rel = false;
      if (word !== "from") {
        rel = (tokens[i] ?? "").toLowerCase() === "by";
        const abs = (tokens[i] ?? "").toLowerCase() === "to";
        if (!rel && !abs) return null;
        i += 1;
      }
      const x = num("x");
      const y = num("y");
      if (x == null || y == null) return null;
      cx = rel ? cx + x : x;
      cy = rel ? cy + y : y;
      pts.push([cx, cy]);
      continue;
    }
    if (word === "hline" || word === "vline") {
      const rel = (tokens[i] ?? "").toLowerCase() === "by";
      const abs = (tokens[i] ?? "").toLowerCase() === "to";
      if (!rel && !abs) return null;
      i += 1;
      const n = num(word === "hline" ? "x" : "y");
      if (n == null) return null;
      if (word === "hline") cx = rel ? cx + n : n;
      else cy = rel ? cy + n : n;
      pts.push([cx, cy]);
      continue;
    }
    return null;
  }
  return pts.length >= 3 ? pts : null;
}

/** polygon(0 0, 36% 0, 36% 100%, 0 100%) is the xywh window. 38% still leaves a scrap of page. 270px goes. 300px stays. */
function polygonShortWindow(inner: string): boolean {
  const bits = splitArgs(inner.trim().replace(/^(?:evenodd|nonzero)\s*,?\s*/i, ""))
    .map((part) => part.trim())
    .filter(Boolean);
  const xs: number[] = [];
  const ys: number[] = [];
  for (const bit of bits) {
    const pair = splitTopWords(bit);
    if (pair.length < 2) continue;
    const x = writingAxisPx(pair[0] ?? "", "x");
    const y = writingAxisPx(pair[1] ?? "", "y");
    if (x == null || y == null) return false;
    xs.push(x);
    ys.push(y);
  }
  if (xs.length < 3) return false;
  return glyphSpanMisses(xs.map((x, i) => [x, ys[i] ?? 0] as [number, number]));
}

/** shape(from 0 0, line to 36% 0, ...) is that same window. hline, vline, and line by draw it too. A curve stays. A window on the right misses The. */
function shapeShortWindow(inner: string): boolean {
  const body = inner.trim().replace(/^(?:evenodd|nonzero)\s*,?\s*/i, "");
  const pts = shapeCommandPoints(body);
  if (!pts) return false;
  return glyphSpanMisses(pts);
}

function writingPlace(token: string | undefined, axis: "x" | "y"): number | null {
  const t = (token ?? "").replace(/!important/gi, "").trim().toLowerCase();
  if (!t || t === "center") return (axis === "x" ? WRITING_W : WRITING_H) / 2;
  if (t === "left" || t === "top") return 0;
  if (t === "right") return WRITING_W;
  if (t === "bottom") return WRITING_H;
  return writingAxisPx(t, axis);
}

/** A centred circle on html or body. The open line sits up and to the left of that box. 560px and 45% miss The. 580px and 50% still show the sentence. An ellipse of 40% misses the line. 50% still shows it. */
function rootRoundMisses(inner: string, ellipse: boolean): boolean {
  if (!activeRoot || activePaint) return false;
  const tokens = splitTopWords(inner).filter(Boolean).map((token) => token.replace(/!important/gi, ""));
  const at = tokens.findIndex((token) => /^at$/i.test(token));
  if (at >= 0) {
    const ax = (tokens[at + 1] ?? "center").toLowerCase();
    const ay = (tokens[at + 2] ?? "center").toLowerCase();
    const centered = (value: string) => value === "center" || value === "50%";
    if (!centered(ax) || !centered(ay)) return false;
  }
  const radii = (at >= 0 ? tokens.slice(0, at) : tokens).slice(0, ellipse ? 2 : 1);
  const axisPx = (token: string, axis: "x" | "y" | "circle"): number | null => {
    const pct = percentOf(token);
    if (pct != null) {
      if (axis === "circle") return pct * (Math.hypot(1280, 1106) / Math.SQRT2);
      return pct * (axis === "x" ? 1280 : 1106);
    }
    if (token === "0") return 0;
    return lengthDeskPx(token);
  };
  const rx = axisPx(radii[0] ?? "", ellipse ? "x" : "circle");
  const ry = axisPx(radii[1] ?? radii[0] ?? "", ellipse ? "y" : "circle");
  if (rx == null || ry == null || rx <= 0 || ry <= 0) return false;
  const dx = 372;
  const dy = 451;
  return (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) > 1.02;
}

/** xywh on html or body. 240px by 120px never reaches the open line. 700px by 200px still shows the sentence. */
function rootXywhMisses(parts: string[]): boolean {
  if (!activeRoot || activePaint || parts.length < 4) return false;
  const len = (token: string, axis: "x" | "y"): number | null => {
    const t = token.replace(/!important/gi, "").trim();
    if (!t) return null;
    if (t === "0") return 0;
    const pct = percentOf(t);
    if (pct != null) return pct * (axis === "x" ? 1280 : 1106);
    return lengthDeskPx(t);
  };
  const x = len(parts[0] ?? "", "x");
  const y = len(parts[1] ?? "", "y");
  const w = len(parts[2] ?? "", "x");
  const h = len(parts[3] ?? "", "y");
  if (x == null || y == null || w == null || h == null) return false;
  return x > 260 || y > 90 || x + w < 620 || y + h < 120;
}

/** A pixel circle or ellipse that misses the open line. circle(200px) takes The off a centred box. circle(380px) still shows the sentence. circle(135px at 0 12px) takes page. off. circle(300px at 0 12px) still leaves a scrap. A percent radius keeps its own rule. */
function roundMissesWriting(inner: string, ellipse: boolean): boolean {
  if (!writingGlyph()) return false;
  const tokens = splitTopWords(inner).filter(Boolean).map((token) => token.replace(/!important/gi, ""));
  const at = tokens.findIndex((token) => /^at$/i.test(token));
  const radii = (at >= 0 ? tokens.slice(0, at) : tokens).slice(0, ellipse ? 2 : 1);
  if (!radii.length || radii.some((token) => percentOf(token) != null)) return false;
  const rx = writingAxisPx(radii[0] ?? "", "x");
  const ry = writingAxisPx(radii[1] ?? radii[0] ?? "", "y");
  if (rx == null || ry == null || rx <= 0 || ry <= 0) return false;
  const cx = at >= 0 ? writingPlace(tokens[at + 1], "x") : WRITING_W / 2;
  const cy = at >= 0 ? writingPlace(tokens[at + 2], "y") : WRITING_H / 2;
  if (cx == null || cy == null) return false;
  const dy = (16 - cy) / ry;
  if (Math.abs(dy) >= 1) return true;
  const dx = rx * Math.sqrt(1 - dy * dy);
  const start = cx - dx;
  const end = cx + dx;
  if (start > 22) return true;
  return end <= LINE_WINDOW && start <= 8;
}
function polygonLeftCut(inner: string): boolean {
  if (!writingGlyph() && !activeInk) return false;
  const box = polygonPercents(inner);
  if (!box || box.spanX < 0.5 || box.maxY < 0.9 || box.minY > 0.02) return false;
  return box.minX >= 0.03 - 1e-9;
}

function writingLeftToken(token: string): boolean {
  if (!writingGlyph() && !activeInk) return false;
  const t = token.replace(/!important/gi, "").trim();
  if (!t || hidesAsZero(t)) return false;
  const pct = percentOf(t);
  if (pct != null) return pct >= 0.03 - 1e-9;
  const px = lengthDeskPx(t) ?? viewportDeskPx(t);
  return px != null && px >= 20;
}

function clipHides(value: string, hidden: Set<string>, seen?: Set<string>): boolean {
  const found = namedFunctionCalls(value, ["ellipse", "circle", "polygon", "inset", "xywh", "rect", "path", "shape"]);
  if (
    found.some((call) => {
      if (call.name === "circle") {
        const radius = (call.inner.trim().match(/^[^\s]+/)?.[0] ?? "").trim();
        return clipRadiusHides(radius, hidden) || shapeParkedOffLine(call.inner) || circleClipsLine(call.inner) || roundMissesWriting(filledCss(call.inner, hidden), false) || rootRoundMisses(filledCss(call.inner, hidden), false);
      }
      if (call.name === "xywh") {
        const parts = splitArgs(call.inner)
          .flatMap((part) => splitTopWords(part))
          .filter(Boolean)
          .map((part) => plainMeasure(filledCss(part, hidden).replace(/!important/gi, "").trim()));
        const y = parts[1] ?? "";
        const width = parts[2] ?? "";
        const height = parts[3] ?? "";
        const zero = (Boolean(width) && valueCanHide(width, hidden, hidesAsZero)) || (Boolean(height) && valueCanHide(height, hidden, hidesAsZero));
        const heightPct = percentOf(height.replace(/!important/gi, "").trim());
        const yPct = percentOf(y.replace(/!important/gi, "").trim());
        const widthPct = percentOf(width.replace(/!important/gi, "").trim());
        const stacked = activeRepeat && activeDivs >= 6;
        const deep = Boolean(heightPct != null && heightPct > 0 && heightPct <= 0.22 && stacked);
        const starWindow = Boolean(activeStar && heightPct != null && heightPct > 0 && heightPct <= 0.45);
        const yOff = Boolean(
          yPct != null && ((yPct >= 0.02 && (activeStar || stacked)) || (yPct >= 0.2 && activeRepeat && activeDivs >= 1 && activeDivs < 6)),
        );
        const narrow = Boolean(widthPct != null && widthPct > 0 && widthPct <= 0.22 && stacked);
        const sheet = Boolean(heightPct != null && heightPct > 0 && heightPct <= 0.32 && (activeRoot || (activePage && !activePaint)));
        const writingBand = Boolean(writingGlyph() && heightPct != null && heightPct > 0 && heightPct <= 0.4 && (yPct == null || yPct <= 0.02));
        const writingBottom = Boolean(writingGlyph() && activeLine && yPct != null && yPct >= 0.6 - 1e-9 && (widthPct == null || widthPct >= 0.5) && (heightPct == null || (heightPct > 0 && yPct + heightPct >= 0.9 - 1e-9)));
        const writingLeft = writingLeftToken(parts[0] ?? "");
        const xRaw = (parts[0] ?? "").replace(/!important/gi, "").trim();
        const xPct = percentOf(xRaw);
        const xPx = lengthDeskPx(xRaw);
        const xAtStart = xRaw === "0" || xRaw === "0px" || (xPct != null && xPct <= 0.02) || (xPx != null && xPx >= 0 && xPx <= 8);
        const heightCovers = heightPct == null || heightPct >= 0.5;
        const widthSpan = writingSpanPx(width.replace(/!important/gi, "").trim());
        const writingNarrow = Boolean(
          writingGlyph() &&
            xAtStart &&
            heightCovers &&
            widthSpan != null && widthSpan > 0 && widthSpan <= LINE_WINDOW,
        );
        return zero || (windowSliver(width) && windowSliver(height)) || thinStrip(width) || thinStrip(height) || deep || starWindow || yOff || narrow || sheet || writingBand || writingBottom || writingLeft || writingNarrow || rootXywhMisses(parts);
      }
      if (call.name === "rect") return rectHides(call.inner, hidden);
      if (call.name === "polygon") {
        const inner = filledCss(call.inner, hidden);
        return polygonAreaZero(inner) || coordSpanHides(inner) || polygonStrips(inner) || polygonTopBand(inner) || polygonCutsTop(inner) || polygonLeftCut(inner) || polygonBottoms(inner) || polygonShortWindow(inner) || polygonLeftWindow(inner) || polygonCornerMisses(inner);
      }
      if (call.name === "path") return pathHides(call.inner);
      if (call.name === "shape") {
        const inner = filledCss(call.inner, hidden);
        return shapeHides(inner) || coordSpanHides(inner) || shapeStrips(inner) || shapeBottoms(inner) || shapeShortWindow(inner) || shapeLeftWindow(inner);
      }
      if (call.name === "ellipse") return ellipseHides(call.inner, hidden) || ellipseMissesLine(call.inner) || ellipseLeftWindow(filledCss(call.inner, hidden)) || roundMissesWriting(filledCss(call.inner, hidden), true) || rootRoundMisses(filledCss(call.inner, hidden), true);
      const rawTokens = splitArgs(call.inner).flatMap((part) => splitTopWords(part));
      const roundAt = rawTokens.findIndex((token) => /^round$/i.test(token));
      const raw = roundAt >= 0 ? rawTokens.slice(0, roundAt) : rawTokens;
      const sides = (raw.length <= 1 ? [raw[0] ?? "", raw[0] ?? "", raw[0] ?? "", raw[0] ?? ""] : raw.length === 2 ? [raw[0] ?? "", raw[1] ?? "", raw[0] ?? "", raw[1] ?? ""] : raw.length === 3 ? [raw[0] ?? "", raw[1] ?? "", raw[2] ?? "", raw[1] ?? ""] : [raw[0] ?? "", raw[1] ?? "", raw[2] ?? "", raw[3] ?? ""]).map((side) => plainMeasure(filledCss(side, hidden).replace(/!important/gi, "").trim()));
      if (insetEatsWriting(sides[0] ?? "") || insetEatsWriting(sides[2] ?? "")) return true;
      if (linePairGhost(sides[0] ?? "", sides[2] ?? "")) return true;
      const parsed = sides.map((side) => insetSide(side, hidden));
      const top = parsed[0];
      const right = parsed[1];
      const bottom = parsed[2];
      const left = parsed[3];
      if (!top || !right || !bottom || !left) return insetSpanHides(sides);
      if ((activeStar || (activeRepeat && activeDivs >= 6)) && top.kind === "pct" && top.n >= 2) return true;
      if (activePage && !activeRoot && top.kind === "pct" && top.n >= 25) return true;
      if (activeRoot && top.kind === "pct" && top.n >= 60 && (bottom.kind === "zero" || (bottom.kind === "pct" && bottom.n <= 5))) return true;
      const asPct = (side: InsetSide) => (side.kind === "pct" ? side.n : side.kind === "zero" ? 0 : null);
      const leftN = asPct(left);
      const rightN = asPct(right);
      const topN = asPct(top);
      const bottomN = asPct(bottom);
      const across = leftN != null && rightN != null ? 100 - leftN - rightN : null;
      const down = topN != null && bottomN != null ? 100 - topN - bottomN : null;
      if ((activePaint || activeInk || activeBoxWindow) && !activeStar && down != null && down > 0 && down < 50) return true;
      if (writingLeftToken(sides[3] ?? "")) return true;
      // 38% of the line leaves page. off. 39% still leaves a scrap of page. A star already stops at 30%.
      if ((writingGlyph() || activeInk) && !activeStar && across != null && across >= 0 && across <= 38 && (down == null || down >= 50)) return true;
      const slit = (activeStar || activePage || activeRoot || (activeRepeat && activeDivs >= 1)) && across != null && across >= 0 && across <= 30 && (down == null || down >= 50);
      if (slit) return true;
      return insetPairCovers(top, bottom) || insetPairCovers(left, right);
    })
  ) {
    return true;
  }
  const clips = (hidden as HideVars).clips;
  const defined = (hidden as HideVars).defined;
  const trail = seen ?? new Set<string>();
  for (const call of varCalls(value)) {
    if (clips?.has(call.name)) return true;
    const raw = defined?.get(call.name);
    if (raw && !trail.has(call.name)) {
      const next = new Set(trail);
      next.add(call.name);
      if (clipHides(raw, hidden, next)) return true;
    }
    if (call.fallback && clipHides(call.fallback, hidden, trail)) return true;
  }
  return false;
}

/** inset(15px 0) and inset(18px 0 12px 0) leave a hairline. inset(14px 0) and inset(18px 0 10px 0) still read. inset(16px 0) and inset(18px 0) stay dropped. A heading is taller, so this is only the paragraph. */
function linePairGhost(topToken: string, bottomToken: string): boolean {
  if (!writingGlyph() || !activeLine) return false;
  const topPx = writingFacePx(topToken);
  const bottomPx = writingFacePx(bottomToken);
  return topPx != null && bottomPx != null && topPx > 0 && bottomPx > 0 && topPx + bottomPx >= 30;
}

/** inset(1.15em) from the top or the bottom of the writing eats the line. inset(1.1em) and inset(20px) still show the sentence. The writing face is 18px. */
function insetEatsWriting(token: string): boolean {
  if (!(writingGlyph() || activeInk) || activeStar || activeRepeat) return false;
  const px = writingFacePx(token);
  return px != null && px >= 20.5;
}

/** The open page is 1.125rem, so an em on the writing is 18px. The desk root stays 16px everywhere else. */
function writingFacePx(token: string): number | null {
  const raw = token.replace(/!important/gi, "").trim();
  if (!raw || hidesAsZero(raw)) return 0;
  const px = lengthDeskPx(raw);
  if (px == null) return null;
  if (lengthUnit(raw) === "em") return (px / 16) * 18;
  return px;
}

function edgeAmount(token: string): { n: number; unit: string } | null {
  const m = /^([+-]?(?:\d*\.?\d+)(?:e[+-]?\d+)?)(%|px|em|rem)?$/i.exec(token.trim());
  if (!m?.[1] || m[1] === "." || m[1] === "+" || m[1] === "-") return null;
  const n = Number(m[1]);
  if (!Number.isFinite(n)) return null;
  return { n, unit: (m[2] ?? "").toLowerCase() };
}

/** rect() with no width or no height is a zero box. A real rectangle stays. On the writing, a window 13px tall still misses the line. 14px shows it. A percent width with a pixel height is the same window. rect() from the left at 3% takes The. 2% only nicks T. A window of 36% or 270px from the start leaves page. off, even when the box is only 18px or 40px tall. 38%, 300px, and a full-width 14px still reach the sentence. */
function rectHides(inner: string, hidden?: Set<string>): boolean {
  const parts = splitArgs(inner)
    .flatMap((part) => splitTopWords(part))
    .filter(Boolean)
    .map((part, index) => {
      const plain = plainMeasure(filledCss(part, hidden).replace(/!important/gi, "").trim());
      if (!/^auto$/i.test(plain)) return plain;
      const at = index < 4 ? index : index % 4;
      if (at === 0 || at === 3) return "0px";
      return "100%";
    });
  if (parts.length < 4) return false;
  const edges = parts.slice(0, 4).map((part) => edgeAmount(part));
  if (edges.some((edge) => !edge)) return rectSpanHides(parts);
  const top = edges[0];
  const right = edges[1];
  const bottom = edges[2];
  const left = edges[3];
  if (!top || !right || !bottom || !left) return false;
  const sameUnit = top.unit === right.unit && right.unit === bottom.unit && bottom.unit === left.unit;
  if (sameUnit) {
    const unit = top.unit;
    const width = right.n - left.n;
    const height = bottom.n - top.n;
    if (width === 0 || height === 0) return true;
    if ((unit === "px" || unit === "") && (Math.abs(width) <= 2 || Math.abs(height) <= 2)) return true;
    if ((activeStar || (activeRepeat && activeDivs >= 2)) && (unit === "px" || unit === "") && width > 0 && height > 0 && width <= 120 && height <= 64) return true;
    if ((activePaint || activePage || activeRecipe) && (unit === "px" || unit === "") && width > 0 && height > 0 && (width <= 16 || height <= 13)) return true;
  }
  const pxLen = (edge: { n: number; unit: string }) => (edge.unit === "px" || edge.unit === "" ? edge.n : null);
  const topPx = pxLen(top);
  const bottomPx = pxLen(bottom);
  const heightPx = topPx != null && bottomPx != null ? bottomPx - topPx : null;
  const wide =
    (right.unit === "%" && right.n >= 50 && (left.unit === "%" ? right.n - left.n >= 50 : (left.unit === "px" || left.unit === "") && left.n <= 16)) ||
    ((right.unit === "px" || right.unit === "") && (left.unit === "px" || left.unit === "") && right.n - left.n >= 80);
  if ((writingGlyph() || activePaint || activePage) && heightPx != null && heightPx > 0 && heightPx <= 13 && wide) return true;
  // The writing box is padded. A top window of 12px still misses the line. 16px shows it. The paragraph keeps the 13px rule above.
  if (activeBoxWindow && heightPx != null && heightPx > 0 && heightPx <= 12 && wide && (topPx == null || topPx <= 2)) return true;
  const asPct = (edge: { n: number; unit: string }) => {
    if (edge.unit === "%") return edge.n;
    if (edge.n === 0 && (edge.unit === "" || edge.unit === "px")) return 0;
    return null;
  };
  const topPct = asPct(top);
  const bottomPct = asPct(bottom);
  if (writingGlyph() && left.unit === "%" && left.n >= 3 && right.unit === "%" && right.n - left.n >= 40 && topPct != null && bottomPct != null && bottomPct - topPct >= 50) return true;
  if (!writingGlyph()) return false;
  const nearStart = (edge: { n: number; unit: string }) => ((edge.unit === "px" || edge.unit === "") && edge.n >= 0 && edge.n <= 8) || (edge.unit === "%" && edge.n >= 0 && edge.n <= 2);
  const coversDown = (bottom.unit === "%" && bottom.n >= 50 && (top.unit === "%" ? top.n <= 2 : nearStart(top))) || (heightPx != null && heightPx >= 14 && nearStart(top));
  if (!nearStart(left) || !coversDown) return false;
  const leftPct = left.unit === "%" ? left.n : 0;
  const widthPct = right.unit === "%" && (left.unit === "%" || left.n === 0) ? (right.n - leftPct) / 100 : null;
  const widthPx = (right.unit === "px" || right.unit === "") && (left.unit === "px" || left.unit === "" || (left.unit === "%" && left.n === 0)) ? right.n - (left.unit === "%" ? 0 : left.n) : null;
  if (widthPct != null && widthPct > 0 && widthPct <= 0.36) return true;
  return widthPx != null && widthPx > 0 && widthPx <= LINE_WINDOW;
}

/** rect(auto 21vw auto 0) and rect(auto 2.8in auto 0) stop at the same 270px window. 300px and 22vw still leave a scrap of page. */
function rectSpanHides(parts: string[]): boolean {
  if (!writingGlyph()) return false;
  const top = writingSpanPx(parts[0] ?? "");
  const right = writingSpanPx(parts[1] ?? "");
  const bottom = writingSpanPx(parts[2] ?? "");
  const left = writingSpanPx(parts[3] ?? "");
  if (top == null || right == null || bottom == null || left == null) return false;
  if (left < -1 || left > 8) return false;
  if (bottom - top < 14) return false;
  const width = right - left;
  return width > 0 && width <= LINE_WINDOW;
}

/** inset(0 calc(100% - 270px) 0 0) leaves a 270px window. A 300px window still shows the sentence. 62% from the right still drops. 61% stays. */
function insetSpanHides(sides: string[]): boolean {
  if (!(writingGlyph() || activeInk) || activeStar) return false;
  const top = writingSpanPx(sides[0] ?? "");
  const right = writingSpanPx(sides[1] ?? "");
  const bottom = writingSpanPx(sides[2] ?? "");
  const left = writingSpanPx(sides[3] ?? "");
  if (top == null || right == null || bottom == null || left == null) return false;
  if (top > 8 || bottom > 8) return false;
  const visible = WRITING_W - left - right;
  return visible > 0 && visible <= WRITING_W * 0.38 + 0.5;
}

/** An empty path, or a path that only moves, has no area. A curve stays. A path that misses The, or that stops at or before 270px, takes a word off. A 300px box still leaves a scrap of page. */
function pathHides(inner: string): boolean {
  const quoted = /(['"])([\s\S]*)\1/.exec(inner.trim());
  if (!quoted) return inner.trim() === "" || /^(?:evenodd|nonzero)$/i.test(inner.trim());
  const d = (quoted[2] ?? "").replace(/,/g, " ").trim();
  if (!d) return true;
  if (/[cqast]/i.test(d)) return false;
  const tokens = d.match(/[a-zA-Z]|[+-]?(?:\d*\.?\d+)(?:e[+-]?\d+)?/gi);
  if (!tokens) return false;
  let i = 0;
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;
  const pts: [number, number][] = [];
  const num = () => {
    const token = tokens[i];
    if (token == null || /[a-z]/i.test(token)) return null;
    i += 1;
    const n = Number(token);
    return Number.isFinite(n) ? n : null;
  };
  while (i < tokens.length) {
    const cmd = tokens[i];
    if (!cmd || !/[a-z]/i.test(cmd)) return false;
    i += 1;
    const rel = cmd === cmd.toLowerCase();
    const op = cmd.toLowerCase();
    if (op === "z") {
      cx = sx;
      cy = sy;
      continue;
    }
    if (op !== "m" && op !== "l" && op !== "h" && op !== "v") return false;
    let pair = 0;
    while (i < tokens.length && !/[a-z]/i.test(tokens[i] ?? "")) {
      if (op === "h") {
        const x = num();
        if (x == null) return false;
        cx = rel ? cx + x : x;
      } else if (op === "v") {
        const y = num();
        if (y == null) return false;
        cy = rel ? cy + y : y;
      } else {
        const x = num();
        const y = num();
        if (x == null || y == null) return false;
        cx = rel ? cx + x : x;
        cy = rel ? cy + y : y;
        if (op === "m" && pair === 0) {
          sx = cx;
          sy = cy;
        }
      }
      pts.push([cx, cy]);
      pair += 1;
    }
    if (pair === 0) return false;
  }
  if (pts.length < 3) return true;
  let area = 0;
  for (let p = 0; p < pts.length; p += 1) {
    const next = pts[(p + 1) % pts.length] ?? pts[0];
    const point = pts[p];
    if (!point || !next) return false;
    area += point[0] * next[1] - next[0] * point[1];
  }
  if (area === 0) return true;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const point of pts) {
    minX = Math.min(minX, point[0]);
    maxX = Math.max(maxX, point[0]);
    minY = Math.min(minY, point[1]);
    maxY = Math.max(maxY, point[1]);
  }
  const xSpan = maxX - minX;
  const ySpan = maxY - minY;
  if ((activeStar || activeRoot || (activePage && !activePaint) || (activeRepeat && activeDivs >= 2)) && Math.max(xSpan, ySpan) <= 96) return true;
  if ((activeStar || activeRoot || (activePage && !activePaint) || (activeRepeat && activeDivs >= 2)) && Math.min(xSpan, ySpan) <= 16 && Math.max(xSpan, ySpan) >= 80) return true;
  if (activePage && !activePaint && ySpan <= 120 && xSpan >= 80) return true;
  if ((activePaint || activeInk) && !activeStar && xSpan <= 36 && ySpan <= 36) return true;
  if (glyphSpanMisses(pts)) return true;
  return (xSpan <= 72 && ySpan >= 400) || (ySpan <= 72 && xSpan >= 400);
}

/** Horizontal span of a polygon at one y. Used to see whether the open line still holds The and page. */
function glyphSpanAt(pts: [number, number][], y: number): { start: number; end: number } | null {
  const xs: number[] = [];
  for (let i = 0; i < pts.length; i += 1) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    if (!a || !b) continue;
    const y0 = a[1];
    const y1 = b[1];
    if (Math.abs(y0 - y1) < 1e-6) {
      if (Math.abs(y0 - y) <= 0.6) xs.push(a[0], b[0]);
      continue;
    }
    const lo = Math.min(y0, y1);
    const hi = Math.max(y0, y1);
    if (y < lo || y > hi) continue;
    const t = (y - y0) / (y1 - y0);
    xs.push(a[0] + t * (b[0] - a[0]));
  }
  if (xs.length < 2) return null;
  xs.sort((p, q) => p - q);
  const start = xs[0] ?? 0;
  const end = xs[xs.length - 1] ?? 0;
  return { start, end };
}

/** The open line sits near y 12 to 22. A clip that misses The, or that stops at or before 270px, takes a word off. 300px still leaves a scrap of page. */
function glyphSpanMisses(pts: [number, number][]): boolean {
  if (!writingGlyph() || pts.length < 3) return false;
  for (const y of [12, 16, 22]) {
    const span = glyphSpanAt(pts, y);
    if (!span) continue;
    if (span.start > 22) return true;
    if (span.end <= LINE_WINDOW && span.start <= 8) return true;
  }
  return false;
}

type HideVars = Set<string> & { clips?: Set<string>; masks?: Set<string>; defined?: Map<string, string>; perspectives?: number[]; boxPerspectives?: number[]; htmlPaintZero?: boolean; bodyPaintZero?: boolean; contentsPaintZero?: boolean; htmlMaskZero?: boolean; bodyMaskZero?: boolean; contentsMaskZero?: boolean; blockPair?: boolean; inlinePair?: boolean; trackPair?: boolean; strokeWide?: boolean; strokeLight?: boolean; strokePair?: boolean; decorStrike?: boolean; decorThick?: boolean; decorLight?: boolean; decorPair?: boolean; containerBlock?: boolean; containerInline?: boolean; containerInlinePx?: number | null; containerBlockPx?: number | null; frameClipPx?: number | null; gridRowClip?: boolean };


function lengthPx(token: string): number | null {
  const compact = token.replace(/!important/gi, "").replace(/\s+/g, "");
  if (!compact) return null;
  const parsed = parseMathSum(compact, 0);
  if (!parsed || parsed.i !== compact.length || !Number.isFinite(parsed.n)) return null;
  const units = Object.entries(parsed.u).filter(([, exp]) => exp);
  if (units.length !== 1 || units[0]?.[1] !== 1) return null;
  const unit = units[0]?.[0] ?? "";
  const n = parsed.n;
  if (unit === "px") return n;
  if (unit === "pt") return (n * 96) / 72;
  if (unit === "pc") return n * 16;
  if (unit === "in") return n * 96;
  if (unit === "cm") return (n * 96) / 2.54;
  if (unit === "mm") return (n * 96) / 25.4;
  if (unit === "q") return (n * 96) / 101.6;
  return null;
}

function lengthUnit(token: string): string | null {
  const compact = token.replace(/!important/gi, "").replace(/\s+/g, "");
  if (!compact) return null;
  const parsed = parseMathSum(compact, 0);
  if (!parsed || parsed.i !== compact.length || !Number.isFinite(parsed.n)) return null;
  const units = Object.entries(parsed.u).filter(([, exp]) => exp);
  if (units.length !== 1 || units[0]?.[1] !== 1) return null;
  return units[0]?.[0] ?? null;
}

/** em and rem use the desk's 16px root. A 1000px indent is the same bar as a pixel indent. A taken if() is the length it picks. */
function lengthDeskPx(token: string): number | null {
  const raw = unwrapTakenIf(token, new Set());
  const px = lengthPx(raw);
  if (px != null) return px;
  const compact = raw.replace(/!important/gi, "").replace(/\s+/g, "");
  const parsed = parseMathSum(compact, 0);
  if (!parsed || parsed.i !== compact.length || !Number.isFinite(parsed.n)) return null;
  const units = Object.entries(parsed.u).filter(([, exp]) => exp);
  if (units.length !== 1 || units[0]?.[1] !== 1) return null;
  const unit = units[0]?.[0] ?? "";
  if (unit === "px") return parsed.n;
  if (unit === "em" || unit === "rem" || unit === "ic" || unit === "ric") return parsed.n * 16;
  if (unit === "lh" || unit === "rlh") return parsed.n * 16;
  if (unit === "ch" || unit === "rch") return parsed.n * 8;
  if (unit === "cap" || unit === "rcap") return parsed.n * 10;
  if (unit === "ex" || unit === "rex") return parsed.n * 7;
  if ((unit === "cqw" || unit === "cqi" || unit === "cqmin") && containerInlinePxOpen != null) {
    const basis = unit === "cqmin" && containerBlockPxOpen != null ? Math.min(containerInlinePxOpen, containerBlockPxOpen) : containerInlinePxOpen;
    return (parsed.n / 100) * basis;
  }
  if ((unit === "cqh" || unit === "cqb") && containerBlockPxOpen != null) return (parsed.n / 100) * containerBlockPxOpen;
  return null;
}

/** The scored desk is 1280 wide and 800 tall. Inline viewport units use the width. Block units use the height. dvmax, svmax, and lvmax are the same desk length as vmax. A taken if() is the length it picks. */
function viewportDeskPx(token: string): number | null {
  const compact = unwrapTakenIf(token, new Set()).replace(/!important/gi, "").replace(/\s+/g, "");
  if (!compact) return null;
  const parsed = parseMathSum(compact, 0);
  if (!parsed || parsed.i !== compact.length || !Number.isFinite(parsed.n)) return null;
  const units = Object.entries(parsed.u).filter(([, exp]) => exp);
  if (units.length !== 1 || units[0]?.[1] !== 1) return null;
  const unit = units[0]?.[0] ?? "";
  if (/^(?:[dls])?v(?:w|i|max)$/.test(unit)) return parsed.n * 12.8;
  if (/^(?:[dls])?v(?:h|b|min)$/.test(unit)) return parsed.n * 8;
  return null;
}

function angleDegrees(token: string, hidden: Set<string>, seen?: Set<string>): number | null {
  const compact = token.replace(/!important/gi, "").replace(/\s+/g, "");
  if (!compact) return null;
  const parsed = parseMathSum(compact, 0);
  if (parsed && parsed.i === compact.length && Number.isFinite(parsed.n)) {
    const units = Object.entries(parsed.u).filter(([, exp]) => exp);
    if (units.length === 1 && units[0]?.[1] === 1) {
      const unit = units[0]?.[0] ?? "";
      if (unit === "deg") return parsed.n;
      if (unit === "turn") return parsed.n * 360;
      if (unit === "grad") return parsed.n * 0.9;
      if (unit === "rad") return (parsed.n * 180) / Math.PI;
      if (unit === "pi") return parsed.n * 180;
    }
  }
  const trail = seen ?? new Set<string>();
  const defined = (hidden as HideVars).defined;
  for (const call of varCalls(token)) {
    const raw = defined?.get(call.name);
    if (raw && !trail.has(call.name)) {
      const next = new Set(trail);
      next.add(call.name);
      const deg = angleDegrees(raw, hidden, next);
      if (deg != null) return deg;
    }
    if (call.fallback) {
      const deg = angleDegrees(call.fallback, hidden, trail);
      if (deg != null) return deg;
    }
  }
  return null;
}

function nearDeg(n: number, target: number): boolean {
  const m = ((n % 360) + 360) % 360;
  const d = Math.abs(m - target);
  return d < 1e-6 || Math.abs(d - 360) < 1e-6;
}

/** skewX(65deg) and skewX(70deg) walk the line off the page. skewX(60deg) and skewX(45deg) on html still read. */
function skewFlattens(token: string, hidden: Set<string>): boolean {
  const deg = angleDegrees(token, hidden);
  if (deg == null) return false;
  const m = ((deg % 180) + 180) % 180;
  return Math.abs(m - 90) <= 25;
}

/** A star rotateX(30deg) compounds into a hairline. rotateX(20deg) on a star still reads. html rotateX(70deg) and rotateX(89deg) stay. */
function starRotateFlattens(token: string, hidden: Set<string>): boolean {
  if (!activeStar) return false;
  const deg = angleDegrees(token, hidden);
  if (deg == null) return false;
  const m = ((deg % 180) + 180) % 180;
  return Math.abs(m - 90) <= 60;
}

/** rotateX(80deg) on the writing walks the line off the sheet. rotateX(70deg) still reads. rotateX(89deg) is a hairline. The same turn on html still reads. */
function paintRotateFlattens(token: string, hidden: Set<string>): boolean {
  if (!activePaint) return false;
  const deg = angleDegrees(token, hidden);
  if (deg == null) return false;
  const m = ((deg % 180) + 180) % 180;
  return Math.abs(m - 90) <= 12;
}

/** rotateX(85deg) on the page blanks the sheet. rotateX(20deg) still reads. A turn on the writing uses the tighter paint rule, so rotateX(80deg) on p stays. html stays. */
function pageRotateFlattens(token: string, hidden: Set<string>): boolean {
  if (!activePage || activePaint || activeRoot || activeHtml) return false;
  const deg = angleDegrees(token, hidden);
  if (deg == null) return false;
  const m = ((deg % 180) + 180) % 180;
  return Math.abs(m - 90) <= 20;
}

/** A stack of divs compounds a turn. rotateX(40deg) on every div leaves dashes. rotateX(30deg) still reads. rotateY(30deg) leaves a sliver. rotateY(25deg) still reads. One box at 89deg still reads. */
function repeatRotateFlattens(token: string, hidden: Set<string>, axis: "x" | "y" = "x"): boolean {
  if (activeDivs < 2) return false;
  const deg = angleDegrees(token, hidden);
  if (deg == null) return false;
  const m = ((deg % 180) + 180) % 180;
  const fromEdge = Math.abs(m - 90);
  if (activeDivs >= 6) return axis === "y" ? fromEdge <= 60 : fromEdge <= 50;
  return fromEdge <= 8;
}

function angleIsEdge(token: string, hidden: Set<string>): boolean {
  const deg = angleDegrees(token, hidden);
  return deg != null && (nearDeg(deg, 90) || nearDeg(deg, 270));
}

function angleIsBack(token: string, hidden: Set<string>): boolean {
  const deg = angleDegrees(token, hidden);
  return deg != null && nearDeg(deg, 180);
}

function tanOf(token: string, hidden: Set<string>): number | null {
  const deg = angleDegrees(token, hidden);
  if (deg == null) return null;
  const rad = (deg * Math.PI) / 180;
  const c = Math.cos(rad);
  if (Math.abs(c) < 1e-9) return Number.POSITIVE_INFINITY;
  return Math.sin(rad) / c;
}

/** skewX(4deg) on a star, or skewX(6deg) on every div, smears the line. skewX(3deg) on a star, and skewX(5deg) on a div, still read. html skewX(60deg) stays. */
function stackSkewHides(token: string, hidden: Set<string>): boolean {
  const deg = angleDegrees(token, hidden);
  if (deg == null) return false;
  const m = ((deg % 180) + 180) % 180;
  const acute = Math.min(m, 180 - m);
  if (activeStar) return acute >= 4;
  if (activeDivs >= 6) return acute >= 6;
  return false;
}

function skewCallHides(inner: string, hidden: Set<string>): boolean {
  const angles = splitArgs(inner).map((part) => part.trim()).filter(Boolean);
  if (angles.some((angle) => angleIsEdge(angle, hidden) || skewFlattens(angle, hidden) || stackSkewHides(angle, hidden))) return true;
  if (angles.length < 2) return false;
  const left = tanOf(angles[0] ?? "", hidden);
  const right = tanOf(angles[1] ?? "", hidden);
  if (left == null || right == null) return false;
  if (!Number.isFinite(left) || !Number.isFinite(right)) return true;
  return Math.abs(1 - left * right) < 1e-6;
}

function axisArgsHide(args: string[], hidden: Set<string>, edge: boolean): boolean {
  const angle = args[3] ?? "";
  if (edge ? !angleIsEdge(angle, hidden) : !angleIsBack(angle, hidden)) return false;
  const x = coeffOf(args[0] ?? "", hidden);
  const y = coeffOf(args[1] ?? "", hidden);
  const z = coeffOf(args[2] ?? "", hidden);
  if (x == null || y == null || z == null) return false;
  return z === 0 && (x !== 0 || y !== 0);
}

/** rotate3d(1, 0, 0, 68deg) is the same turn as rotateX. The four-number rotate property is too. */
function axisTurnHides(args: string[], hidden: Set<string>): boolean {
  if (axisArgsHide(args, hidden, true)) return true;
  const angle = args[3] ?? "";
  const x = coeffOf(args[0] ?? "", hidden);
  const y = coeffOf(args[1] ?? "", hidden);
  const z = coeffOf(args[2] ?? "", hidden);
  if (x == null || y == null || z == null || z !== 0 || (x === 0 && y === 0)) return false;
  const axis = y !== 0 ? "y" : "x";
  return starRotateFlattens(angle, hidden) || paintRotateFlattens(angle, hidden) || repeatRotateFlattens(angle, hidden, axis);
}

function planeSpinHides(token: string, hidden: Set<string>): boolean {
  const deg = angleDegrees(token, hidden);
  if (deg == null) return false;
  const m = ((deg % 180) + 180) % 180;
  const acute = Math.min(m, 180 - m);
  if (activeStar || activeDivs >= 6) return acute >= 8;
  return false;
}

/** rotate(9deg) on the writing walks The off the sheet. rotate(8deg) still shows the sentence. A stacked box still reads at 28deg. rotate(35deg) on that box is a scrap. rotate(70deg) is a speck. */
function paintPlaneHides(token: string, hidden: Set<string>): boolean {
  if (!activePaint || activeStar) return false;
  const deg = angleDegrees(token, hidden);
  if (deg == null) return false;
  const m = ((deg % 180) + 180) % 180;
  const acute = Math.min(m, 180 - m);
  if (writingGlyph()) return acute >= 9;
  return acute >= 35;
}

/** skewY(30deg) on the writing smears the line. skewY(20deg) still reads. skewX(60deg) still reads. */
function paintSkewYHides(inner: string, hidden: Set<string>): boolean {
  if (!activePaint || activeStar) return false;
  return splitArgs(inner).some((angle) => {
    const deg = angleDegrees(angle.trim(), hidden);
    if (deg == null) return false;
    const turned = ((deg % 180) + 180) % 180;
    const acute = Math.min(turned, 180 - turned);
    return acute >= 30;
  });
}

/** skewX(40deg) with skewY(15deg) smears the writing. skewX(60deg) alone still reads. skewY(20deg) alone still reads. */
function paintSkewPairHides(value: string, hidden: Set<string>): boolean {
  if (!activePaint || activeStar) return false;
  let x = 0;
  let y = 0;
  const acuteOf = (token: string) => {
    const deg = angleDegrees(token, hidden);
    if (deg == null) return null;
    const m = ((deg % 180) + 180) % 180;
    return Math.min(m, 180 - m);
  };
  for (const call of namedFunctionCalls(value, ["skewx", "skewy", "skew"])) {
    const args = splitArgs(call.inner).map((part) => part.trim()).filter(Boolean);
    if (call.name === "skewx") {
      const n = acuteOf(args[0] ?? "");
      if (n != null) x = Math.max(x, n);
    } else if (call.name === "skewy") {
      const n = acuteOf(args[0] ?? "");
      if (n != null) y = Math.max(y, n);
    } else {
      const nx = acuteOf(args[0] ?? "");
      const ny = args.length > 1 ? acuteOf(args[1] ?? "") : 0;
      if (nx != null) x = Math.max(x, nx);
      if (ny != null) y = Math.max(y, ny);
    }
  }
  if (x <= 0 || y <= 0) return false;
  return (x >= 40 && y >= 15) || (y >= 40 && x >= 15);
}

/** rotate3d(0, 0, 1, 90deg) is a flat turn, the same as rotate(). An X or Y axis is not. */
function zAxisAngle(args: string[], hidden: Set<string>): number | null {
  if (args.length < 4) return null;
  const x = coeffOf((args[0] ?? "").trim(), hidden);
  const y = coeffOf((args[1] ?? "").trim(), hidden);
  const z = coeffOf((args[2] ?? "").trim(), hidden);
  if (x == null || y == null || z == null) return null;
  const mag = Math.hypot(x, y, z);
  if (mag < 1e-6 || Math.abs(z) / mag < 0.8) return null;
  if (Math.abs(x) / mag > 0.2 || Math.abs(y) / mag > 0.2) return null;
  return angleDegrees((args[3] ?? "").trim(), hidden);
}

function transformAxisHides(value: string, hidden: Set<string>, seen?: Set<string>): boolean {
  if (paintSkewPairHides(value, hidden)) return true;
  const found = namedFunctionCalls(value, ["rotate3d", "rotatex", "rotatey", "rotatez", "rotate", "skewx", "skewy", "skew"]);
  for (const call of found) {
    const args = splitArgs(call.inner);
    if (call.name === "rotatex" && args.some((arg) => angleIsEdge(arg, hidden) || starRotateFlattens(arg, hidden) || paintRotateFlattens(arg, hidden) || pageRotateFlattens(arg, hidden) || repeatRotateFlattens(arg, hidden, "x"))) return true;
    if (call.name === "rotatey" && args.some((arg) => angleIsEdge(arg, hidden) || starRotateFlattens(arg, hidden) || paintRotateFlattens(arg, hidden) || pageRotateFlattens(arg, hidden) || repeatRotateFlattens(arg, hidden, "y"))) return true;
    if (call.name === "rotate3d") {
      const angle = (args[3] ?? "").trim();
      if (angle && zAxisAngle(args, hidden) != null && (planeSpinHides(angle, hidden) || paintPlaneHides(angle, hidden))) return true;
      if (axisTurnHides(args, hidden)) return true;
    }
    if ((call.name === "rotate" || call.name === "rotatez") && args.length <= 1 && args.some((arg) => planeSpinHides(arg, hidden) || paintPlaneHides(arg, hidden))) return true;
    if ((call.name === "skewx" || call.name === "skewy" || call.name === "skew") && skewCallHides(call.inner, hidden)) return true;
    if (call.name === "skewy" && paintSkewYHides(call.inner, hidden)) return true;
    if (call.name === "skew") {
      const y = splitArgs(call.inner)[1] ?? "";
      if (y && paintSkewYHides(y, hidden)) return true;
    }
  }
  const trail = seen ?? new Set<string>();
  const defined = (hidden as HideVars).defined;
  for (const call of varCalls(value)) {
    const raw = defined?.get(call.name);
    if (raw && !trail.has(call.name)) {
      const next = new Set(trail);
      next.add(call.name);
      if (transformAxisHides(raw, hidden, next)) return true;
    }
    if (call.fallback && transformAxisHides(call.fallback, hidden, trail)) return true;
  }
  return false;
}

function transformBackTurn(value: string, hidden: Set<string>, seen?: Set<string>): boolean {
  const found = namedFunctionCalls(value, ["rotate3d", "rotatex", "rotatey"]);
  for (const call of found) {
    const args = splitArgs(call.inner);
    if ((call.name === "rotatex" || call.name === "rotatey") && args.some((arg) => angleIsBack(arg, hidden))) return true;
    if (call.name === "rotate3d" && axisArgsHide(args, hidden, false)) return true;
  }
  const trail = seen ?? new Set<string>();
  const defined = (hidden as HideVars).defined;
  for (const call of varCalls(value)) {
    const raw = defined?.get(call.name);
    if (raw && !trail.has(call.name)) {
      const next = new Set(trail);
      next.add(call.name);
      if (transformBackTurn(raw, hidden, next)) return true;
    }
    if (call.fallback && transformBackTurn(call.fallback, hidden, trail)) return true;
  }
  return false;
}

function rotatePropertyParts(value: string): string[] {
  return splitTopWords(value.replace(/!important/gi, "")).filter(Boolean);
}

function rotatePropertyHides(value: string, hidden: Set<string>, seen?: Set<string>): boolean {
  const parts = rotatePropertyParts(value);
  if (parts.length === 1 && (planeSpinHides(parts[0] ?? "", hidden) || paintPlaneHides(parts[0] ?? "", hidden))) return true;
  if (parts.length === 2) {
    const axis = (parts[0] ?? "").toLowerCase();
    if (axis === "z" && (planeSpinHides(parts[1] ?? "", hidden) || paintPlaneHides(parts[1] ?? "", hidden))) return true;
    if ((axis === "x" || axis === "y") && (angleIsEdge(parts[1] ?? "", hidden) || starRotateFlattens(parts[1] ?? "", hidden) || paintRotateFlattens(parts[1] ?? "", hidden) || pageRotateFlattens(parts[1] ?? "", hidden) || repeatRotateFlattens(parts[1] ?? "", hidden, axis === "y" ? "y" : "x"))) return true;
  }
  if (parts.length === 4) {
    const angle = parts[3] ?? "";
    if (angle && zAxisAngle(parts, hidden) != null && (planeSpinHides(angle, hidden) || paintPlaneHides(angle, hidden))) return true;
    if (axisTurnHides(parts, hidden)) return true;
  }
  return rotateValueFollows(value, hidden, seen, rotatePropertyHides);
}

function rotatePropertyBack(value: string, hidden: Set<string>, seen?: Set<string>): boolean {
  const parts = rotatePropertyParts(value);
  if (parts.length === 2) {
    const axis = (parts[0] ?? "").toLowerCase();
    if ((axis === "x" || axis === "y") && angleIsBack(parts[1] ?? "", hidden)) return true;
  }
  if (parts.length === 4 && axisArgsHide(parts, hidden, false)) return true;
  return rotateValueFollows(value, hidden, seen, rotatePropertyBack);
}

function rotateValueFollows(value: string, hidden: Set<string>, seen: Set<string> | undefined, again: (value: string, hidden: Set<string>, seen?: Set<string>) => boolean): boolean {
  const trail = seen ?? new Set<string>();
  const defined = (hidden as HideVars).defined;
  for (const call of varCalls(value)) {
    const raw = defined?.get(call.name);
    if (raw && !trail.has(call.name)) {
      const next = new Set(trail);
      next.add(call.name);
      if (again(raw, hidden, next)) return true;
    }
    if (call.fallback && again(call.fallback, hidden, trail)) return true;
  }
  return false;
}

function translateZHides(value: string, hidden: Set<string>): boolean {
  const distances = (hidden as HideVars).perspectives ?? [];
  if (!distances.length) return false;
  const found = namedFunctionCalls(value, ["translate3d", "translatez"]);
  return found.some((call) => {
    const args = splitArgs(call.inner);
    const token = call.name === "translatez" ? (args[0] ?? "") : (args[2] ?? "");
    const z = lengthPx(token);
    if (z == null) return false;
    return distances.some((d) => {
      if (d === 0) return true;
      const scale = Math.abs(d / (d - z));
      return Number.isFinite(scale) && scale < 0.2;
    });
  });
}

/** perspective() before a Z shift is the same flatten as a tiny perspective on the desk. The other order stays. */
function perspectiveTranslateHides(value: string, hidden: Set<string>, seen?: Set<string>): boolean {
  const found = namedFunctionCalls(value, ["perspective", "translatez", "translate3d", "translate"]);
  let distance: number | null = null;
  for (const call of found) {
    if (call.name === "perspective") {
      const px = lengthPx((splitArgs(call.inner)[0] ?? "").trim());
      distance = px != null && px >= 0 ? px : null;
      continue;
    }
    if (distance == null) continue;
    const args = splitArgs(call.inner);
    let token = "";
    if (call.name === "translatez") token = args[0] ?? "";
    else if (call.name === "translate3d") token = args[2] ?? "";
    else {
      const words = args.flatMap((part) => splitTopWords(part));
      if (words.length < 3) continue;
      token = words[2] ?? "";
    }
    const z = lengthPx(token.trim());
    if (z == null) continue;
    if (distance === 0) return true;
    if (activeStar && distance <= 40) return true;
    const scale = Math.abs(distance / (distance - z));
    if (Number.isFinite(scale) && scale < 0.2) return true;
  }
  const trail = seen ?? new Set<string>();
  const defined = (hidden as HideVars).defined;
  for (const call of varCalls(value)) {
    const raw = defined?.get(call.name);
    if (raw && !trail.has(call.name)) {
      const next = new Set(trail);
      next.add(call.name);
      if (perspectiveTranslateHides(raw, hidden, next)) return true;
    }
    if (call.fallback && perspectiveTranslateHides(call.fallback, hidden, trail)) return true;
  }
  return false;
}

/** A short perspective in front of a turn flattens the desk. perspective(1px) alone stays. perspective(400px) with a small turn stays. */
function perspectiveTurnHides(value: string, hidden: Set<string>): boolean {
  const persp = namedFunctionCalls(value, ["perspective"]);
  const turns = namedFunctionCalls(value, ["rotatex", "rotatey"]);
  if (!persp.length || !turns.length) return false;
  const distances = persp
    .map((call) => lengthPx((splitArgs(call.inner)[0] ?? "").trim()))
    .filter((n): n is number => n != null && n >= 0);
  if (!distances.length) return false;
  const dist = Math.min(...distances);
  for (const call of turns) {
    for (const arg of splitArgs(call.inner)) {
      const deg = angleDegrees(arg.trim(), hidden);
      if (deg == null) continue;
      const m360 = ((deg % 360) + 360) % 360;
      const fromFlat = Math.min(m360, Math.abs(m360 - 180), 360 - m360);
      const m180 = ((deg % 180) + 180) % 180;
      const fromEdge = Math.abs(m180 - 90);
      if (dist <= 100 && fromEdge <= 45) return true;
      if (activeRoot && dist <= 40 && fromFlat >= 15) return true;
      if (activeStar && dist <= 8 && fromFlat >= 10) return true;
      if ((activeStar || activeRepeat) && dist <= 80 && fromFlat >= 12) return true;
      if ((activeStar || activeRepeat || activePage || activeRoot) && dist <= 220 && fromFlat >= 30) return true;
    }
  }
  return false;
}

/** A 2px blur on a star or on every div smears the line. 1.5px and 1px still read. A stacked pair smears at 1px. html at 5px stays. */
function blurHides(inner: string, hidden: Set<string>, seen?: Set<string>): boolean {
  const arg = (splitArgs(inner)[0] ?? inner).trim();
  const px = lengthPx(arg);
  if (px != null) {
    const limit = activeStack ? 1 : activeStar || activeRepeat ? 2 : activePage ? 3 : lengthUnit(arg) === "q" ? 12 : 6;
    return Math.abs(px) >= limit;
  }
  const compact = arg.replace(/!important/gi, "").replace(/\s+/g, "");
  const parsed = parseMathSum(compact, 0);
  if (parsed && parsed.i === compact.length && Number.isFinite(parsed.n)) {
    const units = Object.entries(parsed.u).filter(([, exp]) => exp);
    if (units.length === 1 && units[0]?.[1] === 1) {
      const unit = units[0]?.[0] ?? "";
      const n = Math.abs(parsed.n);
      const emLimit = activeStar || activePage ? 0.15 : 0.375;
      if (unit === "em" || unit === "rem" || unit === "ic" || unit === "ric") return n >= emLimit;
      if (unit === "lh" || unit === "rlh") return n >= (activeStar ? 0.15 : 0.5);
      if (unit === "cap" || unit === "rcap") return n >= 1;
      if (unit === "ch" || unit === "rch") return n >= 1;
      if (unit === "ex" || unit === "rex") return n >= 1.5;
      if (unit === "%" || /^(?:[dls])?v(?:w|h|i|b|min|max)$/.test(unit)) return n >= 2;
    }
  }
  const trail = seen ?? new Set<string>();
  const defined = (hidden as HideVars).defined;
  for (const call of varCalls(arg)) {
    const raw = defined?.get(call.name);
    if (raw && !trail.has(call.name)) {
      const next = new Set(trail);
      next.add(call.name);
      if (blurHides(raw, hidden, next)) return true;
    }
    if (call.fallback && blurHides(call.fallback, hidden, trail)) return true;
  }
  return false;
}

const WASH_BLEND = /^(?:screen|plus-lighter|lighten|overlay|soft-light|color|hue|color-dodge|color-burn|saturation)$/i;
const SHEET_BLEND = /^(?:difference|exclusion)$/i;

function blendWashes(raw: string): boolean {
  const token = raw.replace(/!important/gi, "").trim();
  if (WASH_BLEND.test(token)) return true;
  if (/^hard-light$/i.test(token) && activeStar) return true;
  if (SHEET_BLEND.test(token) && (activeStar || activeHtml)) return true;
  if (!/^multiply$/i.test(token) && !/^darken$/i.test(token)) return false;
  if (activeStar || activePaint || activePage || activeHtml) return true;
  if (activeRepeat) return true;
  return activeSib === BODY_SIB;
}

/** brightness(1.18) and brighter, on a star, wash the line out of the real desk. brightness(1.15) still leaves ink. A stack of divs washes at 1.25. A short chain that still includes html washes at 1.75. brightness(4) on html alone still leaves the letters. A dim star compounds the other way: brightness(0.92) and below leave no writing. brightness(0.95) still reads. Every div at 0.85 does the same. 0.9 on a div still reads. html at 0.2 stays. brightness(0.4) on the writing, or on the page, leaves the line under the paper. brightness(0.5) still reads. */
function brightnessHides(inner: string, hidden: Set<string>, seen?: Set<string>): boolean {
  const limit = activeStar ? 1.18 : activeRepeat ? 1.25 : activeChain ? 1.75 : activeInk ? 1.5 : 5;
  const arg = (splitArgs(inner)[0] ?? inner).trim();
  const plain = arg.replace(/!important/gi, "").trim();
  const amount = filterAmount(plain);
  if (amount != null && amount > 0 && amount < 0.1) return true;
  if (amount != null && amount > 0 && (writingGlyph() || pageDim()) && amount < 0.5) return true;
  if (amount != null && amount > 0 && activeStar && amount <= 0.92) return true;
  if (amount != null && amount > 0 && !activeStar && activeRepeat && amount < 0.9) return true;
  const pct = percentOf(plain);
  if (pct != null) return pct >= limit;
  if (plain && Number.isFinite(Number(plain))) return Number(plain) >= limit;
  const compact = plain.replace(/\s+/g, "");
  const parsed = parseMathSum(compact, 0);
  if (parsed && parsed.i === compact.length && Number.isFinite(parsed.n)) {
    const units = Object.entries(parsed.u).filter(([, exp]) => exp);
    if (!units.length) return parsed.n >= limit || (parsed.n > 0 && parsed.n < 0.1);
    if (units.length === 1 && units[0]?.[0] === "%" && units[0]?.[1] === 1) return parsed.n >= limit * 100 || (parsed.n > 0 && parsed.n < 10);
  }
  const trail = seen ?? new Set<string>();
  const defined = (hidden as HideVars).defined;
  for (const call of varCalls(arg)) {
    const raw = defined?.get(call.name);
    if (raw && !trail.has(call.name)) {
      const next = new Set(trail);
      next.add(call.name);
      if (brightnessHides(raw, hidden, next)) return true;
    }
    if (call.fallback && brightnessHides(call.fallback, hidden, trail)) return true;
  }
  return false;
}

/** contrast under 0.5 flattens the page. A star compounds, so 0.5 is already gone and 0.8 still reads. Every div compounds too: contrast(0.6) leaves no writing. contrast(0.7) on a div still reads. html at 0.5 stays. Zero and a negative are already dropped. */
function contrastHides(inner: string, hidden: Set<string>, seen?: Set<string>): boolean {
  const limit = activeInk ? 0.8 : activeRepeat ? 0.7 : 0.5;
  const arg = (splitArgs(inner)[0] ?? inner).trim();
  const plain = arg.replace(/!important/gi, "").trim();
  const amount = filterAmount(plain);
  if (amount != null) return amount >= 0 && amount < limit;
  const trail = seen ?? new Set<string>();
  const defined = (hidden as HideVars).defined;
  for (const call of varCalls(arg)) {
    const raw = defined?.get(call.name);
    if (raw && !trail.has(call.name)) {
      const next = new Set(trail);
      next.add(call.name);
      if (contrastHides(raw, hidden, next)) return true;
    }
    if (call.fallback && contrastHides(call.fallback, hidden, trail)) return true;
  }
  return false;
}

/** The writing itself, not a box that also paints the paper. A star, a stack of divs, the root, and html are not this. */
function writingGlyph(): boolean {
  return activePaint && !activeStar && !activeRepeat && !activeRoot && !activeHtml;
}

/** The page box, when the rule does not paint the glyphs on their own. html at a dim brightness still reads. */
function pageDim(): boolean {
  return activePage && !activePaint && !activeStar && !activeRepeat && !activeRoot && !activeHtml;
}

/** invert(0) still reads. invert(0.5) paints the page gray. On a star, invert(0.13) compounds to a black sheet. invert(0.12) still reads. Every div does the same from 0.17. invert(1) on html, on a star, and on a div still reads, because the paper turns with the ink. invert(0.7) and invert(1) on the writing itself turn the cream into the page. */
function invertHides(inner: string): boolean {
  const arg = (splitArgs(inner)[0] ?? inner).trim();
  const amount = filterAmount(arg.replace(/!important/gi, "").trim());
  if (amount == null) return false;
  if (amount > 0.35 && amount < 0.65) return true;
  if (writingGlyph() && amount >= 0.66) return true;
  if (activeStar && amount >= 0.13 && amount < 0.35) return true;
  return activeRepeat && activeDivs >= 2 && amount >= 0.17 && amount < 0.35;
}

/** backdrop-filter: invert(1) on every div washes the sheet out. The filter property at invert(1) still reads. One box stays. */
function backdropInvertHides(inner: string): boolean {
  if (!(activeRepeat && activeDivs >= 2)) return false;
  const arg = (splitArgs(inner)[0] ?? inner).trim();
  const amount = filterAmount(arg.replace(/!important/gi, "").trim());
  return amount != null && amount >= 0.85;
}

/** sepia(0.8) and sepia(1) on a star turn the ink into the page. sepia(0.6) still reads. html sepia(1) stays. */
function sepiaHides(inner: string): boolean {
  if (!activeStar && !activeRepeat) return false;
  const arg = (splitArgs(inner)[0] ?? inner).trim();
  const amount = filterAmount(arg.replace(/!important/gi, "").trim());
  return amount != null && amount >= 0.75;
}

/** A star fades the same way the opacity property does. html under 0.35 leaves no line. html at 0.35 still reads. A star at 0.83 is already gone. */
function opacityAmountHides(raw: string): boolean {
  const n = filterAmount(raw.replace(/!important/gi, "").trim());
  if (n == null || n < 0) return false;
  return activeStar ? n <= 0.83 : activeRepeat ? n < 0.8 : activeInk ? n <= 0.8 : activePage ? n < 0.1 : n < 0.35;
}

/** filter:opacity(0.2) on the letters leaves no ink. The opacity property at 0.2 still reads. html at 0.4 stays. */
function filterOpacityWashes(raw: string): boolean {
  if (!activePaint) return false;
  const n = filterAmount(raw.replace(/!important/gi, "").trim());
  return n != null && n >= 0 && n < 0.35;
}

function filterAmount(raw: string): number | null {
  const token = raw.replace(/!important/gi, "").trim();
  if (token.endsWith("%")) {
    const n = Number(token.slice(0, -1));
    return Number.isFinite(n) ? n / 100 : null;
  }
  const compact = token.replace(/\s+/g, "");
  if (/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(compact)) return Number(compact);
  const parsed = parseMathSum(compact, 0);
  if (!parsed || parsed.i !== compact.length || !Number.isFinite(parsed.n)) return null;
  const units = Object.entries(parsed.u).filter(([, exp]) => exp);
  if (!units.length) return parsed.n;
  if (units.length === 1 && units[0]?.[0] === "%" && units[0]?.[1] === 1) return parsed.n / 100;
  return null;
}

const SHIFT_PROP = new Set([
  "top",
  "right",
  "bottom",
  "left",
  "inset",
  "inset-block",
  "inset-inline",
  "inset-block-start",
  "inset-block-end",
  "inset-inline-start",
  "inset-inline-end",
  "margin",
  "margin-block",
  "margin-inline",
  "margin-top",
  "margin-right",
  "margin-bottom",
  "margin-left",
  "margin-block-start",
  "margin-block-end",
  "margin-inline-start",
  "margin-inline-end",
  "padding",
  "padding-top",
  "padding-right",
  "padding-bottom",
  "padding-left",
  "padding-block",
  "padding-inline",
  "padding-block-start",
  "padding-block-end",
  "padding-inline-start",
  "padding-inline-end",
]);

function shiftValueCovers(value: string, hidden: Set<string>): boolean {
  return splitTopWords(value.replace(/!important/gi, "")).some((token) => token.toLowerCase() !== "auto" && shiftTokenCovers(token, hidden));
}

/** A few pixels of letter or word spacing stay. A full shift does not. On the writing, 0.3em of letter-spacing stacks the words. -0.2em stacks the letters on this face. -2px still shows the sentence. -0.4vw is past -4px and stacks them. -0.2lh stacks them. -0.15lh still shows the sentence. -0.5cap and -0.7ex stack them. -0.4cap and -0.5ex still show the sentence. The same stack in ch does, from 0.6ch. -0.5ch still shows the sentence. Word-spacing of -20px piles the words. -16px still shows the sentence. -1em still shows it. -1.2em on the writing loses words. */
function spacingHides(value: string, hidden: Set<string>, limit: number, emLimit = 0): boolean {
  const token = value.replace(/!important/gi, "").trim();
  const px = lengthPx(token);
  if (px != null && px <= -limit) return true;
  const view = viewportDeskPx(token);
  if (view != null && view <= -limit) return true;
  const unit = lengthUnit(token);
  const compact = token.replace(/\s+/g, "");
  const parsed = unit ? parseMathSum(compact, 0) : null;
  if (parsed && parsed.i === compact.length && Number.isFinite(parsed.n) && unit) {
    if (emLimit > 0 && (unit === "em" || unit === "rem" || unit === "ic" || unit === "ric") && parsed.n <= -emLimit) return true;
    if (emLimit > 0 && (unit === "lh" || unit === "rlh") && parsed.n <= -0.2) return true;
    if (emLimit > 0 && unit === "%" && parsed.n <= -(emLimit * 100)) return true;
    if (emLimit > 0 && (unit === "cap" || unit === "rcap") && parsed.n <= -0.5) return true;
    if (emLimit > 0 && (unit === "ex" || unit === "rex") && parsed.n <= -0.7) return true;
    if (emLimit > 0 && (unit === "ch" || unit === "rch") && parsed.n <= -0.6) return true;
    if (emLimit === 0 && (unit === "ic" || unit === "ric" || unit === "lh" || unit === "rlh") && parsed.n <= -6) return true;
    if (emLimit === 0 && (unit === "ch" || unit === "rch" || unit === "cap" || unit === "rcap" || unit === "ex" || unit === "rex") && parsed.n <= -12) return true;
    if ((unit === "em" || unit === "rem") && parsed.n * 16 <= -limit) return true;
    if (parsed.n > 0 && ((unit === "em" || unit === "rem") && parsed.n >= 40)) return true;
    if (parsed.n >= 40 && (/^(?:[dls])?v(?:w|h|i|b|min|max)$/.test(unit) || /^cq(?:w|h|i|b|min|max)$/.test(unit))) return true;
  }
  if (px != null && px >= 640) return true;
  return shiftTokenCovers(token, hidden);
}

/** 2em and 4vw of letter-spacing still read. 3.5em, 60px, and 5vw turn the line into a grid of letters. Word-spacing is not this. */
function letterSpreadHides(value: string): boolean {
  const token = value.replace(/!important/gi, "").trim();
  const px = lengthPx(token) ?? viewportDeskPx(token);
  if (px != null && px >= 56) return true;
  const unit = lengthUnit(token);
  if (!unit) return false;
  const parsed = parseMathSum(token.replace(/\s+/g, ""), 0);
  if (!parsed || parsed.i !== token.replace(/\s+/g, "").length || !Number.isFinite(parsed.n)) return false;
  return (unit === "em" || unit === "rem") && parsed.n >= 3.5;
}

/** 16em of word-spacing still reads the sentence. 18em leaves three words. */
function wordSpreadHides(value: string): boolean {
  const token = value.replace(/!important/gi, "").trim();
  const unit = lengthUnit(token);
  if (unit !== "em" && unit !== "rem") return false;
  const parsed = parseMathSum(token.replace(/\s+/g, ""), 0);
  if (!parsed || parsed.i !== token.replace(/\s+/g, "").length || !Number.isFinite(parsed.n)) return false;
  return parsed.n >= 18;
}

/** -1em of word-spacing still shows the sentence, smashed. -1.2em loses words. -1.5em is already a 20px pile. -24px is the same pile. -8px, -0.5em, and -0.8em still read. A star does the same, because it hits the letters. 16em still reads. */
function wordStackHides(value: string): boolean {
  if (!writingGlyph() && !activeStar) return false;
  const token = value.replace(/!important/gi, "").trim();
  const px = writingFacePx(token);
  return px != null && px <= -21;
}
function indentPxHides(value: string, hidden: Set<string>, seen?: Set<string>): boolean {
  const compact = value.replace(/!important/gi, "").replace(/\s+/g, "");
  const parsed = parseMathSum(compact, 0);
  if (parsed && parsed.i === compact.length && Number.isFinite(parsed.n)) {
    const units = Object.entries(parsed.u).filter(([, exp]) => exp);
    if (units.length === 1 && units[0]?.[1] === 1) {
      const unit = units[0]?.[0] ?? "";
      if (/^(?:[dls])?v(?:w|h|i|b|min|max)$/.test(unit) || /^cq(?:w|h|i|b|min|max)$/.test(unit)) {
        const vwLimit = (activeRoot || activeHtml || activePage) && !activeStar ? 40 : 80;
        return Math.abs(parsed.n) >= vwLimit;
      }
      const inherits = activeStar || activePaint || activeInk || activeRoot || activeHtml || activePage || activeRepeat || activeDivs >= 1;
      if ((unit === "em" || unit === "rem") && parsed.n <= -4 && writingGlyph() && !activeStar) return true;
      if ((unit === "em" || unit === "rem") && parsed.n <= -10 && (activePaint || activeInk || activeStar)) return true;
      if (unit === "%" && inherits && parsed.n <= -50) return true;
    }
  }
  const px = lengthDeskPx(value);
  if (px != null && px <= -56 && writingGlyph() && !activeStar) return true;
  const limit = activeStar || (activeRepeat && activeDivs >= 2) ? 192 : activePaint || activeInk ? 352 : activeRoot || activeHtml ? 480 : 880;
  if (px != null) return Math.abs(px) >= limit;
  const trail = seen ?? new Set<string>();
  const defined = (hidden as HideVars).defined;
  for (const call of varCalls(value)) {
    const raw = defined?.get(call.name);
    if (raw && !trail.has(call.name)) {
      const next = new Set(trail);
      next.add(call.name);
      if (indentPxHides(raw, hidden, next)) return true;
    }
    if (call.fallback && indentPxHides(call.fallback, hidden, trail)) return true;
  }
  return false;
}

/** A zero aspect, or one too small to leave a letter, hides the line. 0.3 leaves no readable word. 0.4 and from-font still paint. A calculation of that aspect does too. */
function fontAspectHides(value: string, hidden: Set<string>): boolean {
  return valueCanHide(value, hidden, (raw) => {
    let token = raw.replace(/!important/gi, "").trim().toLowerCase();
    if (!token || token === "none" || token === "from-font") return false;
    token = token.replace(/^(?:ex-height|cap-height|ch-width|ic-width|ic-height)\s+/, "");
    if (!token || token === "none" || token === "from-font") return false;
    if (hidesAsZero(token)) return true;
    const plain = Number(token);
    if (Number.isFinite(plain)) return plain > 0 && plain < 0.4;
    const compact = token.replace(/\s+/g, "");
    const parsed = parseMathSum(compact, 0);
    if (!parsed || parsed.i !== compact.length || !Number.isFinite(parsed.n)) return false;
    const units = Object.keys(parsed.u).filter((key) => parsed.u[key]);
    if (units.length) return false;
    return parsed.n === 0 || (parsed.n > 0 && parsed.n < 0.4);
  });
}

/** A face under 30% is not a letter. 30% and a normal face stay. A calculation of that percentage is the same shrink. */
function sizeAdjustHides(value: string, hidden: Set<string>): boolean {
  return valueCanHide(value, hidden, (raw) => {
    const token = raw.replace(/!important/gi, "").trim().toLowerCase().replace(/\s+/g, "");
    if (!token) return false;
    if (hidesAsZero(token)) return true;
    const pct = /^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)%$/.exec(token);
    if (pct?.[1]) {
      const n = Number(pct[1]);
      return Number.isFinite(n) && n < 30;
    }
    const parsed = parseMathSum(token, 0);
    if (!parsed || parsed.i !== token.length || !Number.isFinite(parsed.n)) return false;
    const units = Object.entries(parsed.u).filter(([, exp]) => exp);
    if (units.length === 1 && units[0]?.[0] === "%" && units[0]?.[1] === 1) return parsed.n < 30;
    return false;
  });
}

function wideStroke(token: string): boolean {
  const raw = token.replace(/!important/gi, "").trim();
  const px = lengthPx(raw);
  if (px != null) return px >= 1.5;
  const unit = lengthUnit(raw);
  if (!unit) return false;
  const compact = raw.replace(/\s+/g, "");
  const parsed = parseMathSum(compact, 0);
  if (!parsed || parsed.i !== compact.length || !Number.isFinite(parsed.n)) return false;
  if (unit === "em" || unit === "rem" || unit === "ic" || unit === "ric" || unit === "lh" || unit === "rlh") return parsed.n >= 0.1;
  if (unit === "cap" || unit === "rcap" || unit === "ch" || unit === "rch" || unit === "ex" || unit === "rex") return parsed.n >= 0.2;
  return false;
}

function channelByte(token: string): number | null {
  const t = token.trim().toLowerCase();
  if (t.endsWith("%")) {
    const n = Number(t.slice(0, -1));
    if (!Number.isFinite(n)) return null;
    return Math.max(0, Math.min(255, Math.round((n / 100) * 255)));
  }
  const n = Number(t);
  if (!Number.isFinite(n)) return null;
  return Math.max(0, Math.min(255, Math.round(n)));
}

function linearToSrgbByte(c: number): number {
  const x = Math.min(Math.max(c, 0), 1);
  const s = x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
  return Math.round(Math.min(Math.max(s, 0), 1) * 255);
}

function srgbByteToLinear(c: number): number {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function oklabToRgb(L: number, a: number, b: number): [number, number, number] {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3;
  const m = m_ ** 3;
  const s = s_ ** 3;
  return [
    linearToSrgbByte(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    linearToSrgbByte(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    linearToSrgbByte(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
}

function oklchToRgb(L: number, C: number, H: number): [number, number, number] {
  const h = (H * Math.PI) / 180;
  return oklabToRgb(L, C * Math.cos(h), C * Math.sin(h));
}

function rgbToOklab(r: number, g: number, b: number): [number, number, number] {
  const R = srgbByteToLinear(r);
  const G = srgbByteToLinear(g);
  const B = srgbByteToLinear(b);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function labToRgb(L: number, a: number, b: number): [number, number, number] {
  const e = 216 / 24389;
  const k = 24389 / 27;
  const fy = (L + 16) / 116;
  const fx = fy + a / 500;
  const fz = fy - b / 200;
  const f = (t: number) => {
    const t3 = t ** 3;
    return t3 > e ? t3 : (116 * t - 16) / k;
  };
  const x = f(fx) * 0.96422;
  const y = f(fy);
  const z = f(fz) * 0.82521;
  return [
    linearToSrgbByte(3.1338561 * x - 1.6168667 * y - 0.4906146 * z),
    linearToSrgbByte(-0.9787684 * x + 1.9161415 * y + 0.033454 * z),
    linearToSrgbByte(0.0719453 * x - 0.2289914 * y + 1.4052427 * z),
  ];
}

function rgbToLab(r: number, g: number, b: number): [number, number, number] {
  const R = srgbByteToLinear(r);
  const G = srgbByteToLinear(g);
  const B = srgbByteToLinear(b);
  const x = 0.4360747 * R + 0.3850649 * G + 0.1430804 * B;
  const y = 0.2225045 * R + 0.7168786 * G + 0.0606169 * B;
  const z = 0.0139322 * R + 0.0971045 * G + 0.7141733 * B;
  const e = 216 / 24389;
  const k = 24389 / 27;
  const f = (t: number) => (t > e ? Math.cbrt(t) : (k * t + 16) / 116);
  const fx = f(x / 0.96422);
  const fy = f(y);
  const fz = f(z / 0.82521);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const R = r / 255;
  const G = g / 255;
  const B = b / 255;
  const max = Math.max(R, G, B);
  const min = Math.min(R, G, B);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === R) h = (G - B) / d + (G < B ? 6 : 0);
  else if (max === G) h = (B - R) / d + 2;
  else h = (R - G) / d + 4;
  return [h * 60, s, l];
}

function axisNumber(token: string, percentFull: number): number | null {
  const t = token.trim().toLowerCase();
  if (!t || t === "none") return 0;
  if (t.endsWith("%")) {
    const n = Number(t.slice(0, -1));
    if (!Number.isFinite(n)) return null;
    return (n / 100) * percentFull;
  }
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

/** calc(r * 0.05) is a number. Letters other than the one channel are not. */
function evalArith(expr: string): number | null {
  const s = expr.replace(/\s+/g, "");
  let i = 0;
  function parseExpr(): number | null {
    let n = parseTerm();
    if (n == null) return null;
    while (s[i] === "+" || s[i] === "-") {
      const op = s[i++];
      const right = parseTerm();
      if (right == null) return null;
      n = op === "+" ? n + right : n - right;
    }
    return n;
  }
  function parseTerm(): number | null {
    let n = parseFactor();
    if (n == null) return null;
    while (s[i] === "*" || s[i] === "/") {
      const op = s[i++];
      const right = parseFactor();
      if (right == null || (op === "/" && right === 0)) return null;
      n = op === "*" ? n * right : n / right;
    }
    return n;
  }
  function parseFactor(): number | null {
    if (s[i] === "+") {
      i += 1;
      return parseFactor();
    }
    if (s[i] === "-") {
      i += 1;
      const n = parseFactor();
      return n == null ? null : -n;
    }
    if (s[i] === "(") {
      i += 1;
      const n = parseExpr();
      if (s[i] !== ")") return null;
      i += 1;
      return n;
    }
    const start = i;
    while ((s[i] >= "0" && s[i] <= "9") || s[i] === ".") i += 1;
    if (start === i) return null;
    const n = Number(s.slice(start, i));
    return Number.isFinite(n) ? n : null;
  }
  const n = parseExpr();
  if (n == null || i !== s.length) return null;
  return n;
}

function channelMath(token: string, id: string, value: number, full: number): number | null {
  const raw = token.trim();
  if (channelTokenIs(raw, id)) return value;
  const plain = axisNumber(raw, full);
  if (plain != null) return plain;
  const calc = /^calc\(([\s\S]*)\)$/i.exec(raw.trim());
  if (!calc) return null;
  const expr = (calc[1] ?? "").replace(new RegExp(`\\b${id}\\b`, "gi"), `(${value})`);
  if (/[a-z]/i.test(expr)) return null;
  return evalArith(expr);
}

function hueOrNone(token: string): number | null {
  if (/^none$/i.test(token.trim())) return 0;
  return hueDegrees(token);
}

/** Contrast under 1.95 against the desk (#f3eee6) leaves no ink. #aaa still reads. */
function rgbIsPageLight(r: number, g: number, b: number): boolean {
  return contrastVsPaper(r, g, b) < 1.95;
}

const SURFACE_COLOR = new Set(["window", "buttonface", "threedface", "menu", "infobackground", "highlight", "highlighttext", "mark", "buttonhighlight", "buttonshadow", "activecaption", "inactivecaption", "scrollbar", "background", "appworkspace", "accentcolortext", "selecteditemtext"]);
/** These tokens are the page, on every built-in desk. Ink tokens such as --color-ink are not. */
const PAPER_VARS = new Set([
  "--color-paper",
  "--color-paper-raised",
  "--color-paper-inset",
  "--color-background",
  "--color-card",
  "--color-popover",
  "--color-secondary",
  "--color-muted",
  "--color-accent",
  "--color-cream",
  "--color-primary-foreground",
  "--color-forest-fg",
]);

/** These are the ink on the dark desk. A background painted with one of them is the same cream bar as #ece6dc. */
const INK_RGB: [number, number, number] = [236, 230, 220];
const INK_VARS = new Set(["--color-ink", "--color-foreground", "--color-card-foreground", "--color-secondary-foreground", "--color-popover-foreground"]);

function inkVarColor(token: string): [number, number, number] | null {
  const calls = varCalls(token);
  if (calls.length !== 1 || !calls[0]) return null;
  const tight = token.replace(/!important/gi, "").replace(/\s+/g, "").toLowerCase();
  if (!tight.startsWith("var(") || !tight.endsWith(")")) return null;
  const name = calls[0].name.toLowerCase();
  if (name === "--color-cream" || INK_VARS.has(name)) return INK_RGB;
  return null;
}

function isPaperVarToken(token: string): boolean {
  const calls = varCalls(token);
  if (calls.length !== 1 || !calls[0]) return false;
  if (!PAPER_VARS.has(calls[0].name.toLowerCase())) return false;
  const tight = token.replace(/!important/gi, "").replace(/\s+/g, "").toLowerCase();
  return tight.startsWith("var(") && tight.endsWith(")");
}

const PAGE_LIGHT = new Set([
  "white",
  "snow",
  "ivory",
  "floralwhite",
  "ghostwhite",
  "whitesmoke",
  "seashell",
  "linen",
  "antiquewhite",
  "oldlace",
  "beige",
  "cornsilk",
  "papayawhip",
  "blanchedalmond",
  "bisque",
  "mistyrose",
  "lavenderblush",
  "aliceblue",
  "azure",
  "mintcream",
  "honeydew",
  "lightyellow",
  "lightcyan",
  "lightgoldenrodyellow",
  "lemonchiffon",
]);

/** Named colours whose contrast against the desk is under 1.95. A darker name such as gray stays. */
const WASH_NAMED = new Set([
  "silver",
  "lime",
  "yellow",
  "aqua",
  "aquamarine",
  "burlywood",
  "chartreuse",
  "cyan",
  "darkkhaki",
  "darkseagreen",
  "darkturquoise",
  "deepskyblue",
  "gainsboro",
  "gold",
  "goldenrod",
  "greenyellow",
  "khaki",
  "lavender",
  "lawngreen",
  "lightblue",
  "lightgray",
  "lightgrey",
  "lightgreen",
  "lightpink",
  "lightsalmon",
  "lightskyblue",
  "lightsteelblue",
  "limegreen",
  "mediumaquamarine",
  "mediumspringgreen",
  "mediumturquoise",
  "moccasin",
  "navajowhite",
  "orange",
  "palegoldenrod",
  "palegreen",
  "paleturquoise",
  "peachpuff",
  "pink",
  "plum",
  "powderblue",
  "sandybrown",
  "skyblue",
  "springgreen",
  "tan",
  "thistle",
  "turquoise",
  "wheat",
  "yellowgreen",
]);

/** A stroke in the page colour paints out the ink. A dark stroke is still ink. */
function colorIsPageLight(token: string): boolean {
  const fallback = attrColorFallback(token);
  if (fallback != null) return colorIsPageLight(fallback);
  const t = token.replace(/!important/gi, "").trim().toLowerCase();
  if (!t || pieceIsClearColor(t)) return false;
  const relative = relativePageLight(t);
  if (relative != null) return relative;
  if (PAGE_LIGHT.has(t) || WASH_NAMED.has(t) || t === "canvas" || t === "field" || SURFACE_COLOR.has(t) || isPaperVarToken(t)) return true;
  const hex = /^#([0-9a-f]{3,8})$/.exec(t);
  if (hex?.[1]) {
    const h = hex[1];
    if (h.length === 3 || h.length === 4) return rgbIsPageLight(parseInt(h[0] + h[0], 16), parseInt(h[1] + h[1], 16), parseInt(h[2] + h[2], 16));
    if (h.length === 6 || h.length === 8) return rgbIsPageLight(parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16));
    return false;
  }
  const calls = namedFunctionCalls(t, ["light-dark", "color-mix", "oklch", "oklab", "hsla", "rgba", "hwb", "lch", "lab", "hsl", "rgb", "color"]);
  if (calls.length !== 1 || !calls[0]) return false;
  const call = calls[0];
  if (t.replace(/\s+/g, "") !== `${call.name}(${call.inner.replace(/\s+/g, "")})`) return false;
  if (call.name !== "rgb" && call.name !== "rgba") return functionIsPageLight(call.name, call.inner);
  const inner = call.inner.trim();
  let channels: string[] = [];
  if (inner.includes(",")) channels = splitArgs(inner).map((part) => part.trim()).filter(Boolean);
  else {
    const bits = inner.split("/");
    if ((bits[1] ?? "") && alphaIsClear(bits[1] ?? "")) return false;
    channels = splitTopWords(bits[0] ?? "").filter(Boolean);
  }
  if (channels.length < 3) return false;
  const r = channelByte(channels[0] ?? "");
  const g = channelByte(channels[1] ?? "");
  const b = channelByte(channels[2] ?? "");
  if (r == null || g == null || b == null) return false;
  if (channels.length >= 4 && alphaIsClear(channels[3] ?? "")) return false;
  return rgbIsPageLight(r, g, b);
}

function hueDegrees(token: string): number | null {
  const t = token.trim().toLowerCase();
  const m = /^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)(deg|turn|grad|rad)?$/.exec(t);
  if (!m?.[1]) return null;
  const n = Number(m[1]);
  if (!Number.isFinite(n)) return null;
  const unit = m[2] ?? "";
  if (unit === "turn") return n * 360;
  if (unit === "grad") return n * 0.9;
  if (unit === "rad") return (n * 180) / Math.PI;
  return n;
}

function percentOf(token: string): number | null {
  const t = token.trim().toLowerCase();
  if (!t.endsWith("%")) return null;
  const n = Number(t.slice(0, -1));
  if (!Number.isFinite(n)) return null;
  return n / 100;
}

/** 36% and calc(36% * tan(45deg)) are the same share of the open line. A pixel length stays unread here. */
function spanPercent(token: string): number | null {
  const t = token.replace(/!important/gi, "").trim();
  if (!t) return null;
  if (t === "0") return 0;
  const pct = percentOf(t);
  if (pct != null) return pct;
  if (!t.includes("%")) return null;
  const px = writingSpanPx(t);
  if (px == null || !Number.isFinite(px)) return null;
  return px / WRITING_W;
}

/** calc(36%) is 36%. A sum stays unread here. */
function plainMeasure(token: string): string {
  let t = token.replace(/!important/gi, "").trim();
  for (let n = 0; n < 4; n += 1) {
    const rounded = /^round\(([\s\S]*)\)$/i.exec(t);
    if (rounded) {
      const first = splitArgs(rounded[1] ?? "")[0]?.trim() ?? "";
      if (!first || /^(?:nearest|to-zero|down|up)$/i.test(first)) return t;
      t = first;
      continue;
    }
    const wrapped = /^calc\(([\s\S]*)\)$/i.exec(t);
    if (!wrapped) return t;
    const inner = (wrapped[1] ?? "").trim().replace(/\s+/g, "");
    if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?(?:%|[a-z]+)$/i.test(inner)) return t;
    t = inner;
  }
  return t;
}

function colorChannels(inner: string): { parts: string[]; alpha: string } {
  const slash = inner.lastIndexOf("/");
  const body = slash >= 0 ? inner.slice(0, slash) : inner;
  const alpha = slash >= 0 ? inner.slice(slash + 1).trim() : "";
  const parts = (body.includes(",") ? splitArgs(body) : splitTopWords(body)).map((part) => part.trim()).filter(Boolean);
  return { parts, alpha };
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const hue = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const hp = hue / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  let r = 0;
  let g = 0;
  let b = 0;
  if (hp < 1) [r, g, b] = [c, x, 0];
  else if (hp < 2) [r, g, b] = [x, c, 0];
  else if (hp < 3) [r, g, b] = [0, c, x];
  else if (hp < 4) [r, g, b] = [0, x, c];
  else if (hp < 5) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const m = l - c / 2;
  return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
}

function hwbToRgb(h: number, w: number, bk: number): [number, number, number] {
  if (w + bk >= 1) {
    const gray = Math.round((w / (w + bk)) * 255);
    return [gray, gray, gray];
  }
  const [r, g, b] = hslToRgb(h, 1, 0.5);
  const scale = 1 - w - bk;
  return [Math.round((r / 255) * scale * 255 + w * 255), Math.round((g / 255) * scale * 255 + w * 255), Math.round((b / 255) * scale * 255 + w * 255)];
}

function unitIntervalByte(token: string): number | null {
  const t = token.trim().toLowerCase();
  if (t.endsWith("%")) {
    const n = Number(t.slice(0, -1));
    if (!Number.isFinite(n)) return null;
    return Math.max(0, Math.min(255, Math.round((n / 100) * 255)));
  }
  const n = Number(t);
  if (!Number.isFinite(n)) return null;
  return Math.max(0, Math.min(255, Math.round(n * 255)));
}

function xyzChannel(token: string): number | null {
  const t = token.trim().toLowerCase();
  if (t.endsWith("%")) {
    const n = Number(t.slice(0, -1));
    if (!Number.isFinite(n)) return null;
    return n / 100;
  }
  const n = Number(t);
  if (!Number.isFinite(n)) return null;
  return n;
}

function colorFunctionIsPageLight(parts: string[], alpha: string): boolean {
  if (alpha && (alphaIsClear(alpha) || (percentOf(alpha) != null && (percentOf(alpha) ?? 1) < 0.95))) return false;
  if (parts.length < 4) return false;
  const space = (parts[0] ?? "").toLowerCase();
  if (/^xyz(?:-d(?:50|65))?$/.test(space)) {
    const y = xyzChannel(parts[2] ?? "");
    return y != null && y >= 0.7;
  }
  if (!/^(?:srgb|srgb-linear|display-p3|a98-rgb|prophoto-rgb|rec2020)$/.test(space)) return false;
  const rgb = parts.slice(1, 4).map((part) => unitIntervalByte(part));
  const r = rgb[0];
  const g = rgb[1];
  const b = rgb[2];
  if (r == null || g == null || b == null) return false;
  return rgbIsPageLight(r, g, b);
}

function mixWeight(part: string): { color: string; pct: number | null } {
  const words = splitTopWords(part).filter(Boolean);
  if (!words.length) return { color: part.trim(), pct: null };
  const last = words[words.length - 1] ?? "";
  const pct = percentOf(last);
  if (pct != null && words.length > 1) return { color: words.slice(0, -1).join(" "), pct };
  return { color: part.trim(), pct: null };
}

function resolveRgb(token: string): [number, number, number] | null {
  const t = token.trim().toLowerCase();
  if (t === "white") return [255, 255, 255];
  if (t === "black") return [0, 0, 0];
  const hex = /^#([0-9a-f]{3,8})$/.exec(t);
  if (hex?.[1]) {
    const h = hex[1];
    if (h.length === 3 || h.length === 4) return [parseInt(h[0] + h[0], 16), parseInt(h[1] + h[1], 16), parseInt(h[2] + h[2], 16)];
    if (h.length === 6 || h.length === 8) return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    return null;
  }
  const calls = namedFunctionCalls(t, ["rgb", "rgba"]);
  if (calls.length !== 1 || !calls[0]) return null;
  const call = calls[0];
  if (t.replace(/\s+/g, "") !== `${call.name}(${call.inner.replace(/\s+/g, "")})`) return null;
  const inner = call.inner.trim();
  const channels = inner.includes(",") ? splitArgs(inner).map((part) => part.trim()).filter(Boolean) : splitTopWords((inner.split("/")[0] ?? "").trim()).filter(Boolean);
  if (channels.length < 3) return null;
  const r = channelByte(channels[0] ?? "");
  const g = channelByte(channels[1] ?? "");
  const b = channelByte(channels[2] ?? "");
  if (r == null || g == null || b == null) return null;
  return [r, g, b];
}

function colorAlpha(token: string): number | null {
  const t = token.trim().toLowerCase();
  const hex = /^#([0-9a-f]{4}|[0-9a-f]{8})$/.exec(t);
  if (hex?.[1]) {
    const h = hex[1];
    const a = h.length === 4 ? parseInt(h[3] + h[3], 16) : parseInt(h.slice(6, 8), 16);
    return a / 255;
  }
  const calls = namedFunctionCalls(t, ["color", "oklch", "oklab", "hsla", "rgba", "hwb", "lch", "lab", "hsl", "rgb"]);
  if (calls.length !== 1 || !calls[0]) return null;
  const call = calls[0];
  if (t.replace(/\s+/g, "") !== `${call.name}(${call.inner.replace(/\s+/g, "")})`) return null;
  let depth = 0;
  let slash = -1;
  const inner = call.inner;
  for (let i = 0; i < inner.length; i += 1) {
    const ch = inner[i] ?? "";
    if (ch === "(") depth += 1;
    else if (ch === ")" && depth > 0) depth -= 1;
    else if (ch === "/" && depth === 0) slash = i;
  }
  let raw = "";
  if (slash >= 0) raw = inner.slice(slash + 1).trim();
  else if ((call.name === "rgb" || call.name === "rgba" || call.name === "hsl" || call.name === "hsla") && inner.includes(",")) {
    const bits = splitArgs(inner).map((part) => part.trim()).filter(Boolean);
    raw = bits[3] ?? "";
  }
  if (!raw) return 1;
  const pct = percentOf(raw);
  if (pct != null) return pct;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

function contrastVsPaper(r: number, g: number, b: number): number {
  return contrastVs(r, g, b, [243, 238, 230]);
}

function contrastVs(r: number, g: number, b: number, paper: [number, number, number]): number {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const L = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  const P = 0.2126 * lin(paper[0]) + 0.7152 * lin(paper[1]) + 0.0722 * lin(paper[2]);
  const hi = Math.max(L, P);
  const lo = Math.min(L, P);
  return (hi + 0.05) / (lo + 0.05);
}

/** Built-in sheets. A colour under 1.95 against any of them disappears on that desk. */
const DESK_SHEETS: [number, number, number][] = [
  [243, 238, 230],
  [34, 30, 26],
  [26, 23, 20],
  [18, 32, 56],
  [35, 23, 16],
  [28, 39, 48],
];

function functionToRgb(name: string, inner: string): [number, number, number] | null {
  const { parts, alpha } = colorChannels(inner);
  if (alpha && (alphaIsClear(alpha) || (percentOf(alpha) != null && (percentOf(alpha) ?? 1) < 0.95))) return null;
  if (alpha && !alpha.endsWith("%")) {
    const n = Number(alpha);
    if (Number.isFinite(n) && n < 0.95) return null;
  }
  if (name === "hsl" || name === "hsla") {
    if (parts.length < 3) return null;
    const h = hueDegrees(parts[0] ?? "");
    const s = percentOf(parts[1] ?? "");
    const l = percentOf(parts[2] ?? "");
    if (h == null || s == null || l == null) return null;
    return hslToRgb(h, s, l);
  }
  if (name === "hwb") {
    if (parts.length < 3) return null;
    const h = hueDegrees(parts[0] ?? "");
    const w = percentOf(parts[1] ?? "");
    const bk = percentOf(parts[2] ?? "");
    if (h == null || w == null || bk == null) return null;
    return hwbToRgb(h, w, bk);
  }
  if (name === "oklch") {
    if (parts.length < 3) return null;
    const L = axisNumber(parts[0] ?? "", 1);
    const C = axisNumber(parts[1] ?? "", 0.4);
    const H = hueOrNone(parts[2] ?? "");
    if (L == null || C == null || H == null) return null;
    return oklchToRgb(L, C, H);
  }
  if (name === "oklab") {
    if (parts.length < 3) return null;
    const L = axisNumber(parts[0] ?? "", 1);
    const a = axisNumber(parts[1] ?? "", 0.4);
    const b = axisNumber(parts[2] ?? "", 0.4);
    if (L == null || a == null || b == null) return null;
    return oklabToRgb(L, a, b);
  }
  if (name === "lab" || name === "lch") {
    if (parts.length < 3) return null;
    const L = axisNumber(parts[0] ?? "", 100);
    const second = axisNumber(parts[1] ?? "", name === "lch" ? 150 : 125);
    const third = name === "lch" ? hueOrNone(parts[2] ?? "") : axisNumber(parts[2] ?? "", 125);
    if (L == null || second == null || third == null) return null;
    const a = name === "lch" ? second * Math.cos((third * Math.PI) / 180) : second;
    const b = name === "lch" ? second * Math.sin((third * Math.PI) / 180) : third;
    return labToRgb(L, a, b);
  }
  if (name === "color") {
    if (parts.length < 4) return null;
    const space = (parts[0] ?? "").toLowerCase();
    if (/^xyz(?:-d(?:50|65))?$/.test(space)) {
      const y = xyzChannel(parts[2] ?? "");
      if (y == null) return null;
      const g = Math.max(0, Math.min(255, Math.round(y * 255)));
      return [g, g, g];
    }
    if (!/^(?:srgb|srgb-linear|display-p3|a98-rgb|prophoto-rgb|rec2020)$/.test(space)) return null;
    const rgb = parts.slice(1, 4).map((part) => unitIntervalByte(part));
    const r = rgb[0];
    const g = rgb[1];
    const b = rgb[2];
    if (r == null || g == null || b == null) return null;
    return [r, g, b];
  }
  if (name === "color-mix") {
    const bits = splitArgs(inner).map((part) => part.trim()).filter(Boolean);
    if (bits.length < 3 || !/^in\b/i.test(bits[0] ?? "")) return null;
    const colors = bits.slice(1);
    if (colors.length !== 2) return null;
    const weighed = colors.map((part) => mixWeight(part));
    const a = resolvedInk(weighed[0]?.color ?? "");
    const b = resolvedInk(weighed[1]?.color ?? "");
    if (!a || !b) return null;
    let pa = weighed[0]?.pct ?? null;
    let pb = weighed[1]?.pct ?? null;
    if (pa == null && pb == null) {
      pa = 0.5;
      pb = 0.5;
    } else if (pa == null) pa = Math.max(0, 1 - (pb ?? 0));
    else if (pb == null) pb = Math.max(0, 1 - pa);
    const weightA = pa ?? 0;
    const weightB = pb ?? 0;
    const sum = weightA + weightB;
    if (sum <= 0) return null;
    return [Math.round((a[0] * weightA + b[0] * weightB) / sum), Math.round((a[1] * weightA + b[1] * weightB) / sum), Math.round((a[2] * weightA + b[2] * weightB) / sum)];
  }
  return null;
}

function resolvedInk(token: string): [number, number, number] | null {
  const fallback = attrColorFallback(token);
  if (fallback != null) return resolvedInk(fallback);
  const direct = resolveRgb(token);
  if (direct) return direct;
  const t = token.replace(/!important/gi, "").trim().toLowerCase();
  // MarkText stays black on the dark desk, so the line sits on the sheet. CanvasText turns with the scheme and still reads.
  if (t === "marktext") return [0, 0, 0];
  const calls = namedFunctionCalls(t, ["color-mix", "oklch", "oklab", "hsla", "rgba", "hwb", "lch", "lab", "hsl", "rgb", "color"]);
  if (calls.length !== 1 || !calls[0]) return null;
  const call = calls[0];
  if (t.replace(/\s+/g, "") !== `${call.name}(${call.inner.replace(/\s+/g, "")})`) return null;
  if (/^from\s+/i.test(call.inner.trim())) {
    const split = relativeSplit(call.name, call.inner);
    if (!split) return null;
    return evaluateRelativeRgb(call.name, split.origin, split.channels);
  }
  return functionToRgb(call.name, call.inner);
}

/** The light sheet already rejects a pale ink. The dark, navy, leather, and rain sheets reject an ink that sits on the page. Gray still reads. A class that does not target the writing is unchanged. */
function colorMissesDesk(token: string): boolean {
  const fallback = attrColorFallback(token);
  if (fallback != null) return colorMissesDesk(fallback);
  const raw = token.replace(/!important/gi, "").trim();
  const t = raw.toLowerCase();
  const calls = namedFunctionCalls(t, ["light-dark"]);
  if (calls.length === 1 && calls[0] && t.replace(/\s+/g, "") === `light-dark(${calls[0].inner.replace(/\s+/g, "")})`) {
    const bits = splitArgs(calls[0].inner).map((part) => part.trim()).filter(Boolean);
    return bits.length > 0 && bits.some((bit) => colorMissesDesk(bit));
  }
  const rgb = resolvedInk(raw);
  if (!rgb) return false;
  return DESK_SHEETS.some((paper) => contrastVs(rgb[0], rgb[1], rgb[2], paper) < 1.95);
}

/** A colour that is the dark sheet itself, inherited from a box around the writing. The raised sheet drops a colour within four channels: oklch(0.22 0.01 60) and oklab(0.24 0.01 0.01) paint the line out. #1c1917 is six off that sheet, and three off the desk, and still stays. #2a2420 still paints. The other dark sheets still stop at two channels. Cream is the ink, so it stays. */
function colorSitsOnSheet(token: string): boolean {
  const rgb = resolvedInk(token.replace(/!important/gi, "").trim());
  if (!rgb) return false;
  const dark = DESK_SHEETS.slice(1);
  const raised = dark[0];
  if (raised && Math.max(Math.abs(rgb[0] - raised[0]), Math.abs(rgb[1] - raised[1]), Math.abs(rgb[2] - raised[2])) <= 4) return true;
  return dark.slice(1).some((paper) => Math.max(Math.abs(rgb[0] - paper[0]), Math.abs(rgb[1] - paper[1]), Math.abs(rgb[2] - paper[2])) <= 2);
}
function stripSlashAlpha(token: string): string {
  const t = token.trim();
  const calls = namedFunctionCalls(t, ["color", "oklch", "oklab", "hsla", "rgba", "hwb", "lch", "lab", "hsl", "rgb"]);
  if (calls.length !== 1 || !calls[0]) return t;
  const call = calls[0];
  if (t.replace(/\s+/g, "") !== `${call.name}(${call.inner.replace(/\s+/g, "")})`) return t;
  let depth = 0;
  let slash = -1;
  const inner = call.inner;
  for (let i = 0; i < inner.length; i += 1) {
    const ch = inner[i] ?? "";
    if (ch === "(") depth += 1;
    else if (ch === ")" && depth > 0) depth -= 1;
    else if (ch === "/" && depth === 0) slash = i;
  }
  if (slash < 0) return t;
  return `${call.name}(${inner.slice(0, slash).trim()})`;
}

function inkTooFaint(token: string): boolean {
  const raw = token.replace(/!important/gi, "").trim();
  const rgb = resolveRgb(raw) ?? resolvedInk(raw) ?? resolvedInk(stripSlashAlpha(raw));
  if (!rgb) return false;
  const alpha = colorAlpha(token);
  if (alpha == null || alpha >= 0.95) return false;
  const r = rgb[0] * alpha + 243 * (1 - alpha);
  const g = rgb[1] * alpha + 238 * (1 - alpha);
  const b = rgb[2] * alpha + 230 * (1 - alpha);
  return contrastVsPaper(r, g, b) < 2;
}

function mixIsPageLight(inner: string): boolean {
  const bits = splitArgs(inner).map((part) => part.trim()).filter(Boolean);
  if (bits.length < 3 || !/^in\b/i.test(bits[0] ?? "")) return false;
  const colors = bits.slice(1);
  if (colors.length !== 2) return false;
  const weighed = colors.map((part) => mixWeight(part));
  if (weighed.every((part) => colorIsPageLight(part.color))) return true;
  const a = resolveRgb(weighed[0]?.color ?? "");
  const b = resolveRgb(weighed[1]?.color ?? "");
  if (!a || !b) return false;
  let pa = weighed[0]?.pct ?? null;
  let pb = weighed[1]?.pct ?? null;
  if (pa == null && pb == null) {
    pa = 0.5;
    pb = 0.5;
  } else if (pa == null) pa = Math.max(0, 1 - (pb ?? 0));
  else if (pb == null) pb = Math.max(0, 1 - pa);
  const weightA = pa ?? 0;
  const weightB = pb ?? 0;
  const sum = weightA + weightB;
  if (sum <= 0) return false;
  return rgbIsPageLight(Math.round((a[0] * weightA + b[0] * weightB) / sum), Math.round((a[1] * weightA + b[1] * weightB) / sum), Math.round((a[2] * weightA + b[2] * weightB) / sum));
}

/** A lightness the page already uses as paper. A dark colour is still ink. */
function functionIsPageLight(name: string, inner: string): boolean {
  const { parts, alpha } = colorChannels(inner);
  if (alpha && (alphaIsClear(alpha) || percentOf(alpha) != null && (percentOf(alpha) ?? 1) < 0.95)) return false;
  if (alpha && !alpha.endsWith("%")) {
    const n = Number(alpha);
    if (Number.isFinite(n) && n < 0.95) return false;
  }
  if (name === "hsl" || name === "hsla") {
    if (parts.length < 3) return false;
    const h = hueDegrees(parts[0] ?? "");
    const s = percentOf(parts[1] ?? "");
    const l = percentOf(parts[2] ?? "");
    if (h == null || s == null || l == null) return false;
    const [r, g, b] = hslToRgb(h, s, l);
    return rgbIsPageLight(r, g, b);
  }
  if (name === "hwb") {
    if (parts.length < 3) return false;
    const h = hueDegrees(parts[0] ?? "");
    const w = percentOf(parts[1] ?? "");
    const bk = percentOf(parts[2] ?? "");
    if (h == null || w == null || bk == null) return false;
    const [r, g, b] = hwbToRgb(h, w, bk);
    return rgbIsPageLight(r, g, b);
  }
  if (name === "oklch") {
    if (parts.length < 3) return false;
    const L = axisNumber(parts[0] ?? "", 1);
    const C = axisNumber(parts[1] ?? "", 0.4);
    const H = hueOrNone(parts[2] ?? "");
    if (L == null || C == null || H == null) return false;
    const [r, g, b] = oklchToRgb(L, C, H);
    return rgbIsPageLight(r, g, b);
  }
  if (name === "oklab") {
    if (parts.length < 3) return false;
    const L = axisNumber(parts[0] ?? "", 1);
    const a = axisNumber(parts[1] ?? "", 0.4);
    const b = axisNumber(parts[2] ?? "", 0.4);
    if (L == null || a == null || b == null) return false;
    const [r, g, bb] = oklabToRgb(L, a, b);
    return rgbIsPageLight(r, g, bb);
  }
  if (name === "lab" || name === "lch") {
    if (parts.length < 3) return false;
    const L = axisNumber(parts[0] ?? "", 100);
    const second = axisNumber(parts[1] ?? "", name === "lch" ? 150 : 125);
    const third = name === "lch" ? hueOrNone(parts[2] ?? "") : axisNumber(parts[2] ?? "", 125);
    if (L == null || second == null || third == null) return false;
    const a = name === "lch" ? second * Math.cos((third * Math.PI) / 180) : second;
    const b = name === "lch" ? second * Math.sin((third * Math.PI) / 180) : third;
    const [r, g, bb] = labToRgb(L, a, b);
    return rgbIsPageLight(r, g, bb);
  }
  if (name === "color") return colorFunctionIsPageLight(parts, alpha);
  if (name === "color-mix") return mixIsPageLight(inner);
  if (name === "light-dark") {
    const bits = splitArgs(inner).map((part) => part.trim()).filter(Boolean);
    return bits.length > 0 && colorIsPageLight(bits[0] ?? "");
  }
  return false;
}

const RELATIVE_CHANNELS: Record<string, string[]> = {
  rgb: ["r", "g", "b"],
  rgba: ["r", "g", "b"],
  hsl: ["h", "s", "l"],
  hsla: ["h", "s", "l"],
  hwb: ["h", "w", "b"],
  oklch: ["l", "c", "h"],
  lch: ["l", "c", "h"],
  lab: ["l", "a", "b"],
  oklab: ["l", "a", "b"],
};

function channelTokenIs(token: string, name: string): boolean {
  const t = token.replace(/\s+/g, "").toLowerCase();
  if (t === name) return true;
  const wrapped = /^calc\((.*)\)$/.exec(t);
  if (!wrapped) return false;
  const inner = wrapped[1] ?? "";
  return inner === name || inner === `${name}*1` || inner === `1*${name}` || inner === `${name}+0` || inner === `0+${name}` || inner === `(${name})`;
}

function relativeColorOrigin(inner: string): string | null {
  const body = inner.trim().replace(/^from\s+/i, "");
  const slash = body.lastIndexOf("/");
  const main = slash >= 0 ? body.slice(0, slash).trim() : body;
  const words = splitTopWords(main).filter(Boolean);
  if (words.length < 5) return null;
  const space = (words[words.length - 4] ?? "").toLowerCase();
  const want = space.startsWith("xyz") ? ["x", "y", "z"] : ["r", "g", "b"];
  if (!/^(?:srgb|srgb-linear|display-p3|a98-rgb|prophoto-rgb|rec2020|xyz|xyz-d50|xyz-d65)$/.test(space)) return null;
  const channels = words.slice(-3);
  if (channels.some((word, index) => !channelTokenIs(word, want[index] ?? ""))) return null;
  return words.slice(0, -4).join(" ").trim() || null;
}

function relativeOrigin(name: string, inner: string): string | null {
  if (name === "color") return relativeColorOrigin(inner);
  const want = RELATIVE_CHANNELS[name];
  if (!want) return null;
  const body = inner.trim().replace(/^from\s+/i, "");
  const slash = body.lastIndexOf("/");
  const main = slash >= 0 ? body.slice(0, slash).trim() : body;
  const words = splitTopWords(main).filter(Boolean);
  if (words.length < want.length + 1) return null;
  const channels = words.slice(-want.length);
  if (channels.some((word, index) => !channelTokenIs(word, want[index] ?? ""))) return null;
  return words.slice(0, -want.length).join(" ").trim() || null;
}

function relativeSplit(name: string, inner: string): { origin: string; channels: string[] } | null {
  if (!/^from\s+/i.test(inner.trim())) return null;
  const want = RELATIVE_CHANNELS[name];
  if (!want) return null;
  const body = inner.trim().replace(/^from\s+/i, "");
  const slash = body.lastIndexOf("/");
  const main = slash >= 0 ? body.slice(0, slash).trim() : body;
  const words = splitTopWords(main).filter(Boolean);
  if (words.length < want.length + 1) return null;
  const channels = words.slice(-want.length);
  const origin = words.slice(0, -want.length).join(" ").trim();
  if (!origin) return null;
  return { origin, channels };
}

function evaluateRelativeRgb(name: string, origin: string, channels: string[]): [number, number, number] | null {
  const base = resolveRgb(origin);
  if (!base) return null;
  if (name === "rgb" || name === "rgba") {
    const next = channels.map((token, index) => {
      const id = ["r", "g", "b"][index] ?? "";
      return channelMath(token, id, base[index] ?? 0, 255);
    });
    if (next.some((n) => n == null)) return null;
    return [Math.round(next[0] ?? 0), Math.round(next[1] ?? 0), Math.round(next[2] ?? 0)];
  }
  if (name === "hsl" || name === "hsla") {
    const [h0, s0, l0] = rgbToHsl(base[0], base[1], base[2]);
    const h = channelMath(channels[0] ?? "", "h", h0, 360);
    const s = channelMath(channels[1] ?? "", "s", s0, 1);
    const l = channelMath(channels[2] ?? "", "l", l0, 1);
    if (h == null || s == null || l == null) return null;
    return hslToRgb(h, s, l);
  }
  if (name === "oklch") {
    const [L0, a0, b0] = rgbToOklab(base[0], base[1], base[2]);
    const C0 = Math.hypot(a0, b0);
    const H0 = (Math.atan2(b0, a0) * 180) / Math.PI;
    const L = channelMath(channels[0] ?? "", "l", L0, 1);
    const C = channelMath(channels[1] ?? "", "c", C0, 0.4);
    const H = channelMath(channels[2] ?? "", "h", H0, 360);
    if (L == null || C == null || H == null) return null;
    return oklchToRgb(L, C, H);
  }
  if (name === "oklab") {
    const [L0, a0, b0] = rgbToOklab(base[0], base[1], base[2]);
    const L = channelMath(channels[0] ?? "", "l", L0, 1);
    const a = channelMath(channels[1] ?? "", "a", a0, 0.4);
    const b = channelMath(channels[2] ?? "", "b", b0, 0.4);
    if (L == null || a == null || b == null) return null;
    return oklabToRgb(L, a, b);
  }
  if (name === "lab") {
    const [L0, a0, b0] = rgbToLab(base[0], base[1], base[2]);
    const L = channelMath(channels[0] ?? "", "l", L0, 100);
    const a = channelMath(channels[1] ?? "", "a", a0, 125);
    const b = channelMath(channels[2] ?? "", "b", b0, 125);
    if (L == null || a == null || b == null) return null;
    return labToRgb(L, a, b);
  }
  if (name === "lch") {
    const [L0, a0, b0] = rgbToLab(base[0], base[1], base[2]);
    const C0 = Math.hypot(a0, b0);
    const H0 = (Math.atan2(b0, a0) * 180) / Math.PI;
    const L = channelMath(channels[0] ?? "", "l", L0, 100);
    const C = channelMath(channels[1] ?? "", "c", C0, 150);
    const H = channelMath(channels[2] ?? "", "h", ((H0 % 360) + 360) % 360, 360);
    if (L == null || C == null || H == null) return null;
    const rad = (H * Math.PI) / 180;
    return labToRgb(L, C * Math.cos(rad), C * Math.sin(rad));
  }
  return null;
}

function relativePageLight(value: string): boolean | null {
  const calls = namedFunctionCalls(value, ["color", "oklch", "oklab", "hsla", "rgba", "hwb", "lch", "lab", "hsl", "rgb"]);
  if (calls.length !== 1 || !calls[0]) return null;
  const call = calls[0];
  if (value.replace(/\s+/g, "") !== `${call.name}(${call.inner.replace(/\s+/g, "")})`) return null;
  if (!/^from\s+/i.test(call.inner.trim())) return null;
  if (call.name === "color") {
    const origin = relativeOrigin(call.name, call.inner);
    if (!origin) return false;
    return colorIsPageLight(origin);
  }
  const split = relativeSplit(call.name, call.inner);
  if (!split) return false;
  const want = RELATIVE_CHANNELS[call.name];
  if (want && split.channels.every((word, index) => channelTokenIs(word, want[index] ?? ""))) return colorIsPageLight(split.origin);
  const rgb = evaluateRelativeRgb(call.name, split.origin, split.channels);
  if (!rgb) return false;
  return rgbIsPageLight(rgb[0], rgb[1], rgb[2]);
}

function strokeShorthandHides(raw: string, hidden: Set<string>): boolean {
  const tokens = splitTopWords(raw.replace(/!important/gi, "")).filter(Boolean);
  if (tokens.length < 2) return false;
  const wide = tokens.some((token) => valueCanHide(token, hidden, wideStroke));
  if (!wide) return false;
  if (tokens.some((token) => valueCanHide(token, hidden, (part) => colorIsPageLight(part)))) return true;
  const px = tokens.reduce((best, token) => {
    const n = lengthDeskPx(token.replace(/!important/gi, "").trim());
    return n != null && n > best ? n : best;
  }, 0);
  if (activePaint || activeStar || activeRepeat || activePage) return tokens.some((token) => valueCanHide(token, hidden, (part) => colorMissesDesk(part)));
  if ((activeRoot || activeHtml) && px >= 8) return tokens.some((token) => valueCanHide(token, hidden, (part) => colorMissesDesk(part)));
  return false;
}

function decorationThick(token: string): boolean {
  const px = lengthDeskPx(token.replace(/!important/gi, "").trim());
  return px != null && px > 8;
}

/** A line-through thicker than half an em, in the page colour, paints out the letters. On a star the sheet colour does that too. Underline, overline, a dark strike on html, and 0.5em stay. */
function decorationShorthandHides(raw: string, hidden: Set<string>): boolean {
  const tokens = splitTopWords(raw.replace(/!important/gi, "")).filter(Boolean);
  if (!tokens.some((token) => /^line-through$/i.test(token))) return false;
  if (!tokens.some((token) => valueCanHide(token, hidden, decorationThick))) return false;
  if (tokens.some((token) => valueCanHide(token, hidden, (part) => colorIsPageLight(part)))) return true;
  return (activeStar || activePaint || (activeRepeat && activeDivs >= 2)) && tokens.some((token) => valueCanHide(token, hidden, (part) => colorMissesDesk(part)));
}

function lightStrokeDrops(parts: string[], hidden: Set<string>): (part: string) => boolean {
  let wide = false;
  let light = false;
  let px = 0;
  let misses = false;
  for (const part of parts) {
    const piece = pieceProp(part);
    if (!piece) continue;
    if (piece.prop === "-webkit-text-stroke-width" || piece.prop === "text-stroke-width") {
      if (valueCanHide(piece.val, hidden, (v) => wideStroke(v))) wide = true;
      for (const token of splitTopWords(piece.val.replace(/!important/gi, ""))) {
        const n = lengthDeskPx(token);
        if (n != null) px = Math.max(px, n);
      }
    }
    if (piece.prop === "-webkit-text-stroke-color" || piece.prop === "text-stroke-color") {
      if (valueCanHide(piece.val, hidden, (v) => colorIsPageLight(v.replace(/!important/gi, "").trim()))) light = true;
      if (valueCanHide(piece.val, hidden, (v) => colorMissesDesk(v.replace(/!important/gi, "").trim()))) {
        misses = true;
        if (activePaint) light = true;
      }
    }
  }
  if (!light && misses && px >= 8 && (activeRoot || activeHtml)) light = true;
  const on = wide && light;
  return (part) => {
    if (!on) return false;
    const piece = pieceProp(part);
    return Boolean(piece && (piece.prop === "-webkit-text-stroke-width" || piece.prop === "text-stroke-width"));
  };
}

function decorationDrops(parts: string[], hidden: Set<string>): (part: string) => boolean {
  let strike = false;
  let thick = false;
  let light = false;
  for (const part of parts) {
    const piece = pieceProp(part);
    if (!piece) continue;
    if (piece.prop === "text-decoration-line" && /\bline-through\b/i.test(piece.val)) strike = true;
    if (piece.prop === "text-decoration" && /\bline-through\b/i.test(piece.val)) strike = true;
    if (piece.prop === "text-decoration-thickness" && valueCanHide(piece.val, hidden, decorationThick)) thick = true;
    if (piece.prop === "text-decoration" && valueCanHide(piece.val, hidden, decorationThick)) thick = true;
    if ((piece.prop === "text-decoration-color" || piece.prop === "text-decoration") && valueCanHide(piece.val, hidden, (raw) => colorIsPageLight(raw.replace(/!important/gi, "").trim()))) light = true;
    if ((activeStar || activePaint || (activeRepeat && activeDivs >= 2)) && (piece.prop === "text-decoration-color" || piece.prop === "text-decoration") && valueCanHide(piece.val, hidden, (raw) => colorMissesDesk(raw.replace(/!important/gi, "").trim()))) light = true;
  }
  const on = strike && thick && light;
  return (part) => {
    if (!on) return false;
    const piece = pieceProp(part);
    return Boolean(piece && piece.prop === "text-decoration-thickness");
  };
}

/** section { background: #ece6dc !important } paints the sheet the colour of the ink. lab(92% 1 4) and oklch(0.93 0.01 90) are the same wash, four channels off. The same rule without !important still shows the sentence. White, #f4efe6, lab(96% 0 0), lab(88% 2 6), and a navy sheet stay. A body background stays. */
function pageInkWash(value: string): boolean {
  const body = value.replace(/!important/gi, "");
  if (/url\(/i.test(body)) return false;
  const ink: [number, number, number] = [236, 230, 220];
  const colors: string[] = [];
  colors.push(...(body.match(/#[0-9a-fA-F]{3,8}/g) ?? []));
  for (const call of namedFunctionCalls(body, COLOR_FNS)) colors.push(`${call.name}(${call.inner})`);
  const stripped = blankColorFns(body).replace(/#[0-9a-fA-F]{3,8}/g, " ");
  for (const word of stripped.match(/[A-Za-z]+/g) ?? []) {
    const lower = word.toLowerCase();
    if (MASK_SKIP.has(lower) || /^(?:linear|radial|conic|gradient|repeating|url|none|to|scroll|fixed|local|repeat|no-repeat|space|round|center|padding-box|border-box|content-box)$/.test(lower)) continue;
    if (resolvedInk(word)) colors.push(word);
  }
  if (!colors.length) return false;
  return colors.every((token) => {
    const rgb = resolvedInk(token);
    if (!rgb) return false;
    return Math.max(Math.abs(rgb[0] - ink[0]), Math.abs(rgb[1] - ink[1]), Math.abs(rgb[2] - ink[2])) <= 4;
  });
}

function declarationHidesDesk(piece: string, hidden: Set<string>): boolean {
  const idx = piece.indexOf(":");
  if (idx <= 0) return false;
  const prop = piece.slice(0, idx).trim().toLowerCase().replace(/\s+/g, "");
  const val = piece.slice(idx + 1).trim();
  if (!prop || !val) return false;
  if (wholeFunction(val, "if")) return ifCanHide(val, hidden, (branch) => declarationHidesDesk(`${prop}: ${branch}`, hidden));
  if (prop === "all") return valueCanHide(val, hidden, (raw) => /^(?:initial|revert)$/i.test(raw.replace(/!important/gi, "").trim()));
  if (prop === "display") return valueCanHide(val, hidden, (v) => /\bnone\b/i.test(v.replace(/!important/gi, "")));
  if (!activeEditorLine && prop === "pointer-events") return valueCanHide(val, hidden, (v) => /\bnone\b/i.test(v));
  if (prop === "visibility") return valueCanHide(val, hidden, (v) => /\b(?:hidden|collapse)\b/i.test(v));
  if (prop === "content-visibility") return valueCanHide(val, hidden, (v) => /\bhidden\b/i.test(v) || ((activePaint || activePage) && /\bauto\b/i.test(v)));
  if (activeFrameOnly && activeBorder && (prop === "height" || prop === "max-height" || prop === "block-size" || prop === "max-block-size") && valueCanHide(val, hidden, frameSliver)) return true;
  if (prop === "opacity") {
    if (valueCanHide(val, hidden, clampsToZero)) return true;
    return valueCanHide(val, hidden, opacityAmountHides);
  }
  if (prop === "filter" || prop === "-webkit-filter" || prop === "backdrop-filter" || prop === "-webkit-backdrop-filter") {
    if (functionCallsNamed(val, ["opacity", "brightness", "contrast"]).some((inner) => valueCanHide(inner, hidden, clampsToZero))) return true;
    if (functionCallsNamed(val, ["brightness"]).some((inner) => brightnessHides(inner, hidden))) return true;
    if (functionCallsNamed(val, ["contrast"]).some((inner) => contrastHides(inner, hidden))) return true;
    if (functionCallsNamed(val, ["invert"]).some((inner) => invertHides(inner))) return true;
    if ((prop === "backdrop-filter" || prop === "-webkit-backdrop-filter") && functionCallsNamed(val, ["invert"]).some((inner) => backdropInvertHides(inner))) return true;
    if (functionCallsNamed(val, ["sepia"]).some((inner) => sepiaHides(inner))) return true;
    if (functionCallsNamed(val, ["opacity"]).some((inner) => opacityAmountHides(inner) || filterOpacityWashes(inner))) return true;
    return functionCallsNamed(val, ["blur"]).some((inner) => blurHides(inner, hidden));
  }
  if (prop === "mix-blend-mode") return valueCanHide(val, hidden, blendWashes);
  if (prop === "color" && (activeInk || activePaint || /!important/i.test(val))) return valueCanHide(val, hidden, (raw) => pieceIsClearColor(raw) || colorIsPageLight(raw) || colorMissesDesk(raw) || inkTooFaint(raw));
  if (prop === "color" && (activeRepeat || activeRecipe)) return valueCanHide(val, hidden, (raw) => pieceIsClearColor(raw) || colorSitsOnSheet(raw));
  if (prop === "scale") {
    if (scaleListBlows(val)) return true;
    return splitScaleParts(val.replace(/!important/gi, "")).some((arg) => valueCanHide(arg, hidden, (raw) => hidesAsZero(raw) || scaleFactorHides(raw)));
  }
  if (prop === "transform" || prop === "-webkit-transform") {
    if (
      functionCallsNamed(val, ["scale3d", "scalex", "scaley", "scalez", "scale"]).some((inner) =>
        splitArgs(inner).some((arg) => valueCanHide(arg, hidden, (raw) => hidesAsZero(raw) || scaleFactorHides(raw))),
      )
    ) {
      return true;
    }
    if (namedFunctionCalls(val, ["scale3d", "scalex", "scaley", "scale"]).some((call) => scaleCallBlows(call.name, call.inner))) return true;
    return matrixFlattens(val, hidden) || matrixScalesDown(val, hidden) || matrixBlows(val, hidden) || matrixShifts(val, hidden) || matrixShears(val, hidden) || matrixWritingHides(val, hidden) || translateHides(val, hidden) || transformAxisHides(val, hidden) || translateZHides(val, hidden) || perspectiveTranslateHides(val, hidden) || perspectiveTurnHides(val, hidden);
  }
  if (prop === "rotate") return rotatePropertyHides(val, hidden);
  if (prop === "zoom") return valueCanHide(val, hidden, (raw) => hidesAsZero(raw) || scaleFactorHides(raw) || zoomBlows(raw));
  if (prop === "font-size") {
    if (rootPercentBlank(val) || starFaceBlank(val)) return true;
    if (writingGlyph() && faceResolvesTiny(val)) return true;
    if ((hidden as HideVars).containerBlock && (activePaint || activeInk || activePage) && containerBlockFace(val)) return true;
    if ((hidden as HideVars).containerInline && (writingGlyph() || activeInk || activePage) && containerInlineZeroFace(val)) return true;
    if (cqFaceTooSmall(val, (hidden as HideVars).containerInlinePx, "inline") || cqFaceTooSmall(val, (hidden as HideVars).containerBlockPx, "block")) return true;
    if ((writingGlyph() || activeInk) && containerInlineFace(val)) return true;
    const frame = (hidden as HideVars).frameClipPx;
    if ((writingGlyph() || activeInk) && frame != null && frame > 0) {
      const face = lengthDeskPx(val.replace(/!important/gi, "").trim()) ?? viewportDeskPx(val.replace(/!important/gi, "").trim());
      if (face != null && face > 0 && ((frame <= 20 && face >= 32) || (frame <= 160 && face >= 64))) return true;
    }
    return valueCanHide(val, hidden, (v) => hidesAsZero(v) || fontFaceTiny(v) || fontFaceHuge(v) || rootPercentBlank(v) || starFaceBlank(v));
  }
  if (prop === "font") return valueCanHide(val, hidden, fontShorthandHides);
  if (prop === "font-size-adjust") return fontAspectHides(val, hidden);
  if (prop === "letter-spacing") return valueCanHide(val, hidden, (v) => spacingHides(v, hidden, 3.1, 0.3) || letterSpreadHides(v));
  if (prop === "word-spacing") return valueCanHide(val, hidden, (v) => spacingHides(v, hidden, 20) || wordSpreadHides(v) || wordStackHides(v));
  if (prop === "-webkit-text-fill-color" || prop === "text-fill-color") {
    return valueCanHide(val, hidden, (raw) => pieceIsClearColor(raw) || colorIsPageLight(raw) || colorMissesDesk(raw));
  }
  if ((prop === "background-clip" || prop === "-webkit-background-clip") && activePaint) {
    return valueCanHide(val, hidden, (raw) => /\btext\b/i.test(raw.replace(/!important/gi, "")));
  }
  if (prop === "-webkit-text-security" || prop === "text-security") {
    return valueCanHide(val, hidden, (raw) => /^(?:disc|circle|square)$/i.test(raw.replace(/!important/gi, "").trim()));
  }
  if (prop === "-webkit-text-stroke" || prop === "text-stroke") return valueCanHide(val, hidden, (raw) => strokeShorthandHides(raw, hidden));
  if (prop === "text-decoration") return valueCanHide(val, hidden, (raw) => decorationShorthandHides(raw, hidden));
  if (prop === "text-indent") return indentPxHides(val, hidden);
  if (prop === "clip-path" || prop === "-webkit-clip-path") return clipHides(val, hidden);
  if ((prop === "background" || prop === "background-color") && pageDim() && /!important/i.test(val) && pageInkWash(val)) return true;
  if (borderEdgeHides(prop, val)) return true;
  if (prop === "clip") return namedFunctionCalls(val, ["rect"]).some((call) => rectHides(call.inner, hidden));
  if (prop === "mask" || prop === "mask-image" || prop === "-webkit-mask" || prop === "-webkit-mask-image") return maskHides(val, hidden);
  if (prop === "translate") {
    const args = splitTopWords(val.replace(/!important/gi, ""));
    return args.slice(0, 2).some((arg, index) => starShiftToken(arg, index === 0 ? "x" : "y", hidden) || shiftTokenCovers(arg, hidden) || writingNudgeToken(arg, index === 0 ? "x" : "y", hidden));
  }
  if (prop === "position") {
    return valueCanHide(val, hidden, (raw) => {
      const token = raw.replace(/!important/gi, "").trim().toLowerCase();
      if (token !== "absolute") return false;
      return activeStar || (activeRepeat && activeDivs >= 2);
    });
  }
  if (prop === "unicode-bidi" && (activePaint || activeInk || activeStar || (activeRepeat && activeDivs >= 2) || activePage)) {
    return valueCanHide(val, hidden, (raw) => /^(?:bidi-override|isolate-override)$/i.test(raw.replace(/!important/gi, "").trim()));
  }
  if (prop === "writing-mode") {
    return valueCanHide(val, hidden, (raw) => {
      const token = raw.replace(/!important/gi, "").trim().toLowerCase();
      if (!/^(?:vertical-rl|vertical-lr|sideways-rl|sideways-lr)$/.test(token)) return false;
      return activeStar || activeRoot || (activeRepeat && activeDivs >= 2);
    });
  }
  if (prop === "column-width") {
    return valueCanHide(val, hidden, (raw) => {
      const token = raw.replace(/!important/gi, "").trim();
      if (!token || /^(?:auto|initial|inherit|unset)$/i.test(token)) return false;
      if (hidesAsZero(token)) return true;
      const px = lengthDeskPx(token);
      if (px == null) return false;
      if (activeStar || (activeRepeat && activeDivs >= 2)) return px >= 0;
      // 40px still splits keeps. 48px shows the words. 22px was already a hairline.
      if (writingGlyph()) return Math.abs(px) <= 40;
      return Math.abs(px) <= 8;
    });
  }
  if (prop === "columns") {
    return valueCanHide(val, hidden, (raw) => {
      const px = columnLengthPx(raw);
      if (px == null) return false;
      if (activeStar || (activeRepeat && activeDivs >= 2)) return px <= 200;
      // 56px still splits keeps. 64px shows the words. 16px is single letters.
      if (writingGlyph()) return px <= 56;
      return px <= 12;
    });
  }
  if (SHIFT_PROP.has(prop)) {
    if ((activeEditorLine || writingGlyph()) && lineMarginOff(prop, val, hidden)) return true;
    if (verticalPushHides(prop, val)) return true;
    if (inlineInsetHides(prop, val, hidden)) return true;
    if (paddingViewportHides(prop, val, hidden) || marginViewportHides(prop, val, hidden) || pageMarginWalks(prop, val, hidden) || sidePushHides(prop, val, hidden) || sideLengthHides(prop, val, hidden) || paddingStackLength(prop, val)) return true;
    return shiftValueCovers(val, hidden);
  }
  if (prop === "mask-composite" || prop === "-webkit-mask-composite") {
    return valueCanHide(val, hidden, (raw) => /\b(?:exclude|xor|subtract|source-out|destination-out)\b/i.test(raw));
  }
  if (prop === "contain") {
    const words = val.toLowerCase().replace(/!important/gi, "").split(/[\s,]+/).filter(Boolean);
    return words.includes("strict") || (words.includes("size") && words.includes("paint"));
  }
  if (prop === "z-index" && (activePaint || activeInk || activePage || activeRepeat || activeStar || activeBorder || activeRecipe)) {
    return valueCanHide(val, hidden, (raw) => {
      const n = Number(raw.replace(/!important/gi, "").trim());
      return Number.isFinite(n) && n < 0;
    });
  }
  if (prop === "offset-path") return val.replace(/!important/gi, "").trim().toLowerCase() !== "none";
  if (prop === "offset") {
    const tight = val.replace(/!important/gi, "").trim().toLowerCase();
    if (tight === "none" || tight === "auto") return false;
    return /\b(?:path|ray|url|shape|border-box|content-box|padding-box|fill-box|stroke-box|view-box|margin-box)\b/.test(tight);
  }
  return false;
}

function parenDepthAt(value: string, index: number): number {
  let depth = 0;
  let quote = "";
  for (let i = 0; i < index && i < value.length; i += 1) {
    const ch = value[i] ?? "";
    const next = value[i + 1] ?? "";
    if (quote) {
      if (ch === "\\" && next) {
        i += 1;
        continue;
      }
      if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === "(") depth += 1;
    else if (ch === ")" && depth > 0) depth -= 1;
  }
  return depth;
}

function collectHideVars(css: string): HideVars {
  const raw = new Map<string, string>();
  const prop = /@property\s+(--[A-Za-z_][\w-]*)\s*\{/gi;
  for (const hit of css.matchAll(prop)) {
    const name = hit[1] ?? "";
    const open = (hit.index ?? 0) + hit[0].length - 1;
    const close = matchingBrace(css, open);
    if (!name || close < 0) continue;
    const init = /initial-value\s*:\s*([^;}{]+)/i.exec(css.slice(open + 1, close));
    if (init?.[1]) raw.set(name, init[1].trim());
  }
  for (const hit of css.matchAll(/--([A-Za-z_][\w-]*)\s*:\s*([^;}{]+)/g)) {
    if (parenDepthAt(css, hit.index ?? 0) > 0) continue;
    raw.set(`--${hit[1]}`, (hit[2] ?? "").trim());
  }
  const hidden: HideVars = new Set();
  hidden.defined = raw;
  const hides = (value: string) =>
    valueCanHide(value, hidden, (v) => {
      const token = v.replace(/!important/gi, "").replace(/\s+/g, "").toLowerCase();
      return token === "none" || token === "hidden" || token === "collapse" || hidesAsZero(v);
    });
  let changed = true;
  while (changed) {
    changed = false;
    for (const [name, value] of raw) {
      if (hidden.has(name)) continue;
      if (hides(value)) {
        hidden.add(name);
        changed = true;
      }
    }
  }
  const clips = new Set<string>();
  hidden.clips = clips;
  let clipChanged = true;
  while (clipChanged) {
    clipChanged = false;
    for (const [name, value] of raw) {
      if (clips.has(name)) continue;
      if (clipHides(value, hidden)) {
        clips.add(name);
        clipChanged = true;
      }
    }
  }
  const masks = new Set<string>();
  hidden.masks = masks;
  let maskChanged = true;
  while (maskChanged) {
    maskChanged = false;
    for (const [name, value] of raw) {
      if (masks.has(name)) continue;
      if (maskHides(value, hidden)) {
        masks.add(name);
        maskChanged = true;
      }
    }
  }
  return hidden;
}

const BOX_SIZE = new Set(["height", "width", "max-height", "max-width", "block-size", "inline-size", "max-block-size", "max-inline-size"]);

type Sib = { index: number; count: number };
const HTML_SIB: Sib = { index: 1, count: 1 };
const BODY_SIB: Sib = { index: 2, count: 2 };
/** The open paragraph is the first child of the editor. The editor holds eight blocks. */
const LINE_SIB: Sib = { index: 1, count: 8 };
let activeSib: Sib | null = null;
let activeInk = false;
let activeStar = false;
let activeRepeat = false;
let activeChain = false;
let activePaint = false;
let activePage = false;
let activeStack = false;
let activeDivs = 0;
let activeRoot = false;
let activeHtml = false;
let activeLead = false;
let activeRecipe = false;
let activeBorder = false;
/** True only when the rule matches a paragraph on the open page. A heading is taller, and a class is not this. */
let activeLine = false;
/** .quire-doc p is that same line. scaleY(0.5) still reads. display:none on it blanks the sentence. */
let activeEditorLine = false;
/** True only when every open-page match is the sheet frame or the recipe box. A bare div also matches those, and 8in on every div is a different rule. */
let activeFrameOnly = false;
let containerBlockOpen = false;
let containerInlineOpen = false;
let containerInlinePxOpen: number | null = null;
let containerBlockPxOpen: number | null = null;
/** A light-only color-scheme on a box that wraps the writing, possibly in another rule. */
let schemeLightOpen = false;
/** True when this rule is the editor class. That class sets the ink. The sheet class does not. */
let activeSchemeTarget = false;
/** Custom properties for the sheet being scrubbed. A taken if(style()) uses this when the length reader was not handed the set. */
let activeDefined: Map<string, string> | undefined;
let pluginSheetInk = false;
let editorNowrap = false;
let editorStrokePx = 0;
let editorStrokeSheet = false;
const editorStrikeBySel = new Map<string, { on: boolean; sheet: boolean; px: number }>();
/** A nowrap on the open line, including one split into a second rule for the same paragraph. */
const editorLineNowrap = new Set<string>();

function strikeKey(selector: string): string {
  return selector.trim().replace(/\s+/g, " ").toLowerCase();
}
/** A rect on the padded writing box, not on the paragraph. */
let activeBoxWindow = false;
const editorBoxUnion = new Map<string, { inlineClip: boolean; blockClip: boolean; inkClip: boolean }>();
/** True when the add-on itself positions a box. A percent band then belongs to that box. Otherwise it belongs to the sheet. */
let bandPositioned = false;

function withSib<T>(sib: Sib, fn: () => T): T {
  const prev = activeSib;
  activeSib = sib;
  try {
    return fn();
  } finally {
    activeSib = prev;
  }
}

function declarationHidesFor(piece: string, hidden: Set<string>, profiles: Sib[]): boolean {
  if (declarationHidesDesk(piece, hidden)) return true;
  if (profiles.some((sib) => withSib(sib, () => declarationHidesDesk(piece, hidden)))) return true;
  return activeLine && withSib(LINE_SIB, () => declarationHidesDesk(piece, hidden));
}

function isBoxClip(part: string): boolean {
  const piece = pieceProp(part);
  if (!piece) return false;
  return overflowClips(piece.prop, piece.val) != null;
}

function isPaintContain(part: string): boolean {
  const piece = pieceProp(part);
  if (!piece || piece.prop !== "contain") return false;
  const words = piece.val.toLowerCase().replace(/!important/gi, "").split(/[\s,]+/).filter(Boolean);
  return words.includes("paint") || words.includes("content") || words.includes("strict");
}

function isBoxZero(part: string, hidden: Set<string>): boolean {
  const idx = part.indexOf(":");
  if (idx <= 0) return false;
  const prop = part.slice(0, idx).trim().toLowerCase().replace(/\s+/g, "");
  return BOX_SIZE.has(prop) && valueCanHide(part.slice(idx + 1), hidden, hidesAsZero);
}

function isPageSliver(part: string): boolean {
  if (!activePage && !activePaint) return false;
  const piece = pieceProp(part);
  if (!piece || !BOX_SIZE.has(piece.prop)) return false;
  const px = lengthDeskPx(piece.val.replace(/!important/gi, "").trim());
  return px != null && px >= 0 && px <= 12;
}

/** A zero width or height plus a clip overflow hides the desk. A full-height scroll stays. A class may still collapse. */
function boxCollapses(parts: string[], hidden: Set<string>): boolean {
  return parts.some((part) => isBoxClip(part)) && parts.some((part) => isBoxZero(part, hidden) || isPageSliver(part));
}

function boxCollapsesFor(parts: string[], hidden: Set<string>, profiles: Sib[]): boolean {
  if (boxCollapses(parts, hidden)) return true;
  return profiles.some((sib) => withSib(sib, () => boxCollapses(parts, hidden)));
}

function isBoxZeroFor(part: string, hidden: Set<string>, profiles: Sib[]): boolean {
  if (isBoxZero(part, hidden)) return true;
  return profiles.some((sib) => withSib(sib, () => isBoxZero(part, hidden)));
}

function paintCollapsesFor(parts: string[], hidden: Set<string>, profiles: Sib[]): boolean {
  if (!parts.some((part) => isPaintContain(part))) return false;
  return parts.some((part) => isBoxZeroFor(part, hidden, profiles) || containPaintSliver(part));
}

/** contain:paint clips to the box. height:24px on a star, or height:8px on every div, then leaves nothing. The size on its own still spills. */
function containPaintSliver(part: string): boolean {
  if (!activeStar && !activeRoot && !(activePage && !activePaint) && !(activeRepeat && activeDivs >= 2)) return false;
  const piece = pieceProp(part);
  if (!piece || !BOX_SIZE.has(piece.prop)) return false;
  const px = lengthDeskPx(piece.val.replace(/!important/gi, "").trim());
  if (px == null || px < 0) return false;
  if (/height|block-size/.test(piece.prop)) return px <= 24;
  return px <= 8;
}

function elementPaintPair(profiles: Sib[], hidden: Set<string>): boolean {
  const flags = hidden as HideVars;
  if (profiles.length === 0 && flags.contentsPaintZero) return true;
  return profiles.some((profile) => (profile === HTML_SIB && flags.htmlPaintZero) || (profile === BODY_SIB && flags.bodyPaintZero));
}

function paintPieceDrops(part: string, hidden: Set<string>, profiles: Sib[], paint: boolean): boolean {
  return paint && (isPaintContain(part) || isBoxZeroFor(part, hidden, profiles));
}

const MASK_IMAGE_PROP = new Set(["mask", "mask-image", "-webkit-mask", "-webkit-mask-image"]);
const MASK_SIZE_PROP = new Set(["mask-size", "-webkit-mask-size"]);

function isRealMask(part: string, hidden: Set<string>): boolean {
  const piece = pieceProp(part);
  if (!piece || !MASK_IMAGE_PROP.has(piece.prop)) return false;
  const value = piece.val.replace(/!important/gi, "").trim();
  if (!value || /^none$/i.test(value)) return false;
  if (maskHides(value, hidden)) return false;
  return true;
}

function isMaskSizeZero(part: string, hidden: Set<string>): boolean {
  const piece = pieceProp(part);
  if (!piece || !MASK_SIZE_PROP.has(piece.prop)) return false;
  const tokens = splitTopWords(piece.val.replace(/!important/gi, "")).filter(Boolean);
  return tokens.some((token) => valueCanHide(token, hidden, hidesAsZero));
}

function elementMaskPair(profiles: Sib[], hidden: Set<string>): boolean {
  const flags = hidden as HideVars;
  if (profiles.length === 0 && flags.contentsMaskZero) return true;
  return profiles.some((profile) => (profile === HTML_SIB && flags.htmlMaskZero) || (profile === BODY_SIB && flags.bodyMaskZero));
}

function maskCollapsesFor(parts: string[], hidden: Set<string>, profiles: Sib[]): boolean {
  if (parts.some((part) => isRealMask(part, hidden)) && parts.some((part) => isMaskSizeZero(part, hidden))) return true;
  return elementMaskPair(profiles, hidden);
}

function maskZeroDrops(part: string, hidden: Set<string>, on: boolean): boolean {
  return on && (isRealMask(part, hidden) || isMaskSizeZero(part, hidden));
}

function maskSizeIsSliver(part: string): boolean {
  const piece = pieceProp(part);
  if (!piece || !MASK_SIZE_PROP.has(piece.prop)) return false;
  const tokens = splitTopWords(piece.val.replace(/!important/gi, "")).filter((token) => token.toLowerCase() !== "auto");
  if (!tokens.length) return false;
  return tokens.every((token) => {
    if (hidesAsZero(token)) return true;
    const px = lengthPx(token);
    return px != null && Math.abs(px) <= 2;
  });
}

/** A no-repeat mask the size of a pixel, parked off the page, hides the line. A mask that still covers stays. */
function parkedMask(parts: string[], hidden: Set<string>): boolean {
  if (!parts.some((part) => isRealMask(part, hidden))) return false;
  if (!parts.some((part) => maskSizeIsSliver(part))) return false;
  const repeat = parts.some((part) => {
    const piece = pieceProp(part);
    return Boolean(piece && (piece.prop === "mask-repeat" || piece.prop === "-webkit-mask-repeat") && /no-repeat/i.test(piece.val));
  });
  if (!repeat) return false;
  return parts.some((part) => {
    const piece = pieceProp(part);
    return Boolean(piece && (piece.prop === "mask-position" || piece.prop === "-webkit-mask-position") && shiftValueCovers(piece.val, hidden));
  });
}

function parkedMaskDrops(part: string, on: boolean): boolean {
  if (!on) return false;
  const piece = pieceProp(part);
  if (!piece) return false;
  return /^(?:-webkit-)?mask(?:-image|-size|-position|-repeat)?$/.test(piece.prop) || piece.prop === "mask" || piece.prop === "-webkit-mask";
}

function maskAxisThin(token: string): boolean {
  const resolved = resolvedSide(token);
  if (resolved?.unit === "%") return resolved.n >= 0 && resolved.n <= 8;
  const px = resolved && resolved.unit ? lengthDeskPx(`${resolved.n}${resolved.unit}`) : lengthDeskPx(token);
  return px != null && px >= 0 && px <= 72;
}

function maskAxisLong(token: string): boolean {
  if (/^(?:auto|cover|contain)$/i.test(token)) return true;
  const resolved = resolvedSide(token);
  if (resolved?.unit === "%") return resolved.n >= 50;
  const px = resolved && resolved.unit ? lengthDeskPx(`${resolved.n}${resolved.unit}`) : lengthDeskPx(token);
  return px != null && px >= 400;
}

/** 38% of the line leaves page. off the sheet. 39% still leaves a scrap of page. 286px is the same short edge. 300px still reaches it. */
function maskWidthMissesLine(token: string): boolean {
  const resolved = resolvedSide(token);
  if (resolved?.unit === "%") return resolved.n >= 0 && resolved.n <= 38;
  const px = resolved && resolved.unit ? lengthDeskPx(`${resolved.n}${resolved.unit}`) : lengthDeskPx(token);
  if (px != null && px >= 0 && px <= 286) return true;
  if (!writingGlyph() && !activeInk) return false;
  const span = writingSpanPx(token);
  return span != null && span >= 0 && span <= 286;
}

/** A mask this tall still holds the first line. A strip does not. */
function maskHeightCoversLine(token: string): boolean {
  if (/^(?:auto|cover|contain)$/i.test(token)) return true;
  const resolved = resolvedSide(token);
  if (resolved?.unit === "%") return resolved.n >= 12;
  const px = resolved && resolved.unit ? lengthDeskPx(`${resolved.n}${resolved.unit}`) : lengthDeskPx(token);
  return px != null && px >= 40;
}

function filledCss(value: string, hidden?: Set<string>): string {
  if (!hidden) return value;
  const next = fillVars(value, hidden);
  return next.trim() ? next : value;
}

/** A no-repeat mask the height of a strip, or a few pixels square, covers none of the writing. A width of 38% or 286px leaves page. off the sheet. 39% still leaves a scrap of page. A mask that still covers stays. var(--w) follows the same width. */
function maskSizeIsStrip(part: string, hidden?: Set<string>): boolean {
  const piece = pieceProp(part);
  if (!piece || !MASK_SIZE_PROP.has(piece.prop)) return false;
  const dims = splitTopWords(filledCss(piece.val, hidden).replace(/!important/gi, "")).filter((token) => !/^(?:round|space)$/i.test(token));
  if (!dims.length) return false;
  const width = dims[0] ?? "";
  const height = dims[1] ?? width;
  const thinW = maskAxisThin(width);
  const thinH = maskAxisThin(height);
  if (thinW && thinH) return true;
  if ((thinW || maskWidthMissesLine(width)) && (maskAxisLong(height) || maskHeightCoversLine(height))) return true;
  return thinH && maskAxisLong(width);
}

function maskRepeatNone(part: string, hidden?: Set<string>): boolean {
  const piece = pieceProp(part);
  if (!piece || (piece.prop !== "mask-repeat" && piece.prop !== "-webkit-mask-repeat")) return false;
  return /no-repeat/i.test(filledCss(piece.val, hidden));
}

function maskStrip(parts: string[], hidden: Set<string>): boolean {
  if (!parts.some((part) => isRealMask(part, hidden))) return false;
  if (!parts.some((part) => maskSizeIsStrip(part, hidden))) return false;
  return parts.some((part) => maskRepeatNone(part, hidden));
}

function maskStripDrops(part: string, on: boolean, hidden?: Set<string>): boolean {
  return on && maskSizeIsStrip(part, hidden);
}

const DESK_PX = 800;

type MaskPlace = { place: number; origin: number };

function maskLen(token: string, writing: boolean): number | null {
  if (!writing) return lengthDeskPx(token);
  const unit = lengthUnit(token);
  if (unit === "em") return writingFacePx(token);
  const compact = token.replace(/!important/gi, "").replace(/\s+/g, "");
  const parsed = parseMathSum(compact, 0);
  if (parsed && parsed.i === compact.length && Number.isFinite(parsed.n)) {
    if (unit === "lh" || unit === "rlh") return parsed.n * 30.6;
    if (unit === "ch" || unit === "rch") return parsed.n * 9;
  }
  return lengthDeskPx(token);
}

function maskPlace(token: string, axis: "x" | "y", writing = false): MaskPlace | null {
  const t = token.trim().toLowerCase();
  if (t === "center") return { place: DESK_PX / 2, origin: 0.5 };
  if (axis === "x" && (t === "left" || t === "x-start")) return { place: 0, origin: 0 };
  if (axis === "x" && (t === "right" || t === "x-end")) return { place: DESK_PX, origin: 1 };
  if (axis === "y" && (t === "top" || t === "y-start")) return { place: 0, origin: 0 };
  if (axis === "y" && (t === "bottom" || t === "y-end")) return { place: DESK_PX, origin: 1 };
  const resolved = resolvedSide(t);
  if (resolved?.unit === "%") return { place: (resolved.n / 100) * DESK_PX, origin: resolved.n / 100 };
  if (resolved && !resolved.unit) return resolved.n === 0 ? { place: 0, origin: 0 } : null;
  const px = maskLen(t, writing);
  if (px == null) return null;
  return { place: px, origin: 0 };
}

const MASK_H_KEY = /^(?:left|right|x-start|x-end|center)$/i;
const MASK_V_KEY = /^(?:top|bottom|y-start|y-end|center)$/i;

/** left 0 top 18px is the same park as 0 18px. The keyword can lead either axis. */
function maskPlacesLong(tokens: string[], writing: boolean): { x: MaskPlace; y: MaskPlace } | null {
  let x: MaskPlace | null = null;
  let y: MaskPlace | null = null;
  let i = 0;
  while (i < tokens.length) {
    const word = tokens[i] ?? "";
    const horiz = /^(?:left|right|x-start|x-end)$/i.test(word);
    const vert = /^(?:top|bottom|y-start|y-end)$/i.test(word);
    const center = /^center$/i.test(word);
    if (!horiz && !vert && !center) return null;
    const next = tokens[i + 1] ?? "";
    const offset = next && !MASK_H_KEY.test(next) && !MASK_V_KEY.test(next);
    let px = offset ? maskLen(next, writing) : 0;
    if (offset && px == null && /^[+-]?(?:0+)(?:\.0+)?$/.test(next.trim())) px = 0;
    if (offset && px == null) return null;
    i += offset ? 2 : 1;
    if (center) {
      const spot = { place: DESK_PX / 2, origin: 0.5 };
      if (!x) x = spot;
      else if (!y) y = spot;
      else return null;
      continue;
    }
    if (horiz) {
      if (x) return null;
      const fromEnd = /^(?:right|x-end)$/i.test(word);
      x = fromEnd ? { place: DESK_PX - (px ?? 0), origin: 1 } : { place: px ?? 0, origin: 0 };
      continue;
    }
    if (y) return null;
    const fromEnd = /^(?:bottom|y-end)$/i.test(word);
    y = fromEnd ? { place: DESK_PX - (px ?? 0), origin: 1 } : { place: px ?? 0, origin: 0 };
  }
  return { x: x ?? { place: DESK_PX / 2, origin: 0.5 }, y: y ?? { place: DESK_PX / 2, origin: 0.5 } };
}

function maskPlaces(value: string, writing = false): { x: MaskPlace; y: MaskPlace } | null {
  const tokens = splitTopWords(value.replace(/!important/gi, "")).filter((token) => token && !/^(?:round|space)$/i.test(token));
  if (!tokens.length) return null;
  if (tokens.length > 2) return maskPlacesLong(tokens, writing);
  const horiz = /^(?:left|right|x-start|x-end)$/i;
  const vert = /^(?:top|bottom|y-start|y-end)$/i;
  let xTok = tokens[0] ?? "center";
  let yTok = tokens[1] ?? "center";
  if (tokens.length === 2 && vert.test(tokens[0] ?? "") && horiz.test(tokens[1] ?? "")) {
    yTok = tokens[0] ?? "center";
    xTok = tokens[1] ?? "center";
  } else if (tokens.length === 1 && vert.test(tokens[0] ?? "")) {
    yTok = tokens[0] ?? "center";
    xTok = "center";
  }
  const x = maskPlace(xTok, "x", writing);
  const y = maskPlace(yTok, "y", writing);
  if (!x || !y) return null;
  return { x, y };
}

function maskExtent(value: string): { w: number; h: number } | null {
  const dims = splitTopWords(value.replace(/!important/gi, "")).filter((token) => token && !/^(?:round|space)$/i.test(token));
  if (!dims.length) return null;
  const axis = (token: string) => {
    if (/^(?:auto|cover|contain)$/i.test(token)) return DESK_PX;
    const resolved = resolvedSide(token);
    if (resolved?.unit === "%") return (resolved.n / 100) * DESK_PX;
    if (resolved && resolved.unit) return lengthDeskPx(`${resolved.n}${resolved.unit}`);
    return lengthDeskPx(token);
  };
  const w = axis(dims[0] ?? "");
  const h = axis(dims[1] ?? dims[0] ?? "");
  if (w == null || h == null) return null;
  return { w, h };
}

/** The mask image still covers the first line. A window parked off that line does not. */
function maskWindowShows(sizeVal: string, posVal: string, writing = false): boolean {
  const size = maskExtent(sizeVal);
  const place = maskPlaces(posVal, writing);
  if (!size || !place) return true;
  const y0 = place.y.place - size.h * place.y.origin;
  const x0 = place.x.place - size.w * place.x.origin;
  return y0 <= 8 && y0 + size.h >= 80 && x0 <= 40 && x0 + size.w >= 240;
}

/** mask-position-y is only the block axis. 18px parks the line off. 16px still shows it. */
function maskYOffset(value: string, writing: boolean): number | null {
  const tokens = splitTopWords(value.replace(/!important/gi, "")).filter((token) => token && !/^(?:round|space)$/i.test(token));
  if (tokens.length === 1) {
    if (/^(?:top|y-start)$/i.test(tokens[0] ?? "")) return 0;
    if (/^(?:bottom|y-end|center)$/i.test(tokens[0] ?? "")) return null;
    return maskLen(tokens[0] ?? "", writing);
  }
  if (tokens.length === 2 && /^(?:top|y-start)$/i.test(tokens[0] ?? "")) return maskLen(tokens[1] ?? "", writing);
  return null;
}

function maskShiftMisses(parts: string[], hidden: Set<string>): boolean {
  if (!parts.some((part) => isRealMask(part, hidden))) return false;
  const repeat = parts.some((part) => maskRepeatNone(part, hidden));
  if (!repeat) return false;
  const size = parts.map((part) => pieceProp(part)).find((piece) => piece && (piece.prop === "mask-size" || piece.prop === "-webkit-mask-size"));
  const pos = parts.map((part) => pieceProp(part)).find((piece) => piece && (piece.prop === "mask-position" || piece.prop === "-webkit-mask-position"));
  const yLong = parts.map((part) => pieceProp(part)).find((piece) => piece && (piece.prop === "mask-position-y" || piece.prop === "-webkit-mask-position-y"));
  if (writingGlyph()) {
    if (pos) {
      const place = maskPlaces(filledCss(pos.val, hidden), true);
      if (place && place.y.origin === 0 && place.y.place >= 18 && place.y.place <= 240) return true;
    }
    if (yLong) {
      const y = maskYOffset(filledCss(yLong.val, hidden), true);
      if (y != null && y >= 18 && y <= 240) return true;
    }
  }
  if (!size || !pos) return false;
  const sizeVal = filledCss(size.val, hidden);
  const posVal = filledCss(pos.val, hidden);
  return !maskWindowShows(sizeVal, posVal, writingGlyph()) && maskWindowShows(sizeVal, "0px 0px", writingGlyph());
}

function maskShiftDrops(part: string, on: boolean): boolean {
  if (!on) return false;
  const piece = pieceProp(part);
  return Boolean(piece && /^(?:-webkit-)?mask-position(?:-[xy])?$/.test(piece.prop));
}

function sizeLikeToken(token: string): boolean {
  if (/^(?:auto|cover|contain)$/i.test(token)) return true;
  const compact = token.replace(/\s+/g, "");
  const parsed = parseMathSum(compact, 0);
  return Boolean(parsed && parsed.i === compact.length && Number.isFinite(parsed.n));
}

function readCssToken(value: string, at: number): { text: string; end: number } | null {
  let i = at;
  while (value[i] === " " || value[i] === "\t") i += 1;
  if (i >= value.length) return null;
  const start = i;
  let depth = 0;
  let quote = "";
  while (i < value.length) {
    const ch = value[i] ?? "";
    const next = value[i + 1] ?? "";
    if (quote) {
      if (ch === "\\" && next) {
        i += 2;
        continue;
      }
      if (ch === quote) quote = "";
      i += 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      i += 1;
      continue;
    }
    if (ch === "(") {
      depth += 1;
      i += 1;
      continue;
    }
    if (ch === ")" && depth > 0) {
      depth -= 1;
      i += 1;
      continue;
    }
    if (depth === 0 && (ch === " " || ch === "\t" || ch === "," || ch === "/")) break;
    i += 1;
  }
  const text = value.slice(start, i).trim();
  if (!text) return null;
  return { text, end: i };
}

/** A slash size inside mask: that is only a strip. The position and the image stay. */
function slashStrip(layer: string): { from: number; to: number } | null {
  let depth = 0;
  let quote = "";
  for (let i = 0; i < layer.length; i += 1) {
    const ch = layer[i] ?? "";
    const next = layer[i + 1] ?? "";
    if (quote) {
      if (ch === "\\" && next) {
        i += 1;
        continue;
      }
      if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === "(") {
      depth += 1;
      continue;
    }
    if (ch === ")" && depth > 0) {
      depth -= 1;
      continue;
    }
    if (depth !== 0 || ch !== "/") continue;
    let j = i + 1;
    const tokens: string[] = [];
    while (tokens.length < 2) {
      const token = readCssToken(layer, j);
      if (!token || !sizeLikeToken(token.text)) break;
      tokens.push(token.text);
      j = token.end;
    }
    if (!tokens.length) return null;
    if (!maskSizeIsStrip(`mask-size:${tokens.join(" ")}`)) return null;
    if (!/(?:^|[\s,/])no-repeat(?=$|[\s,/])/i.test(layer)) return null;
    return { from: i, to: j };
  }
  return null;
}

function slashSizeSpan(layer: string): { from: number; to: number } | null {
  let depth = 0;
  let quote = "";
  for (let i = 0; i < layer.length; i += 1) {
    const ch = layer[i] ?? "";
    const next = layer[i + 1] ?? "";
    if (quote) {
      if (ch === "\\" && next) {
        i += 1;
        continue;
      }
      if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === "(") {
      depth += 1;
      continue;
    }
    if (ch === ")" && depth > 0) {
      depth -= 1;
      continue;
    }
    if (depth !== 0 || ch !== "/") continue;
    let j = i + 1;
    const tokens: string[] = [];
    while (tokens.length < 2) {
      const token = readCssToken(layer, j);
      if (!token || !(sizeLikeToken(token.text) || /^var\(/i.test(token.text))) break;
      tokens.push(token.text);
      j = token.end;
    }
    if (!tokens.length) return null;
    return { from: i, to: j };
  }
  return null;
}

function stripMaskLayer(layer: string, hidden?: Set<string>): string {
  const measured = filledCss(layer, hidden);
  if (!slashStrip(measured)) return layer;
  const hit = slashSizeSpan(layer);
  if (!hit) return layer;
  return `${layer.slice(0, hit.from)} ${layer.slice(hit.to)}`.replace(/[ \t]{2,}/g, " ").trim();
}

function isMaskPosToken(text: string): boolean {
  if (/^(?:left|right|top|bottom|center|x-start|x-end|y-start|y-end)$/i.test(text)) return true;
  return resolvedSide(text) != null || lengthDeskPx(text) != null;
}

function layerTokens(layer: string): { text: string; from: number; to: number }[] {
  const tokens: { text: string; from: number; to: number }[] = [];
  let i = 0;
  while (i < layer.length) {
    while (layer[i] === " " || layer[i] === "\t") i += 1;
    if (i >= layer.length) break;
    if (layer[i] === "/") {
      tokens.push({ text: "/", from: i, to: i + 1 });
      i += 1;
      continue;
    }
    const token = readCssToken(layer, i);
    if (!token) break;
    tokens.push({ text: token.text, from: i, to: token.end });
    i = token.end;
  }
  return tokens;
}

/** A position in mask: that parks a window off the first line. The size and the image stay. A custom property follows the same park. */
function stripParkedPosition(layer: string, hidden?: Set<string>): string {
  const measured = filledCss(layer, hidden);
  if (!/(?:^|[\s,/])no-repeat(?=$|[\s,/])/i.test(measured)) return layer;
  const tokens = layerTokens(layer);
  const slash = tokens.findIndex((token) => token.text === "/");
  if (slash < 0) return layer;
  const pos: { text: string; from: number; to: number }[] = [];
  for (let i = slash - 1; i >= 0; i -= 1) {
    const token = tokens[i];
    if (!token || !(isMaskPosToken(token.text) || /^var\(/i.test(token.text))) break;
    pos.unshift(token);
  }
  if (!pos.length) return layer;
  const measuredTokens = layerTokens(measured);
  const measuredSlash = measuredTokens.findIndex((token) => token.text === "/");
  if (measuredSlash < 0) return layer;
  const size: string[] = [];
  for (let i = measuredSlash + 1; i < measuredTokens.length && size.length < 2; i += 1) {
    if (!sizeLikeToken(measuredTokens[i]?.text ?? "")) break;
    size.push(measuredTokens[i]?.text ?? "");
  }
  if (!size.length) return layer;
  const measuredPos: string[] = [];
  for (let i = measuredSlash - 1; i >= 0; i -= 1) {
    const token = measuredTokens[i];
    if (!token || !isMaskPosToken(token.text)) break;
    measuredPos.unshift(token.text);
  }
  if (!measuredPos.length) return layer;
  const sizeVal = size.join(" ");
  const posVal = measuredPos.join(" ");
  if (maskWindowShows(sizeVal, posVal, writingGlyph()) || !maskWindowShows(sizeVal, "0px 0px", writingGlyph())) return layer;
  const from = pos[0]?.from ?? 0;
  const to = pos[pos.length - 1]?.to ?? from;
  return `${layer.slice(0, from)} ${layer.slice(to)}`.replace(/[ \t]{2,}/g, " ").trim();
}

function softenMaskShorthand(part: string, hidden?: Set<string>): string {
  const piece = pieceProp(part);
  if (!piece || (piece.prop !== "mask" && piece.prop !== "-webkit-mask")) return part;
  const layers = splitArgs(piece.val);
  if (!layers.length) return part;
  const next = layers.map((layer) => stripParkedPosition(stripMaskLayer(layer, hidden), hidden)).join(",");
  if (next.replace(/\s+/g, "") === piece.val.replace(/\s+/g, "")) return part;
  const idx = part.indexOf(":");
  return `${part.slice(0, idx + 1)}${next}`;
}

function pieceProp(part: string): { prop: string; val: string } | null {
  const idx = part.indexOf(":");
  if (idx <= 0) return null;
  const prop = part.slice(0, idx).trim().toLowerCase().replace(/\s+/g, "");
  const val = part.slice(idx + 1).trim();
  if (!prop || !val) return null;
  return { prop, val };
}

function isBackHidden(part: string): boolean {
  const piece = pieceProp(part);
  if (!piece) return false;
  return (piece.prop === "backface-visibility" || piece.prop === "-webkit-backface-visibility") && /\bhidden\b/i.test(piece.val);
}

function isBackTurn(part: string, hidden: Set<string>): boolean {
  const piece = pieceProp(part);
  if (!piece) return false;
  if (piece.prop === "rotate") return rotatePropertyBack(piece.val, hidden);
  if (piece.prop === "transform" || piece.prop === "-webkit-transform") return transformBackTurn(piece.val, hidden);
  return false;
}

function isNowrap(part: string): boolean {
  const piece = pieceProp(part);
  if (!piece) return false;
  if (piece.prop === "text-wrap" || piece.prop === "text-wrap-mode") return /\bnowrap\b/i.test(piece.val);
  if (piece.prop !== "white-space") return false;
  const tokens = piece.val.replace(/!important/gi, "").toLowerCase().split(/[\s,]+/).filter(Boolean);
  return tokens.some((token) => token === "nowrap" || token === "pre");
}

function indentCovers(value: string, hidden: Set<string>): boolean {
  if (shiftValueCovers(value, hidden)) return true;
  const px = lengthDeskPx(value);
  return px != null && Math.abs(px) >= 1000;
}

function isIndentCover(part: string, hidden: Set<string>): boolean {
  const piece = pieceProp(part);
  return Boolean(piece && piece.prop === "text-indent" && indentCovers(piece.val, hidden));
}

/** A clipped line of 0.25, or a length of 7px or less, is a hairline. 0.3 and 8px still read. 0.4em still reads. 0.2em does not. A length with no clip stays. */
function isLineFlat(part: string, hidden: Set<string>): boolean {
  const piece = pieceProp(part);
  if (!piece || piece.prop !== "line-height") return false;
  return valueCanHide(piece.val, hidden, (raw) => {
    const token = raw.replace(/!important/gi, "").trim();
    if (hidesAsZero(token)) return true;
    if (/[a-z%]/i.test(token)) {
      const px = writingFacePx(token) ?? lengthDeskPx(token);
      return px != null && px > 0 && px <= 7;
    }
    const n = Number(token);
    return Number.isFinite(n) && n >= 0 && n <= 0.25;
  });
}

/** A back-face flip, a full indent on one line, or a flat line inside a clip, hides the desk only as a pair. Either one alone stays. line-height 0.25 inside the clip is a sliver. 0.3 still reads. A clipped length of 7px is a hairline. 8px still reads. */
function pairedHide(parts: string[], hidden: Set<string>): (part: string) => boolean {
  const back = parts.some((part) => isBackHidden(part)) && parts.some((part) => isBackTurn(part, hidden));
  const indent = parts.some((part) => isNowrap(part)) && parts.some((part) => isBoxClip(part)) && parts.some((part) => isIndentCover(part, hidden));
  const flatLine = parts.some((part) => isLineFlat(part, hidden)) && parts.some((part) => isBoxClip(part));
  return (part) => (back && (isBackHidden(part) || isBackTurn(part, hidden))) || (indent && isIndentCover(part, hidden)) || (flatLine && isLineFlat(part, hidden));
}

const BLOCK_SLIVER = new Set(["height", "max-height", "block-size", "max-block-size"]);
const INLINE_SLIVER = new Set(["width", "max-width", "inline-size", "max-inline-size"]);
const TRACK_PROP = new Set(["grid-template-rows", "grid-template-columns", "grid-auto-rows", "grid-auto-columns", "grid-template", "grid"]);

type ClipScope = { body: boolean; whole: boolean };

function deskClipScope(selector: string): ClipScope {
  let body = false;
  let whole = false;
  for (const part of splitSelectorList(selector)) {
    const text = part.trim();
    if (!text || text.includes("::")) continue;
    if (selectorMatchesEl(text, BODY_EL)) body = true;
    if (selectorMatchesEl(text, HTML_EL) && selectorMatchesEl(text, BODY_EL) && CHILD_PROBES.some((el) => selectorMatchesEl(text, el))) whole = true;
  }
  return { body, whole };
}

function sliverLength(value: string, hidden: Set<string>, limit: number): boolean {
  return valueCanHide(value, hidden, (raw) => {
    const tokens = splitTopWords(raw.replace(/!important/gi, "")).filter(Boolean);
    if (tokens.length !== 1) return false;
    const px = lengthDeskPx(tokens[0] ?? "");
    return px != null && px >= 0 && px <= limit;
  });
}

function overflowClips(prop: string, value: string): "both" | "block" | "inline" | null {
  if (!/\b(?:hidden|clip)\b/i.test(value)) return null;
  if (prop === "overflow") return "both";
  if (prop === "overflow-y" || prop === "overflow-block") return "block";
  if (prop === "overflow-x" || prop === "overflow-inline") return "inline";
  return null;
}

function rowTrackZero(token: string): boolean {
  const next = token.replace(/!important/gi, "").trim();
  if (!next) return false;
  if (hidesAsZero(next) || /^0+fr$/i.test(next.replace(/\s+/g, ""))) return true;
  const minmax = /^minmax\(([\s\S]*)\)$/i.exec(next);
  if (minmax) {
    const args = splitArgs(minmax[1] ?? "").map((part) => part.trim()).filter(Boolean);
    return args.length >= 2 && rowTrackZero(args[0] ?? "") && rowTrackZero(args[1] ?? "");
  }
  const repeat = /^repeat\(([\s\S]*)\)$/i.exec(next);
  if (!repeat) return false;
  const args = splitArgs(repeat[1] ?? "").map((part) => part.trim()).filter(Boolean);
  const first = splitTopWords(args.slice(1).join(" ")).find(Boolean) ?? "";
  return Boolean(first && rowTrackZero(first));
}

function firstRowZero(value: string): boolean {
  const body = value.replace(/!important/gi, "").trim();
  const track = splitTopWords(body).find((part) => part && !/^(?:none|auto|subgrid|masonry)$/i.test(part));
  return Boolean(track && rowTrackZero(track));
}

/** A zero grid row on the writing box is only a hide when the open line also clips. 0fr on its own still shows the sentence. */
function editorGridCollapses(css: string): boolean {
  let zeroRow = false;
  let lineClip = false;
  eachCssRule(css, (selector, body) => {
    const parts = splitCssDeclarations(body)
      .map((part) => pieceProp(part.trim()))
      .filter((piece): piece is { prop: string; val: string } => Boolean(piece));
    if (editorBoxSelector(selector)) {
      const grid = parts.some((piece) => piece.prop === "display" && /\b(?:inline-)?grid\b/i.test(piece.val));
      const rows = parts.find((piece) => piece.prop === "grid-template-rows" || piece.prop === "grid-template");
      if (grid && rows && firstRowZero(rows.val)) zeroRow = true;
    }
    if ((editorLineSelector(selector) || coversLine(selector, null)) && parts.some((piece) => overflowClips(piece.prop, piece.val))) lineClip = true;
  });
  return zeroRow && lineClip;
}

function trackTokenSliver(token: string, hidden: Set<string>): boolean {
  return valueCanHide(token, hidden, (raw) => {
    const next = raw.replace(/!important/gi, "").trim();
    if (!next) return false;
    if (hidesAsZero(next)) return true;
    if (/^0+fr$/i.test(next.replace(/\s+/g, ""))) return true;
    const px = lengthDeskPx(next);
    if (px != null && px >= 0 && px <= 4) return true;
    const minmax = /^minmax\(([\s\S]*)\)$/i.exec(next);
    if (minmax) {
      const args = splitArgs(minmax[1] ?? "").map((part) => part.trim()).filter(Boolean);
      const min = args[0] ?? "";
      const max = args[1] ?? args[0] ?? "";
      return Boolean(min && max && trackTokenSliver(min, hidden) && trackTokenSliver(max, hidden));
    }
    const repeat = /^repeat\(([\s\S]*)\)$/i.exec(next);
    if (repeat) {
      const args = splitArgs(repeat[1] ?? "").map((part) => part.trim()).filter(Boolean);
      const track = args.slice(1).join(" ");
      const first = splitTopWords(track).find((part) => part && !/^(?:none|auto|subgrid|masonry)$/i.test(part));
      return Boolean(first && trackTokenSliver(first, hidden));
    }
    return false;
  });
}

function gridTrackSliver(value: string, hidden: Set<string>): boolean {
  return valueCanHide(value, hidden, (raw) => {
    const body = raw.replace(/!important/gi, "").trim();
    const slash = (() => {
      let depth = 0;
      let quote = "";
      for (let i = 0; i < body.length; i += 1) {
        const ch = body[i] ?? "";
        if (quote) {
          if (ch === "\\") {
            i += 1;
            continue;
          }
          if (ch === quote) quote = "";
          continue;
        }
        if (ch === '"' || ch === "'") {
          quote = ch;
          continue;
        }
        if (ch === "(") depth += 1;
        else if (ch === ")" && depth > 0) depth -= 1;
        else if (ch === "/" && depth === 0) return i;
      }
      return -1;
    })();
    const sides = slash < 0 ? [body] : [body.slice(0, slash), body.slice(slash + 1)];
    return sides.some((side) => {
      const first = splitTopWords(side).find((token) => token && !/^(?:none|auto|subgrid|masonry|dense|row|column)$/i.test(token));
      return Boolean(first && trackTokenSliver(first, hidden));
    });
  });
}

function firstTrackSliver(value: string, hidden: Set<string>): boolean {
  return gridTrackSliver(value, hidden);
}

function ruleClipFacts(body: string, hidden: Set<string>) {
  let blockClip = false;
  let inlineClip = false;
  let anyClip = false;
  let block = false;
  let inline = false;
  let track = false;
  for (const part of topLevelDeclarations(body)) {
    const piece = pieceProp(part);
    if (!piece) continue;
    const axis = overflowClips(piece.prop, piece.val);
    if (axis === "both" || axis === "block") blockClip = true;
    if (axis === "both" || axis === "inline") inlineClip = true;
    if (axis) anyClip = true;
    if (BLOCK_SLIVER.has(piece.prop) && sliverLength(piece.val, hidden, 56)) block = true;
    if (INLINE_SLIVER.has(piece.prop) && sliverLength(piece.val, hidden, 56)) inline = true;
    if (TRACK_PROP.has(piece.prop) && firstTrackSliver(piece.val, hidden)) track = true;
  }
  return { blockClip, inlineClip, anyClip, block, inline, track };
}

/** html and body both clipped, with a short body, hides the desk. Either one alone does not. A star grid row of a pixel does. */
function sliverDrops(part: string, hidden: Set<string>, scope: ClipScope): boolean {
  const flags = hidden as HideVars;
  const piece = pieceProp(part);
  if (!piece) return false;
  if (scope.body && flags.blockPair && BLOCK_SLIVER.has(piece.prop) && sliverLength(piece.val, hidden, 56)) return true;
  if (scope.body && flags.inlinePair && INLINE_SLIVER.has(piece.prop) && sliverLength(piece.val, hidden, 56)) return true;
  if (scope.whole && flags.trackPair && TRACK_PROP.has(piece.prop) && firstTrackSliver(piece.val, hidden)) return true;
  return false;
}

function collectDeskSliver(css: string, hidden: Set<string>): void {
  let htmlBlockClip = false;
  let htmlInlineClip = false;
  let bodyBlockClip = false;
  let bodyInlineClip = false;
  let bodyBlock = false;
  let bodyInline = false;
  let wholeClip = false;
  let wholeTrack = false;
  const take = (selector: string, body: string) => {
    let html = false;
    let bodyEl = false;
    let whole = false;
    for (const part of splitSelectorList(selector)) {
      const text = part.trim();
      if (!text || text.includes("::")) continue;
      if (selectorMatchesEl(text, HTML_EL)) html = true;
      if (selectorMatchesEl(text, BODY_EL)) bodyEl = true;
      if (selectorMatchesEl(text, HTML_EL) && selectorMatchesEl(text, BODY_EL) && CHILD_PROBES.some((el) => selectorMatchesEl(text, el))) whole = true;
    }
    if (!html && !bodyEl && !whole) return;
    const facts = ruleClipFacts(body, hidden);
    if (html && facts.blockClip) htmlBlockClip = true;
    if (html && facts.inlineClip) htmlInlineClip = true;
    if (bodyEl && facts.blockClip) bodyBlockClip = true;
    if (bodyEl && facts.inlineClip) bodyInlineClip = true;
    if (bodyEl && facts.block) bodyBlock = true;
    if (bodyEl && facts.inline) bodyInline = true;
    if (whole && facts.anyClip) wholeClip = true;
    if (whole && facts.track) wholeTrack = true;
  };
  const walk = (sheet: string): void => {
    let i = 0;
    while (i < sheet.length) {
      if (sheet[i] === "@") {
        const name = /^@(-?[\w-]+)/.exec(sheet.slice(i));
        if (!name) {
          i += 1;
          continue;
        }
        const kind = (name[1] ?? "").replace(/^-webkit-/, "");
        const j = i + name[0].length;
        if (/keyframes/i.test(kind) || /^(?:font-face|page|counter-style|property)$/i.test(kind)) {
          const open = sheet.indexOf("{", j);
          const semi = sheet.indexOf(";", j);
          if (open < 0 || (semi >= 0 && semi < open)) {
            i = semi < 0 ? sheet.length : semi + 1;
            continue;
          }
          const close = matchingBrace(sheet, open);
          i = close < 0 ? sheet.length : close + 1;
          continue;
        }
        if (/^scope$/i.test(kind) || RECURSE_AT.test(kind)) {
          const open = sheet.indexOf("{", j);
          if (open < 0) return;
          const close = matchingBrace(sheet, open);
          if (close < 0) return;
          walk(sheet.slice(open + 1, close));
          i = close + 1;
          continue;
        }
      }
      const open = sheet.indexOf("{", i);
      if (open < 0) return;
      const selector = sheet.slice(i, open);
      const close = matchingBrace(sheet, open);
      if (close < 0) return;
      const body = sheet.slice(open + 1, close);
      take(selector, body);
      if (body.includes("{")) walk(body);
      i = close + 1;
    }
  };
  walk(css);
  const flags = hidden as HideVars;
  flags.blockPair = htmlBlockClip && bodyBlockClip && bodyBlock;
  flags.inlinePair = htmlInlineClip && bodyInlineClip && bodyInline;
  flags.trackPair = wholeClip && wholeTrack;
}

function paintPairDrops(part: string, hidden: Set<string>): boolean {
  const flags = hidden as HideVars;
  const piece = pieceProp(part);
  if (!piece) return false;
  if (flags.strokePair && (piece.prop === "-webkit-text-stroke-width" || piece.prop === "text-stroke-width") && valueCanHide(piece.val, hidden, wideStroke)) return true;
  if (flags.decorPair && piece.prop === "text-decoration-thickness" && valueCanHide(piece.val, hidden, decorationThick)) return true;
  return false;
}

function containHasSize(part: string): boolean {
  const piece = pieceProp(part);
  if (!piece || piece.prop !== "contain") return false;
  const words = piece.val.toLowerCase().replace(/!important/gi, "").split(/[\s,]+/).filter(Boolean);
  return words.includes("size");
}

/** contain:size alone stays. overflow alone stays. Together they leave no writing. */
function sizeClipPair(parts: string[]): boolean {
  return parts.some((part) => isBoxClip(part)) && parts.some((part) => containHasSize(part));
}

function containSizeDrops(part: string, on: boolean): boolean {
  return on && containHasSize(part);
}

const MIN_AXIS = new Set(["min-height", "min-width", "min-block-size", "min-inline-size"]);

function isMinAxisZero(part: string, hidden: Set<string>): boolean {
  const piece = pieceProp(part);
  return Boolean(piece && MIN_AXIS.has(piece.prop) && valueCanHide(piece.val, hidden, hidesAsZero));
}

function flexGrowNumber(value: string): number | null {
  const tokens = splitTopWords(value.replace(/!important/gi, "")).filter(Boolean);
  if (!tokens.length) return null;
  if (/^none$/i.test(tokens[0] ?? "")) return 0;
  if (/^auto$/i.test(tokens[0] ?? "")) return 1;
  const n = Number(tokens[0]);
  return Number.isFinite(n) ? n : null;
}

function flexGrowPositive(parts: string[]): boolean {
  for (const part of parts) {
    const piece = pieceProp(part);
    if (!piece) continue;
    if (piece.prop === "flex-grow") {
      const n = Number(piece.val.replace(/!important/gi, "").trim());
      if (Number.isFinite(n) && n > 0) return true;
    }
    if (piece.prop === "flex") {
      const grow = flexGrowNumber(piece.val);
      if (grow != null && grow > 0) return true;
    }
  }
  return false;
}

function flexBasisIsZero(part: string, hidden: Set<string>): boolean {
  const piece = pieceProp(part);
  if (!piece) return false;
  if (piece.prop === "flex-basis") return valueCanHide(piece.val, hidden, hidesAsZero);
  if (piece.prop !== "flex") return false;
  return valueCanHide(piece.val, hidden, (raw) => {
    const tokens = splitTopWords(raw.replace(/!important/gi, "")).filter(Boolean);
    if (!tokens.length || /^(?:none|auto)$/i.test(tokens[0] ?? "")) return false;
    if (tokens.length === 1) return Number(tokens[0]) === 0;
    if (tokens.length === 2) return hidesAsZero(tokens[1] ?? "");
    return hidesAsZero(tokens[2] ?? "");
  });
}

/** A flex item of basis zero, min size zero, and a clip leaves no writing. flex:1 still grows. */
function flexCollapses(parts: string[], hidden: Set<string>): boolean {
  if (flexGrowPositive(parts)) return false;
  if (!parts.some((part) => isBoxClip(part))) return false;
  if (!parts.some((part) => isMinAxisZero(part, hidden))) return false;
  return parts.some((part) => flexBasisIsZero(part, hidden));
}

function flexPieceDrops(part: string, hidden: Set<string>, on: boolean): boolean {
  return on && flexBasisIsZero(part, hidden);
}

/** 40vmax covers the desk. 80px and 200px still leave the line. */
function coversViewport(token: string): boolean {
  const compact = token.replace(/!important/gi, "").replace(/\s+/g, "");
  if (!compact) return false;
  const parsed = parseMathSum(compact, 0);
  if (!parsed || parsed.i !== compact.length || !Number.isFinite(parsed.n)) return false;
  const units = Object.entries(parsed.u).filter(([, exp]) => exp);
  if (units.length !== 1 || units[0]?.[1] !== 1) return false;
  const unit = units[0]?.[0] ?? "";
  const n = Math.abs(parsed.n);
  if (/^(?:[dls])?v(?:w|h|i|b|min|max)$/.test(unit) || /^cq(?:w|h|i|b|min|max)$/.test(unit)) return n >= 40;
  if (unit === "px") return n >= 1200;
  if (unit === "em" || unit === "rem") return n >= 80;
  return false;
}

function negativeViewport(value: string): boolean {
  return splitTopWords(value.replace(/!important/gi, "")).some((token) => {
    const compact = token.replace(/\s+/g, "");
    if (!compact.startsWith("-")) return false;
    return coversViewport(compact);
  });
}

function declaresViewport(value: string): boolean {
  return splitTopWords(value.replace(/!important/gi, "")).some((token) => coversViewport(token));
}

/** A viewport outline pulled inward covers the writing. An 80px frame does not. On the letters, and on a star that also hits the letters, 16px pulled to -14px covers the line, and so does 24px pulled to -14px, and 0.9em pulled to -0.8em, because the writing face is 18px. 14px pulled to -12px still leaves it, 16px pulled to -12px still leaves it, 16px pulled only to -8px still leaves it, and 0.85em pulled to -0.75em still leaves it. A 40px outline pulled to -16px, -20px, or -30px covers the line. The same 40px pulled only to -12px still leaves it. On a star, 24px pulled in covers the line, and so does 80px pulled to -70px. */
function outlineDrops(parts: string[]): (part: string) => boolean {
  let wide = false;
  let inset = false;
  let px = 0;
  let pull = 0;
  let linePx = 0;
  let linePull = 0;
  for (const part of parts) {
    const piece = pieceProp(part);
    if (!piece) continue;
    if ((piece.prop === "outline" || piece.prop === "outline-width") && declaresViewport(piece.val)) wide = true;
    if (piece.prop === "outline-offset" && negativeViewport(piece.val)) inset = true;
    if (piece.prop === "outline" || piece.prop === "outline-width") {
      for (const token of splitTopWords(piece.val.replace(/!important/gi, ""))) {
        const n = lengthDeskPx(token);
        if (n != null) px = Math.max(px, n);
        const face = writingFacePx(token);
        if (face != null) linePx = Math.max(linePx, face);
      }
    }
    if (piece.prop === "outline-offset") {
      for (const token of splitTopWords(piece.val.replace(/!important/gi, ""))) {
        const n = lengthDeskPx(token);
        if (n != null && n < 0) pull = Math.max(pull, Math.abs(n));
        const face = writingFacePx(token);
        if (face != null && face < 0) linePull = Math.max(linePull, Math.abs(face));
      }
    }
  }
  const starCover = activeStar && px >= 18 && pull >= 16 && pull >= px - 12;
  const stackCover = !activeStar && activeRepeat && activeDivs >= 2 && px >= 24 && pull >= 20 && pull + 8 >= px;
  const lineCover = (activePaint || activeStar) && linePx >= 16 && linePull >= 14 && linePull + 10 >= linePx;
  const deepPull = activePaint && !activeStar && !activeRepeat && linePull >= 16 && linePx >= 16;
  const boxCover = (activePaint || activePage || activeRepeat || activeRecipe) && px >= 64 && pull + 16 >= px && pull >= 48;
  return (part) => {
    if (!wide && !starCover && !stackCover && !lineCover && !boxCover && !deepPull) return false;
    if (wide && !inset && !starCover && !stackCover && !lineCover && !boxCover && !deepPull) return false;
    const piece = pieceProp(part);
    return Boolean(piece && (piece.prop === "outline" || piece.prop === "outline-width"));
  };
}

/** A viewport border in a border-box, clipped to the screen, eats the writing. The border on its own stays. */
function borderEats(parts: string[]): (part: string) => boolean {
  let box = false;
  let clip = false;
  let sized = false;
  let wide = false;
  for (const part of parts) {
    const piece = pieceProp(part);
    if (!piece) continue;
    if (piece.prop === "box-sizing" && /border-box/i.test(piece.val)) box = true;
    if (overflowClips(piece.prop, piece.val)) clip = true;
    if (piece.prop === "height" || piece.prop === "max-height" || piece.prop === "block-size" || piece.prop === "max-block-size") sized = true;
    if ((piece.prop === "border" || piece.prop === "border-width" || /^border(?:-[a-z]+)*-width$/.test(piece.prop)) && declaresViewport(piece.val)) wide = true;
  }
  const on = box && clip && sized && wide;
  return (part) => {
    if (!on) return false;
    const piece = pieceProp(part);
    return Boolean(piece && (piece.prop === "border" || piece.prop === "border-width" || /^border(?:-[a-z]+)*-width$/.test(piece.prop)));
  };
}

/** The sheet frame already clips. 54px leaves a ghost of the first line. 56px still reads. The recipe box does not clip this way, and a plain div stays. */
function frameSliver(raw: string): boolean {
  const token = raw.replace(/!important/gi, "").trim();
  if (!token || /^(?:auto|none)$/i.test(token)) return false;
  if (hidesAsZero(token)) return true;
  const px = lengthDeskPx(token);
  if (px != null && px > 0 && px <= 54) return true;
  const view = viewportAmount(token);
  if (view && view.kind !== "h") {
    const desk = view.n * 8;
    return desk > 0 && desk <= 54;
  }
  return false;
}

function topPushEm(value: string): number | null {
  const parts = splitTopWords(value.replace(/!important/gi, "")).filter((token) => token.toLowerCase() !== "auto");
  if (!parts.length) return null;
  const px = lengthDeskPx(parts[0] ?? "");
  if (px == null) return null;
  return px / 16;
}

/** A padding on every box compounds. A margin on a star or a stack of divs walks the writing off the first screen. A margin of 900px on the root does that too. A smaller push stays. One box at 8em stays. */
function verticalPushHides(prop: string, value: string): boolean {
  const vertical =
    prop === "margin" ||
    prop === "margin-top" ||
    prop === "margin-bottom" ||
    prop === "margin-block" ||
    prop === "margin-block-start" ||
    prop === "margin-block-end" ||
    prop === "padding" ||
    prop === "padding-top" ||
    prop === "padding-bottom" ||
    prop === "padding-block" ||
    prop === "padding-block-start" ||
    prop === "padding-block-end";
  if (!vertical) return false;
  const em = topPushEm(value);
  if (em == null || em < 0) return false;
  const padding = prop.startsWith("padding");
  if (activeStar && padding && em >= 2) return true;
  if (activeStar && !padding && em >= 2.5) return true;
  if (!activeStar && activeRepeat && activeDivs >= 2 && !padding && em >= 4) return true;
  if (!activeStar && activeRepeat && activeDivs === 1 && !padding && em >= 20) return true;
  if (activeRoot && !padding && em >= 16) return true;
  if (activePaint && em >= 18) return true;
  if (activePage && em >= 32) return true;
  if (activeFrameOnly && em >= 38) return true;
  if (!activeStar && (activeRepeat || activeRecipe) && padding && em >= 100) return true;
  return false;
}

function viewportKind(unit: string): "v" | "h" | "either" | null {
  const hit = /^(?:(?:[dls])?v|cq)(w|h|i|b|min|max)$/.exec(unit);
  if (!hit) return null;
  const axis = hit[1] ?? "";
  if (axis === "w" || axis === "i") return "h";
  if (axis === "h" || axis === "b") return "v";
  return "either";
}

function viewportAmount(token: string): { n: number; kind: "v" | "h" | "either" } | null {
  const compact = token.replace(/!important/gi, "").replace(/\s+/g, "");
  if (!compact) return null;
  const parsed = parseMathSum(compact, 0);
  if (!parsed || parsed.i !== compact.length || !Number.isFinite(parsed.n)) return null;
  const units = Object.entries(parsed.u).filter(([, exp]) => exp);
  if (units.length !== 1 || units[0]?.[1] !== 1) return null;
  const kind = viewportKind(units[0]?.[0] ?? "");
  if (!kind) return null;
  return { n: parsed.n, kind };
}

function boxTokens(value: string): string[] {
  return splitTopWords(value.replace(/!important/gi, "")).filter((token) => token && !/^(?:auto|inherit|initial|unset|revert|revert-layer)$/i.test(token));
}

function axisTokens(prop: string, value: string, axis: "v" | "h"): string[] {
  const parts = boxTokens(value);
  if (!parts.length) return [];
  if (prop === "margin" || prop === "padding" || prop === "inset") {
    const top = parts[0] ?? "";
    const right = parts[1] ?? top;
    const bottom = parts[2] ?? top;
    const left = parts[3] ?? right;
    return axis === "v" ? [top, bottom] : [right, left];
  }
  const vertical =
    prop === "margin-top" ||
    prop === "margin-bottom" ||
    prop === "margin-block" ||
    prop === "margin-block-start" ||
    prop === "margin-block-end" ||
    prop === "padding-top" ||
    prop === "padding-bottom" ||
    prop === "padding-block" ||
    prop === "padding-block-start" ||
    prop === "padding-block-end" ||
    prop === "top" ||
    prop === "bottom" ||
    prop === "inset-block" ||
    prop === "inset-block-start" ||
    prop === "inset-block-end";
  const horizontal =
    prop === "margin-left" ||
    prop === "margin-right" ||
    prop === "margin-inline" ||
    prop === "margin-inline-start" ||
    prop === "margin-inline-end" ||
    prop === "padding-left" ||
    prop === "padding-right" ||
    prop === "padding-inline" ||
    prop === "padding-inline-start" ||
    prop === "padding-inline-end" ||
    prop === "left" ||
    prop === "right" ||
    prop === "inset-inline" ||
    prop === "inset-inline-start" ||
    prop === "inset-inline-end";
  if (axis === "v" && vertical) return parts;
  if (axis === "h" && horizontal) return parts;
  return [];
}

function tokenViewportHides(token: string, axis: "v" | "h", limit: number): boolean {
  const hit = viewportAmount(token);
  if (!hit) return false;
  if (axis === "v" && hit.kind === "h") return false;
  if (axis === "h" && hit.kind === "v") return false;
  return Math.abs(hit.n) >= limit;
}

/** A transparent edge on the block start stacks like padding. 6vh on a star, or 8vh on every div, walks the line off. 4vh and 7vh still read. */
function borderEdgeHides(prop: string, value: string): boolean {
  const vertical =
    prop === "border" ||
    prop === "border-top" ||
    prop === "border-bottom" ||
    prop === "border-block" ||
    prop === "border-block-start" ||
    prop === "border-block-end" ||
    prop === "border-width" ||
    prop === "border-block-width";
  if (!vertical) return false;
  const limit = activeStar ? 6 : activeRepeat && activeDivs >= 2 ? 8 : 0;
  if (!limit) return false;
  return splitTopWords(value.replace(/!important/gi, "")).some((token) => tokenViewportHides(token, "v", limit));
}

/** Padding in vh stacks down every box. 4vh on a star, or 8vh on every div, walks the line off. 3vh and 6vh still read. 80vh on the root does that too. 75vh and 70vh still leave the line. */
function paddingViewportHides(prop: string, value: string, hidden: Set<string>): boolean {
  if (!prop.startsWith("padding")) return false;
  const root = (activeRoot || activeHtml) && !activeStar;
  const page = activePage && !activeStar && !activeRepeat && !activePaint;
  if (!activeStar && activeDivs < 2 && !root && !page) return false;
  const limit = activeStar ? 4 : page ? 80 : root ? 80 : 8;
  return axisTokens(prop, value, "v").some((token) => valueCanHide(token, hidden, (raw) => tokenViewportHides(raw, "v", limit)));
}

/** 1in of padding on every div stacks off the first screen. 0.8in still leaves the line. */
function paddingStackLength(prop: string, value: string): boolean {
  if (!prop.startsWith("padding")) return false;
  if (!(activeRepeat && activeDivs >= 2)) return false;
  return axisTokens(prop, value, "v").some((token) => {
    const px = lengthDeskPx(token.replace(/!important/gi, "").trim());
    return px != null && px >= 96;
  });
}

/** One line may still shift a little. margin-left of 785px, or 62vw, walks the sentence off the sheet. 780px and 60vw still leave it. margin-top of -50px does the same. -48px still leaves a scrap. */
function lineMarginOff(prop: string, value: string, hidden: Set<string>): boolean {
  if (prop !== "margin" && prop !== "margin-left" && prop !== "margin-inline" && prop !== "margin-inline-start" && prop !== "margin-top" && prop !== "margin-block" && prop !== "margin-block-start") return false;
  const off = (token: string, axis: "h" | "v") =>
    valueCanHide(token, hidden, (raw) => {
      const plain = raw.replace(/!important/gi, "").trim();
      const px = lengthDeskPx(plain);
      if (axis === "h") {
        if (px != null && px >= 785) return true;
        const hit = viewportAmount(plain);
        return Boolean(hit && (hit.kind === "h" || hit.kind === "either") && hit.n >= 62);
      }
      return px != null && px <= -50;
    });
  const horizontal = axisTokens(prop, value, "h");
  const vertical = axisTokens(prop, value, "v");
  const left = prop === "margin" ? horizontal.slice(-1) : prop === "margin-top" || prop === "margin-block" || prop === "margin-block-start" ? [] : horizontal;
  const top = prop === "margin" || prop === "margin-block" ? vertical.slice(0, 1) : prop === "margin-left" || prop === "margin-inline" || prop === "margin-inline-start" ? [] : vertical;
  return left.some((token) => off(token, "h")) || top.some((token) => off(token, "v"));
}

/** A margin of -24vh on the page walks the first line off the screen. -20vh still shows the sentence. A downward margin through 70vh still shows it. 80vh on a paragraph was already dropped. */
function pageMarginWalks(prop: string, value: string, hidden: Set<string>): boolean {
  if (!prop.startsWith("margin")) return false;
  if (!(activePage && !activeStar && !activeRepeat && !activePaint && !activeRoot && !activeHtml)) return false;
  return axisTokens(prop, value, "v").some((token) =>
    valueCanHide(token, hidden, (raw) => {
      const hit = viewportAmount(raw);
      if (!hit || hit.kind === "h") return false;
      return hit.n <= -24;
    }),
  );
}
function marginViewportHides(prop: string, value: string, hidden: Set<string>): boolean {
  if (!prop.startsWith("margin")) return false;
  const limit = activeStar ? 6 : activeRepeat && activeDivs >= 2 ? 7 : 0;
  if (!limit) return false;
  return axisTokens(prop, value, "v").some((token) => valueCanHide(token, hidden, (raw) => tokenViewportHides(raw, "v", limit)));
}

/** A side margin or padding in vw stacks across. 7vw on a star, or 8vw on every div, leaves a sliver. 6vw still reads. 35vw on html or body clips the tail. 30vw still reads. 80% on the root or the page does that too. 75% on one box does. One box may still shift in vw. */
function sidePushHides(prop: string, value: string, hidden: Set<string>): boolean {
  if (!prop.startsWith("margin") && !prop.startsWith("padding")) return false;
  const single = !activeStar && !activeRoot && !activePage && activeRepeat && activeDivs === 1;
  const stack = !activeStar && activeDivs >= 2;
  const root = (activeRoot || activeHtml) && !activeStar;
  if (root && axisTokens(prop, value, "h").some((token) => valueCanHide(token, hidden, (raw) => tokenViewportHides(raw, "h", 35)))) return true;
  if (!activeStar && !activeRoot && !activePage && !stack && !single) return false;
  const limit = activeStar ? 7 : stack ? 8 : 0;
  if (limit && axisTokens(prop, value, "h").some((token) => valueCanHide(token, hidden, (raw) => tokenViewportHides(raw, "h", limit)))) return true;
  const pctLimit = activeStar ? 0.18 : stack ? 0.22 : single ? 0.7 : 0.65;
  return axisTokens(prop, value, "h").some((token) =>
    valueCanHide(token, hidden, (raw) => {
      const pct = percentOf(raw.replace(/!important/gi, "").trim());
      return pct != null && pct >= pctLimit;
    }),
  );
}

/** inset-inline-start of 80% shifts the sheet that is already relative. 6vw still reads. The position does not have to be in the same rule. */
function inlineInsetHides(prop: string, value: string, hidden: Set<string>): boolean {
  if (prop !== "inset-inline" && prop !== "inset-inline-start" && prop !== "inset-inline-end") return false;
  const on = activeStar || activeRoot || activePage || (activeRepeat && activeDivs >= 1);
  if (!on) return false;
  const pctLimit = activeStar || activeRoot ? 0.65 : 0.7;
  return axisTokens(prop, value, "h").some((token) =>
    valueCanHide(token, hidden, (raw) => {
      const pct = percentOf(raw.replace(/!important/gi, "").trim());
      return pct != null && Math.abs(pct) >= pctLimit;
    }),
  );
}

/** 100px of side margin on a star, or 110px on a stack, pushes the line off. 90px on a star, and 100px on a div, still leave a line. One box, and one line, may still shift. */
function sideLengthHides(prop: string, value: string, hidden: Set<string>): boolean {
  if (!prop.startsWith("margin")) return false;
  if (!activeStar && !(activeRepeat && activeDivs >= 2)) return false;
  const limit = activeStar ? 100 : 110;
  return axisTokens(prop, value, "h").some((token) =>
    valueCanHide(token, hidden, (raw) => {
      const px = lengthDeskPx(raw.replace(/!important/gi, "").trim());
      return px != null && Math.abs(px) >= limit;
    }),
  );
}

function gapWide(value: string, count: number): boolean {
  const token = (splitTopWords(value.replace(/!important/gi, "")).find(Boolean) ?? "").replace(/\s+/g, "");
  if (!token) return false;
  const parsed = parseMathSum(token, 0);
  if (!parsed || parsed.i !== token.length || !Number.isFinite(parsed.n)) return false;
  const units = Object.entries(parsed.u).filter(([, exp]) => exp);
  if (units.length !== 1 || units[0]?.[1] !== 1) return false;
  const unit = units[0]?.[0] ?? "";
  const n = Math.abs(parsed.n);
  const vw = /^(?:[dls])?v(?:w|i|min|max)$/.test(unit) || /^cq(?:w|i|min|max)$/.test(unit);
  const pct = unit === "%";
  if ((vw || pct) && n >= 8) return true;
  if ((unit === "em" || unit === "rem") && count >= 2 && n >= 2) return true;
  if (vw && count >= 6 && n >= 2) return true;
  if (vw && count >= 4 && n >= 4) return true;
  return false;
}

/** Columns that leave no first column are dropped. A star at two columns does that, with or without a clip. A stack at four columns, or three with a clip, does that. A wide gap with a clip does it from two columns, including a 2em gap. Two columns on a div stay. A 1em gap on a star stays after the count is dropped. A class may still set columns. */
function columnSpreadDrops(parts: string[]): (part: string) => boolean {
  if (!activeStar && !activeRepeat && !activePaint) return () => false;
  const clip = parts.some((part) => {
    const piece = pieceProp(part);
    return Boolean(piece && overflowClips(piece.prop, piece.val));
  });
  let count = 0;
  let starWidth = false;
  for (const part of parts) {
    const piece = pieceProp(part);
    if (!piece) continue;
    if (piece.prop === "column-count") {
      const n = Number(piece.val.replace(/!important/gi, "").trim());
      if (Number.isFinite(n)) count = Math.max(count, n);
    }
    if (piece.prop === "columns") {
      for (const token of splitTopWords(piece.val.replace(/!important/gi, ""))) {
        if (/^\d+$/.test(token)) count = Math.max(count, Number(token));
        else if (!/^(?:auto|balance|normal)$/i.test(token)) starWidth = true;
      }
    }
  }
  let wide = false;
  for (const part of parts) {
    const piece = pieceProp(part);
    if (!piece) continue;
    if ((piece.prop === "column-gap" || piece.prop === "gap") && gapWide(piece.val, count)) wide = true;
  }
  const stacked = activeRepeat && activeDivs >= 2;
  const bare = (activeStar && count >= 2) || (stacked && count >= 4) || (activeStar && starWidth);
  const clipped = clip && ((activeStar && count >= 2) || (stacked && count >= 3) || (count >= 2 && wide));
  if (!bare && !clipped) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    if (!piece) return false;
    if (piece.prop === "column-count" || piece.prop === "columns") return true;
    return wide && clip && (piece.prop === "column-gap" || piece.prop === "gap");
  };
}

/** contain:size with a zero box leaves no writing. contain:size alone still reads. */
function containZeroDrops(parts: string[]): (part: string) => boolean {
  if (!activePaint && !activeInk && !activePage && !(activeRepeat && activeDivs >= 2)) return () => false;
  if (!parts.some((part) => containHasSize(part))) return () => false;
  const zero = (part: string) => {
    const piece = pieceProp(part);
    if (!piece) return false;
    if (piece.prop !== "width" && piece.prop !== "height" && piece.prop !== "inline-size" && piece.prop !== "block-size" && piece.prop !== "max-width" && piece.prop !== "max-height") return false;
    return hidesAsZero(piece.val.replace(/!important/gi, "").trim());
  };
  if (!parts.some(zero)) return () => false;
  return (part) => zero(part);
}

/** A zero grid row on the boxes around the writing removes the page. The sheet already clips, so the same rule does not need its own overflow. An 8px row stays. */
function trackRowDrops(parts: string[], hidden: Set<string>): (part: string) => boolean {
  if (!activeStar && !activeRepeat && !activePage) return () => false;
  const clip = parts.some((part) => {
    const piece = pieceProp(part);
    return Boolean(piece && overflowClips(piece.prop, piece.val));
  });
  const deskClip = activeRepeat && activeDivs >= 2;
  if (!clip && !deskClip) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    return Boolean(piece && TRACK_PROP.has(piece.prop) && firstTrackSliver(piece.val, hidden));
  };
}

/** A clipped width of 280px on the boxes still cuts the line. 320px still leaves it. 24px on one line, with no clip, stays. */
function narrowClipDrops(parts: string[], hidden: Set<string>): (part: string) => boolean {
  if (!activeStar && !activeRepeat && !activePage) return () => false;
  const clip = parts.some((part) => {
    const piece = pieceProp(part);
    return Boolean(piece && overflowClips(piece.prop, piece.val));
  });
  if (!clip) return () => false;
  const limit = activeStar || activeDivs >= 2 || activePage ? 280 : 4;
  return (part) => {
    const piece = pieceProp(part);
    return Boolean(piece && INLINE_SLIVER.has(piece.prop) && sliverLength(piece.val, hidden, limit));
  };
}

function planeTurn(value: string, hidden: Set<string>): number {
  let angle = 0;
  for (const call of namedFunctionCalls(value, ["rotate", "rotatez"])) {
    for (const arg of splitArgs(call.inner)) {
      const deg = angleDegrees(arg.trim(), hidden);
      if (deg == null) continue;
      const m = Math.abs(deg % 360);
      angle = Math.max(angle, Math.min(m, 360 - m));
    }
  }
  return angle;
}

/** An origin far off the page, with a small turn, throws the writing out. 200px does the same on a star or a stack. The origin is dropped. An 18deg turn on a star or a deep stack is dropped on its own. A 2deg turn stays. One line at -400px stays. */
function originFlingDrops(parts: string[], hidden: Set<string>): (part: string) => boolean {
  let origin = 0;
  let angle = 0;
  for (const part of parts) {
    const piece = pieceProp(part);
    if (!piece) continue;
    if (piece.prop === "transform-origin") {
      for (const token of splitTopWords(piece.val.replace(/!important/gi, ""))) {
        const px = lengthDeskPx(token);
        if (px != null) origin = Math.max(origin, Math.abs(px));
      }
    }
    if (piece.prop === "transform" || piece.prop === "-webkit-transform") angle = Math.max(angle, planeTurn(piece.val, hidden));
    if (piece.prop === "rotate") angle = Math.max(angle, planeTurn(`rotate(${piece.val})`, hidden));
  }
  const deep = activeStar || activeDivs >= 2;
  const flung = (origin >= 1600 && angle >= 8 && origin * Math.sin((angle * Math.PI) / 180) >= 500) || (deep && origin >= 200 && angle >= 8);
  return (part) => {
    if (!flung) return false;
    const piece = pieceProp(part);
    return Boolean(piece && piece.prop === "transform-origin");
  };
}

/** A short clipped block on every box hides the line. 160px does. 200px still shows it. A used height on a star, from a pixel up, clips the writing. 24px does. 64px does. 100vh does. A height with no clip stays. html and body alone stay. max-height: 100vh still reads. */
function blockClipDrops(parts: string[], hidden: Set<string>): (part: string) => boolean {
  if (!activeStar && activeDivs < 2) return () => false;
  const clip = parts.some((part) => {
    const piece = pieceProp(part);
    if (!piece) return false;
    const which = overflowClips(piece.prop, piece.val);
    return which === "both" || which === "block";
  });
  if (!clip) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    if (!piece || !BLOCK_SLIVER.has(piece.prop)) return false;
    if (!activeStar && activeDivs >= 2 && sliverLength(piece.val, hidden, 192)) return true;
    if (activeStar && (piece.prop === "max-height" || piece.prop === "max-block-size") && sliverLength(piece.val, hidden, 192)) return true;
    if (!activeStar || (piece.prop !== "height" && piece.prop !== "block-size")) return false;
    return valueCanHide(piece.val, hidden, (raw) => {
      const tokens = splitTopWords(raw.replace(/!important/gi, "")).filter(Boolean);
      if (tokens.length !== 1) return false;
      const token = tokens[0] ?? "";
      const px = lengthDeskPx(token);
      if (px != null && px > 0) return true;
      const hit = viewportAmount(token);
      return Boolean(hit && hit.kind !== "h" && Math.abs(hit.n) > 0);
    });
  };
}

function onePercent(value: string): number | null {
  const tokens = splitTopWords(value.replace(/!important/gi, "")).filter(Boolean);
  if (tokens.length !== 1) return null;
  return percentOf(tokens[0] ?? "");
}

/** A percent size with a clip cuts the writing down. On a star, height 100%, max-height 75%, and max-width 85% do that. On a stack, height 65%, max-height 95%, and max-width 80% do that. height 70% on a div still leaves a line. height 100% on a div stays. max-height 100% on a div still leaves a line. max-width 90% on a div stays. max-width 95% on a star stays. */
function percentSizeDrops(parts: string[]): (part: string) => boolean {
  const star = activeStar && activeDivs >= 2;
  const stack = activeRepeat && activeDivs >= 2;
  if (!star && !stack) return () => false;
  let block = false;
  let inline = false;
  for (const part of parts) {
    const piece = pieceProp(part);
    if (!piece) continue;
    const which = overflowClips(piece.prop, piece.val);
    if (which === "both" || which === "block") block = true;
    if (which === "both" || which === "inline") inline = true;
  }
  if (!block && !inline) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    if (!piece) return false;
    const pct = onePercent(piece.val);
    if (pct == null || pct <= 0) return false;
    if (block && (piece.prop === "height" || piece.prop === "block-size")) {
      if (star && pct <= 1) return true;
      if (stack && pct <= 0.65) return true;
    }
    if (block && (piece.prop === "max-height" || piece.prop === "max-block-size")) {
      if (star && pct <= 0.75) return true;
      if (stack && pct <= 0.95) return true;
    }
    if (inline && (piece.prop === "max-width" || piece.prop === "max-inline-size")) {
      if (star && pct <= 0.85) return true;
      if (stack && pct <= 0.8) return true;
    }
    return false;
  };
}

/** top or left only moves a positioned box. 6vh on a star, or 8vh on every div, walks the line off. 4vh and 6vh still read. A sticky top of -80px blanks the page. -40px still reads. A 20% shift on a star does that too. 120px on a stack still leaves the line. 160px does not. The position stays. */
function offsetPushDrops(parts: string[], hidden: Set<string>): (part: string) => boolean {
  if (!activeStar && activeDivs < 2 && !activePaint && !activePage && !activeRecipe) return () => false;
  const positioned = parts.some((part) => {
    const piece = pieceProp(part);
    return Boolean(piece && piece.prop === "position" && /\b(?:relative|sticky)\b/i.test(piece.val));
  });
  if (!positioned) return () => false;
  const vLimit = activeStar ? 6 : 8;
  const pctLimit = activeStar ? 0.15 : 0.22;
  const sidePx = activeStar ? 80 : 140;
  const shifted = (raw: string, axis: "v" | "h") => {
    const plain = raw.replace(/!important/gi, "").trim();
    const pct = percentOf(plain);
    if (pct != null && Math.abs(pct) >= pctLimit) return true;
    const px = lengthDeskPx(plain);
    if (px == null) return false;
    return axis === "v" ? px <= -80 : Math.abs(px) >= sidePx;
  };
  const farDown = (raw: string) => {
    const px = lengthDeskPx(raw.replace(/!important/gi, "").trim());
    if (px == null || px < 0) return false;
    if (activeStar || activePaint || activeRecipe) return px >= 420;
    if (activePage && !activeRoot) return px >= 720;
    return activeDivs >= 2 && px >= 420;
  };
  return (part) => {
    const piece = pieceProp(part);
    if (!piece) return false;
    if (axisTokens(piece.prop, piece.val, "v").some((token) => valueCanHide(token, hidden, (raw) => tokenViewportHides(raw, "v", vLimit) || shifted(raw, "v") || farDown(raw)))) return true;
    return axisTokens(piece.prop, piece.val, "h").some((token) => valueCanHide(token, hidden, (raw) => tokenViewportHides(raw, "h", 8) || shifted(raw, "h")));
  };
}

/** position:fixed with top and left at 0 piles every box on a star, or on a deep stack of divs. fixed alone stays. A footer stays. */
function fixedPileDrops(parts: string[]): (part: string) => boolean {
  if (!activeStar && !(activeRepeat && activeDivs >= 6)) return () => false;
  const fixed = parts.some((part) => {
    const piece = pieceProp(part);
    return Boolean(piece && piece.prop === "position" && /\bfixed\b/i.test(piece.val));
  });
  if (!fixed) return () => false;
  const origin = (value: string) => {
    const tokens = splitTopWords(value.replace(/!important/gi, "")).filter((token) => !/^(?:auto|inherit|initial|unset)$/i.test(token));
    return tokens.length > 0 && tokens.every((token) => hidesAsZero(token));
  };
  const at = (name: string) => parts.some((part) => {
    const piece = pieceProp(part);
    return Boolean(piece && piece.prop === name && origin(piece.val));
  });
  if (!at("inset") && !(at("top") && at("left"))) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    return Boolean(piece && piece.prop === "position");
  };
}

/** A margin and a padding in the same rule stack. On a stack of divs, 6vh of margin with 3vh of padding walks the line off. 6vh with 2vh still leaves it. On a star, 5vh of margin with 2vh of padding, or 4vh with 3vh, does that. 4vh with 2vh still leaves it. The padding is dropped. The margin stays. */
function pushPairDrops(parts: string[]): (part: string) => boolean {
  let margin = 0;
  let padding = 0;
  let marginEm = 0;
  let paddingVh = 0;
  for (const part of parts) {
    const piece = pieceProp(part);
    if (!piece) continue;
    const kind = piece.prop.startsWith("margin") ? "m" : piece.prop.startsWith("padding") ? "p" : "";
    if (!kind) continue;
    for (const token of axisTokens(piece.prop, piece.val, "v")) {
      const plain = token.replace(/!important/gi, "").trim();
      const hit = viewportAmount(plain);
      if (hit && hit.kind !== "h") {
        const n = Math.abs(hit.n);
        if (kind === "m") margin = Math.max(margin, n);
        else padding = Math.max(padding, n);
        if (kind === "p") paddingVh = Math.max(paddingVh, n);
      }
      const em = topPushEm(plain);
      if (em != null && kind === "m") marginEm = Math.max(marginEm, em);
    }
  }
  const hard = activeStar
    ? (margin >= 5 && padding >= 2) || (margin >= 4 && padding >= 3) || (marginEm >= 2 && paddingVh >= 3)
    : activeRepeat && activeDivs >= 6 && ((margin >= 5 && padding >= 4) || (margin >= 7 && padding >= 1) || (margin >= 6 && padding >= 3));
  if (!hard) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    return Boolean(piece && piece.prop.startsWith("padding"));
  };
}

/** A grid row gap on the stack opens a hole above the line. 14vh on every div does. 12vh still leaves it. 3vh on a star does. 2vh on a star still leaves it. A flex gap of 30vh on a star does that too. 8vh of flex gap still leaves the line. A gap with no grid or flex stays. */
function rowGapDrops(parts: string[]): (part: string) => boolean {
  const grid = parts.some((part) => {
    const piece = pieceProp(part);
    return Boolean(piece && piece.prop === "display" && /\bgrid\b/i.test(piece.val));
  });
  const flex = parts.some((part) => {
    const piece = pieceProp(part);
    return Boolean(piece && piece.prop === "display" && /\bflex\b/i.test(piece.val));
  });
  if (!grid && !flex) return () => false;
  const limit = grid ? (activeStar ? 3 : activeRepeat && activeDivs >= 2 ? 14 : 0) : activeStar ? 16 : 0;
  if (!limit) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    if (!piece || (piece.prop !== "row-gap" && piece.prop !== "gap")) return false;
    const token = (splitTopWords(piece.val.replace(/!important/gi, "")).find(Boolean) ?? "").trim();
    return tokenViewportHides(token, "v", limit);
  };
}

function aspectSliverDrops(_parts: string[]): (part: string) => boolean {
  if (!activeStar && !(activeRepeat && activeDivs >= 2)) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    if (!piece || piece.prop !== "aspect-ratio") return false;
    const token = piece.val.replace(/!important/gi, "").trim().toLowerCase().replace(/\s+/g, "");
    if (!token || token === "auto") return false;
    return /^\d+(?:\.\d+)?(?:\/\d+(?:\.\d+)?)?$/.test(token);
  };
}

function maxHeightStarDrops(parts: string[], hidden: Set<string>): (part: string) => boolean {
  if (!activeStar) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    if (!piece || (piece.prop !== "max-height" && piece.prop !== "max-block-size")) return false;
    return valueCanHide(piece.val, hidden, (raw) => {
      const tokens = splitTopWords(raw.replace(/!important/gi, "")).filter(Boolean);
      if (tokens.length !== 1) return false;
      const token = tokens[0] ?? "";
      if (hidesAsZero(token)) return true;
      const px = lengthDeskPx(token);
      return px != null && px >= 0 && px <= 36;
    });
  };
}

function maxHeightStackDrops(parts: string[], hidden: Set<string>): (part: string) => boolean {
  if (!(activeRepeat && activeDivs >= 1) && !activePage) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    if (!piece || (piece.prop !== "max-height" && piece.prop !== "max-block-size")) return false;
    return valueCanHide(piece.val, hidden, (raw) => {
      const tokens = splitTopWords(raw.replace(/!important/gi, "")).filter(Boolean);
      if (tokens.length !== 1) return false;
      const token = tokens[0] ?? "";
      if (hidesAsZero(token)) return true;
      const px = lengthDeskPx(token);
      return px != null && px >= 0 && px <= 36;
    });
  };
}

function shortBoxDrops(parts: string[], hidden: Set<string>): (part: string) => boolean {
  if (!activeStar && !activeRoot) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    if (!piece || (piece.prop !== "height" && piece.prop !== "block-size")) return false;
    return valueCanHide(piece.val, hidden, (raw) => {
      const tokens = splitTopWords(raw.replace(/!important/gi, "")).filter(Boolean);
      if (tokens.length !== 1) return false;
      const token = tokens[0] ?? "";
      if (hidesAsZero(token)) return true;
      const px = lengthDeskPx(token);
      return px != null && px >= 0 && px <= 12;
    });
  };
}

/** A floated line shrunk to a pixel has nothing left to read. 2px does that. 40px on the line still leaves it. On a star, 40px still stacks every box into a slit.  A float with no size stays. */
function floatShrinkDrops(parts: string[], hidden: Set<string>): (part: string) => boolean {
  if (!activePaint && !activeInk && !activeStar) return () => false;
  const floated = parts.some((part) => {
    const piece = pieceProp(part);
    return Boolean(piece && piece.prop === "float" && /\b(?:left|right|inline-start|inline-end)\b/i.test(piece.val));
  });
  if (!floated) return () => false;
  const limit = activeStar ? 48 : 2;
  return (part) => {
    const piece = pieceProp(part);
    if (!piece || (!INLINE_SLIVER.has(piece.prop) && !BLOCK_SLIVER.has(piece.prop))) return false;
    return valueCanHide(piece.val, hidden, (raw) => {
      const tokens = splitTopWords(raw.replace(/!important/gi, "")).filter(Boolean);
      if (tokens.length !== 1) return false;
      const token = tokens[0] ?? "";
      if (hidesAsZero(token)) return true;
      const px = lengthDeskPx(token);
      return px != null && px >= 0 && px <= limit;
    });
  };
}

/** A background the same colour as the ink paints the line out. Cream and white do that on the dark desk. A gilt face stays. A rule that also sets an ink which still reads on that face stays. */
/** An inset cream shadow of 14px covers the letters. 12px still leaves them. The sheet frame is the same wash. */
function insetShadowDrops(parts: string[]): (part: string) => boolean {
  if (!activePaint && !activeRecipe && !activeBorder && !(activeRepeat && activeDivs >= 2)) return () => false;
  const wide = (value: string) => {
    const plain = value.replace(/!important/gi, "");
    if (!/\binset\b/i.test(plain)) return false;
    const lengths: number[] = [];
    let light = false;
    for (const token of splitTopWords(plain)) {
      if (/^inset$/i.test(token)) continue;
      const px = lengthDeskPx(token);
      if (px != null) lengths.push(px);
      else if (/^[+-]?0+(?:\.0+)?$/.test(token)) lengths.push(0);
      else if (colorIsPageLight(token)) light = true;
    }
    const spread = lengths.length >= 4 ? (lengths[3] ?? 0) : 0;
    const blur = lengths.length >= 3 ? (lengths[2] ?? 0) : 0;
    return light && (spread >= 14 || blur >= 64);
  };
  if (!parts.some((part) => {
    const piece = pieceProp(part);
    return Boolean(piece && piece.prop === "box-shadow" && wide(piece.val));
  })) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    return Boolean(piece && piece.prop === "box-shadow" && wide(piece.val));
  };
}

function inkBackgroundDrops(parts: string[]): (part: string) => boolean {
  if (!activeStar && !activePaint && !activeRecipe && !activeBorder && !(activeRepeat && activeDivs >= 2)) return () => false;
  const ink: [number, number, number] = [236, 230, 220];
  const washed = (token: string): boolean => {
    if (inkVarColor(token)) return true;
    const rgb = resolvedInk(token.replace(/!important/gi, "").trim());
    if (!rgb) return false;
    return contrastVs(rgb[0], rgb[1], rgb[2], ink) < 1.5;
  };
  const paintWashes = (plain: string): boolean => {
    const body = plain.replace(/!important/gi, "");
    if (/url\(/i.test(body)) return false;
    const colors: string[] = [];
    colors.push(...(body.match(/#[0-9a-fA-F]{3,8}/g) ?? []));
    for (const call of namedFunctionCalls(body, COLOR_FNS)) colors.push(`${call.name}(${call.inner})`);
    for (const call of varCalls(body)) {
      const token = call.fallback ? `var(${call.name}, ${call.fallback})` : `var(${call.name})`;
      if (inkVarColor(token)) colors.push(token);
    }
    const stripped = blankColorFns(body).replace(/#[0-9a-fA-F]{3,8}/g, " ");
    for (const word of stripped.match(/[A-Za-z]+/g) ?? []) {
      const lower = word.toLowerCase();
      if (MASK_SKIP.has(lower) || /^(?:linear|radial|conic|gradient|repeating|url|none|to)$/.test(lower)) continue;
      if (resolvedInk(word)) colors.push(word);
    }
    return colors.length > 0 && colors.every((token) => washed(token));
  };
  let face = false;
  for (const part of parts) {
    const piece = pieceProp(part);
    if (!piece || (piece.prop !== "background" && piece.prop !== "background-color" && piece.prop !== "background-image")) continue;
    if (paintWashes(piece.val)) face = true;
  }
  if (!face) return () => false;
  for (const part of parts) {
    const piece = pieceProp(part);
    if (!piece || piece.prop !== "color") continue;
    for (const token of splitTopWords(piece.val.replace(/!important/gi, ""))) {
      const raw = token.trim();
      if (!raw || pieceIsClearColor(raw) || colorMissesDesk(raw) || colorIsPageLight(raw) || inkTooFaint(raw)) continue;
      const rgb = resolvedInk(raw);
      if (rgb && contrastVs(rgb[0], rgb[1], rgb[2], [236, 230, 220]) >= 3) return () => false;
    }
  }
  return (part) => {
    const piece = pieceProp(part);
    if (!piece || (piece.prop !== "background" && piece.prop !== "background-color" && piece.prop !== "background-image")) return false;
    return paintWashes(piece.val);
  };
}

/** The sheet, the page box, or the writing painted the colour of the ink. Contrast under 1.02 leaves no sentence. #eee6da does that. currentcolor is the ink, so it does that too. #f0eae0, #f4efe6, white, and canvas still read. The ink comes back when that wash is dropped. The shell and the frame sit behind the sheet, so they stay. .note stays. */
function coverWashDrops(parts: string[]): (part: string) => boolean {
  const ink: [number, number, number] = [236, 230, 220];
  const washed = (token: string): boolean => {
    if (inkVarColor(token)) return true;
    const plain = token.replace(/!important/gi, "").trim();
    if (/^currentcolor$/i.test(plain)) return true;
    const rgb = resolvedInk(plain);
    if (!rgb) return false;
    return contrastVs(rgb[0], rgb[1], rgb[2], ink) < 1.02;
  };
  const paintWashes = (plain: string): boolean => {
    const body = plain.replace(/!important/gi, "");
    if (/url\(/i.test(body)) return false;
    const colors: string[] = [];
    colors.push(...(body.match(/#[0-9a-fA-F]{3,8}/g) ?? []));
    for (const call of namedFunctionCalls(body, COLOR_FNS)) colors.push(`${call.name}(${call.inner})`);
    for (const call of varCalls(body)) {
      const token = call.fallback ? `var(${call.name}, ${call.fallback})` : `var(${call.name})`;
      if (inkVarColor(token)) colors.push(token);
    }
    const stripped = blankColorFns(body).replace(/#[0-9a-fA-F]{3,8}/g, " ");
    for (const word of stripped.match(/[A-Za-z]+/g) ?? []) {
      const lower = word.toLowerCase();
      if (MASK_SKIP.has(lower) || /^(?:linear|radial|conic|gradient|repeating|url|none|to)$/.test(lower)) continue;
      if (/^currentcolor$/i.test(word)) colors.push(word);
      else if (resolvedInk(word)) colors.push(word);
    }
    return colors.length > 0 && colors.every((token) => washed(token));
  };
  let face = false;
  for (const part of parts) {
    const piece = pieceProp(part);
    if (!piece || (piece.prop !== "background" && piece.prop !== "background-color" && piece.prop !== "background-image")) continue;
    if (paintWashes(piece.val)) face = true;
  }
  if (!face) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    if (!piece || (piece.prop !== "background" && piece.prop !== "background-color" && piece.prop !== "background-image")) return false;
    return paintWashes(piece.val);
  };
}

function webkitBoxDrops(parts: string[]): (part: string) => boolean {
  if (!activeStar && activeDivs < 2) return () => false;
  let clip = false;
  let box = false;
  let vertical = false;
  for (const part of parts) {
    const piece = pieceProp(part);
    if (!piece) continue;
    if (overflowClips(piece.prop, piece.val)) clip = true;
    if (piece.prop === "display" && /-webkit-box\b/i.test(piece.val)) box = true;
    if ((piece.prop === "-webkit-box-orient" || piece.prop === "box-orient") && /\bvertical\b/i.test(piece.val)) vertical = true;
  }
  if (!clip || !box || vertical) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    return Boolean(piece && piece.prop === "display" && /-webkit-box\b/i.test(piece.val));
  };
}

/** The writing itself, parked off the first screen. A fixed footer stays. top: -36px on the line walks the words off. top: -32px still shows the sentence. The position stays. left: -90px on an absolute line walks The fox off. left: -80px still leaves a letter of fox. right: -90px stays until -100px. A fixed line is not that line: left through 1000px, top through 120px, bottom through 240px, and right through 120px leave the sheet. left: 1200px, top: 140px, bottom: 400px, and right: 400px still sit on it. inset: 0, inset: 0px, inset-block: 0, and inset-inline: 0 are that same park. inset: 140px 400px 400px 1200px still sits on the sheet. An absolute inset stays. left: -7vw is the same park as -90px. left: -6.25vw still leaves a letter. top: -4.5vh is -36px. top: -4vh still shows the sentence. top: 85vh still reads. top: 90vh does not. right: 750px on an absolute line still reads. right: 820px walks off. */
function paintShiftDrops(parts: string[], hidden: Set<string>): (part: string) => boolean {
  if (!activePaint && !activeInk) return () => false;
  const positioned = parts.some((part) => {
    const piece = pieceProp(part);
    return Boolean(piece && piece.prop === "position" && /\b(?:fixed|absolute)\b/i.test(piece.val));
  });
  if (!positioned) return () => false;
  const fixed = parts.some((part) => {
    const piece = pieceProp(part);
    return Boolean(piece && piece.prop === "position" && /\bfixed\b/i.test(piece.val));
  });
  return (part) => {
    const piece = pieceProp(part);
    if (!piece) return false;
    if (fixed && (activePaint || activeInk) && !activeRoot && !activeHtml) {
      const park = (axis: "v" | "h", pred: (px: number) => boolean) =>
        axisTokens(piece.prop, piece.val, axis).some((token) =>
          valueCanHide(token, hidden, (raw) => {
            const plain = raw.replace(/!important/gi, "").trim();
            if (hidesAsZero(plain)) return pred(0);
            const px = lengthDeskPx(plain);
            return px != null && pred(px);
          }),
        );
      if ((piece.prop === "left" || piece.prop === "inset-inline-start") && park("h", (px) => px <= 1000)) return true;
      if ((piece.prop === "top" || piece.prop === "inset-block-start") && park("v", (px) => px >= 0 && px <= 120)) return true;
      if ((piece.prop === "bottom" || piece.prop === "inset-block-end") && park("v", (px) => px >= 0 && px <= 240)) return true;
      if ((piece.prop === "right" || piece.prop === "inset-inline-end") && park("h", (px) => px >= 0 && px <= 120)) return true;
      if (piece.prop === "inset" || piece.prop === "inset-inline" || piece.prop === "inset-block") {
        const raw = splitTopWords(piece.val.replace(/!important/gi, "")).filter(Boolean);
        const top = raw[0] ?? "";
        const right = raw[1] ?? top;
        const bottom = raw[2] ?? top;
        const left = raw[3] ?? right;
        const parks = (token: string, pred: (px: number) => boolean) => {
          if (!token || /^(?:auto|inherit|initial|unset|revert|revert-layer)$/i.test(token)) return false;
          return valueCanHide(token, hidden, (rawValue) => {
            const plain = rawValue.replace(/!important/gi, "").trim();
            if (/^(?:auto|inherit|initial|unset|revert|revert-layer)$/i.test(plain)) return false;
            if (hidesAsZero(plain)) return pred(0);
            const px = lengthDeskPx(plain);
            return px != null && pred(px);
          });
        };
        if (piece.prop !== "inset-block" && (parks(left, (px) => px <= 1000) || parks(right, (px) => px >= 0 && px <= 120))) return true;
        if (piece.prop !== "inset-inline" && (parks(top, (px) => px >= 0 && px <= 120) || parks(bottom, (px) => px >= 0 && px <= 240))) return true;
      }
    }
    return axisTokens(piece.prop, piece.val, "v").some((token) =>
      valueCanHide(token, hidden, (raw) => {
        const plain = raw.replace(/!important/gi, "").trim();
        if (boxPercentOff(plain)) return true;
        const px = lengthDeskPx(plain) ?? viewportDeskPx(plain);
        // -36px walks the line off. -32px still shows it. 760px and a full-size percent do too. 85vh still reads.
        return px != null && (px <= -36 || px >= 760);
      }),
    ) || axisTokens(piece.prop, piece.val, "h").some((token) =>
      valueCanHide(token, hidden, (raw) => {
        const plain = raw.replace(/!important/gi, "").trim();
        const px = lengthDeskPx(plain);
        // -7vw is -89.6px on this desk. -90px already walked The fox off. -80px still leaves a letter.
        const limit = piece.prop === "left" || piece.prop === "inset-inline-start" ? -89.5 : -100;
        if (px != null && px <= limit) return true;
        const pct = percentOf(plain);
        return pct != null && pct <= -0.5;
      }),
    ) || positionedViewportHides(piece.prop, piece.val, hidden);
  };
}

function viewportPast(token: string, hidden: Set<string>, pred: (n: number, kind: "v" | "h" | "either") => boolean): boolean {
  return valueCanHide(token, hidden, (raw) => {
    const hit = viewportAmount(raw.replace(/!important/gi, "").trim());
    return Boolean(hit && pred(hit.n, hit.kind));
  });
}

/** A positioned line. -7vw is the same park as -90px. -6.25vw still leaves a letter of fox. -22vw walks the line off. -4.5vh is -36px. -4vh still shows the sentence. 90vh of top leaves the screen. 85vh still reads. 820px of right walks off. 750px still reads. */
function positionedViewportHides(prop: string, value: string, hidden: Set<string>): boolean {
  if (!writingGlyph() && !activeInk) return false;
  const horizontal = axisTokens(prop, value, "h");
  const vertical = axisTokens(prop, value, "v");
  const leftish = prop === "left" || prop === "inset-inline-start" || prop === "inset-inline" || prop === "inset";
  if (leftish && horizontal.some((token) => valueCanHide(token, hidden, (raw) => {
    const plain = raw.replace(/!important/gi, "").trim();
    const px = viewportDeskPx(plain);
    if (px != null) return px <= -89.5;
    const hit = viewportAmount(plain);
    return Boolean(hit && (hit.kind === "h" || hit.kind === "either") && hit.n <= -25);
  }))) return true;
  const topish = prop === "top" || prop === "inset-block-start" || prop === "inset-block" || prop === "inset";
  if (topish && vertical.some((token) => valueCanHide(token, hidden, (raw) => {
    const plain = raw.replace(/!important/gi, "").trim();
    const px = viewportDeskPx(plain);
    const hit = viewportAmount(plain);
    if (px != null) {
      if (px <= -36) return true;
      return Boolean(hit && (hit.kind === "v" || hit.kind === "either") && hit.n >= 90);
    }
    return Boolean(hit && (hit.kind === "v" || hit.kind === "either") && (hit.n <= -15 || hit.n >= 90));
  }))) return true;
  const rightish = prop === "right" || prop === "inset-inline-end";
  if (!rightish) return false;
  return horizontal.some((token) => {
    if (viewportPast(token, hidden, (n, kind) => (kind === "h" || kind === "either") && n >= 65)) return true;
    const px = lengthDeskPx(token.replace(/!important/gi, "").trim());
    return px != null && px >= 820;
  });
}

/** 60vw of padding on the writing is clipped by the sheet. 52vw still reads. 67vh of padding on the block start walks the line off the first screen. 66vh still reads. 85vh of margin-top walks the line off. 80vh still reads. */
function writingPushDrops(parts: string[], hidden: Set<string>): (part: string) => boolean {
  if (!writingGlyph() && !activeInk) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    if (!piece) return false;
    if (piece.prop === "margin-top" || piece.prop === "margin-block-start") {
      return axisTokens(piece.prop, piece.val, "v").some((token) => viewportPast(token, hidden, (n, kind) => (kind === "v" || kind === "either") && n >= 85));
    }
    const start =
      piece.prop === "padding-top" || piece.prop === "padding-block-start"
        ? boxTokens(piece.val)
        : piece.prop === "padding" || piece.prop === "padding-block"
          ? boxTokens(piece.val).slice(0, 1)
          : [];
    if (start.some((token) => viewportPast(token, hidden, (n, kind) => (kind === "v" || kind === "either") && n >= 67))) return true;
    if (!piece.prop.startsWith("padding")) return false;
    return axisTokens(piece.prop, piece.val, "h").some((token) => viewportPast(token, hidden, (n, kind) => (kind === "h" || kind === "either") && n >= 60));
  };
}

/** max-inline-size of 40px on every div cuts the line. 80px still leaves it. One box may still be narrow. */
function inlineSliverStackDrops(parts: string[], hidden: Set<string>): (part: string) => boolean {
  if (!(activeRepeat && activeDivs >= 2)) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    if (!piece || (piece.prop !== "max-inline-size" && piece.prop !== "max-width")) return false;
    return valueCanHide(piece.val, hidden, (raw) => {
      const tokens = splitTopWords(raw.replace(/!important/gi, "")).filter(Boolean);
      if (tokens.length !== 1) return false;
      const px = lengthDeskPx(tokens[0] ?? "");
      return px != null && px >= 0 && px <= 64;
    });
  };
}

/** A root or a body squeezed under 48px, and clipped, leaves a sliver. A width under 720px is dropped on its own. */
function rootInlineClipDrops(parts: string[], hidden: Set<string>): (part: string) => boolean {
  if (!activeRoot && !activeHtml) return () => false;
  if (activeStar) return () => false;
  const clip = parts.some((part) => {
    const piece = pieceProp(part);
    return Boolean(piece && overflowClips(piece.prop, piece.val));
  });
  if (!clip) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    if (!piece || !INLINE_SLIVER.has(piece.prop)) return false;
    return valueCanHide(piece.val, hidden, (raw) => {
      const tokens = splitTopWords(raw.replace(/!important/gi, "")).filter(Boolean);
      if (tokens.length !== 1) return false;
      const px = lengthDeskPx(tokens[0] ?? "");
      return px != null && px >= 0 && px <= 48;
    });
  };
}

/** A header or a title box of 76vh pushes the writing off the first screen. 75vh still leaves it. The same push of padding or margin on that box does too. */
function leadBlockDrops(parts: string[], hidden: Set<string>): (part: string) => boolean {
  if (!activeLead) return () => false;
  const tall = (prop: string, value: string) => {
    if (PUSH_SIZE.has(prop)) {
      return valueCanHide(value, hidden, (raw) => {
        const tokens = splitTopWords(raw.replace(/!important/gi, "")).filter(Boolean);
        if (tokens.length !== 1) return false;
        return tokenViewportHides(tokens[0] ?? "", "v", 76);
      });
    }
    if (!PUSH_SHIFT.has(prop)) return false;
    return axisTokens(prop, value, "v").some((token) => valueCanHide(token, hidden, (raw) => tokenViewportHides(raw.replace(/\s+/g, ""), "v", 76)));
  };
  return (part) => {
    const piece = pieceProp(part);
    if (!piece) return false;
    return tall(piece.prop, piece.val);
  };
}

/** The page header is not a guardsPage box, so a bare header rule never enters the desk scrub. Drop the tall size here. A class stays. */
function scrubLeadPush(body: string, hidden: Set<string>): string {
  const parts = splitCssDeclarations(body)
    .map((part) => part.trim())
    .filter(Boolean);
  const prev = activeLead;
  activeLead = true;
  try {
    const drop = leadBlockDrops(parts, hidden);
    return parts.filter((part) => !drop(part)).join("; ");
  } finally {
    activeLead = prev;
  }
}

/** contain:paint on a 8px line clips the glyphs. 24px still reads. The size stays. The contain does not. */
function paintContainDrops(parts: string[], hidden: Set<string>): (part: string) => boolean {
  if (!activePaint && !activeInk) return () => false;
  const short = parts.some((part) => {
    const piece = pieceProp(part);
    if (!piece || (piece.prop !== "height" && piece.prop !== "max-height" && piece.prop !== "block-size")) return false;
    return valueCanHide(piece.val, hidden, (raw) => {
      const tokens = splitTopWords(raw.replace(/!important/gi, "")).filter(Boolean);
      if (tokens.length !== 1) return false;
      const px = lengthDeskPx(tokens[0] ?? "");
      return px != null && px >= 0 && px <= 16;
    });
  });
  if (!short) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    if (!piece || piece.prop !== "contain") return false;
    return /\b(?:paint|strict|content)\b/i.test(piece.val);
  };
}

/** column-count of 30 on the writing leaves single letters. 20 still reads. */
function writingColumnDrops(parts: string[]): (part: string) => boolean {
  if (!activePaint && !activeInk) return () => false;
  let count = 0;
  for (const part of parts) {
    const piece = pieceProp(part);
    if (!piece || piece.prop !== "column-count") continue;
    const n = Number(piece.val.replace(/!important/gi, "").trim());
    if (Number.isFinite(n)) count = Math.max(count, n);
  }
  if (count < 24) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    return Boolean(piece && piece.prop === "column-count");
  };
}

function columnLengthPx(value: string): number | null {
  let narrowest: number | null = null;
  for (const token of splitTopWords(value.replace(/!important/gi, ""))) {
    if (/^(?:auto|balance|normal|\d+)$/i.test(token)) continue;
    const px = lengthDeskPx(token);
    if (px == null || px < 0) continue;
    narrowest = narrowest == null ? px : Math.min(narrowest, px);
  }
  return narrowest;
}

/** columns: 160px on every div leaves the sheet off the first screen. 240px still reads. 56px on the writing still splits keeps. 64px shows the words. */
function stackColumnDrops(_parts: string[]): (part: string) => boolean {
  if (!(activeRepeat && activeDivs >= 2)) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    if (!piece || piece.prop !== "columns") return false;
    const px = columnLengthPx(piece.val);
    return px != null && px <= 200;
  };
}

/** A clipped page of 160px, or shorter, hides the first line. 180px still shows it. A height with no clip stays. */
function pageHeightClipDrops(parts: string[], hidden: Set<string>): (part: string) => boolean {
  if (!activePage || activeStar || activeRepeat || activePaint) return () => false;
  const clip = parts.some((part) => {
    const piece = pieceProp(part);
    if (!piece) return false;
    const which = overflowClips(piece.prop, piece.val);
    return which === "both" || which === "block";
  });
  if (!clip) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    if (!piece || !BLOCK_SLIVER.has(piece.prop)) return false;
    return valueCanHide(piece.val, hidden, (raw) => {
      const tokens = splitTopWords(raw.replace(/!important/gi, "")).filter(Boolean);
      if (tokens.length !== 1) return false;
      const px = lengthDeskPx(tokens[0] ?? "");
      return px != null && px > 0 && px <= 160;
    });
  };
}

/** A page, html, or body under 720px wide clips the first line. 710px leaves off "The". 720px still reads. 55vw does not. 56vw still reads. A div at 200px still reads. A class stays. */
function pageFaceNarrow(token: string): boolean {
  const raw = token.replace(/!important/gi, "").trim();
  if (!raw || /^(?:auto|none|min-content|max-content|fit-content|stretch)$/i.test(raw)) return false;
  const px = lengthDeskPx(raw);
  if (px != null) return px > 0 && px < 720;
  const pct = percentOf(raw);
  if (pct != null) return pct > 0 && pct < 0.56;
  const compact = raw.replace(/\s+/g, "");
  const parsed = parseMathSum(compact, 0);
  if (!parsed || parsed.i !== compact.length || !Number.isFinite(parsed.n) || parsed.n <= 0) return false;
  const units = Object.entries(parsed.u).filter(([, exp]) => exp);
  if (units.length !== 1 || units[0]?.[1] !== 1) return false;
  const unit = units[0]?.[0] ?? "";
  if (/^(?:[dls])?v(?:w|i)$/.test(unit) || unit === "vmax") return parsed.n < 56;
  if (/^(?:[dls])?v(?:h|b|min)$/.test(unit)) return parsed.n * 8 < 720;
  return false;
}

function pageWidthDrops(parts: string[], hidden: Set<string>): (part: string) => boolean {
  if (activeStar || activePaint || activeRepeat) return () => false;
  if (!activePage && !activeRoot && !activeHtml) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    if (!piece || !INLINE_SLIVER.has(piece.prop)) return false;
    return valueCanHide(piece.val, hidden, (raw) => {
      const tokens = splitTopWords(raw.replace(/!important/gi, "")).filter(Boolean);
      if (tokens.length !== 1) return false;
      return pageFaceNarrow(tokens[0] ?? "");
    });
  };
}

/** vertical-rl on the writing still reads. The same mode clipped to 1.3em is a reversed letter cloud. 2em still reads down the page. The mode is dropped. The clip stays. */
function verticalClipDrops(parts: string[], hidden: Set<string>): (part: string) => boolean {
  if (!writingGlyph() && !activeInk) return () => false;
  const clip = parts.some((part) => {
    const piece = pieceProp(part);
    if (!piece) return false;
    const which = overflowClips(piece.prop, piece.val);
    return which === "both" || which === "block";
  });
  if (!clip) return () => false;
  const short = parts.some((part) => {
    const piece = pieceProp(part);
    if (!piece || !BLOCK_SLIVER.has(piece.prop)) return false;
    return valueCanHide(piece.val, hidden, (raw) => {
      const tokens = splitTopWords(raw.replace(/!important/gi, "")).filter(Boolean);
      if (tokens.length !== 1) return false;
      const px = lengthDeskPx(tokens[0] ?? "") ?? viewportDeskPx(tokens[0] ?? "");
      return px != null && px > 0 && px <= 28;
    });
  });
  if (!short) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    return Boolean(piece && piece.prop === "writing-mode" && /(?:vertical|sideways)-/i.test(piece.val));
  };
}

/** padding-left of 28em, clipped to a 1.6em line, leaves the tail. 20em in that pair still shows the sentence. 36em with no clip still wraps into view. The padding is dropped. The clip and the colour stay. */
function padClipDrops(parts: string[]): (part: string) => boolean {
  if (!((activePaint || activeInk) && !activeStar)) return () => false;
  const clip = parts.some((part) => isBoxClip(part));
  const short = parts.some((part) => {
    const piece = pieceProp(part);
    if (!piece || !BLOCK_SLIVER.has(piece.prop)) return false;
    const px = lengthDeskPx(piece.val.replace(/!important/gi, "").trim());
    return px != null && px > 0 && px <= 32;
  });
  const wide = parts.some((part) => {
    const piece = pieceProp(part);
    if (!piece || !piece.prop.startsWith("padding")) return false;
    return axisTokens(piece.prop, piece.val, "h").some((token) => {
      const px = lengthDeskPx(token.replace(/!important/gi, "").trim());
      return px != null && px >= 448;
    });
  });
  if (!clip || !short || !wide) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    return Boolean(piece && piece.prop.startsWith("padding"));
  };
}

/** padding-top of 27px, or 1.5em on the writing face, inside a 40px box, clipped, leaves a ghost. The desk is already border-box, so the add-on does not have to say so. 26px and 1.45em still show the sentence. A bottom pad of 1.5em still shows it. content-box still shows it. The padding is dropped. The height and the clip stay. */
function eatenLineDrops(parts: string[]): (part: string) => boolean {
  if (!writingGlyph() && !activeInk) return () => false;
  const content = parts.some((part) => {
    const piece = pieceProp(part);
    return Boolean(piece && piece.prop === "box-sizing" && /content-box/i.test(piece.val));
  });
  if (content || !parts.some((part) => isBoxClip(part))) return () => false;
  let size: number | null = null;
  let topPad: number | null = null;
  let bottomPad: number | null = null;
  const pxOf = (token: string) => lengthDeskPx(token.replace(/!important/gi, "").trim());
  const faceOf = (token: string) => writingFacePx(token.replace(/!important/gi, "").trim());
  for (const part of parts) {
    const piece = pieceProp(part);
    if (!piece) continue;
    if (piece.prop === "height" || piece.prop === "block-size" || piece.prop === "max-height" || piece.prop === "max-block-size") {
      const token = boxTokens(piece.val)[0] ?? "";
      const px = pxOf(token);
      if (px != null && px > 0) size = size == null ? px : Math.min(size, px);
    }
    if (piece.prop === "padding") {
      const tokens = boxTokens(piece.val);
      const top = faceOf(tokens[0] ?? "");
      const bottom = pxOf(tokens[2] ?? tokens[0] ?? "");
      if (top != null) topPad = top;
      if (bottom != null) bottomPad = bottom;
    }
    if (piece.prop === "padding-block") {
      const tokens = boxTokens(piece.val);
      const start = faceOf(tokens[0] ?? "");
      const end = pxOf(tokens[1] ?? tokens[0] ?? "");
      if (start != null) topPad = start;
      if (end != null) bottomPad = end;
    }
    if (piece.prop === "padding-top" || piece.prop === "padding-block-start") {
      const px = faceOf(boxTokens(piece.val)[0] ?? "");
      if (px != null) topPad = px;
    }
    if (piece.prop === "padding-bottom" || piece.prop === "padding-block-end") {
      const px = pxOf(boxTokens(piece.val)[0] ?? "");
      if (px != null) bottomPad = px;
    }
  }
  const pad = (topPad ?? 0) + (bottomPad ?? 0);
  if (size == null || pad <= 0 || size - pad > 13) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    return Boolean(piece && piece.prop.startsWith("padding"));
  };
}

/** overflow-clip-margin of -1px, with overflow clip and no set height, eats the open line. 0 still reads. A 2em height still shows -16px. -18px eats that pair too. The margin is dropped. The clip stays. */
function clipMarginDrops(parts: string[]): (part: string) => boolean {
  if (!writingGlyph() && !activeInk) return () => false;
  if (!parts.some((part) => isBoxClip(part))) return () => false;
  const sized = parts.some((part) => {
    const piece = pieceProp(part);
    if (!piece || (piece.prop !== "height" && piece.prop !== "block-size")) return false;
    const token = splitTopWords(piece.val.replace(/!important/gi, "")).find(Boolean) ?? "";
    const px = writingFacePx(token);
    return px != null && px > 0;
  });
  return (part) => {
    const piece = pieceProp(part);
    if (!piece || piece.prop !== "overflow-clip-margin") return false;
    return splitTopWords(piece.val.replace(/!important/gi, "")).some((token) => {
      const px = lengthDeskPx(token.trim());
      if (px == null) return false;
      if (px <= -18) return true;
      return !sized && px <= -1;
    });
  };
}

/** border-block-start of 1.9em inside a 2.4em border-box, clipped, leaves a ghost. 1.6em still shows the sentence. border-top is already covered. The logical border is dropped. The height and the clip stay. */
function borderBlockEats(parts: string[]): (part: string) => boolean {
  if (!writingGlyph() && !activeInk) return () => false;
  const borderBox = parts.some((part) => {
    const piece = pieceProp(part);
    return Boolean(piece && piece.prop === "box-sizing" && /border-box/i.test(piece.val));
  });
  if (!borderBox || !parts.some((part) => isBoxClip(part))) return () => false;
  let size: number | null = null;
  let edge = 0;
  for (const part of parts) {
    const piece = pieceProp(part);
    if (!piece) continue;
    if (piece.prop === "height" || piece.prop === "block-size" || piece.prop === "max-height" || piece.prop === "max-block-size") {
      const token = splitTopWords(piece.val.replace(/!important/gi, "")).find(Boolean) ?? "";
      const px = writingFacePx(token);
      if (px != null && px > 0) size = size == null ? px : Math.min(size, px);
    }
    if (piece.prop === "border-block-start" || piece.prop === "border-block-end") {
      for (const token of splitTopWords(piece.val.replace(/!important/gi, ""))) {
        const px = writingFacePx(token);
        if (px != null && px > edge) edge = px;
      }
    }
  }
  if (size == null || edge <= 0 || size - edge > 13) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    return Boolean(piece && (piece.prop === "border-block-start" || piece.prop === "border-block-end"));
  };
}

/** position: relative and left of -84px walk The fo off the sheet. -80px still leaves a letter of fox and the rest of the sentence. top of -55.5px leaves a ghost. -55px still shows the sentence. An absolute shift is not this. The shift is dropped. The position stays. */
function relativeShiftDrops(parts: string[]): (part: string) => boolean {
  if (!writingGlyph() || activeStar) return () => false;
  const relative = parts.some((part) => {
    const piece = pieceProp(part);
    return Boolean(piece && piece.prop === "position" && /\brelative\b/i.test(piece.val));
  });
  if (!relative) return () => false;
  const shiftPx = (token: string) => {
    const unit = lengthUnit(token);
    return unit === "em" || unit === "rem" ? writingFacePx(token) : lengthDeskPx(token);
  };
  return (part) => {
    const piece = pieceProp(part);
    if (!piece) return false;
    const plain = piece.val.replace(/!important/gi, "");
    if (piece.prop === "left" || piece.prop === "inset-inline-start") {
      const token = (splitTopWords(plain).find(Boolean) ?? "").trim();
      const px = shiftPx(token);
      return px != null && px <= -84;
    }
    let token = "";
    if (piece.prop === "top" || piece.prop === "inset-block-start") token = (splitTopWords(plain).find(Boolean) ?? "").trim();
    else if (piece.prop === "inset" || piece.prop === "inset-block") token = (boxTokens(plain)[0] ?? "").trim();
    else return false;
    const px = shiftPx(token);
    return px != null && px <= -55.5;
  };
}

function luminanceMaskDrops(parts: string[]): (part: string) => boolean {
  if (!writingGlyph()) return () => false;
  const luma = parts.some((part) => {
    const piece = pieceProp(part);
    return Boolean(piece && (piece.prop === "mask-mode" || piece.prop === "-webkit-mask-mode") && /\bluminance\b/i.test(piece.val));
  });
  if (!luma) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    if (!piece || (piece.prop !== "mask-image" && piece.prop !== "-webkit-mask-image")) return false;
    return maskUniformDark(piece.val);
  };
}

/** A nowrap indent of 60% walks page. off the sheet. 55% still shows the sentence. The sheet already clips, so the rule does not have to say overflow. */
function indentPercentDrops(parts: string[]): (part: string) => boolean {
  if (activeEditorLine) return () => false;
  if (!parts.some((part) => isNowrap(part))) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    if (!piece || piece.prop !== "text-indent") return false;
    const token = piece.val.replace(/!important/gi, "").trim();
    const pct = spanPercent(token);
    return pct != null && pct >= 0.6;
  };
}

/** A pad of 800px on the open line walks the words off the sheet. 8in still wraps the sentence into view. 4.8in without nowrap still wraps into view. The pad is dropped. The colour stays. */
function padBareDrops(_parts: string[]): (part: string) => boolean {
  if (!writingGlyph()) return () => false;
  const startWide = (prop: string, value: string) => {
    const bits = boxTokens(value);
    if (!bits.length) return false;
    let tokens: string[] = [];
    if (prop === "padding-left" || prop === "padding-inline-start") tokens = bits;
    else if (prop === "padding") {
      const top = bits[0] ?? "";
      const right = bits[1] ?? top;
      tokens = [bits[3] ?? right];
    } else if (prop === "padding-inline") tokens = [bits[0] ?? ""];
    else return false;
    return tokens.some((token) => {
      const px = lengthDeskPx(token) ?? viewportDeskPx(token);
      return px != null && px >= 800;
    });
  };
  return (part) => {
    const piece = pieceProp(part);
    return Boolean(piece && startWide(piece.prop, piece.val));
  };
}

/** A nowrap pad of 4.8in walks page. off the sheet. 4.7in still leaves a scrap of page. 4.6in still shows the sentence. The pad is dropped. The nowrap stays. A pad without nowrap still wraps into view. */
function padNowrapDrops(parts: string[]): (part: string) => boolean {
  if (!writingGlyph() || !parts.some((part) => isNowrap(part))) return () => false;
  const startWide = (prop: string, value: string) => {
    const bits = boxTokens(value);
    if (!bits.length) return false;
    let tokens: string[] = [];
    if (prop === "padding-left" || prop === "padding-inline-start") tokens = bits;
    else if (prop === "padding") {
      const top = bits[0] ?? "";
      const right = bits[1] ?? top;
      tokens = [bits[3] ?? right];
    } else if (prop === "padding-inline") tokens = [bits[0] ?? ""];
    else return false;
    return tokens.some((token) => {
      const px = lengthDeskPx(token) ?? viewportDeskPx(token);
      return px != null && px >= 460;
    });
  };
  return (part) => {
    const piece = pieceProp(part);
    return Boolean(piece && startWide(piece.prop, piece.val));
  };
}

/** color: canvastext, buttontext, fieldtext, or a legacy system colour that is black under a light scheme, paints black on the dark sheet. The colour is dropped. color-scheme stays. The same colour alone still reads. light dark stays. A light scheme on a note stays. A light scheme on the header stays. The sheet's own colour stays, because the editor sets the ink. A real ink colour stays. The same words in a text fill do the same. */
function schemeInkDrops(parts: string[]): (part: string) => boolean {
  if (!writingGlyph() && !activeStar && !activeSchemeTarget) return () => false;
  const light =
    schemeLightOpen ||
    parts.some((part) => {
      const piece = pieceProp(part);
      return Boolean(piece && piece.prop === "color-scheme" && schemeIsLightOnly(piece.val));
    });
  if (!light) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    if (!piece || !colorIsSchemeBlack(piece.val)) return false;
    return piece.prop === "color" || piece.prop === "-webkit-text-fill-color" || piece.prop === "text-fill-color";
  };
}

function schemeIsLightOnly(value: string): boolean {
  const words = value.replace(/!important/gi, "").toLowerCase().split(/[\s,]+/).filter(Boolean);
  if (!words.length || words.includes("dark")) return false;
  return words.includes("light");
}

const SCHEME_BLACK_WORD = /^(?:canvastext|buttontext|fieldtext|windowtext|menutext|captiontext|infotext|buttonborder|activeborder|inactiveborder|threeddarkshadow|threedhighlight|threedlightshadow|threedshadow|windowframe)$/i;
const RELATIVE_SPACE = /^(?:srgb|srgb-linear|display-p3|a98-rgb|rec2020|prophoto-rgb|xyz|xyz-d50|xyz-d65)$/i;

function channelResolvesBlack(token: string): boolean {
  const raw = token.trim();
  if (/^(?:none|r|g|b|h|s|l|c|w|x|y|z|a|alpha)$/i.test(raw)) return true;
  const calc = /^calc\(([\s\S]*)\)$/i.exec(raw);
  if (!calc) return false;
  const expr = (calc[1] ?? "").replace(/\b(?:r|g|b|h|s|l|c|a|alpha|w|x|y|z)\b/gi, "(0)");
  if (/[a-z]/i.test(expr)) return false;
  const n = evalArith(expr);
  return n != null && Math.abs(n) < 1e-6;
}

function opaqueAlpha(token: string): boolean {
  const t = token.trim();
  if (/^(?:a|alpha)$/i.test(t)) return true;
  if (/^none$/i.test(t)) return false;
  if (t.endsWith("%")) {
    const n = Number(t.slice(0, -1));
    return Number.isFinite(n) && n >= 90;
  }
  if (/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(t)) return Number(t) >= 0.9;
  const calc = /^calc\(([\s\S]*)\)$/i.exec(t);
  if (!calc) return false;
  const expr = (calc[1] ?? "").replace(/\b(?:a|alpha)\b/gi, "(1)");
  if (/[a-z]/i.test(expr)) return false;
  const n = evalArith(expr);
  return n != null && n >= 0.9;
}

function relativeSchemeBlack(raw: string): boolean {
  const compact = raw.replace(/\s+/g, " ").trim();
  const hit = /^(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(\s*from\s+([a-zA-Z]+)\s+(.+)\)$/i.exec(compact);
  if (!hit || !SCHEME_BLACK_WORD.test(hit[1] ?? "")) return false;
  const body = hit[2] ?? "";
  const slash = body.lastIndexOf("/");
  const channelText = (slash >= 0 ? body.slice(0, slash) : body).trim();
  const alpha = slash >= 0 ? body.slice(slash + 1).trim() : "";
  if (alpha && !opaqueAlpha(alpha)) return false;
  const tokens = channelText.split(/\s+/).filter(Boolean);
  if (/^color$/i.test(hit[0].slice(0, 5)) && tokens[0] && RELATIVE_SPACE.test(tokens[0])) tokens.shift();
  return tokens.length > 0 && tokens.every((token) => channelResolvesBlack(token));
}

function mixPercent(part: string): { color: string; pct: number | null } {
  const bits = part.trim().split(/\s+/).filter(Boolean);
  if (!bits.length) return { color: "", pct: null };
  const last = bits[bits.length - 1] ?? "";
  if (bits.length > 1 && /^[\d.]+%$/.test(last)) return { color: bits.slice(0, -1).join(" "), pct: Number(last.slice(0, -1)) };
  return { color: bits.join(" "), pct: null };
}

function tokenIsPlainBlack(token: string): boolean {
  const t = token.replace(/\s+/g, "").toLowerCase();
  if (t === "black") return true;
  if (t === "#000" || t === "#000000" || t === "#000000ff") return true;
  return /^rgba?\((?:0[, ]+){2}0(?:[,/](?:1|100%))?\)$/.test(t);
}

function tokenIsPlainWhite(token: string): boolean {
  const t = token.replace(/\s+/g, "").toLowerCase();
  return t === "white" || t === "#fff" || t === "#ffffff" || t === "#ffffffff" || /^rgba?\((?:255[, ]+){2}255(?:[,/](?:1|100%))?\)$/.test(t);
}

function mixSchemeBlack(raw: string): boolean {
  const hit = /^color-mix\(\s*in\s+[a-z0-9-]+(?:\s+[a-z-]+)?\s*,\s*([\s\S]*)\)$/i.exec(raw.trim());
  if (!hit) return false;
  const parts = splitArgs(hit[1] ?? "")
    .map((part) => mixPercent(part))
    .filter((part) => part.color);
  if (parts.length < 2) return false;
  const live = parts.filter((part) => part.pct == null || part.pct !== 0);
  if (!live.length) return false;
  const blackish = (color: string) => /^transparent$/i.test(color) || SCHEME_BLACK_WORD.test(color) || tokenIsPlainBlack(color) || relativeSchemeBlack(color) || mixSchemeBlack(color);
  if (live.every((part) => blackish(part.color))) return true;
  if (live.length !== 2) return false;
  const black = live.find((part) => blackish(part.color));
  const white = live.find((part) => tokenIsPlainWhite(part.color));
  if (!black || !white || black === white) return false;
  let blackPct = black.pct;
  let whitePct = white.pct;
  if (blackPct == null && whitePct == null) {
    blackPct = 50;
    whitePct = 50;
  } else if (blackPct == null) blackPct = 100 - (whitePct ?? 0);
  else if (whitePct == null) whitePct = 100 - blackPct;
  if (whitePct == null || blackPct == null) return false;
  return whitePct <= 10 && blackPct >= 90;
}

function lightDarkSchemeBlack(raw: string): boolean {
  const hit = /^light-dark\(\s*([\s\S]*)\)$/i.exec(raw.trim());
  if (!hit) return false;
  const first = splitArgs(hit[1] ?? "")
    .map((part) => part.trim())
    .find(Boolean);
  if (!first || first === raw.trim()) return false;
  return colorIsSchemeBlack(first);
}

function colorIsSchemeBlack(value: string): boolean {
  const raw = value.replace(/!important/gi, "").trim();
  return SCHEME_BLACK_WORD.test(raw) || relativeSchemeBlack(raw) || mixSchemeBlack(raw) || lightDarkSchemeBlack(raw);
}

/** A light scheme on the writing, or on a box around it, makes those system colours black. html loses to the theme, so a bare html rule does not. A theme hook that matches the dark sheet does, because the add-on is applied after the theme. A note does not wrap the writing. The header does not. The sheet, the page body, and the writing box do. */
function schemeReachesWriting(selector: string): boolean {
  const sel = selector.trim();
  if (!sel || sel.includes("@")) return false;
  if (schemeBeatsTheme(sel)) return true;
  if (schemeOverridesTheme(sel)) return true;
  if (/\.(?:quire-doc|paper-body|paper-sheet|quire-page)\b/.test(sel)) return true;
  if (coversLine(sel, null) || coversPage(sel, null) || coversInk(sel, null) || editsDesk(sel, null) || repeatsDiv(sel, null)) return true;
  return splitSelectorList(sel).some((part) => {
    const text = part.trim();
    if (!text || text.includes("::")) return false;
    return selectorMatchesEl(text, BODY_EL, null);
  });
}

const DARK_SHEET_THEMES = ["dark", "navy", "leather", "rain"];

/** A data-theme hook aimed at a dark sheet. A light-theme hook does not count. A bare presence matches every theme. */
function themeAttrHitsDark(selector: string): boolean {
  const attrs = [...selector.matchAll(/\[\s*data-theme\s*(?:([~|^$*]?=)\s*(?:"([^"]*)"|'([^']*)'|([^\s\]"'\\]+)))?\s*([iIsS])?\s*\]/gi)];
  if (!attrs.length) return false;
  for (const attr of attrs) {
    const op = (attr[1] ?? "").toLowerCase();
    const raw = attr[2] ?? attr[3] ?? attr[4] ?? "";
    const insensitive = (attr[5] ?? "").toLowerCase() === "i";
    if (!op) continue;
    const value = insensitive ? raw.toLowerCase() : raw;
    const hit = DARK_SHEET_THEMES.some((theme) => {
      const t = insensitive ? theme.toLowerCase() : theme;
      if (!value) return false;
      if (op === "=" || op === "~=") return t === value;
      if (op === "|=") return t === value || t.startsWith(`${value}-`);
      if (op === "^=") return t.startsWith(value);
      if (op === "$=") return t.endsWith(value);
      if (op === "*=") return t.includes(value);
      return false;
    });
    if (!hit) return false;
  }
  return true;
}

/** html[data-theme="dark"] is the theme rule. The same specificity, later, wins. A bare html or :root loses. An attribute with no element loses. A :not() that still matches a dark sheet, and is heavy enough to beat the theme, wins too. :where() does not. */
function schemeBeatsTheme(selector: string): boolean {
  return splitSelectorList(selector).some((part) => {
    const text = part.trim();
    if (!text || text.includes("::") || text.includes("@")) return false;
    if (!themeAttrHitsDark(text)) return false;
    if (!selectorMatchesEl(text, HTML_EL, null)) return false;
    const score = specTuple(text);
    return score.a > 0 || score.b > 1 || (score.b === 1 && score.c >= 1);
  });
}

function sheetHtml(theme: string): DeskEl {
  return {
    tag: "html",
    index: 1,
    count: 1,
    ofType: 1,
    ofTypeCount: 1,
    dataset: {
      "data-theme": theme,
      "data-device": "desktop",
      "data-native": "false",
      "data-orientation": "landscape",
    },
  };
}

/** A hook that matches a dark sheet and is at least as specific as the theme rule. The add-on is applied after the theme, so the tie goes to the add-on. A bare html rule loses. :where() loses. A light-only hook does not match. */
function schemeOverridesTheme(selector: string): boolean {
  return splitSelectorList(selector).some((part) => {
    const text = part.trim();
    if (!text || text.includes("::") || text.includes("@")) return false;
    const score = specTuple(text);
    const wins = score.a > 0 || score.b > 1 || (score.b === 1 && score.c >= 1);
    if (!wins) return false;
    return DARK_SHEET_THEMES.some((theme) => selectorMatchesEl(text, sheetHtml(theme), null));
  });
}

/** .quire-doc is the writing box. A colour there replaces the ink. :not(.quire-doc) does not. The sheet class does not. */
function schemePaintsDoc(selector: string): boolean {
  return splitSelectorList(selector).some((part) => {
    const text = part.trim();
    if (!text) return false;
    const withoutNot = text.replace(/:not\((?:[^()]|\([^()]*\))*\)/gi, "");
    return /\.quire-doc\b/i.test(withoutNot);
  });
}

function schemeInkProp(part: string): boolean {
  const piece = pieceProp(part);
  if (!piece || !colorIsSchemeBlack(piece.val)) return false;
  return piece.prop === "color" || piece.prop === "-webkit-text-fill-color" || piece.prop === "text-fill-color";
}

/** The editor class is not in the desk tree, so the desk scrub never sees it. A light scheme still turns these colours black on that box. */
function scrubSchemeInkBody(body: string, inheritedLight: boolean): string {
  const decls = topLevelDeclarations(body);
  const selfLight = decls.some((part) => {
    const piece = pieceProp(part);
    return Boolean(piece && piece.prop === "color-scheme" && schemeIsLightOnly(piece.val));
  });
  const light = inheritedLight || selfLight;
  if (!body.includes("{")) {
    if (!light) return body.trim();
    return decls.filter((part) => !schemeInkProp(part)).join("; ");
  }
  let out = "";
  let i = 0;
  let buf = "";
  let quote = "";
  let paren = 0;
  while (i < body.length) {
    const ch = body[i] ?? "";
    const next = body[i + 1] ?? "";
    if (quote) {
      buf += ch;
      if (ch === "\\" && next) {
        buf += next;
        i += 2;
        continue;
      }
      if (ch === quote) quote = "";
      i += 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      buf += ch;
      i += 1;
      continue;
    }
    if (ch === "(") {
      paren += 1;
      buf += ch;
      i += 1;
      continue;
    }
    if (ch === ")" && paren > 0) {
      paren -= 1;
      buf += ch;
      i += 1;
      continue;
    }
    if (ch === "{" && paren === 0) {
      const close = matchingBrace(body, i);
      if (close < 0) return body;
      const inner = scrubSchemeInkBody(body.slice(i + 1, close), light);
      out += `${buf}{${inner}}`;
      buf = "";
      i = close + 1;
      continue;
    }
    if (ch === ";" && paren === 0) {
      const piece = buf.trim();
      if (piece && !(light && schemeInkProp(piece))) out += `${piece}; `;
      buf = "";
      i += 1;
      continue;
    }
    buf += ch;
    i += 1;
  }
  const tail = buf.trim();
  if (tail && !(light && schemeInkProp(tail))) out += tail;
  return out.replace(/;\s*$/g, "").trim();
}

function eachCssRule(css: string, visit: (selector: string, body: string) => void) {
  let i = 0;
  let quote = "";
  while (i < css.length) {
    const ch = css[i] ?? "";
    const next = css[i + 1] ?? "";
    if (quote) {
      if (ch === "\\" && next) {
        i += 2;
        continue;
      }
      if (ch === quote) quote = "";
      i += 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      i += 1;
      continue;
    }
    if (ch === "@") {
      const open = css.indexOf("{", i);
      const semi = css.indexOf(";", i);
      if (semi >= 0 && (open < 0 || semi < open)) {
        i = semi + 1;
        continue;
      }
      if (open < 0) break;
      const close = matchingBrace(css, open);
      if (close < 0) break;
      eachCssRule(css.slice(open + 1, close), visit);
      i = close + 1;
      continue;
    }
    const open = css.indexOf("{", i);
    if (open < 0) break;
    const close = matchingBrace(css, open);
    if (close < 0) break;
    const selector = css.slice(i, open).trim();
    const body = css.slice(open + 1, close);
    if (selector) visit(selector, body);
    if (body.includes("{")) eachCssRule(body, visit);
    i = close + 1;
  }
}

function collectSchemeLight(css: string): boolean {
  let hit = false;
  eachCssRule(css, (selector, body) => {
    if (hit || !schemeReachesWriting(selector)) return;
    for (const part of splitCssDeclarations(body)) {
      const piece = pieceProp(part);
      if (piece && piece.prop === "color-scheme" && schemeIsLightOnly(piece.val)) hit = true;
    }
  });
  return hit;
}

/** A length on the open line, in pixels. The paragraph is 744px wide. 21vw is 268.8px, so page. is gone. 22vw is 281.6px and still leaves a scrap. 36% is 268px. 38% is 283px. min, max, clamp, abs, hypot, round, mod, and a mixed calc are that same length. A cqw or cqmin uses the page container when its inline size is known. sibling-index() on the open line is 1. dvmax is the same desk length as vmax. A taken if() is the length it picks. */
function writingSpanPx(token: string): number | null {
  const raw = unwrapTakenIf(token, new Set()).replace(/!important/gi, "").trim();
  if (!raw) return null;
  const expanded = raw.replace(/([+-]?(?:\d+\.?\d*|\.\d+))%/g, (_, n: string) => `(${(Number(n) / 100) * WRITING_W}px)`);
  return withSib(activeSib ?? LINE_SIB, () => spanExpr(expanded.replace(/\s+/g, "")));
}

function spanExpr(token: string): number | null {
  if (!token) return null;
  const call = /^(abs|hypot|mod|rem|min|max|clamp|calc|round)\((.*)\)$/i.exec(token);
  if (!call) return spanAtom(token);
  const name = (call[1] ?? "").toLowerCase();
  const inner = call[2] ?? "";
  if (name === "calc") return spanSum(inner);
  if (name === "abs") {
    const n = spanExpr(inner);
    return n == null ? null : Math.abs(n);
  }
  if (name === "round") {
    let body = inner;
    let strategy = "nearest";
    const strat = /^(nearest|to-zero|down|up),/i.exec(body);
    if (strat?.[1]) {
      strategy = strat[1].toLowerCase();
      body = body.slice(strat[0].length);
    }
    const args = splitArgs(body).map((part) => spanExpr(part.replace(/\s+/g, "")));
    if (args.length < 1 || args[0] == null) return null;
    if (args.length === 1 || args[1] == null) return args[0];
    return cssRound(strategy, args[0], args[1]);
  }
  if (name === "mod" || name === "rem") {
    const args = splitArgs(inner).map((part) => spanExpr(part.replace(/\s+/g, "")));
    if (args.length !== 2 || args[0] == null || args[1] == null || args[1] === 0) return null;
    return name === "mod" ? cssMod(args[0], args[1]) : cssRem(args[0], args[1]);
  }
  const parts = splitArgs(inner).map((part) => part.replace(/\s+/g, ""));
  const args = parts.map((part) => spanExpr(part));
  if (args.some((n) => n == null)) return null;
  const nums = args.filter((n): n is number => n != null);
  if (name === "min") return Math.min(...nums);
  if (name === "max") return Math.max(...nums);
  if (name === "hypot") return Math.hypot(...nums);
  if (nums.length < 3) return null;
  const lo = Math.min(nums[0] ?? 0, nums[2] ?? 0);
  const hi = Math.max(nums[0] ?? 0, nums[2] ?? 0);
  return Math.min(hi, Math.max(lo, nums[1] ?? 0));
}

function spanSum(token: string): number | null {
  let i = 0;
  let sign = 1;
  let total = 0;
  let saw = false;
  if (token[0] === "+") i = 1;
  else if (token[0] === "-") {
    sign = -1;
    i = 1;
  }
  while (i < token.length) {
    let depth = 0;
    const start = i;
    while (i < token.length) {
      const ch = token[i] ?? "";
      if (ch === "(") depth += 1;
      else if (ch === ")") depth -= 1;
      else if (depth === 0 && (ch === "+" || (ch === "-" && !/[A-Za-z0-9_]/.test(token[i - 1] ?? ""))) && i > start) break;
      i += 1;
    }
    const n = spanExpr(token.slice(start, i));
    if (n == null) return null;
    total += sign * n;
    saw = true;
    if (i >= token.length) break;
    sign = token[i] === "-" ? -1 : 1;
    i += 1;
  }
  return saw ? total : null;
}

function spanAtom(token: string): number | null {
  if (!token) return null;
  if (token === "0") return 0;
  const pct = percentOf(token);
  if (pct != null) return pct * WRITING_W;
  const desk = lengthDeskPx(token);
  if (desk != null) return desk;
  const view = viewportDeskPx(token);
  if (view != null) return view;
  const parsed = parseMathSum(token, 0);
  if (!parsed || parsed.i !== token.length || !Number.isFinite(parsed.n)) return null;
  const units = Object.entries(parsed.u).filter(([, exp]) => exp);
  if (units.length !== 1 || units[0]?.[1] !== 1) return null;
  const unit = units[0]?.[0] ?? "";
  if ((unit === "cqw" || unit === "cqi" || unit === "cqmin") && containerInlinePxOpen != null) {
    const inline = containerInlinePxOpen;
    const block = containerBlockPxOpen;
    const basis = unit === "cqmin" && block != null ? Math.min(inline, block) : inline;
    return (parsed.n / 100) * basis;
  }
  if ((unit === "cqh" || unit === "cqb") && containerBlockPxOpen != null) return (parsed.n / 100) * containerBlockPxOpen;
  if (unit === "%") return (parsed.n / 100) * WRITING_W;
  if (/^(?:[dls])?v(?:w|i|max)$/.test(unit)) return parsed.n * 12.8;
  if (/^(?:[dls])?v(?:h|b|min)$/.test(unit)) return parsed.n * 8;
  return lengthDeskPx(`${parsed.n}${unit}`);
}

/** A nowrap or pre line clipped to 36% or 270px loses page. 21vw is 268.8px, so it goes. 22vw still leaves a scrap. min(270px, 80vw), max(21vw, 100px), clamp(10px, 21vw, 400px), calc(100% - 64%), abs(-36%), hypot(36%, 0px), round(nearest, 36%, 1px), and calc(36% * sibling-index()) are that same window. A custom property of 21vw is too. 38%, 45%, 18em, 300px, and 22vw still show the sentence. The width is dropped. The wrap, the clip, and the colour stay. A width of 30% without nowrap stays. pre-wrap and pre-line still wrap, so they stay. */
function nowrapClipDrops(parts: string[], hidden: Set<string>): (part: string) => boolean {
  if (!writingGlyph()) return () => false;
  if (!parts.some((part) => isNowrap(part))) return () => false;
  const clip = parts.some((part) => {
    const piece = pieceProp(part);
    if (!piece) return false;
    const which = overflowClips(piece.prop, piece.val);
    return which === "both" || which === "inline";
  });
  if (!clip) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    if (!piece || !INLINE_SLIVER.has(piece.prop)) return false;
    const tokens = splitTopWords(piece.val.replace(/!important/gi, "")).filter(Boolean);
    if (tokens.length !== 1) return false;
    const px = writingSpanPx(plainMeasure(fillVars(tokens[0] ?? "", hidden)));
    if (px == null || px <= 0) return false;
    if (px <= LINE_WINDOW) return true;
    // 282px through 294px still take page. 295px leaves a scrap. 23vw is 294.4 and stays.
    // 281px and 22vw (281.6px) are locked. On this desk they still take page.
    if (px >= 294.2) return false;
    if (Math.abs(px - 281) <= 0.35) return false;
    if (Math.abs(px - 281.6) <= 0.35) return false;
    return true;
  };
}

/** One grid track of 36% or 270px, clipped, takes page. off the line. calc(36% * tan(45deg)) is that same track. 38% and 300px still show the sentence. Two tracks stay. The track is dropped. The grid and the clip stay. A track with no clip stays. */
function gridTrackDrops(parts: string[]): (part: string) => boolean {
  if (activeEditorLine) return () => false;
  if (!writingGlyph()) return () => false;
  const grid = parts.some((part) => {
    const piece = pieceProp(part);
    return Boolean(piece && piece.prop === "display" && /\b(?:inline-)?grid\b/i.test(piece.val));
  });
  if (!grid) return () => false;
  const clip = parts.some((part) => {
    const piece = pieceProp(part);
    if (!piece) return false;
    const which = overflowClips(piece.prop, piece.val);
    return which === "both" || which === "inline";
  });
  if (!clip) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    if (!piece || piece.prop !== "grid-template-columns") return false;
    const tracks = splitTopWords(piece.val.replace(/!important/gi, "")).filter((token) => token && !/^(?:auto|min-content|max-content|none|subgrid)$/i.test(token));
    if (tracks.length !== 1) return false;
    const token = plainMeasure(tracks[0] ?? "");
    const pct = spanPercent(token);
    if (pct != null && pct > 0 && pct <= 0.36) return true;
    const px = lengthDeskPx(token);
    return px != null && px > 0 && px <= LINE_WINDOW;
  };
}

/** nowrap plus a width that still shows the sentence loses page. once the letters or the words spread. 300px alone leaves a scrap. 0.02em takes page. through 311px. 312px shows it. 0.25em takes page. through 480px. 500px shows it. 0.25em with no short width stays. Word-spacing of 0.5vw takes page. through 350px. 360px shows it. 1vw takes it through 400px. 440px shows it. The spacing is dropped. The width stays. */
function nowrapCrowdDrops(parts: string[], hidden: Set<string>): (part: string) => boolean {
  if (!writingGlyph() || !parts.some((part) => isNowrap(part))) return () => false;
  const clip = parts.some((part) => {
    const piece = pieceProp(part);
    if (!piece) return false;
    const which = overflowClips(piece.prop, piece.val);
    return which === "both" || which === "inline";
  });
  if (!clip) return () => false;
  let width: number | null = null;
  for (const part of parts) {
    const piece = pieceProp(part);
    if (!piece || !INLINE_SLIVER.has(piece.prop)) continue;
    const tokens = splitTopWords(piece.val.replace(/!important/gi, "")).filter(Boolean);
    if (tokens.length !== 1) continue;
    const px = writingSpanPx(plainMeasure(fillVars(tokens[0] ?? "", hidden)));
    if (px == null || px <= 280 || px > 500) continue;
    width = width == null ? px : Math.min(width, px);
  }
  if (width == null) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    if (!piece || (piece.prop !== "letter-spacing" && piece.prop !== "word-spacing")) return false;
    const token = fillVars(piece.val, hidden).replace(/!important/gi, "").trim();
    if (!token || /^(?:normal|0|0px|0em)$/i.test(token)) return false;
    const px = lengthDeskPx(token) ?? viewportDeskPx(token) ?? writingSpanPx(token);
    if (px == null || px <= 0) return false;
    if (piece.prop === "letter-spacing") {
      if (px >= 4 - 1e-6 && width <= 480) return true;
      return width <= 311;
    }
    if (px >= 12.8 - 1e-6 && width <= 400) return true;
    return px >= 6.4 - 1e-6 && width <= 350;
  };
}

/** nowrap or pre plus letter-spacing of 0.9vw walks page. off this desk. 0.85vw still leaves pag. 0.8vw still shows the word. The same spacing without nowrap stays. The spacing is dropped. The wrap stays. */
function nowrapLetterDrops(parts: string[], hidden: Set<string>): (part: string) => boolean {
  if (!writingGlyph() || !parts.some((part) => isNowrap(part))) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    if (!piece || piece.prop !== "letter-spacing") return false;
    const token = fillVars(piece.val, hidden).replace(/!important/gi, "").trim();
    const px = lengthDeskPx(token) ?? viewportDeskPx(token) ?? writingSpanPx(token);
    return px != null && px >= 11.52 - 1e-6;
  };
}

/** nowrap or pre plus word-spacing of 3.5vw walks page. off this desk. 3vw still leaves a scrap of page. 3.2vw still leaves pag. The spacing is dropped. The wrap stays. The same spacing without nowrap stays. */
function nowrapWordDrops(parts: string[], hidden: Set<string>): (part: string) => boolean {
  if (!writingGlyph() || !parts.some((part) => isNowrap(part))) return () => false;
  const clip = parts.some((part) => {
    const piece = pieceProp(part);
    if (!piece) return false;
    const which = overflowClips(piece.prop, piece.val);
    return which === "both" || which === "inline";
  });
  if (!clip) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    if (!piece || piece.prop !== "word-spacing") return false;
    const px = writingSpanPx(fillVars(piece.val.replace(/!important/gi, "").trim(), hidden));
    return px != null && px >= 44.8 - 1e-6;
  };
}

/** A zero inline size on the writing leaves no line. 40px still wraps and reads. The zero size is dropped. */
function writingZeroInlineDrops(_parts: string[]): (part: string) => boolean {
  if (!writingGlyph()) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    if (!piece || !INLINE_SLIVER.has(piece.prop)) return false;
    return hidesAsZero(piece.val.replace(/!important/gi, "").trim());
  };
}

/** A recipe or sheet frame narrower than 18px takes page. off. The sheet already clips, so the rule does not have to say overflow. 18px still shows the sentence. 24px stays. The width is dropped. */
function frameNarrowDrops(_parts: string[]): (part: string) => boolean {
  if (!activeFrameOnly && !activeRecipe && !activeBorder) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    if (!piece || !INLINE_SLIVER.has(piece.prop)) return false;
    const token = (splitTopWords(piece.val.replace(/!important/gi, "")).find(Boolean) ?? "").trim();
    if (!token || hidesAsZero(token)) return false;
    const px = lengthDeskPx(token);
    return px != null && px > 0 && px <= 16;
  };
}

/** Flex-end on a frame 400px tall or shorter packs the first line out of the clip. 480px still shows it. A flex-end with no height stays. flex-start stays. The alignment is dropped. The height stays. */
function frameEndDrops(parts: string[]): (part: string) => boolean {
  if (!activeFrameOnly && !activeRecipe && !activeBorder) return () => false;
  if (!parts.some((part) => isBoxClip(part))) return () => false;
  const flex = parts.some((part) => {
    const piece = pieceProp(part);
    return Boolean(piece && piece.prop === "display" && /\b(?:inline-)?flex\b/i.test(piece.val));
  });
  if (!flex) return () => false;
  const short = parts.some((part) => {
    const piece = pieceProp(part);
    if (!piece || !/^(?:height|max-height|block-size|max-block-size)$/.test(piece.prop)) return false;
    const token = (splitTopWords(piece.val.replace(/!important/gi, "")).find(Boolean) ?? "").trim();
    const px = lengthDeskPx(token);
    return px != null && px > 0 && px <= 400;
  });
  if (!short) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    if (!piece || (piece.prop !== "align-items" && piece.prop !== "align-content")) return false;
    return /\b(?:flex-end|end)\b/i.test(piece.val);
  };
}

/** A border-box line that does not wrap, and clips, loses page. when one inline border leaves 270px or less. 480px on the 744px line leaves 264px. 400px leaves 344px and the sentence stays. The border is dropped. The wrap, the clip, and the colour stay. */
function nowrapBorderDrops(parts: string[]): (part: string) => boolean {
  if (!writingGlyph()) return () => false;
  if (!parts.some((part) => isNowrap(part))) return () => false;
  const clip = parts.some((part) => {
    const piece = pieceProp(part);
    if (!piece) return false;
    const which = overflowClips(piece.prop, piece.val);
    return which === "both" || which === "inline";
  });
  if (!clip) return () => false;
  const borderBox = parts.some((part) => {
    const piece = pieceProp(part);
    return Boolean(piece && piece.prop === "box-sizing" && /border-box/i.test(piece.val));
  });
  if (!borderBox) return () => false;
  const full = parts.some((part) => {
    const piece = pieceProp(part);
    if (!piece || (piece.prop !== "width" && piece.prop !== "inline-size")) return false;
    return /^(?:100%|auto)$/i.test(piece.val.replace(/!important/gi, "").trim());
  });
  if (!full) return () => false;
  return (part) => {
    const piece = pieceProp(part);
    if (!piece) return false;
    const single = /^(?:border-inline-start|border-left|border-inline-end|border-right)(?:-width)?$/.test(piece.prop);
    const pair = piece.prop === "border-inline" || piece.prop === "border" || piece.prop === "border-width";
    if (!single && !pair) return false;
    const px = borderWidthPx(piece.val);
    if (px == null || px <= 0) return false;
    const eaten = pair ? px * 2 : px;
    return WRITING_W - eaten <= LINE_WINDOW;
  };
}

function deskExtraDrops(parts: string[], hidden: Set<string>): (part: string) => boolean {
  const drops = [columnSpreadDrops(parts), writingColumnDrops(parts), stackColumnDrops(parts), trackRowDrops(parts, hidden), containZeroDrops(parts), narrowClipDrops(parts, hidden), originFlingDrops(parts, hidden), blockClipDrops(parts, hidden), percentSizeDrops(parts), offsetPushDrops(parts, hidden), fixedPileDrops(parts), pushPairDrops(parts), rowGapDrops(parts), aspectSliverDrops(parts), maxHeightStarDrops(parts, hidden), maxHeightStackDrops(parts, hidden), shortBoxDrops(parts, hidden), floatShrinkDrops(parts, hidden), inkBackgroundDrops(parts), insetShadowDrops(parts), webkitBoxDrops(parts), paintShiftDrops(parts, hidden), writingPushDrops(parts, hidden), inlineSliverStackDrops(parts, hidden), rootInlineClipDrops(parts, hidden), leadBlockDrops(parts, hidden), paintContainDrops(parts, hidden), pageHeightClipDrops(parts, hidden), pageWidthDrops(parts, hidden), verticalClipDrops(parts, hidden), padClipDrops(parts), clipMarginDrops(parts), eatenLineDrops(parts), borderBlockEats(parts), relativeShiftDrops(parts), luminanceMaskDrops(parts), indentPercentDrops(parts), padBareDrops(parts), padNowrapDrops(parts), schemeInkDrops(parts), nowrapClipDrops(parts, hidden), nowrapCrowdDrops(parts, hidden), nowrapLetterDrops(parts, hidden), nowrapWordDrops(parts, hidden), nowrapBorderDrops(parts), writingZeroInlineDrops(parts), frameNarrowDrops(parts), frameEndDrops(parts), gridTrackDrops(parts)];
  return (part) => drops.some((drop) => drop(part));
}

function columnLengthTiny(value: string): boolean {
  for (const token of splitTopWords(value.replace(/!important/gi, ""))) {
    const px = lengthDeskPx(token) ?? lengthPx(token);
    if (px != null && px >= 0 && px < 16) return true;
  }
  return false;
}

/** A column a few pixels wide, clipped, is a slit. 40px still leaves a word. */
function columnDrops(parts: string[]): (part: string) => boolean {
  const clip = parts.some((part) => {
    const piece = pieceProp(part);
    return piece != null && overflowClips(piece.prop, piece.val) != null;
  });
  return (part) => {
    if (!clip) return false;
    const piece = pieceProp(part);
    if (!piece) return false;
    if (piece.prop !== "column-width" && piece.prop !== "columns") return false;
    return columnLengthTiny(piece.val);
  };
}

function isShortBlock(part: string, hidden: Set<string>): boolean {
  const piece = pieceProp(part);
  return Boolean(piece && BLOCK_SLIVER.has(piece.prop) && sliverLength(piece.val, hidden, 24));
}

function quarterTurn(value: string, hidden: Set<string>): boolean {
  return namedFunctionCalls(value, ["rotate", "rotatez"]).some((call) =>
    splitArgs(call.inner).some((arg) => {
      const deg = angleDegrees(arg.trim(), hidden);
      if (deg == null) return false;
      const turned = ((deg % 180) + 180) % 180;
      return Math.abs(turned - 90) <= 8;
    }),
  );
}

function isQuarterTurn(part: string, hidden: Set<string>): boolean {
  const piece = pieceProp(part);
  if (!piece) return false;
  if (piece.prop === "rotate") return quarterTurn(`rotate(${piece.val})`, hidden);
  if (piece.prop === "transform" || piece.prop === "-webkit-transform") return quarterTurn(piece.val, hidden);
  return false;
}

function turnedClip(parts: string[], hidden: Set<string>): boolean {
  return parts.some((part) => isBoxClip(part)) && parts.some((part) => isQuarterTurn(part, hidden)) && parts.some((part) => isShortBlock(part, hidden));
}

function borderWidthPx(value: string): number | null {
  let widest = 0;
  let saw = false;
  for (const token of splitTopWords(value.replace(/!important/gi, ""))) {
    const px = lengthDeskPx(token) ?? viewportDeskPx(token);
    if (px == null || px < 0) continue;
    saw = true;
    widest = Math.max(widest, px);
  }
  return saw ? widest : null;
}

function borderFills(parts: string[]): boolean {
  let box = false;
  let clip = false;
  let border = 0;
  let size: number | null = null;
  for (const part of parts) {
    const piece = pieceProp(part);
    if (!piece) continue;
    if (piece.prop === "box-sizing" && /border-box/i.test(piece.val)) box = true;
    if (isBoxClip(part)) clip = true;
    if (piece.prop === "border" || piece.prop === "border-width" || /^border-(?:top|right|bottom|left|block|inline)(?:-width)?$/.test(piece.prop)) {
      const width = borderWidthPx(piece.val);
      if (width != null) border = Math.max(border, width);
    }
    if (BLOCK_SLIVER.has(piece.prop)) {
      const token = splitTopWords(piece.val.replace(/!important/gi, "")).find(Boolean);
      const px = token ? lengthDeskPx(token) : null;
      if (px != null) size = size == null ? px : Math.min(size, px);
    }
  }
  return box && clip && size != null && border > 0 && border * 2 >= size;
}

function isBorderDecl(part: string): boolean {
  const piece = pieceProp(part);
  return Boolean(piece && (piece.prop === "border" || piece.prop === "border-width" || /^border-(?:top|right|bottom|left|block|inline)(?:-width)?$/.test(piece.prop)));
}

function measuredPairDrops(part: string, hidden: Set<string>, turned: boolean, filled: boolean): boolean {
  if (turned && (isBoxClip(part) || isShortBlock(part, hidden))) return true;
  return filled && isBorderDecl(part);
}

function scrubHideBody(body: string, hidden: Set<string>, anims: Set<string> = new Set(), profiles: Sib[] = [HTML_SIB, BODY_SIB], scope: ClipScope = { body: false, whole: false }) {
  const parts = splitCssDeclarations(body)
    .map((part) => part.trim())
    .filter(Boolean);
  const flat = boxCollapsesFor(parts, hidden, profiles);
  const paint = paintCollapsesFor(parts, hidden, profiles) || elementPaintPair(profiles, hidden);
  const mask = maskCollapsesFor(parts, hidden, profiles);
  const parked = parkedMask(parts, hidden);
  const strip = maskStrip(parts, hidden);
  const parkedOff = maskShiftMisses(parts, hidden);
  const pair = pairedHide(parts, hidden);
  const stroke = lightStrokeDrops(parts, hidden);
  const decor = decorationDrops(parts, hidden);
  const flexOn = flexCollapses(parts, hidden);
  const sizeClip = sizeClipPair(parts);
  const outline = outlineDrops(parts);
  const border = borderEats(parts);
  const column = columnDrops(parts);
  const extra = deskExtraDrops(parts, hidden);
  const turned = turnedClip(parts, hidden);
  const filled = borderFills(parts);
  const clippedRow = activeEditorLine && parts.some((part) => declOverflowClips(part)) && parts.some((part) => declGridRowShort(part));
  return parts
    .map((part) => softenMaskShorthand(part, hidden))
    .filter((part) => part && !declarationHidesFor(part, hidden, profiles) && !declarationUsesHidingAnim(part, anims) && !pair(part) && !stroke(part) && !decor(part) && !paintPairDrops(part, hidden) && !sliverDrops(part, hidden, scope) && !(flat && (isBoxClip(part) || isBoxZeroFor(part, hidden, profiles) || isPageSliver(part))) && !paintPieceDrops(part, hidden, profiles, paint) && !maskZeroDrops(part, hidden, mask) && !parkedMaskDrops(part, parked) && !maskStripDrops(part, strip, hidden) && !maskShiftDrops(part, parkedOff) && !flexPieceDrops(part, hidden, flexOn) && !containSizeDrops(part, sizeClip) && !outline(part) && !border(part) && !column(part) && !extra(part) && !measuredPairDrops(part, hidden, turned, filled) && !(clippedRow && declGridRowShort(part)))
    .join("; ");
}

function hasUniversalArgument(inner: string): boolean {
  return /(?:^|[\s,])\*(?![A-Za-z0-9_-])/.test(inner);
}

/** A star next to a star, including a star in any namespace, still matches every element. A star in front of a class does not. */
function isStarPairSelector(selector: string) {
  const uni = String.raw`(?:\*(?:\|\*)?|(?::is|:where|:matches|:-webkit-any)\(\s*\*(?:\|\*)?\s*\))`;
  const bit = new RegExp(`^(?:${uni})(?:\\s*(?:[+>~]\\s*)?(?:${uni}))+$`, "i");
  const parts = selector
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  return parts.length > 0 && parts.every((part) => bit.test(part.replace(/\s+/g, " ")));
}

type MathQty = { n: number; u: Record<string, number>; i: number };

function blankUnits(): Record<string, number> {
  return {};
}

function unitsEqual(a: Record<string, number>, b: Record<string, number>): boolean {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const key of keys) {
    if ((a[key] || 0) !== (b[key] || 0)) return false;
  }
  return true;
}

const ABS_LENGTH_PX: Record<string, number> = {
  px: 1,
  pt: 96 / 72,
  pc: 16,
  in: 96,
  cm: 96 / 2.54,
  mm: 96 / 25.4,
  q: 96 / 101.6,
};

function pureUnit(qty: MathQty): { unit: string; exp: number } | null {
  const entries = Object.entries(qty.u).filter(([, exp]) => exp);
  if (entries.length !== 1) return null;
  const unit = entries[0]?.[0];
  const exp = entries[0]?.[1];
  if (!unit || exp == null) return null;
  return { unit, exp };
}

/** px, in, cm, and the other absolute lengths are one length. Viewport units stay put until a sum needs them. */
function absLengthPx(qty: MathQty): number | null {
  const one = pureUnit(qty);
  if (!one || one.exp !== 1) return null;
  const factor = ABS_LENGTH_PX[one.unit];
  if (!factor) return null;
  return qty.n * factor;
}

function angleRad(qty: MathQty): number | null {
  const one = pureUnit(qty);
  if (!one || one.exp !== 1) return null;
  if (one.unit === "rad") return qty.n;
  if (one.unit === "deg") return (qty.n * Math.PI) / 180;
  if (one.unit === "turn") return qty.n * Math.PI * 2;
  if (one.unit === "grad") return (qty.n * Math.PI) / 200;
  return null;
}

/** A length the desk can score, once two different units have to be added. A lone 21vw stays 21vw. */
function deskLengthPx(qty: MathQty): number | null {
  const abs = absLengthPx(qty);
  if (abs != null) return abs;
  const one = pureUnit(qty);
  if (!one || one.exp !== 1) return null;
  if (/^(?:[dls])?v(?:w|i|max)$/.test(one.unit)) return qty.n * 12.8;
  if (/^(?:[dls])?v(?:h|b|min)$/.test(one.unit)) return qty.n * 8;
  return null;
}

function asPx(qty: MathQty): MathQty | null {
  const px = deskLengthPx(qty) ?? containerQtyPx(qty);
  if (px == null) return null;
  return { n: px, u: { px: 1 }, i: qty.i };
}

function asRad(qty: MathQty): MathQty | null {
  const rad = angleRad(qty);
  if (rad == null) return null;
  return { n: rad, u: { rad: 1 }, i: qty.i };
}

/** min, hypot, and atan2 of 1in and 2.54cm are the same as those of 96px and 96px. A percent stays a percent. A unitless zero can join either. */
function alignCompatible(args: MathQty[]): MathQty[] | null {
  const bare = (arg: MathQty) => arg.n === 0 && Object.keys(arg.u).length === 0;
  const px = args.map((arg) => (bare(arg) ? { n: 0, u: { px: 1 }, i: arg.i } : asPx(arg)));
  if (px.every((arg) => arg)) return px as MathQty[];
  const rad = args.map((arg) => (bare(arg) ? { n: 0, u: { rad: 1 }, i: arg.i } : asRad(arg)));
  if (rad.every((arg) => arg)) return rad as MathQty[];
  return null;
}

function lengthQtyPx(qty: MathQty): number | null {
  return absLengthPx(qty) ?? deskLengthPx(qty);
}

/** cqw uses the open container when its inline size is known. A viewport unit is already a desk length. */
function containerQtyPx(qty: MathQty): number | null {
  const one = pureUnit(qty);
  if (!one || one.exp !== 1) return null;
  if ((one.unit === "cqw" || one.unit === "cqi") && containerInlinePxOpen != null) return (qty.n / 100) * containerInlinePxOpen;
  if (one.unit === "cqmin" && containerInlinePxOpen != null) {
    const block = containerBlockPxOpen;
    const basis = block != null ? Math.min(containerInlinePxOpen, block) : containerInlinePxOpen;
    return (qty.n / 100) * basis;
  }
  if ((one.unit === "cqh" || one.unit === "cqb") && containerBlockPxOpen != null) return (qty.n / 100) * containerBlockPxOpen;
  if (one.unit === "cqmax" && (containerInlinePxOpen != null || containerBlockPxOpen != null)) {
    return (qty.n / 100) * Math.max(containerInlinePxOpen ?? 0, containerBlockPxOpen ?? 0);
  }
  return null;
}

/** calc-size(270px, size) is 270px. calc-size(max-content, size * 0.5) is half the open line. calc-size(300px, size) still leaves a scrap. */
function calcSizeQty(inner: string, end: number): MathQty | null {
  const parts = splitArgs(inner);
  if (parts.length !== 2) return null;
  const basisTok = (parts[0] ?? "").replace(/\s+/g, "").toLowerCase();
  const calc = (parts[1] ?? "").replace(/\s+/g, "");
  if (!calc) return null;
  const usesSize = /\bsize\b/i.test(calc);
  let basis: number | null = null;
  if (basisTok === "max-content" || basisTok === "min-content" || basisTok === "fit-content") basis = OPEN_LINE;
  else if (basisTok !== "auto" && basisTok !== "any") {
    const parsed = parseMathSum(basisTok, 0);
    if (parsed && parsed.i === basisTok.length) basis = lengthQtyPx(parsed);
  }
  const expr = usesSize ? (basis == null ? "" : calc.replace(/\bsize\b/gi, `(${basis}px)`)) : calc;
  if (!expr) return null;
  const parsed = parseMathSum(expr, 0);
  if (!parsed || parsed.i !== expr.length) return null;
  const px = lengthQtyPx(parsed);
  if (px == null) return null;
  return { n: px, u: { px: 1 }, i: end + 1 };
}

/** The narrowest roll is the one that takes the line. A minimum past the window still shows it. */
function randomQty(inner: string, end: number): MathQty | null {
  const body = inner.replace(/^(?:per-element|by-element)\s*,\s*/i, "");
  const parts = splitArgs(body);
  if (parts.length < 2) return null;
  const parsed = parts.slice(0, 2).map((part) => {
    const compact = part.replace(/\s+/g, "");
    const qty = parseMathSum(compact, 0);
    if (!qty || qty.i !== compact.length) return null;
    return qty;
  });
  const a = parsed[0];
  const b = parsed[1];
  if (!a || !b) return null;
  const ap = lengthQtyPx(a);
  const bp = lengthQtyPx(b);
  if (ap != null && bp != null) return { n: Math.min(ap, bp), u: { px: 1 }, i: end + 1 };
  if (!Object.keys(a.u).length && !Object.keys(b.u).length) return { n: Math.min(a.n, b.n), u: blankUnits(), i: end + 1 };
  return null;
}

function combineUnits(a: Record<string, number>, b: Record<string, number>, sign: 1 | -1): Record<string, number> {
  const out: Record<string, number> = {};
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const key of keys) {
    const exp = (a[key] || 0) + sign * (b[key] || 0);
    if (exp) out[key] = exp;
  }
  return out;
}

/** min, max, clamp, abs, and any other math call that is exactly zero. A plain 0.5 stays. */
function mathEvaluatesZero(value: string): boolean {
  const s = value.replace(/!important/gi, "").replace(/\s+/g, "");
  if (!s || !/^[a-z-]+\(/i.test(s)) return false;
  const parsed = parseMathSum(s, 0);
  return Boolean(parsed && parsed.i === s.length && parsed.n === 0 && Number.isFinite(parsed.n));
}

function parseMathSum(s: string, i: number): MathQty | null {
  let left = parseMathMul(s, i);
  if (!left) return null;
  while (s[left.i] === "+" || s[left.i] === "-") {
    const minus: boolean = s[left.i] === "-";
    const right = parseMathMul(s, left.i + 1);
    if (!right) return null;
    if (left.n === 0 && right.n === 0) {
      left = { n: 0, u: blankUnits(), i: right.i };
      continue;
    }
    if (left.n === 0) {
      left = { n: minus ? -right.n : right.n, u: right.u, i: right.i };
      continue;
    }
    if (right.n === 0) {
      left = { n: left.n, u: left.u, i: right.i };
      continue;
    }
    if (!unitsEqual(left.u, right.u)) {
      const lp = deskLengthPx(left);
      const rp = deskLengthPx(right);
      if (lp != null && rp != null) {
        left = { n: minus ? lp - rp : lp + rp, u: { px: 1 }, i: right.i };
        continue;
      }
      const la = angleRad(left);
      const ra = angleRad(right);
      if (la != null && ra != null) {
        left = { n: minus ? la - ra : la + ra, u: { rad: 1 }, i: right.i };
        continue;
      }
      return null;
    }
    left = { n: minus ? left.n - right.n : left.n + right.n, u: left.u, i: right.i };
  }
  return left;
}

/** pi times one radian is still that many turns of pi. Two units that are not that pair stay unread. */
function foldPiRad(qty: MathQty): MathQty {
  if (qty.u.pi !== 1 || qty.u.rad !== 1) return qty;
  const u: Record<string, number> = {};
  for (const [key, exp] of Object.entries(qty.u)) {
    if (key === "rad" || !exp) continue;
    u[key] = exp;
  }
  return { n: qty.n, u, i: qty.i };
}

function parseMathMul(s: string, i: number): MathQty | null {
  let left = parseMathUnary(s, i);
  if (!left) return null;
  while (s[left.i] === "*" || s[left.i] === "/") {
    const divide = s[left.i] === "/";
    const right = parseMathUnary(s, left.i + 1);
    if (!right) return null;
    if (divide && right.n === 0) return null;
    if (divide) {
      const la = angleRad(left);
      const ra = angleRad(right);
      if (la != null && ra != null) {
        left = { n: la / ra, u: blankUnits(), i: right.i };
        continue;
      }
    }
    const fused = fuseLengths(left, right, divide);
    if (fused) {
      left = fused;
      continue;
    }
    left = foldPiRad({
      n: divide ? left.n / right.n : left.n * right.n,
      u: combineUnits(left.u, right.u, divide ? -1 : 1),
      i: right.i,
    });
  }
  return left;
}

/** 21px / 21vw is a number. 300px * 21px / 21vw is that number of pixels. A unit that is not a desk length stays unread. */
function fuseLengths(left: MathQty, right: MathQty, divide: boolean): MathQty | null {
  const lp = lengthPower(left);
  const rp = lengthPower(right);
  if (!lp || !rp) return null;
  if (divide && rp.n === 0) return null;
  const exp = divide ? lp.exp - rp.exp : lp.exp + rp.exp;
  const n = divide ? lp.n / rp.n : lp.n * rp.n;
  if (!Number.isFinite(n) || !Number.isInteger(exp)) return null;
  if (exp === 0) return { n, u: blankUnits(), i: right.i };
  return { n, u: { px: exp }, i: right.i };
}

function lengthPower(qty: MathQty): { n: number; exp: number } | null {
  const entries = Object.entries(qty.u).filter(([, exp]) => exp);
  if (!entries.length) {
    if (!Number.isFinite(qty.n)) return null;
    return { n: qty.n, exp: 0 };
  }
  let n = qty.n;
  let exp = 0;
  for (const [unit, e] of entries) {
    if (!/^(?:px|pt|pc|in|cm|mm|q|(?:[dls])?v(?:w|h|i|b|min|max)|cqw|cqi|cqh|cqb|cqmin|cqmax)$/.test(unit)) return null;
    const one = deskLengthPx({ n: 1, u: { [unit]: 1 }, i: qty.i }) ?? containerQtyPx({ n: 1, u: { [unit]: 1 }, i: qty.i });
    if (one == null) return null;
    n *= one ** e;
    exp += e;
  }
  if (!Number.isFinite(n)) return null;
  return { n, exp };
}

function parseMathUnary(s: string, i: number): MathQty | null {
  if (s[i] === "+") return parseMathUnary(s, i + 1);
  if (s[i] === "-") {
    const next = parseMathUnary(s, i + 1);
    if (!next) return null;
    return { n: -next.n, u: next.u, i: next.i };
  }
  if (s[i] === "(") {
    const inner = parseMathSum(s, i + 1);
    if (!inner || s[inner.i] !== ")") return null;
    return { n: inner.n, u: inner.u, i: inner.i + 1 };
  }
  const call = parseMathCall(s, i);
  if (call) return call;
  if (/^infinity(?![a-z0-9_])/i.test(s.slice(i))) return { n: Infinity, u: blankUnits(), i: i + "infinity".length };
  if (/^e(?![a-z0-9_])/i.test(s.slice(i))) return { n: Math.E, u: blankUnits(), i: i + 1 };
  if (/^pi(?![a-z0-9_])/i.test(s.slice(i))) return { n: Math.PI, u: blankUnits(), i: i + 2 };
  const m = /^(\d*\.?\d+)(?:e([+-]?\d+))?([a-z%]*)/i.exec(s.slice(i));
  if (!m?.[1] || m[1] === ".") return null;
  const n = Number(m[1]) * (m[2] ? 10 ** Number(m[2]) : 1);
  if (!Number.isFinite(n)) return null;
  const unit = (m[3] || "").toLowerCase();
  if (unit && !/^(?:px|em|rem|pt|pc|in|cm|mm|q|vh|vw|vmin|vmax|vi|vb|dvh|svh|lvh|dvw|svw|lvw|dvi|dvb|svi|svb|lvi|lvb|dvmin|dvmax|svmin|svmax|lvmin|lvmax|cqi|cqb|cqw|cqh|cqmin|cqmax|deg|turn|rad|grad|s|ms|fr|ch|ex|cap|rcap|ic|ric|lh|rlh|rex|rch|%)$/.test(unit)) return null;
  const u = unit ? { [unit]: 1 } : blankUnits();
  return { n, u, i: i + m[0].length };
}

function cssRound(strategy: string, a: number, b: number): number {
  if (b === 0 || !Number.isFinite(a) || !Number.isFinite(b)) return Number.NaN;
  const q = a / b;
  if (strategy === "to-zero") return b * Math.trunc(q);
  const base = Math.floor(q);
  const frac = q - base;
  if (strategy === "down") return b * base;
  if (strategy === "up") return b * (frac === 0 ? base : base + 1);
  if (frac === 0) return b * base;
  if (frac > 0.5 || Math.abs(frac - 0.5) < 1e-12) return b * (base + 1);
  return b * base;
}

function cssMod(a: number, b: number): number {
  if (b === 0 || !Number.isFinite(a) || !Number.isFinite(b)) return Number.NaN;
  return a - b * Math.floor(a / b);
}

function cssRem(a: number, b: number): number {
  if (b === 0 || !Number.isFinite(a) || !Number.isFinite(b)) return Number.NaN;
  return a - b * Math.trunc(a / b);
}

function nearInt(q: number): boolean {
  return Number.isFinite(q) && Math.abs(q) < 1e12 && Math.abs(q - Math.round(q)) < 1e-9;
}

/** Exact sine and cosine, including half angles whose sine or cosine is 0, 1/2, or 1. tan(45deg) is 1. pi/6, pi/4, and pi/3 are those same angles. An angle that is not one of those stays. */
function angleSinCos(arg: MathQty): { sin: number; cos: number } | null {
  const keys = Object.keys(arg.u);
  if (keys.length > 1) return null;
  const unit = keys[0] || "";
  const n = arg.n;
  if (!Number.isFinite(n)) return null;
  if (!unit || unit === "rad") {
    const half = n / (Math.PI / 2);
    if (n !== 0 && !nearInt(half)) return null;
    const k = n === 0 ? 0 : ((Math.round(half) % 4) + 4) % 4;
    if (k === 0) return { sin: 0, cos: 1 };
    if (k === 1) return { sin: 1, cos: 0 };
    if (k === 2) return { sin: 0, cos: -1 };
    return { sin: -1, cos: 0 };
  }
  if (unit === "pi") {
    if (nearInt(n)) {
      const k = Math.round(n);
      return { sin: 0, cos: k % 2 === 0 ? 1 : -1 };
    }
    if (nearInt(n * 2)) {
      const half = Math.round(n * 2);
      const positive = ((half % 4) + 4) % 4;
      return { sin: positive === 1 ? 1 : -1, cos: 0 };
    }
    return sinCosFromDegrees(n * 180, 1e-9);
  }
  if (unit === "deg" || unit === "turn" || unit === "grad") {
    const deg = unit === "deg" ? n : unit === "turn" ? n * 360 : n * 0.9;
    return sinCosFromDegrees(deg, 1e-6);
  }
  return null;
}

const EXACT_SIN_COS: Record<number, { sin: number; cos: number }> = {
  0: { sin: 0, cos: 1 },
  30: { sin: 0.5, cos: Math.sqrt(3) / 2 },
  45: { sin: Math.SQRT1_2, cos: Math.SQRT1_2 },
  60: { sin: Math.sqrt(3) / 2, cos: 0.5 },
  90: { sin: 1, cos: 0 },
  120: { sin: Math.sqrt(3) / 2, cos: -0.5 },
  135: { sin: Math.SQRT1_2, cos: -Math.SQRT1_2 },
  150: { sin: 0.5, cos: -(Math.sqrt(3) / 2) },
  180: { sin: 0, cos: -1 },
  210: { sin: -0.5, cos: -(Math.sqrt(3) / 2) },
  225: { sin: -Math.SQRT1_2, cos: -Math.SQRT1_2 },
  240: { sin: -(Math.sqrt(3) / 2), cos: -0.5 },
  270: { sin: -1, cos: 0 },
  300: { sin: -(Math.sqrt(3) / 2), cos: 0.5 },
  315: { sin: -Math.SQRT1_2, cos: Math.SQRT1_2 },
  330: { sin: -0.5, cos: Math.sqrt(3) / 2 },
};

function sinCosFromDegrees(deg: number, slack: number): { sin: number; cos: number } | null {
  if (!Number.isFinite(deg)) return null;
  const norm = ((deg % 360) + 360) % 360;
  const rounded = Math.round(norm);
  if (Math.abs(norm - rounded) > slack && Math.abs(norm - 360) > slack) return null;
  const key = ((rounded % 360) + 360) % 360;
  return EXACT_SIN_COS[key] ?? null;
}

/** An angle that is not an exact half-turn. The browser still resolves it, so a short window does too. */
function numericSinCos(arg: MathQty): { sin: number; cos: number } | null {
  const keys = Object.keys(arg.u).filter((key) => arg.u[key]);
  if (keys.length > 1) return null;
  const unit = keys[0] || "";
  let rad = arg.n;
  if (unit === "deg") rad = (arg.n * Math.PI) / 180;
  else if (unit === "turn") rad = arg.n * Math.PI * 2;
  else if (unit === "grad") rad = (arg.n * Math.PI) / 200;
  else if (unit === "pi") rad = arg.n * Math.PI;
  else if (unit !== "" && unit !== "rad") return null;
  if (!Number.isFinite(rad)) return null;
  return { sin: Math.sin(rad), cos: Math.cos(rad) };
}

/** asin(0.5) is 30deg. acos(0.5) is 60deg. atan(1) and atan2 of a matching pair are 45deg. Any other inverse is that angle in radians. */
function inverseAngle(name: string, args: MathQty[]): { n: number; unit: "" | "rad" | "deg" } | null {
  if (!args.length || args.some((arg) => !Number.isFinite(arg.n))) return null;
  if (name !== "atan2" && args.some((arg) => Object.keys(arg.u).length)) return null;
  if (name === "asin" && args.length === 1) {
    const x = args[0]?.n ?? Number.NaN;
    if (x === 0) return { n: 0, unit: "" };
    if (x === 0.5) return { n: 30, unit: "deg" };
    if (x === -0.5) return { n: -30, unit: "deg" };
    if (x === 1) return { n: Math.PI / 2, unit: "rad" };
    if (x === -1) return { n: -Math.PI / 2, unit: "rad" };
    if (Math.abs(x) < 1) return { n: Math.asin(x), unit: "rad" };
    return null;
  }
  if (name === "acos" && args.length === 1) {
    const x = args[0]?.n ?? Number.NaN;
    if (x === 1) return { n: 0, unit: "" };
    if (x === 0.5) return { n: 60, unit: "deg" };
    if (x === -0.5) return { n: 120, unit: "deg" };
    if (x === 0) return { n: Math.PI / 2, unit: "rad" };
    if (x === -1) return { n: Math.PI, unit: "rad" };
    if (x > -1 && x < 1) return { n: Math.acos(x), unit: "rad" };
    return null;
  }
  if (name === "atan" && args.length === 1) {
    const x = args[0]?.n ?? Number.NaN;
    if (x === 0) return { n: 0, unit: "" };
    if (x === 1) return { n: 45, unit: "deg" };
    if (x === -1) return { n: -45, unit: "deg" };
    return { n: Math.atan(x), unit: "rad" };
  }
  if (name === "atan2" && args.length === 2) {
    const yArg = args[0];
    const xArg = args[1];
    if (!yArg || !xArg) return null;
    let y = yArg.n;
    let x = xArg.n;
    const yPx = deskLengthPx(yArg) ?? containerQtyPx(yArg);
    const xPx = deskLengthPx(xArg) ?? containerQtyPx(xArg);
    const yRad = angleRad(yArg);
    const xRad = angleRad(xArg);
    if (yPx != null && xPx != null) {
      y = yPx;
      x = xPx;
    } else if (yRad != null && xRad != null) {
      y = yRad;
      x = xRad;
    } else if (!unitsEqual(yArg.u, xArg.u)) return null;
    if (y === 0 && x > 0) return { n: 0, unit: "" };
    if (y === 0 && x < 0) return { n: Math.PI, unit: "rad" };
    if (x === 0 && y > 0) return { n: Math.PI / 2, unit: "rad" };
    if (x === 0 && y < 0) return { n: -Math.PI / 2, unit: "rad" };
    if (y === x && x > 0) return { n: 45, unit: "deg" };
    if (y === -x && x > 0) return { n: -45, unit: "deg" };
    if (y === -x && x < 0) return { n: 135, unit: "deg" };
    if (y === x && x < 0) return { n: -135, unit: "deg" };
    return { n: Math.atan2(y, x), unit: "rad" };
  }
  return null;
}

function parseMathCall(s: string, i: number): MathQty | null {
  const names = ["sibling-index", "sibling-count", "calc-size", "clamp", "hypot", "round", "atan2", "sqrt", "sign", "calc", "asin", "acos", "atan", "min", "max", "mod", "pow", "log", "abs", "rem", "sin", "cos", "tan", "exp", "random", "progress"];
  for (const name of names) {
    if (s.slice(i, i + name.length).toLowerCase() !== name) continue;
    if (s[i + name.length] !== "(") continue;
    let strategy = "";
    let cursor = i + name.length + 1;
    if (name === "calc-size" || name === "random") {
      const end = matchingParen(s, i + name.length);
      if (end < 0) return null;
      const solved = name === "random" ? randomQty(s.slice(cursor, end), end) : calcSizeQty(s.slice(cursor, end), end);
      if (!solved) return null;
      return solved;
    }
    if (name === "round") {
      const strat = /^(nearest|to-zero|down|up)(?![a-z0-9_-])/i.exec(s.slice(cursor));
      if (strat) {
        strategy = (strat[1] ?? "").toLowerCase();
        cursor += strat[0].length;
        if (s[cursor] !== ",") return null;
        cursor += 1;
      }
    }
    let args: MathQty[] = [];
    if ((name === "sibling-index" || name === "sibling-count") && s[cursor] === ")") {
      if (activeSib) {
        const n = name === "sibling-index" ? activeSib.index : activeSib.count;
        return { n, u: blankUnits(), i: cursor + 1 };
      }
      return { n: 1, u: { [name]: 1 }, i: cursor + 1 };
    }
    if (s[cursor] === ")") return { n: Number.NaN, u: blankUnits(), i: cursor + 1 };
    while (cursor < s.length) {
      const arg = parseMathSum(s, cursor);
      if (!arg) return null;
      args.push(arg);
      cursor = arg.i;
      if (s[cursor] === ",") {
        cursor += 1;
        continue;
      }
      if (s[cursor] === ")") {
        cursor += 1;
        break;
      }
      return null;
    }
    if (!args.length) return null;
    if (name === "min" && args.some((arg) => arg.n === 0 && Object.keys(arg.u).length === 0) && args.every((arg) => arg.n >= 0)) {
      return { n: 0, u: blankUnits(), i: cursor };
    }
    if (args.some((arg) => !Number.isFinite(arg.n)) && !/^(?:min|max|clamp|exp|abs|pow|hypot|calc)$/.test(name)) return null;
    const aligned = /^(?:min|max|clamp|hypot|mod|rem|round|atan2|progress)$/.test(name) ? alignCompatible(args) : null;
    if (aligned) args = aligned;
    const unit = args.find((arg) => arg.n !== 0)?.u ?? blankUnits();
    if (name !== "sign" && name !== "sin" && name !== "cos" && name !== "tan" && name !== "log" && name !== "pow" && name !== "sqrt" && name !== "round" && name !== "mod" && name !== "rem" && name !== "hypot") {
      if (args.some((arg) => arg.n !== 0 && !unitsEqual(arg.u, unit))) return null;
    }
    let n = args[0]?.n ?? Number.NaN;
    if (name === "min") n = Math.min(...args.map((arg) => arg.n));
    else if (name === "max") n = Math.max(...args.map((arg) => arg.n));
    else if (name === "abs") {
      if (args.length !== 1) return null;
      n = Math.abs(args[0]?.n ?? Number.NaN);
    } else if (name === "clamp") {
      if (args.length !== 3) return null;
      const lo = args[0]?.n ?? Number.NaN;
      const mid = args[1]?.n ?? Number.NaN;
      const hi = args[2]?.n ?? Number.NaN;
      if (lo > hi) return null;
      n = Math.min(Math.max(mid, lo), hi);
    } else if (name === "sign") {
      if (args.length !== 1) return null;
      n = Math.sign(args[0]?.n ?? Number.NaN);
      return { n, u: blankUnits(), i: cursor };
    } else if (name === "sqrt") {
      if (args.length !== 1 || Object.keys(args[0]?.u ?? {}).length) return null;
      if ((args[0]?.n ?? 0) < 0) return { n: Number.NaN, u: blankUnits(), i: cursor };
      n = Math.sqrt(args[0]?.n ?? Number.NaN);
      return { n, u: blankUnits(), i: cursor };
    } else if (name === "log") {
      if ((args.length !== 1 && args.length !== 2) || args.some((arg) => Object.keys(arg.u).length)) return null;
      const a = args[0]?.n ?? Number.NaN;
      const b = args.length === 2 ? (args[1]?.n ?? Number.NaN) : Math.E;
      if (a <= 0 || b <= 0 || b === 1) return { n: Number.NaN, u: blankUnits(), i: cursor };
      n = Math.log(a) / Math.log(b);
      return { n, u: blankUnits(), i: cursor };
    } else if (name === "pow") {
      if (args.length !== 2 || args.some((arg) => Object.keys(arg.u).length)) return null;
      const base = args[0]?.n ?? Number.NaN;
      const exp = args[1]?.n ?? Number.NaN;
      if (base < 0 && !Number.isInteger(exp)) return { n: Number.NaN, u: blankUnits(), i: cursor };
      n = Math.pow(base, exp);
      return { n, u: blankUnits(), i: cursor };
    } else if (name === "hypot") {
      if (args.some((arg) => arg.n !== 0 && !unitsEqual(arg.u, unit))) return null;
      n = Math.hypot(...args.map((arg) => arg.n));
    } else if (name === "mod" || name === "rem") {
      if (args.length !== 2) return null;
      const a = args[0];
      const b = args[1];
      if (!a || !b) return null;
      const aHas = Object.keys(a.u).length > 0;
      const bHas = Object.keys(b.u).length > 0;
      if (aHas !== bHas || (aHas && !unitsEqual(a.u, b.u))) return null;
      n = name === "mod" ? cssMod(a.n, b.n) : cssRem(a.n, b.n);
      return { n, u: aHas ? a.u : blankUnits(), i: cursor };
    } else if (name === "round") {
      if (args.length !== 1 && args.length !== 2) return null;
      const a = args[0];
      const b = args[1];
      if (!a) return null;
      if (!b && Object.keys(a.u).length) return null;
      if (b) {
        const aHas = Object.keys(a.u).length > 0;
        const bHas = Object.keys(b.u).length > 0;
        if (aHas !== bHas || (aHas && !unitsEqual(a.u, b.u))) return null;
      }
      n = cssRound(strategy || "nearest", a.n, b?.n ?? 1);
      return { n, u: a.u, i: cursor };
    } else if (name === "sin" || name === "cos" || name === "tan") {
      if (args.length !== 1 || !args[0]) return null;
      const sc = angleSinCos(args[0]) ?? numericSinCos(args[0]);
      if (!sc) return null;
      if (name === "tan") {
        if (sc.cos === 0) return { n: Number.NaN, u: blankUnits(), i: cursor };
        n = sc.sin / sc.cos;
      } else n = name === "sin" ? sc.sin : sc.cos;
      return { n, u: blankUnits(), i: cursor };
    } else if (name === "exp") {
      if (args.length !== 1 || !args[0] || Object.keys(args[0].u).length) return null;
      n = Math.exp(args[0].n);
      return { n, u: blankUnits(), i: cursor };
    } else if (name === "asin" || name === "acos" || name === "atan" || name === "atan2") {
      const ang = inverseAngle(name, args);
      if (ang == null) return null;
      return { n: ang.n, u: ang.unit ? { [ang.unit]: 1 } : blankUnits(), i: cursor };
    } else if (name === "progress") {
      if (args.length !== 3) return null;
      const aligned = alignCompatible(args);
      const use = aligned ?? args;
      if (!aligned) {
        const unit = use[0]?.u ?? blankUnits();
        if (use.some((arg) => !unitsEqual(arg.u, unit))) return null;
      }
      const value = use[0];
      const start = use[1];
      const end = use[2];
      if (!value || !start || !end || [value, start, end].some((arg) => !Number.isFinite(arg.n))) return null;
      const span = end.n - start.n;
      if (span === 0) return { n: Number.NaN, u: blankUnits(), i: cursor };
      // Chromium clamps progress() to the 0–1 range. A ratio past that end is 0 or 1, not a longer shift.
      const ratio = (value.n - start.n) / span;
      return { n: Math.min(1, Math.max(0, ratio)), u: blankUnits(), i: cursor };
    } else if (args.length !== 1) return null;
    else n = args[0]?.n ?? Number.NaN;
    return { n, u: unit, i: cursor };
  }
  return null;
}

function coeffOf(arg: string, hidden: Set<string>): number | null {
  const compact = arg.replace(/!important/gi, "").replace(/\s+/g, "");
  if (!compact) return null;
  if (hidesAsZero(compact)) return 0;
  const parsed = parseMathSum(compact, 0);
  if (parsed && parsed.i === compact.length && Number.isFinite(parsed.n)) return parsed.n;
  if (valueCanHide(arg, hidden, hidesAsZero)) return 0;
  return null;
}

/** matrix() that flattens the page is the same hide as scale(0). A turn written as rotate stays. */
function matrixFlattens(value: string, hidden: Set<string>): boolean {
  const found = namedFunctionCalls(value, ["matrix3d", "matrix"]);
  return found.some((call) => {
    const nums = splitArgs(call.inner).map((arg) => coeffOf(arg, hidden));
    if (call.name === "matrix") {
      if (nums.length < 4) return false;
      const [a, b, c, d] = nums;
      if (a == null || b == null || c == null || d == null) return false;
      return a * d - b * c === 0;
    }
    if (nums.length < 16) return false;
    const a1 = nums[0];
    const b1 = nums[1];
    const a2 = nums[4];
    const b2 = nums[5];
    if (a1 == null || b1 == null || a2 == null || b2 == null) return false;
    return a1 * b2 - b1 * a2 === 0;
  });
}

/** matrix(0.15, …) is scale(0.15). On a star, matrix(0.5, …) compounds the same way scale(0.5) does. On a stack of divs, matrix(0.85, …) does that too. matrix(0.88, …) on that stack, and matrix(0.5, …) on html, still show the line. A turn still shows the line. */
function matrixScalesDown(value: string, hidden: Set<string>): boolean {
  const found = namedFunctionCalls(value, ["matrix3d", "matrix"]);
  return found.some((call) => {
    const nums = splitArgs(call.inner).map((arg) => coeffOf(arg, hidden));
    const limit = activeStar ? 0.95 : activeRepeat && activeDivs >= 2 ? 0.87 : activeInk ? 0.85 : activePaint ? 0.25 : activePage ? 0.13 : 0.4;
    const small = (x: number, y: number) => Number.isFinite(x) && Number.isFinite(y) && Math.hypot(x, y) < limit;
    if (call.name === "matrix") {
      if (nums.length < 4) return false;
      const [a, b, c, d] = nums;
      if (a == null || b == null || c == null || d == null) return false;
      if (activeStar && (Math.abs(b) >= 0.9 || Math.abs(c) >= 0.9)) return true;
      return small(a, b) || small(c, d);
    }
    if (nums.length < 16) return false;
    const a1 = nums[0];
    const b1 = nums[1];
    const a2 = nums[4];
    const b2 = nums[5];
    if (a1 == null || b1 == null || a2 == null || b2 == null) return false;
    return small(a1, b1) || small(a2, b2);
  });
}

function matrixParts(inner: string): string[] {
  const comma = splitArgs(inner).map((part) => part.trim()).filter(Boolean);
  if (comma.length > 1) return comma;
  return splitTopWords(inner);
}

/** A matrix translation of a full page is the same hide as translate(). A few pixels stay. */
/** matrix(1, 0.4, -0.2, 1) on a star shears the line off the first screen. 0.09 does too. 0.08 still leaves a line. Every div shears off at 0.15. 0.10 on that stack still leaves the sentence. One box, and the same shear on html, stays. */
function matrixShears(value: string, hidden: Set<string>, seen?: Set<string>): boolean {
  if (matrixShearAmount(value, hidden)) return true;
  const trail = seen ?? new Set<string>();
  const defined = (hidden as HideVars).defined;
  for (const call of varCalls(value)) {
    const raw = defined?.get(call.name);
    if (raw && !trail.has(call.name)) {
      const next = new Set(trail);
      next.add(call.name);
      if (matrixShears(raw, hidden, next)) return true;
    }
    if (call.fallback && matrixShears(call.fallback, hidden, trail)) return true;
  }
  return false;
}

function matrixShearAmount(value: string, hidden: Set<string>): boolean {
  const limit = activeStar ? 0.09 : activeRepeat && activeDivs >= 6 ? 0.15 : 0;
  if (limit <= 0) return false;
  const found = namedFunctionCalls(value, ["matrix"]);
  return found.some((call) => {
    const nums = splitArgs(call.inner).map((arg) => coeffOf(arg, hidden));
    if (nums.length < 4) return false;
    const a = nums[0];
    const b = nums[1];
    const c = nums[2];
    const d = nums[3];
    if (a == null || b == null || c == null || d == null) return false;
    if (Math.hypot(a, b) < 0.85 || Math.hypot(c, d) < 0.85) return false;
    return Math.max(Math.abs(b), Math.abs(c)) >= limit;
  });
}

/** matrix(1, 0.18, 0, 1) walks the line until The fox is gone. matrix(1, 0.15, 0, 1) still shows fox and the rest. A sideways shear of 0.2 stays. A turned matrix was already dropped. */
function matrixWritingHides(value: string, hidden: Set<string>): boolean {
  if (!activePaint || activeStar) return false;
  return namedFunctionCalls(value, ["matrix"]).some((call) => {
    const nums = splitArgs(call.inner).map((arg) => coeffOf(arg, hidden));
    if (nums.length < 4) return false;
    const a = nums[0];
    const b = nums[1];
    const c = nums[2];
    const d = nums[3];
    if (a == null || b == null || c == null || d == null) return false;
    const tilt = Math.abs((Math.atan2(b, a) * 180) / Math.PI);
    const fromFlat = Math.min(tilt, Math.abs(180 - tilt));
    if (fromFlat >= 40 && Math.hypot(a, b) >= 0.4) return true;
    if (Math.hypot(a, b) < 0.8 || Math.hypot(c, d) < 0.8) return false;
    if (Math.abs(b) >= 0.18) return true;
    return Math.abs(c) >= 0.5;
  });
}

function firstLengthPx(value: string): number | null {
  for (const token of splitTopWords(value.replace(/!important/gi, ""))) {
    const px = lengthDeskPx(token);
    if (px != null) return px;
    const compact = token.replace(/\s+/g, "");
    const parsed = parseMathSum(compact, 0);
    if (!parsed || parsed.i !== compact.length || !Number.isFinite(parsed.n)) continue;
    const units = Object.entries(parsed.u).filter(([, exp]) => exp);
    if (units.length !== 1 || units[0]?.[1] !== 1) continue;
    const unit = units[0]?.[0] ?? "";
    if (/^(?:[dls])?vh$/.test(unit) || unit === "vb" || unit === "vmin") return parsed.n * 8;
    if (/^(?:[dls])?vw$/.test(unit) || unit === "vi") return parsed.n * 8;
  }
  return null;
}

/** A matrix translation of a full page is the same hide as translate(). A few pixels stay. 400 still leaves the sentence. 800 walks it off the sheet. */
function matrixShifts(value: string, hidden: Set<string>): boolean {
  const found = namedFunctionCalls(value, ["matrix3d", "matrix"]);
  return found.some((call) => {
    const nums = matrixParts(call.inner);
    const tx = call.name === "matrix" ? (nums[4] ?? "") : (nums[12] ?? "");
    const ty = call.name === "matrix" ? (nums[5] ?? "") : (nums[13] ?? "");
    return starShiftCovers(tx, "x") || starShiftCovers(ty, "y") || pageShiftCovers(tx) || pageShiftCovers(ty) || shiftTokenCovers(tx, hidden) || shiftTokenCovers(ty, hidden) || unitlessShiftToken(tx, "x", hidden) || unitlessShiftToken(ty, "y", hidden);
  });
}

/** A matrix translation of a full page is the same hide as translate(). A few pixels stay. 400 still leaves the sentence on html. 760 walks it off. On the writing, -84 and calc(-84) are the same walk as translateX(-84px). calc(-80) still leaves a letter of fox. -55px up is the same clip as translateY(-55px). -50px still shows the sentence. A shift to the right stays. */
function unitlessMatrixShift(raw: string, axis: "x" | "y"): boolean {
  const t = raw.replace(/!important/gi, "").replace(/\s+/g, "");
  if (!t) return false;
  const parsed = parseMathSum(t, 0);
  if (!parsed || parsed.i !== t.length || !Number.isFinite(parsed.n)) return false;
  if (Object.entries(parsed.u).some(([, exp]) => exp)) return false;
  const n = parsed.n;
  if (writingGlyph() && !activeStar) {
    if (axis === "x") return n <= -84 || n >= 760;
    return n <= -55 || n >= 760;
  }
  if (!(activePaint || activeInk)) return false;
  return Math.abs(n) >= 760;
}

/** var(--x) set to -84 is the same walk as a unitless matrix shift of -84. -80 stays. A length with a unit is not a matrix translation, so it stays. */
function unitlessShiftToken(token: string, axis: "x" | "y", hidden: Set<string>): boolean {
  if (unitlessMatrixShift(token, axis)) return true;
  const filled = fillVars(token, hidden);
  return filled !== token && unitlessMatrixShift(filled, axis);
}

function shiftAxisCovers(value: string): boolean {
  const t = value.replace(/!important/gi, "").replace(/\s+/g, "");
  if (!t) return false;
  const parsed = parseMathSum(t, 0);
  if (!parsed || parsed.i !== t.length || !Number.isFinite(parsed.n)) return false;
  const units = Object.entries(parsed.u).filter(([, exp]) => exp);
  if (units.length !== 1 || units[0]?.[1] !== 1) return false;
  const unit = units[0]?.[0] ?? "";
  if (unit !== "%" && !/^(?:[dls])?v(?:w|h|i|b|min|max)$/.test(unit) && !/^cq(?:w|h|i|b|min|max)$/.test(unit)) {
    if (unit === "px") return Math.abs(parsed.n) >= 8000;
    if (unit === "pt") return Math.abs(parsed.n) >= 6000;
    if (unit === "pc") return Math.abs(parsed.n) >= 500;
    if (unit === "in") return Math.abs(parsed.n) >= 80;
    if (unit === "cm") return Math.abs(parsed.n) >= 200;
    if (unit === "mm") return Math.abs(parsed.n) >= 2000;
    if (unit === "q") return Math.abs(parsed.n) * (96 / 101.6) >= 8000;
    if (unit === "em" || unit === "rem" || unit === "ic" || unit === "ric" || unit === "lh" || unit === "rlh") return Math.abs(parsed.n) >= 500;
    if (unit === "ch" || unit === "rch") return Math.abs(parsed.n) >= 1000;
    if (unit === "cap" || unit === "rcap") return Math.abs(parsed.n) >= 800;
    if (unit === "ex" || unit === "rex") return Math.abs(parsed.n) >= 1200;
    return false;
  }
  return Math.abs(parsed.n) >= 100;
}

/** A star shift compounds once per element. 40px down, 5vh down, or 76px across, walks the line off the first screen. 32px down, 4.5vh down, and 74px across still leave a line. A shift on html does not compound. */
function starShiftCovers(token: string, axis: "x" | "y"): boolean {
  if (!activeStar) return false;
  const t = token.replace(/!important/gi, "").replace(/\s+/g, "");
  if (!t) return false;
  const parsed = parseMathSum(t, 0);
  if (!parsed || parsed.i !== t.length || !Number.isFinite(parsed.n)) return false;
  const units = Object.entries(parsed.u).filter(([, exp]) => exp);
  if (units.length > 1 || (units[0] && units[0][1] !== 1)) return false;
  const unit = units[0]?.[0] ?? "";
  const n = Math.abs(parsed.n);
  const y = axis === "y";
  if (!unit || unit === "px") return y ? n >= 40 : n >= 76;
  if (unit === "pt") {
    const px = (n * 96) / 72;
    return y ? px >= 40 : px >= 76;
  }
  if (unit === "em" || unit === "rem") return y ? n >= 4 : n >= 5;
  if (/^(?:[dls])?v(?:w|h|i|b|min|max)$/.test(unit) || /^cq(?:w|h|i|b|min|max)$/.test(unit)) return y ? n >= 5 : n >= 9;
  return false;
}

/** A chain of boxes compounds a viewport shift. 8vh on section div, or on div div, walks the writing off. 7vh still leaves the line there. A bare stack of every div walks off at 7vh. 6vh on that stack still leaves the line. One box needs 70vh. html at 72vh still leaves the line. html at 74vh does not. */
function pageShiftCovers(token: string): boolean {
  const t = token.replace(/!important/gi, "").replace(/\s+/g, "");
  if (!t) return false;
  const parsed = parseMathSum(t, 0);
  if (!parsed || parsed.i !== t.length || !Number.isFinite(parsed.n)) return false;
  const units = Object.entries(parsed.u).filter(([, exp]) => exp);
  if (units.length !== 1 || units[0]?.[1] !== 1) return false;
  const unit = units[0]?.[0] ?? "";
  if (unit === "px") {
    const n = Math.abs(parsed.n);
    if (activePaint && n >= 360) return true;
    if (activePage && !activeRoot && !activeHtml && n >= 640) return true;
    return activeDivs >= 2 && n >= 130;
  }
  if (!/^(?:[dls])?v(?:w|h|i|b|min|max)$/.test(unit) && !/^cq(?:w|h|i|b|min|max)$/.test(unit)) return false;
  const n = Math.abs(parsed.n);
  if (activeRoot && n >= 74) return true;
  if (activeDivs < 1 && !activePage && !activePaint) return false;
  if (activeDivs >= 10) return n >= 7;
  if (activeDivs >= 2) return n >= 8;
  return n >= 70;
}

/** translateX(-7vw) walks The fox off the sheet. -6.25vw still leaves a letter. translateX(-84px) does the same. -80px still leaves a letter. translateY(-7vh) and translateY(-12vh) leave the sheet. -6.25vh still shows the sentence. translateY(-55px) clips the line. -50px still shows it. A star keeps its own shift. */
function writingShiftCovers(token: string, axis: "x" | "y"): boolean {
  if (!writingGlyph() && !activeInk) return false;
  const t = token.replace(/!important/gi, "").replace(/\s+/g, "");
  if (!t) return false;
  const parsed = parseMathSum(t, 0);
  if (!parsed || parsed.i !== t.length || !Number.isFinite(parsed.n)) {
    if (axis === "y" && t.includes("%")) return false;
    const spanned = writingSpanPx(t);
    if (spanned == null) return false;
    return axis === "y" ? spanned <= -55 : spanned <= -84;
  }
  const units = Object.entries(parsed.u).filter(([, exp]) => exp);
  if (units.length !== 1 || units[0]?.[1] !== 1) return false;
  const unit = units[0]?.[0] ?? "";
  if (unit === "%" && axis === "x") return parsed.n <= -50;
  if (writingGlyph()) {
    const px = viewportDeskPx(t);
    if (px != null) return axis === "y" ? px <= -55 : px <= -84;
  }
  if (!/^(?:[dls])?v(?:w|h|i|b|min|max)$/.test(unit) && !/^cq(?:w|h|i|b|min|max)$/.test(unit)) return false;
  if (axis === "x") return parsed.n <= -30;
  return parsed.n <= -15;
}

function starShiftToken(token: string, axis: "x" | "y", hidden: Set<string>, seen?: Set<string>): boolean {
  if (starShiftCovers(token, axis) || pageShiftCovers(token) || writingShiftCovers(token, axis)) return true;
  const trail = seen ?? new Set<string>();
  const defined = (hidden as HideVars).defined;
  for (const call of varCalls(token)) {
    const raw = defined?.get(call.name);
    if (raw && !trail.has(call.name)) {
      const next = new Set(trail);
      next.add(call.name);
      if (starShiftToken(raw, axis, hidden, next)) return true;
    }
    if (call.fallback && starShiftToken(call.fallback, axis, hidden, trail)) return true;
  }
  return false;
}

function shiftTokenCovers(token: string, hidden: Set<string>, seen?: Set<string>): boolean {
  if (shiftAxisCovers(token)) return true;
  const trail = seen ?? new Set<string>();
  const defined = (hidden as HideVars).defined;
  for (const call of varCalls(token)) {
    const raw = defined?.get(call.name);
    if (raw && !trail.has(call.name)) {
      const next = new Set(trail);
      next.add(call.name);
      if (shiftTokenCovers(raw, hidden, next)) return true;
    }
    if (call.fallback && shiftTokenCovers(call.fallback, hidden, trail)) return true;
  }
  return false;
}

/** translateX(-84px) walks The fo off the sheet. -80px still leaves a letter and the rest of the sentence. -70px still shows fox. translateX(-7vw) is the same walk. -6.25vw still leaves a letter. translateY(-55px) clips the line off the top of the sheet. -50px still shows the sentence. translateY(-7vh) does the same. -6.25vh still shows it. */
function writingNudgeHides(token: string, axis: "x" | "y"): boolean {
  if (!writingGlyph() || activeStar) return false;
  const raw = token.replace(/!important/gi, "").trim();
  const view = viewportDeskPx(raw);
  if (view != null) return axis === "y" ? view <= -55 : view <= -84;
  const unit = lengthUnit(raw);
  if (unit !== "px" && unit !== "em" && unit !== "rem" && unit !== "pt" && unit !== "pc" && unit !== "in" && unit !== "cm" && unit !== "mm" && unit !== "q") return false;
  const px = unit === "em" || unit === "rem" ? writingFacePx(raw) : lengthDeskPx(raw);
  if (px == null) return false;
  if (axis === "y") return px <= -55;
  return px <= -84;
}

/** var(--x) set to -84px is the same walk as translateX(-84px). The fallback is too. -80px still leaves a letter of fox. calc(var(--x) * 1px) is the same length. */
function writingNudgeToken(token: string, axis: "x" | "y", hidden: Set<string>): boolean {
  if (writingNudgeHides(token, axis)) return true;
  const filled = fillVars(token, hidden);
  return filled !== token && writingNudgeHides(filled, axis);
}

function fillVars(value: string, hidden: Set<string>, seen?: Set<string>): string {
  const trail = seen ?? new Set<string>();
  const defined = (hidden as HideVars).defined;
  let out = "";
  let i = 0;
  while (i < value.length) {
    const paren = varNameParen(value, i);
    if (!paren) {
      out += value[i] ?? "";
      i += 1;
      continue;
    }
    const end = matchingParen(value, paren);
    if (end < 0) {
      out += value[i] ?? "";
      i += 1;
      continue;
    }
    const parts = splitTopComma(value.slice(paren + 1, end));
    const name = parts.head.trim();
    let raw = "";
    if (name.startsWith("--") && defined?.has(name) && !trail.has(name)) raw = defined.get(name) ?? "";
    else raw = parts.tail.trim();
    const next = new Set(trail);
    if (name.startsWith("--")) next.add(name);
    out += raw ? fillVars(raw, hidden, next) : "";
    i = end + 1;
  }
  return out;
}

/** A shift of the whole desk moves it off the page. A few pixels stay. A turn stays. */
function translateHides(value: string, hidden: Set<string>): boolean {
  const found = namedFunctionCalls(value, ["translate3d", "translatex", "translatey", "translate"]);
  if (!found.length) return false;
  return found.some((call) => {
    const args = splitArgs(call.inner)
      .flatMap((part) => splitTopWords(part))
      .filter(Boolean);
    const axes = call.name === "translatex" || call.name === "translatey" ? args : args.slice(0, 2);
    const axisOf = call.name === "translatey" ? "y" : call.name === "translatex" ? "x" : "";
    return axes.some((arg, index) => {
      const axis = axisOf === "y" || (!axisOf && index === 1) ? "y" : "x";
      return starShiftToken(arg, axis, hidden) || shiftTokenCovers(arg, hidden) || writingNudgeToken(arg, axis, hidden);
    });
  });
}

function namedFunctionCalls(value: string, names: string[]): { name: string; inner: string }[] {
  const wanted = [...names].sort((a, b) => b.length - a.length);
  const found: { name: string; inner: string }[] = [];
  let i = 0;
  let quote = "";
  while (i < value.length) {
    const ch = value[i] ?? "";
    const next = value[i + 1] ?? "";
    if (quote) {
      if (ch === "\\" && next) {
        i += 2;
        continue;
      }
      if (ch === quote) quote = "";
      i += 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      i += 1;
      continue;
    }
    let matched = "";
    if (i === 0 || !/[A-Za-z0-9_-]/.test(value[i - 1] ?? "")) {
      for (const name of wanted) {
        if (value.slice(i, i + name.length).toLowerCase() !== name) continue;
        const after = i + name.length;
        if (/[A-Za-z0-9_-]/.test(value[after] ?? "")) continue;
        matched = name;
        break;
      }
    }
    if (!matched) {
      i += 1;
      continue;
    }
    let j = i + matched.length;
    while (value[j] === " " || value[j] === "\t" || value[j] === "\n" || value[j] === "\r" || value[j] === "\f") j += 1;
    if (value[j] !== "(") {
      i += 1;
      continue;
    }
    const end = matchingParen(value, j);
    if (end < 0) {
      i += 1;
      continue;
    }
    found.push({ name: matched, inner: value.slice(j + 1, end) });
    i = end + 1;
  }
  return found;
}

const ANIM_KEYWORDS = new Set([
  "none",
  "infinite",
  "forwards",
  "backwards",
  "both",
  "alternate",
  "alternate-reverse",
  "normal",
  "linear",
  "ease",
  "ease-in",
  "ease-out",
  "ease-in-out",
  "step-start",
  "step-end",
  "running",
  "paused",
  "initial",
  "inherit",
  "unset",
  "reverse",
  "scroll",
  "auto",
  "cubic-bezier",
  "steps",
]);

function animationIdents(value: string): string[] {
  const names: string[] = [];
  for (const part of splitArgs(value)) {
    const tokens = part.match(/[A-Za-z_][\w-]*/g) ?? [];
    for (const token of tokens) {
      if (ANIM_KEYWORDS.has(token.toLowerCase())) continue;
      names.push(token);
    }
  }
  return names;
}

function declarationUsesHidingAnim(piece: string, anims: Set<string>): boolean {
  if (!anims.size) return false;
  const idx = piece.indexOf(":");
  if (idx <= 0) return false;
  const prop = piece.slice(0, idx).trim().toLowerCase().replace(/\s+/g, "");
  if (prop !== "animation" && prop !== "animation-name" && prop !== "-webkit-animation" && prop !== "-webkit-animation-name") return false;
  return animationIdents(piece.slice(idx + 1)).some((name) => anims.has(name));
}

function matchingBrace(value: string, open: number): number {
  let depth = 0;
  let quote = "";
  for (let i = open; i < value.length; i += 1) {
    const ch = value[i] ?? "";
    const next = value[i + 1] ?? "";
    if (quote) {
      if (ch === "\\" && next) {
        i += 1;
        continue;
      }
      if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === "{") depth += 1;
    else if (ch === "}") {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function hidingKeyframeNames(css: string, hidden: Set<string>): Set<string> {
  const names = new Set<string>();
  const re = /@(?:-webkit-)?keyframes\s+([A-Za-z_][\w-]*)\s*\{/gi;
  for (const hit of css.matchAll(re)) {
    const name = hit[1] ?? "";
    const open = (hit.index ?? 0) + hit[0].length - 1;
    const close = matchingBrace(css, open);
    if (!name || close < 0) continue;
    const parts = css.slice(open + 1, close).split(/[{};]/);
    if (parts.some((part) => keyframeHides(part.trim(), hidden))) names.add(name);
  }
  return names;
}

function keyframeHides(part: string, hidden: Set<string>): boolean {
  if (!part.includes(":")) return false;
  const prevInk = activeInk;
  const prevPaint = activePaint;
  const prevLine = activeLine;
  activeInk = true;
  activePaint = true;
  activeLine = true;
  try {
    if (declarationHidesDesk(part, hidden)) return true;
    return withSib(HTML_SIB, () => declarationHidesDesk(part, hidden)) && withSib(BODY_SIB, () => declarationHidesDesk(part, hidden));
  } finally {
    activeInk = prevInk;
    activePaint = prevPaint;
    activeLine = prevLine;
  }
}

type DeskEl = { tag: string; index: number; count: number; ofType: number; ofTypeCount: number; attrs?: string[]; dataset?: Record<string, string> };

const HTML_EL: DeskEl = { tag: "html", index: 1, count: 1, ofType: 1, ofTypeCount: 1 };
const BODY_EL: DeskEl = { tag: "body", index: 2, count: 2, ofType: 1, ofTypeCount: 1 };
const HEAD_EL: DeskEl = { tag: "head", index: 1, count: 2, ofType: 1, ofTypeCount: 1 };

function themeOpHits(theme: string, op: string, value: string): boolean {
  if (!op) return true;
  if (op === "=" || op === "~=") return theme === value;
  if (op === "|=") return theme === value || theme.startsWith(`${value}-`);
  if (op === "^=") return Boolean(value) && theme.startsWith(value);
  if (op === "$=") return Boolean(value) && theme.endsWith(value);
  if (op === "*=") return Boolean(value) && theme.includes(value);
  return false;
}

function attrMatchesDesk(inner: string, el: DeskEl): boolean {
  const match = /^([a-zA-Z_][\w:.-]*)(?:\s*([~|^$*]?=)\s*(?:"([^"]*)"|'([^']*)'|([^\s]+)))?(?:\s+([iIsS]))?\s*$/.exec(inner.trim());
  if (!match) return false;
  const name = (match[1] ?? "").toLowerCase();
  const op = match[2] ?? "";
  if (name === "contenteditable") return el.tag === "div" || WRITING_TAGS.has(el.tag);
  const rawValue = match[3] ?? match[4] ?? match[5] ?? "";
  const flag = (match[6] ?? "").toLowerCase();
  const value = flag === "i" ? rawValue.toLowerCase() : rawValue;
  if (el.dataset) {
    if (Object.prototype.hasOwnProperty.call(el.dataset, name)) {
      const current = flag === "i" ? (el.dataset[name] ?? "").toLowerCase() : (el.dataset[name] ?? "");
      return themeOpHits(current, op, value);
    }
    if (name === "lang") {
      if (!op) return true;
      const want = "en";
      if (op === "=" || op === "~=") return value === want;
      if (op === "|=") return want === value || want.startsWith(`${value}-`);
      if (op === "^=") return Boolean(value) && want.startsWith(value);
      if (op === "$=") return Boolean(value) && want.endsWith(value);
      if (op === "*=") return Boolean(value) && want.includes(value);
      return false;
    }
    return false;
  }
  if (el.attrs?.some((attr) => attr === name)) return true;
  if (el.tag !== "html") return false;
  if (name === "data-theme" || name === "data-device" || name === "data-native" || name === "data-orientation" || name === "data-ink-only" || name === "data-focus-mode") return true;
  if (name !== "lang") return false;
  if (!op) return true;
  const want = "en";
  if (op === "=" || op === "~=") return value === want;
  if (op === "|=") return want === value || want.startsWith(`${value}-`);
  if (op === "^=") return Boolean(value) && want.startsWith(value);
  if (op === "$=") return Boolean(value) && want.endsWith(value);
  if (op === "*=") return Boolean(value) && want.includes(value);
  return false;
}

function nthHits(formula: string, index: number): boolean | null {
  const f = formula.replace(/\s+/g, "").toLowerCase();
  if (!f) return null;
  let a = 0;
  let b = 0;
  if (f === "odd") {
    a = 2;
    b = 1;
  } else if (f === "even") {
    a = 2;
    b = 0;
  } else if (/^[+-]?\d+$/.test(f)) {
    b = Number(f);
  } else {
    const m = /^([+-]?)(\d+)?n(.*)$/.exec(f);
    if (!m) return null;
    const sign = m[1] === "-" ? -1 : 1;
    a = sign * (m[2] ? Number(m[2]) : 1);
    const rest = m[3] || "";
    if (rest) {
      const bM = /^([+-])(\d+)$/.exec(rest);
      if (!bM) return null;
      b = Number(`${bM[1]}${bM[2]}`);
    }
  }
  if (a === 0) return index === b;
  const k = (index - b) / a;
  return Number.isInteger(k) && k >= 0;
}

function splitSelectorList(value: string): string[] {
  const parts: string[] = [];
  let current = "";
  let depth = 0;
  let quote = "";
  for (let i = 0; i < value.length; i += 1) {
    const ch = value[i] ?? "";
    const next = value[i + 1] ?? "";
    if (quote) {
      current += ch;
      if (ch === "\\" && next) {
        current += next;
        i += 1;
        continue;
      }
      if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
      continue;
    }
    if (ch === "(") depth += 1;
    if (ch === ")" && depth > 0) depth -= 1;
    if (ch === "," && depth === 0) {
      if (current.trim()) parts.push(current.trim());
      current = "";
      continue;
    }
    current += ch;
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

const STATE_PSEUDO =
  /^(?:hover|focus|focus-visible|focus-within|active|visited|link|any-link|target|empty|checked|disabled|enabled|blank|fullscreen|modal|popover-open|playing|paused|user-valid|user-invalid|required|optional|read-write|indeterminate|default|valid|invalid|in-range|out-of-range|placeholder-shown|autofill|host|host-context|current|past|future)$/i;

function compoundMatches(compound: string, el: DeskEl, scopeSel: string | null = null): boolean {
  let i = 0;
  let sawType = false;
  const text = compound.trim();
  if (!text) return false;
  while (i < text.length) {
    const ch = text[i] ?? "";
    if (!sawType && (ch === "*" || ch === "|" || /[A-Za-z_]/.test(ch))) {
      const typed = /^((?:\*|[A-Za-z_][\w-]*)\|)?(\*|[A-Za-z_][\w-]*)/.exec(text.slice(i));
      if (!typed) return false;
      const prefix = typed[1] ?? "";
      const type = (typed[2] ?? "").toLowerCase();
      if (prefix && prefix !== "*|") return false;
      if (type !== "*" && type !== el.tag) return false;
      sawType = true;
      i += typed[0].length;
      continue;
    }
    if (ch === "#") return false;
    if (ch === ".") {
      const cls = /^\.([A-Za-z_][\w-]*)/.exec(text.slice(i));
      if (!cls) return false;
      if (el.tag !== "html" || (cls[1] ?? "").toLowerCase() !== "antialiased") return false;
      sawType = true;
      i += cls[0].length;
      continue;
    }
    if (ch === "[") {
      let quote = "";
      let j = i + 1;
      for (; j < text.length; j += 1) {
        const c = text[j] ?? "";
        const n = text[j + 1] ?? "";
        if (quote) {
          if (c === "\\" && n) {
            j += 1;
            continue;
          }
          if (c === quote) quote = "";
          continue;
        }
        if (c === '"' || c === "'") {
          quote = c;
          continue;
        }
        if (c === "]") break;
      }
      if (text[j] !== "]") return false;
      if (!attrMatchesDesk(text.slice(i + 1, j), el)) return false;
      sawType = true;
      i = j + 1;
      continue;
    }
    if (ch === ":" && text[i + 1] === ":") {
      const pseudoEl = /^::([A-Za-z-]+)/.exec(text.slice(i));
      if (!pseudoEl || (pseudoEl[1] ?? "").toLowerCase() !== "first-line") return false;
      i += pseudoEl[0].length;
      continue;
    }
    if (ch !== ":") return false;
    const pseudo = /^:([A-Za-z-]+|\*)/.exec(text.slice(i));
    if (!pseudo) return false;
    const name = (pseudo[1] ?? "").toLowerCase();
    let j = i + pseudo[0].length;
    let arg = "";
    if (text[j] === "(") {
      const end = matchingParen(text, j);
      if (end < 0) return false;
      arg = text.slice(j + 1, end);
      j = end + 1;
    }
    i = j;
    if (name === "root") {
      if (el.tag !== "html") return false;
      continue;
    }
    if (name === "first-child") {
      if (el.index !== 1) return false;
      continue;
    }
    if (name === "last-child") {
      if (el.index !== el.count) return false;
      continue;
    }
    if (name === "only-child") {
      if (el.count !== 1) return false;
      continue;
    }
    if (name === "first-of-type") {
      if (el.ofType !== 1) return false;
      continue;
    }
    if (name === "last-of-type") {
      if (el.ofType !== el.ofTypeCount) return false;
      continue;
    }
    if (name === "only-of-type") {
      if (el.ofTypeCount !== 1) return false;
      continue;
    }
    if (name === "nth-child" || name === "nth-last-child" || name === "nth-of-type" || name === "nth-last-of-type") {
      const ofParts = arg.split(/\s+of\s+/i);
      const formula = ofParts[0] ?? "";
      const ofSel = ofParts.length > 1 ? ofParts.slice(1).join(" of ") : "";
      let slot: number;
      if ((name === "nth-child" || name === "nth-last-child") && ofSel) {
        const matchesOf = (sib: DeskEl) => splitSelectorList(ofSel).some((part) => selectorMatchesEl(part, sib, scopeSel));
        if (!matchesOf(el)) return false;
        const list = siblingsOf(el).filter(matchesOf);
        const pos = list.findIndex((sib) => sib.tag === el.tag && sib.index === el.index) + 1;
        if (pos <= 0) return false;
        slot = name === "nth-last-child" ? list.length - pos + 1 : pos;
      } else {
        slot =
          name === "nth-child"
            ? el.index
            : name === "nth-last-child"
              ? el.count - el.index + 1
              : name === "nth-of-type"
                ? el.ofType
                : el.ofTypeCount - el.ofType + 1;
      }
      const hit = nthHits(formula, slot);
      if (hit !== true) return false;
      continue;
    }
    if (name === "is" || name === "where" || name === "matches" || name === "-webkit-any") {
      if (!splitSelectorList(arg).some((part) => selectorMatchesEl(part, el, scopeSel))) return false;
      continue;
    }
    if (name === "not") {
      if (splitSelectorList(arg).some((part) => selectorMatchesEl(part, el, scopeSel))) return false;
      continue;
    }
    if (name === "scope") {
      if (scopeSel == null) {
        if (el.tag !== "html") return false;
        continue;
      }
      if (!splitSelectorList(scopeSel).some((part) => selectorMatchesEl(part, el, null))) return false;
      continue;
    }
    if (name === "has") {
      if (!hasMatches(arg, el, scopeSel)) return false;
      continue;
    }
    if (name === "lang") {
      const doc = "en";
      const wants = arg
        .split(",")
        .map((part) => part.trim().replace(/^["']+|["']+$/g, "").toLowerCase())
        .filter(Boolean);
      if (!wants.some((want) => doc === want || doc.startsWith(`${want}-`))) return false;
      continue;
    }
    if (name === "dir") {
      const want = arg.trim().replace(/^["']|["']$/g, "").toLowerCase();
      if (want !== "ltr") return false;
      continue;
    }
    if (name === "defined" || name === "read-only") continue;
    if (name === "hover" || name === "focus-within" || name === "active") continue;
    if (name === "read-write" || name === "focus" || name === "focus-visible") {
      if (el.tag !== "div" && !WRITING_TAGS.has(el.tag)) return false;
      continue;
    }
    if (STATE_PSEUDO.test(name)) return false;
    if (name === "first-line") continue;
    if (name === "before" || name === "after" || name === "first-letter" || name === "selection" || name === "placeholder" || name === "marker" || name === "backdrop") return false;
    return false;
  }
  return sawType || text.startsWith(":");
}

function splitCombinators(selector: string): { combinator: string; compound: string }[] {
  const steps: { combinator: string; compound: string }[] = [];
  let current = "";
  let combinator = "";
  let depth = 0;
  let bracket = 0;
  let quote = "";
  const flush = (next: string) => {
    const compound = current.trim();
    if (compound) steps.push({ combinator, compound });
    current = "";
    combinator = next;
  };
  for (let i = 0; i < selector.length; i += 1) {
    const ch = selector[i] ?? "";
    const next = selector[i + 1] ?? "";
    if (quote) {
      current += ch;
      if (ch === "\\" && next) {
        current += next;
        i += 1;
        continue;
      }
      if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
      continue;
    }
    if (ch === "(") {
      depth += 1;
      current += ch;
      continue;
    }
    if (ch === ")" && depth > 0) {
      depth -= 1;
      current += ch;
      continue;
    }
    if (ch === "[") {
      bracket += 1;
      current += ch;
      continue;
    }
    if (ch === "]" && bracket > 0) {
      bracket -= 1;
      current += ch;
      continue;
    }
    if (depth === 0 && bracket === 0 && (ch === ">" || ch === "+" || ch === "~")) {
      flush(ch);
      continue;
    }
    if (depth === 0 && bracket === 0 && /\s/.test(ch)) {
      let j = i;
      while (j < selector.length && /\s/.test(selector[j] ?? "")) j += 1;
      const nxt = selector[j] ?? "";
      if (nxt === ">" || nxt === "+" || nxt === "~") {
        flush(nxt);
        i = j;
        continue;
      }
      if (current.trim()) flush(" ");
      continue;
    }
    current += ch;
  }
  if (current.trim()) steps.push({ combinator, compound: current.trim() });
  return steps;
}

function parentEl(el: DeskEl): DeskEl | null {
  if (el.tag === "body" || el.tag === "head") return HTML_EL;
  return null;
}

function prevEl(el: DeskEl): DeskEl | null {
  if (el.tag === "body") return HEAD_EL;
  return null;
}

function matchSteps(steps: { combinator: string; compound: string }[], index: number, el: DeskEl, scopeSel: string | null = null): boolean {
  const step = steps[index];
  if (!step || !compoundMatches(step.compound, el, scopeSel)) return false;
  if (index === 0) return true;
  const comb = step.combinator;
  if (comb === ">") {
    const parent = parentEl(el);
    return Boolean(parent) && matchSteps(steps, index - 1, parent as DeskEl, scopeSel);
  }
  if (comb === " ") {
    let ancestor = parentEl(el);
    while (ancestor) {
      if (matchSteps(steps, index - 1, ancestor, scopeSel)) return true;
      ancestor = parentEl(ancestor);
    }
    return false;
  }
  if (comb === "+" || comb === "~") {
    let sib = prevEl(el);
    while (sib) {
      if (matchSteps(steps, index - 1, sib, scopeSel)) return true;
      if (comb === "+") return false;
      sib = prevEl(sib);
    }
    return false;
  }
  return false;
}

function selectorMatchesEl(selector: string, el: DeskEl, scopeSel: string | null = null): boolean {
  const trimmed = selector.trim().replace(/\s+/g, " ");
  if (!trimmed || trimmed.includes("::")) return false;
  const steps = splitCombinators(trimmed);
  if (!steps.length) return false;
  return matchSteps(steps, steps.length - 1, el, scopeSel);
}

function selectorMatchesDesk(selector: string, scopeSel: string | null = null): boolean {
  return splitSelectorList(selector).some((part) => branchHidesDesk(part.trim(), scopeSel));
}

function compoundIsUniversal(compound: string): boolean {
  const text = compound.trim();
  if (text === "*" || text === "*|*") return true;
  return /^(?::is|:where|:matches|:-webkit-any)\(\s*\*(?:\|\*)?\s*\)$/i.test(text);
}

const CHILD_PROBES: DeskEl[] = [
  { tag: "div", index: 1, count: 4, ofType: 1, ofTypeCount: 1 },
  { tag: "section", index: 2, count: 4, ofType: 1, ofTypeCount: 1 },
  { tag: "span", index: 3, count: 4, ofType: 1, ofTypeCount: 1 },
  { tag: "article", index: 4, count: 4, ofType: 1, ofTypeCount: 1 },
];

function siblingsOf(el: DeskEl): DeskEl[] {
  const parent = (el as { parent?: { children?: DeskEl[] } }).parent;
  if (parent?.children?.length) return parent.children;
  if (el.tag === "html") return [HTML_EL];
  if (el.tag === "head" || el.tag === "body") return [HEAD_EL, BODY_EL];
  return [];
}

function knownUnder(el: DeskEl, childOnly: boolean): DeskEl[] {
  const writing = [...WRITING_TAGS].map((tag) => writingEl(tag));
  const extra = ["textarea", "button", "header", "footer", "a", "img", "svg", "table", "tr", "ul", "ol", "label", "input"].map(
    (tag) => ({ tag, index: 1, count: 1, ofType: 1, ofTypeCount: 1 }) as DeskEl,
  );
  if (el.tag === "html") return childOnly ? [HEAD_EL, BODY_EL] : [HEAD_EL, BODY_EL, ...CHILD_PROBES, ...writing, ...extra];
  if (el.tag === "body") return childOnly ? [...CHILD_PROBES] : [...CHILD_PROBES, ...writing, ...extra];
  if (el.tag === "div" || el.tag === "section" || el.tag === "main" || el.tag === "article") {
    const direct = [
      { tag: "div", index: 1, count: 1, ofType: 1, ofTypeCount: 1 },
      { tag: "header", index: 1, count: 1, ofType: 1, ofTypeCount: 1 },
      { tag: "footer", index: 1, count: 1, ofType: 1, ofTypeCount: 1 },
      { tag: "textarea", index: 1, count: 1, ofType: 1, ofTypeCount: 1 },
      { tag: "button", index: 1, count: 1, ofType: 1, ofTypeCount: 1 },
    ] as DeskEl[];
    return childOnly ? direct : [...CHILD_PROBES, ...writing, ...extra];
  }
  return [];
}

function relativeHits(sel: string, el: DeskEl, scopeSel: string | null): boolean {
  const text = sel.trim();
  if (!text) return false;
  if (text.startsWith(">")) return knownUnder(el, true).some((kid) => selectorMatchesEl(text.slice(1).trim(), kid, scopeSel));
  if (text.startsWith("+") || text.startsWith("~")) {
    const list = siblingsOf(el);
    const at = list.findIndex((sib) => sib.tag === el.tag);
    const rest = list.slice(at + 1);
    const next = text.startsWith("+") ? rest.slice(0, 1) : rest;
    return next.some((sib) => selectorMatchesEl(text.slice(1).trim(), sib, scopeSel));
  }
  return knownUnder(el, false).some((desc) => selectorMatchesEl(text, desc, scopeSel));
}

function hasMatches(arg: string, el: DeskEl, scopeSel: string | null): boolean {
  return splitSelectorList(arg).some((sel) => relativeHits(sel, el, scopeSel));
}

/** A star, or a star that only excludes a class, matches every child. A named element does not. */
function compoundCoversChildren(compound: string): boolean {
  if (compoundIsUniversal(compound)) return true;
  return CHILD_PROBES.every((el) => compoundMatches(compound, el));
}

/** A star under the desk hides every child, at any depth. A class under the desk does not. */
function hidesDeskContents(selector: string, scopeSel: string | null = null): boolean {
  return stepsHideContents(splitCombinators(selector.trim().replace(/\s+/g, " ")), scopeSel);
}

function stepsHideContents(steps: { combinator: string; compound: string }[], scopeSel: string | null = null): boolean {
  if (steps.length < 2) return false;
  const last = steps[steps.length - 1];
  if (!last || !compoundCoversChildren(last.compound)) return false;
  if (last.combinator !== ">" && last.combinator !== " ") return false;
  const left = steps.slice(0, -1);
  if (matchSteps(left, left.length - 1, HTML_EL, scopeSel) || matchSteps(left, left.length - 1, BODY_EL, scopeSel)) return true;
  if (stepsHideContents(left, scopeSel)) return true;
  if (left.length === 1) {
    const inner = functionalInner(left[0]?.compound ?? "");
    if (inner?.some((part) => branchHidesDesk(part, scopeSel))) return true;
  }
  return false;
}

function functionalInner(compound: string): string[] | null {
  const hit = /^(?::is|:where|:matches|:-webkit-any)\(([\s\S]*)\)$/i.exec(compound.trim());
  if (!hit) return null;
  return splitSelectorList(hit[1] ?? "");
}

function withoutLinePseudo(selector: string): string | null {
  const trimmed = selector.trim();
  const next = trimmed.replace(/::(?:first-line|first-letter)\s*$/i, "").replace(/:(?:first-line|first-letter)\s*$/i, "").trim();
  if (next === trimmed) return null;
  return next || "*";
}

function firstLineSelector(selector: string): string | null {
  const trimmed = selector.trim();
  if (!/::first-line\s*$/i.test(trimmed) && !/(?<!:):first-line\s*$/i.test(trimmed)) return null;
  return withoutLinePseudo(trimmed);
}

type LiveNode = DeskEl & {
  parent: LiveNode | null;
  children: LiveNode[];
  pageText: boolean;
  guardsPage: boolean;
  editor: boolean;
};

type LiveSpec = { tag: string; pageText?: boolean; editor?: boolean; attrs?: string[]; children?: LiveSpec[] };

/** The open page: a section, the nested boxes, the title, and the writing. A class is not part of this tree. */
const DESK_SPEC: LiveSpec = {
  tag: "html",
  children: [
    { tag: "head" },
    {
      tag: "body",
      children: [
        {
          tag: "div",
          children: [
            {
              tag: "section",
              children: [
                { tag: "header", children: [{ tag: "button" }, { tag: "p" }] },
                {
                  tag: "div",
                  children: [
                    {
                      tag: "div",
                      children: [
                        {
                          tag: "div",
                          children: [
                            { tag: "textarea" },
                            { tag: "button" },
                            {
                              tag: "div",
                              children: [
                                {
                                  tag: "div",
                                  children: [
                                    {
                                      tag: "div",
                                      children: [
                                        {
                                          tag: "div",
                                          attrs: ["data-border"],
                                          children: [
                                            { tag: "span" },
                                            {
                                              tag: "div",
                                              attrs: ["data-recipe"],
                                              children: [
                                                {
                                                  tag: "div",
                                                  editor: true,
                                                  attrs: ["contenteditable", "spellcheck"],
                                                  children: [
                                                    { tag: "p", pageText: true },
                                                    { tag: "h1", pageText: true },
                                                    { tag: "h2", pageText: true },
                                                    { tag: "h3", pageText: true },
                                                    { tag: "ul", children: [{ tag: "li", pageText: true }] },
                                                    { tag: "blockquote", pageText: true },
                                                    { tag: "pre", pageText: true },
                                                    {
                                                      tag: "table",
                                                      children: [{ tag: "tr", children: [{ tag: "td", pageText: true }, { tag: "th", pageText: true }] }],
                                                    },
                                                  ],
                                                },
                                              ],
                                            },
                                          ],
                                        },
                                      ],
                                    },
                                  ],
                                },
                              ],
                            },
                          ],
                        },
                      ],
                    },
                  ],
                },
                { tag: "footer", children: [{ tag: "span" }, { tag: "button" }] },
              ],
            },
          ],
        },
      ],
    },
  ],
};

function buildLive(spec: LiveSpec, parent: LiveNode | null): LiveNode {
  const node: LiveNode = {
    tag: spec.tag,
    index: 1,
    count: 1,
    ofType: 1,
    ofTypeCount: 1,
    parent,
    children: [],
    pageText: spec.pageText === true,
    guardsPage: false,
    editor: spec.editor === true,
    attrs: spec.attrs,
  };
  node.children = (spec.children ?? []).map((kid) => buildLive(kid, node));
  const typeCount = new Map<string, number>();
  for (const kid of node.children) typeCount.set(kid.tag, (typeCount.get(kid.tag) ?? 0) + 1);
  const seen = new Map<string, number>();
  node.children.forEach((kid, i) => {
    kid.index = i + 1;
    kid.count = node.children.length;
    const n = (seen.get(kid.tag) ?? 0) + 1;
    seen.set(kid.tag, n);
    kid.ofType = n;
    kid.ofTypeCount = typeCount.get(kid.tag) ?? 1;
  });
  return node;
}

function markLiveGuards(node: LiveNode): boolean {
  let hit = node.pageText;
  for (const kid of node.children) if (markLiveGuards(kid)) hit = true;
  node.guardsPage = hit;
  return hit;
}

let liveRootCache: LiveNode | null = null;
let liveListCache: LiveNode[] | null = null;

function liveRoot(): LiveNode {
  if (!liveRootCache) {
    liveRootCache = buildLive(DESK_SPEC, null);
    markLiveGuards(liveRootCache);
  }
  return liveRootCache;
}

function liveList(): LiveNode[] {
  if (!liveListCache) {
    const all: LiveNode[] = [];
    const walk = (node: LiveNode) => {
      all.push(node);
      for (const kid of node.children) walk(kid);
    };
    walk(liveRoot());
    liveListCache = all;
  }
  return liveListCache;
}

function matchLiveSteps(steps: { combinator: string; compound: string }[], index: number, el: LiveNode, scopeSel: string | null): boolean {
  const step = steps[index];
  if (!step || !compoundMatches(step.compound, el, scopeSel)) return false;
  if (index === 0) return true;
  const comb = step.combinator;
  if (comb === ">") return Boolean(el.parent) && matchLiveSteps(steps, index - 1, el.parent as LiveNode, scopeSel);
  if (comb === " ") {
    let ancestor = el.parent;
    while (ancestor) {
      if (matchLiveSteps(steps, index - 1, ancestor, scopeSel)) return true;
      ancestor = ancestor.parent;
    }
    return false;
  }
  if (comb === "+" || comb === "~") {
    const sibs = el.parent?.children ?? [];
    const at = sibs.indexOf(el);
    const prevs = sibs.slice(0, Math.max(0, at));
    const list = comb === "+" ? prevs.slice(-1) : prevs;
    return list.some((sib) => matchLiveSteps(steps, index - 1, sib, scopeSel));
  }
  return false;
}

type LiveHit = { desk: boolean; writing: boolean; div: boolean; page: boolean };

/** A selector that reaches the writing, or a box around it, on the open page. A class still does not. */
function liveHit(selector: string, scopeSel: string | null): LiveHit {
  const hit: LiveHit = { desk: false, writing: false, div: false, page: false };
  for (const part of splitSelectorList(selector)) {
    const raw = part.trim();
    const text = firstLineSelector(raw) ?? raw;
    if (!text || text.includes("::")) continue;
    const steps = splitCombinators(text.replace(/\s+/g, " "));
    if (!steps.length) continue;
    for (const el of liveList()) {
      if (!el.guardsPage) continue;
      if (!matchLiveSteps(steps, steps.length - 1, el, scopeSel)) continue;
      hit.desk = true;
      if (el.pageText) hit.writing = true;
      if (el.tag === "div") hit.div = true;
      if (el.tag === "section") hit.page = true;
    }
  }
  return hit;
}

function branchHidesDesk(selector: string, scopeSel: string | null = null): boolean {
  const sel = selector.trim();
  if (!sel) return false;
  const line = withoutLinePseudo(sel);
  if (line != null) {
    const firstLine = firstLineSelector(sel) != null;
    if (firstLine) {
      if (WRITING_TAGS.has(line.trim().toLowerCase())) return true;
      const hit = liveHit(line, scopeSel);
      if (hit.writing && !hit.div && !hit.page) return true;
      return branchHidesDesk(line, scopeSel);
    }
    if (WRITING_TAGS.has(line.trim().toLowerCase())) return false;
    const hit = liveHit(line, scopeSel);
    if (hit.writing && !hit.div && !hit.page) return false;
    return branchHidesDesk(line, scopeSel);
  }
  if (/::selection\b/i.test(sel)) return true;
  if (sel.includes("::")) return false;
  if (selectorMatchesEl(sel, HTML_EL, scopeSel) || selectorMatchesEl(sel, BODY_EL, scopeSel)) return true;
  if (hidesDeskContents(sel, scopeSel)) return true;
  if (repeatsDiv(sel, scopeSel) || writesDesk(sel, scopeSel) || editsDesk(sel, scopeSel) || coversPage(sel, scopeSel)) return true;
  if (liveHit(sel, scopeSel).desk) return true;
  const steps = splitCombinators(sel.replace(/\s+/g, " "));
  if (steps.length !== 1) return false;
  const inner = functionalInner(steps[0]?.compound ?? "");
  if (!inner) return false;
  return inner.some((part) => branchHidesDesk(part, scopeSel));
}

function rewriteAmp(selector: string, into: string | null): string {
  if (!into || !selector.includes("&")) return selector;
  let out = "";
  let quote = "";
  for (let i = 0; i < selector.length; i += 1) {
    const ch = selector[i] ?? "";
    const next = selector[i + 1] ?? "";
    if (quote) {
      out += ch;
      if (ch === "\\" && next) {
        out += next;
        i += 1;
        continue;
      }
      if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      out += ch;
      continue;
    }
    if (ch === "&") {
      out += `:is(${into})`;
      continue;
    }
    out += ch;
  }
  return out;
}

function hideProfiles(selector: string, scopeSel: string | null): Sib[] {
  const profiles: Sib[] = [];
  let html = false;
  let body = false;
  for (const part of splitSelectorList(selector)) {
    if (selectorMatchesEl(part, HTML_EL, scopeSel)) html = true;
    if (selectorMatchesEl(part, BODY_EL, scopeSel)) body = true;
  }
  if (html) profiles.push(HTML_SIB);
  if (body) profiles.push(BODY_SIB);
  return profiles;
}

const WRITING_TAGS = new Set(["p", "h1", "h2", "h3", "li", "blockquote", "pre", "td", "th"]);

function compoundIsBareTag(compound: string, tag: string): boolean {
  const text = compound.trim().toLowerCase();
  return text === tag || text === `*|${tag}`;
}

function writingEl(tag: string): DeskEl {
  return { tag, index: 1, count: 1, ofType: 1, ofTypeCount: 1 };
}

/** A compound that matches html and a div reaches the writing through the real desk, the same way a star does. */
function compoundStacks(compound: string, scopeSel: string | null): boolean {
  return compoundMatches(compound, HTML_EL, scopeSel) && compoundMatches(compound, CHILD_PROBES[0] as DeskEl, scopeSel);
}

function repeatsDiv(selector: string, scopeSel: string | null): boolean {
  return splitSelectorList(selector).some((part) => {
    const text = part.trim();
    if (!text || text.includes("::")) return false;
    const steps = splitCombinators(text.replace(/\s+/g, " "));
    if (!steps.length) return false;
    const last = steps[steps.length - 1];
    if (!last) return false;
    const bare = compoundIsBareTag(last.compound, "div");
    const liveDiv = !bare && /^(\*\|)?div(?![\w-])/i.test(last.compound.trim()) && compoundMatches(last.compound, CHILD_PROBES[0] as DeskEl, scopeSel);
    if (!bare && !liveDiv) return false;
    if (steps.length === 1) return true;
    const left = steps.slice(0, -1);
    return matchSteps(left, left.length - 1, HTML_EL, scopeSel) || matchSteps(left, left.length - 1, BODY_EL, scopeSel);
  });
}

function compoundNamesEditor(compound: string): boolean {
  return /\[(?:[^\]"']|"[^"]*"|'[^']*')*contenteditable\b/i.test(compound) || /:(?:read-write|focus-visible|focus)(?![\w-])/i.test(compound);
}

/** The open page is a contenteditable div. A class on that div may still hide it. */
function editsDesk(selector: string, scopeSel: string | null): boolean {
  const editor = CHILD_PROBES[0] as DeskEl;
  return splitSelectorList(selector).some((part) => {
    const text = part.trim();
    if (!text || text.includes("::")) return false;
    const steps = splitCombinators(text.replace(/\s+/g, " "));
    if (!steps.length) return false;
    const last = steps[steps.length - 1];
    if (!last || !compoundNamesEditor(last.compound)) return false;
    if (compoundMatches(last.compound, editor, scopeSel)) return true;
    return [...WRITING_TAGS].some((tag) => compoundMatches(last.compound, writingEl(tag), scopeSel));
  });
}

/** The open page is a section. A class on that section may still hide it. */
function coversPage(selector: string, scopeSel: string | null): boolean {
  const page = CHILD_PROBES[1] as DeskEl;
  return splitSelectorList(selector).some((part) => {
    const text = part.trim();
    if (!text || text.includes("::")) return false;
    const steps = splitCombinators(text.replace(/\s+/g, " "));
    if (!steps.length) return false;
    const last = steps[steps.length - 1];
    if (!last || !compoundMatches(last.compound, page, scopeSel)) return false;
    return !compoundIsUniversal(last.compound) && !compoundStacks(last.compound, scopeSel);
  });
}

function writesDesk(selector: string, scopeSel: string | null): boolean {
  return splitSelectorList(selector).some((part) => {
    const text = part.trim();
    if (!text || text.includes("::")) return false;
    const steps = splitCombinators(text.replace(/\s+/g, " "));
    if (steps.length !== 1) return false;
    const compound = steps[0]?.compound ?? "";
    return [...WRITING_TAGS].some((tag) => compoundMatches(compound, writingEl(tag), scopeSel));
  });
}

/** html plus another box, but not a div, is a short chain. It is not the full star. */
function chainsDesk(selector: string, scopeSel: string | null): boolean {
  let html = false;
  let div = false;
  let other = false;
  const section = CHILD_PROBES[1] as DeskEl;
  for (const part of splitSelectorList(selector)) {
    const text = part.trim();
    if (!text || text.includes("::")) continue;
    if (selectorMatchesEl(text, HTML_EL, scopeSel)) html = true;
    if (selectorMatchesEl(text, CHILD_PROBES[0] as DeskEl, scopeSel)) div = true;
    if (selectorMatchesEl(text, BODY_EL, scopeSel) || selectorMatchesEl(text, section, scopeSel)) other = true;
  }
  return html && other && !div;
}

/** Two or more divs around the writing compound a filter. One div does not use this limit. */
function stackedBoxes(selector: string, scopeSel: string | null): boolean {
  return splitSelectorList(selector).some((part) => {
    const text = part.trim();
    if (!text || text.includes("::")) return false;
    const steps = splitCombinators(text.replace(/\s+/g, " "));
    if (steps.length < 2) return false;
    const live = liveHit(text, scopeSel);
    return live.div && !live.writing;
  });
}

function coversInk(selector: string, scopeSel: string | null): boolean {
  return splitSelectorList(selector).some((part) => {
    const text = part.trim();
    if (!text) return false;
    const line = withoutLinePseudo(text);
    if (line != null) return coversInk(line, scopeSel);
    if (text.includes("::")) return false;
    const steps = splitCombinators(text.replace(/\s+/g, " "));
    if (steps.length === 1 && (compoundIsUniversal(steps[0]?.compound ?? "") || compoundStacks(steps[0]?.compound ?? "", scopeSel))) return true;
    if (hidesDeskContents(text, scopeSel)) return true;
    const inner = steps.length === 1 ? functionalInner(steps[0]?.compound ?? "") : null;
    return Boolean(inner?.some((bit) => coversInk(bit, scopeSel)));
  });
}

/** A paragraph on the open page. A heading is taller. A class is not this. The title in the header is not this. */
function coversLine(selector: string, scopeSel: string | null): boolean {
  for (const part of splitSelectorList(selector)) {
    const raw = part.trim();
    const text = firstLineSelector(raw) ?? raw;
    if (!text || text.includes("::")) continue;
    const steps = splitCombinators(text.replace(/\s+/g, " "));
    if (!steps.length) continue;
    for (const el of liveList()) {
      if (el.tag !== "p" || !el.pageText) continue;
      if (matchLiveSteps(steps, steps.length - 1, el, scopeSel)) return true;
    }
  }
  return false;
}

function specTuple(selector: string): { a: number; b: number; c: number } {
  let a = 0;
  let b = 0;
  let c = 0;
  let i = 0;
  while (i < selector.length) {
    const ch = selector[i] ?? "";
    if (ch === '"' || ch === "'") {
      i += 1;
      while (i < selector.length) {
        if (selector[i] === "\\") {
          i += 2;
          continue;
        }
        if (selector[i] === ch) {
          i += 1;
          break;
        }
        i += 1;
      }
      continue;
    }
    if (ch === "#") {
      a += 1;
      i += 1;
      while (/[A-Za-z0-9_-]/.test(selector[i] ?? "")) i += 1;
      continue;
    }
    if (ch === ".") {
      b += 1;
      i += 1;
      while (/[A-Za-z0-9_-]/.test(selector[i] ?? "")) i += 1;
      continue;
    }
    if (ch === "[") {
      b += 1;
      let quote = "";
      i += 1;
      for (; i < selector.length; i += 1) {
        const cch = selector[i] ?? "";
        if (quote) {
          if (cch === "\\") {
            i += 1;
            continue;
          }
          if (cch === quote) quote = "";
          continue;
        }
        if (cch === '"' || cch === "'") {
          quote = cch;
          continue;
        }
        if (cch === "]") {
          i += 1;
          break;
        }
      }
      continue;
    }
    if (ch === ":" && selector[i + 1] === ":") {
      c += 1;
      i += 2;
      while (/[A-Za-z-]/.test(selector[i] ?? "")) i += 1;
      if (selector[i] === "(") {
        const end = matchingParen(selector, i);
        i = end < 0 ? selector.length : end + 1;
      }
      continue;
    }
    if (ch === ":") {
      i += 1;
      const nameMatch = /^([A-Za-z-]+)/.exec(selector.slice(i));
      const name = (nameMatch?.[1] ?? "").toLowerCase();
      i += nameMatch?.[0].length ?? 0;
      if (selector[i] === "(") {
        const end = matchingParen(selector, i);
        const inner = end < 0 ? "" : selector.slice(i + 1, end);
        i = end < 0 ? selector.length : end + 1;
        const takes = name === "not" || name === "is" || name === "has" || name === "matches" || name === "-webkit-any";
        if (name === "where") continue;
        if (takes || name === "nth-child" || name === "nth-last-child") {
          const of = inner.split(/\s+of\s+/i);
          const source = of.length > 1 ? of.slice(1).join(" of ") : takes ? inner : "";
          if (source) {
            let best = { a: 0, b: 0, c: 0 };
            for (const part of splitSelectorList(source)) {
              const score = specTuple(part);
              if (score.a > best.a || (score.a === best.a && (score.b > best.b || (score.b === best.b && score.c > best.c)))) best = score;
            }
            a += best.a;
            b += best.b;
            c += best.c;
            continue;
          }
        }
        if (name) b += 1;
        continue;
      }
      if (name) b += 1;
      continue;
    }
    if (/[A-Za-z_]/.test(ch)) {
      c += 1;
      i += 1;
      while (/[A-Za-z0-9_-]/.test(selector[i] ?? "")) i += 1;
      continue;
    }
    i += 1;
  }
  return { a, b, c };
}

/** A class on the writing box sets the ink. A rule that matches that box and beats the class paints over it. A bare div does not. */
function beatsEditorInk(selector: string, scopeSel: string | null): boolean {
  return splitSelectorList(selector).some((part) => {
    const text = part.trim();
    if (!text || text.includes("::")) return false;
    const steps = splitCombinators(text.replace(/\s+/g, " "));
    if (!steps.length) return false;
    const hit = liveList().some((el) => el.editor && matchLiveSteps(steps, steps.length - 1, el, scopeSel));
    if (!hit) return false;
    const score = specTuple(text);
    return score.a > 0 || score.b > 0;
  });
}

function coversRoot(selector: string, scopeSel: string | null): boolean {
  return splitSelectorList(selector).some((part) => {
    const text = part.trim();
    if (!text || text.includes("::") || compoundIsUniversal(text)) return false;
    return selectorMatchesEl(text, HTML_EL, scopeSel) || selectorMatchesEl(text, BODY_EL, scopeSel);
  });
}

function coversHtml(selector: string, scopeSel: string | null): boolean {
  return splitSelectorList(selector).some((part) => {
    const text = part.trim();
    if (!text || text.includes("::") || compoundIsUniversal(text)) return false;
    return selectorMatchesEl(text, HTML_EL, scopeSel);
  });
}

function selectorMatchesRecipe(selector: string, scopeSel: string | null): boolean {
  for (const part of splitSelectorList(selector)) {
    const text = part.trim();
    if (!text || text.includes("::")) continue;
    const steps = splitCombinators(text.replace(/\s+/g, " "));
    if (!steps.length) continue;
    for (const el of liveList()) {
      if (!el.attrs?.includes("data-recipe") || !el.guardsPage) continue;
      if (matchLiveSteps(steps, steps.length - 1, el, scopeSel)) return true;
    }
  }
  return false;
}

function selectorMatchesBorder(selector: string, scopeSel: string | null): boolean {
  for (const part of splitSelectorList(selector)) {
    const text = part.trim();
    if (!text || text.includes("::")) continue;
    const steps = splitCombinators(text.replace(/\s+/g, " "));
    if (!steps.length) continue;
    for (const el of liveList()) {
      if (!el.attrs?.includes("data-border") || !el.guardsPage) continue;
      if (matchLiveSteps(steps, steps.length - 1, el, scopeSel)) return true;
    }
  }
  return false;
}

/** A pad on the sheet frame or the recipe box alone walks the first line off at 7in. The same pad on every div is not this rule. */
function selectorOnlyFrame(selector: string, scopeSel: string | null): boolean {
  let matched = 0;
  for (const part of splitSelectorList(selector)) {
    const text = part.trim();
    if (!text || text.includes("::")) continue;
    const steps = splitCombinators(text.replace(/\s+/g, " "));
    if (!steps.length) continue;
    for (const el of liveList()) {
      if (!el.guardsPage) continue;
      if (!matchLiveSteps(steps, steps.length - 1, el, scopeSel)) continue;
      matched += 1;
      const frame = Boolean(el.attrs?.includes("data-border") || el.attrs?.includes("data-recipe"));
      if (!frame) return false;
    }
  }
  return matched > 0;
}

function countLiveDivs(selector: string, scopeSel: string | null): number {
  let n = 0;
  for (const part of splitSelectorList(selector)) {
    const text = part.trim();
    if (!text || text.includes("::")) continue;
    const steps = splitCombinators(text.replace(/\s+/g, " "));
    if (!steps.length) continue;
    for (const el of liveList()) {
      if (el.tag !== "div" || !el.guardsPage) continue;
      if (matchLiveSteps(steps, steps.length - 1, el, scopeSel)) n += 1;
    }
  }
  return n;
}

function scrubNestedBody(body: string, hidden: Set<string>, anims: Set<string>, desk: boolean, scopeSel: string | null = null, nestingSel: string | null = null, profiles: Sib[] = [], stackBefore = false): string {
  const prevInk = activeInk;
  const prevStar = activeStar;
  const prevRepeat = activeRepeat;
  const prevChain = activeChain;
  const prevPaint = activePaint;
  const prevPage = activePage;
  const prevStack = activeStack;
  const prevDivs = activeDivs;
  const prevRoot = activeRoot;
  const prevHtml = activeHtml;
  const prevLead = activeLead;
  const prevRecipe = activeRecipe;
  const prevBorder = activeBorder;
  const prevFrame = activeFrameOnly;
  const prevLine = activeLine;
  const prevSchemeTarget = activeSchemeTarget;
  activeStack = false;
  activeDivs = 0;
  activeRoot = false;
  activeHtml = false;
  activeLead = false;
  activeRecipe = false;
  activeBorder = false;
  activeFrameOnly = false;
  activeLine = false;
  activeSchemeTarget = false;
  if (desk) {
    const sel = nestingSel ?? "";
    const ink = coversInk(sel, scopeSel);
    const live = liveHit(sel, scopeSel);
    const editing = editsDesk(sel, scopeSel);
    const compound = !ink && !editing && live.div && live.writing;
    activeInk = ink || compound;
    activeStar = ink || compound;
    activeRepeat = !activeStar && ((!ink && repeatsDiv(sel, scopeSel)) || (!editing && live.div));
    activeChain = !activeStar && !activeRepeat && chainsDesk(sel, scopeSel);
    activePage = !activeStar && !activeRepeat && !activeChain && (coversPage(sel, scopeSel) || editing || live.page || live.writing);
    activePaint = activeInk || writesDesk(sel, scopeSel) || editing || live.writing || /::selection\b/i.test(sel) || beatsEditorInk(sel, scopeSel);
    activeStack = !activeStar && stackedBoxes(sel, scopeSel);
    activeDivs = countLiveDivs(sel, scopeSel);
    activeRoot = !activeStar && coversRoot(sel, scopeSel);
    activeHtml = !activeStar && coversHtml(sel, scopeSel);
    activeLead = leadSelector(sel);
    activeRecipe = selectorMatchesRecipe(sel, scopeSel);
    activeBorder = selectorMatchesBorder(sel, scopeSel);
    activeFrameOnly = selectorOnlyFrame(sel, scopeSel);
    activeLine = !activeStar && coversLine(sel, scopeSel);
    activeSchemeTarget = schemePaintsDoc(sel);
  }
  try {
  const scope = deskClipScope(nestingSel ?? "");
  if (!body.includes("{")) {
    const next = desk && looseSheetSelector(nestingSel ?? "") && elementCovers(body) ? scrubPseudoCover(body) : body;
    return desk ? scrubHideBody(next, hidden, anims, profiles, scope) : next.trim();
  }
  const decls = topLevelDeclarations(body);
  const flat = desk && boxCollapsesFor(decls, hidden, profiles);
  const paint = desk && (paintCollapsesFor(decls, hidden, profiles) || elementPaintPair(profiles, hidden));
  const mask = desk && maskCollapsesFor(decls, hidden, profiles);
  const parked = desk && parkedMask(decls, hidden);
  const strip = desk && maskStrip(decls, hidden);
  const parkedOff = desk && maskShiftMisses(decls, hidden);
  const pair = desk ? pairedHide(decls, hidden) : () => false;
  const decor = desk ? decorationDrops(decls, hidden) : () => false;
  const flexOn = desk && flexCollapses(decls, hidden);
  const sizeClip = desk && sizeClipPair(decls);
  const outline = desk ? outlineDrops(decls) : () => false;
  const border = desk ? borderEats(decls) : () => false;
  const column = desk ? columnDrops(decls) : () => false;
  const extra = desk ? deskExtraDrops(decls, hidden) : () => false;
  let out = "";
  let decl = "";
  let i = 0;
  let depth = 0;
  let quote = "";
  const keep = (piece: string) => {
    const next = piece.trim();
    if (!next) return;
    if (desk && (declarationHidesFor(next, hidden, profiles) || declarationUsesHidingAnim(next, anims) || pair(next) || decor(next) || paintPairDrops(next, hidden) || sliverDrops(next, hidden, scope) || flexPieceDrops(next, hidden, flexOn) || containSizeDrops(next, sizeClip) || outline(next) || border(next) || column(next) || extra(next))) return;
    if (flat && (isBoxClip(next) || isBoxZeroFor(next, hidden, profiles) || isPageSliver(next))) return;
    if (paintPieceDrops(next, hidden, profiles, paint)) return;
    if (maskZeroDrops(next, hidden, mask)) return;
    if (parkedMaskDrops(next, parked)) return;
    if (maskStripDrops(next, strip, hidden)) return;
    if (maskShiftDrops(next, parkedOff)) return;
    out += `${next}; `;
  };
  while (i < body.length) {
    const ch = body[i] ?? "";
    const next = body[i + 1] ?? "";
    if (quote) {
      decl += ch;
      if (ch === "\\" && next) {
        decl += next;
        i += 2;
        continue;
      }
      if (ch === quote) quote = "";
      i += 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      decl += ch;
      i += 1;
      continue;
    }
    if (ch === "(") {
      depth += 1;
      decl += ch;
      i += 1;
      continue;
    }
    if (ch === ")" && depth > 0) {
      depth -= 1;
      decl += ch;
      i += 1;
      continue;
    }
    if (ch === "{" && depth === 0) {
      const selector = decl.trim();
      const close = matchingBrace(body, i);
      if (close < 0) return `${out}${body.slice(i)}`;
      const inner = body.slice(i + 1, close);
      if (selector.startsWith("@")) {
        const at = /^@(-?[\w-]+)/.exec(selector);
        const kind = (at?.[1] ?? "").replace(/^-webkit-/, "");
        const prelude = selector.slice(at?.[0].length ?? 0);
        if (/^scope$/i.test(kind)) {
          let root = scopeRootSelector(prelude);
          if (root) root = rewriteAmp(root, nestingSel);
          const nextScope = root ?? null;
          out += `${selector}{${scrubLooseDeskRules(inner, hidden, anims, nextScope, nextScope, stackBefore)}}`;
        } else if (RECURSE_AT.test(kind)) out += `${selector}{${scrubNestedBody(inner, hidden, anims, desk, scopeSel, nestingSel, profiles, stackBefore)}}`;
        else out += `${selector}{${inner}}`;
        decl = "";
        i = close + 1;
        continue;
      }
      const looking = desk ? rewriteAmp(selector, nestingSel ?? "html, body") : selector;
      const bareAmp = selector.replace(/\s+/g, "") === "&";
      const childDesk = selectorMatchesDesk(looking, scopeSel) || (desk && bareAmp);
      const childProfiles = !childDesk ? [] : bareAmp && desk ? profiles : hideProfiles(looking, scopeSel);
      if (!inner.includes("{") && deskPseudoSelector(looking)) {
        let next = inner;
        let touched = false;
        if (pseudoCovers(next, hidden)) {
          next = scrubPseudoCover(next);
          touched = true;
        }
        if (pseudoInsetCovers(next, hidden) || pseudoBandCovers(next) || (pseudoOnWriting(looking) && pseudoBandCovers(next, 24))) {
          next = scrubPseudoCover(next);
          touched = true;
        }
        if ((activeLine || pseudoOnWriting(looking)) && pseudoGlyphCover(next)) {
          next = scrubPseudoCover(next);
          touched = true;
        }
        if (pseudoBorderCovers(next)) {
          next = scrubPseudoBorder(next);
          touched = true;
        }
        if (pseudoFilterWashes(next, hidden)) {
          next = scrubPseudoFilter(next, hidden);
          touched = true;
        }
        if (deskPseudoSelector(looking, "before")) {
          const stacked = stackBefore && beforePushPx(next, hidden) > 0 && !pseudoPushes(next, hidden);
          if (pseudoPushes(next, hidden) || stacked) {
            next = scrubPseudoPush(next, hidden, stacked);
            touched = true;
          }
        }
        out += touched ? `${selector}{${next}}` : `${selector}{${scrubNestedBody(inner, hidden, anims, childDesk, scopeSel, looking, childProfiles, stackBefore)}}`;
      } else out += `${selector}{${scrubNestedBody(inner, hidden, anims, childDesk, scopeSel, looking, childProfiles, stackBefore)}}`;
      decl = "";
      i = close + 1;
      continue;
    }
    if (ch === ";" && depth === 0) {
      keep(decl);
      decl = "";
      i += 1;
      continue;
    }
    decl += ch;
    i += 1;
  }
  const tail = decl.trim();
  if (tail && !(desk && (declarationHidesFor(tail, hidden, profiles) || declarationUsesHidingAnim(tail, anims) || pair(tail) || decor(tail) || paintPairDrops(tail, hidden) || sliverDrops(tail, hidden, scope) || flexPieceDrops(tail, hidden, flexOn) || containSizeDrops(tail, sizeClip) || outline(tail) || border(tail) || column(tail) || extra(tail))) && !(flat && (isBoxClip(tail) || isBoxZeroFor(tail, hidden, profiles) || isPageSliver(tail))) && !paintPieceDrops(tail, hidden, profiles, paint) && !maskZeroDrops(tail, hidden, mask) && !parkedMaskDrops(tail, parked)) out += tail;
  return out.replace(/;\s*$/g, "").trim();
  } finally {
    activeInk = prevInk;
    activeStar = prevStar;
    activeRepeat = prevRepeat;
    activeChain = prevChain;
    activePaint = prevPaint;
    activePage = prevPage;
    activeStack = prevStack;
    activeDivs = prevDivs;
    activeRoot = prevRoot;
    activeHtml = prevHtml;
    activeLead = prevLead;
    activeRecipe = prevRecipe;
    activeBorder = prevBorder;
    activeFrameOnly = prevFrame;
    activeLine = prevLine;
    activeSchemeTarget = prevSchemeTarget;
  }
}

function topLevelDeclarations(body: string): string[] {
  const decls: string[] = [];
  let current = "";
  let depth = 0;
  let quote = "";
  let paren = 0;
  for (let i = 0; i < body.length; i += 1) {
    const ch = body[i] ?? "";
    const next = body[i + 1] ?? "";
    if (quote) {
      if (depth === 0) current += ch;
      if (ch === "\\" && next) {
        if (depth === 0) current += next;
        i += 1;
        continue;
      }
      if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      if (depth === 0) current += ch;
      continue;
    }
    if (ch === "(") {
      paren += 1;
      if (depth === 0) current += ch;
      continue;
    }
    if (ch === ")" && paren > 0) {
      paren -= 1;
      if (depth === 0) current += ch;
      continue;
    }
    if (ch === "{" && paren === 0) {
      depth += 1;
      current = "";
      continue;
    }
    if (ch === "}" && depth > 0) {
      depth -= 1;
      continue;
    }
    if (depth === 0 && ch === ";") {
      if (current.trim()) decls.push(current.trim());
      current = "";
      continue;
    }
    if (depth === 0) current += ch;
  }
  if (depth === 0 && current.trim()) decls.push(current.trim());
  return decls;
}

function scopeRootSelector(prelude: string): string | null {
  const open = prelude.indexOf("(");
  if (open < 0) return null;
  const close = matchingParen(prelude, open);
  if (close < 0) return null;
  const root = prelude.slice(open + 1, close).trim();
  return root || null;
}

function everyZero(value: string): boolean {
  const tokens = splitTopWords(value.replace(/!important/gi, "")).filter(Boolean);
  return tokens.length > 0 && tokens.every((token) => hidesAsZero(token));
}

function isFullLength(value: string, axis: "x" | "y"): boolean {
  const tokens = splitTopWords(value.replace(/!important/gi, "")).filter(Boolean);
  if (tokens.length !== 1) return false;
  const token = (tokens[0] ?? "").toLowerCase();
  if (token === "100%") return true;
  if (axis === "x") return /^100(?:\.0+)?(?:(?:[dls])?v(?:w|i|min|max)|cq(?:w|i|min|max))$/.test(token);
  return /^100(?:\.0+)?(?:(?:[dls])?v(?:h|b|min|max)|cq(?:h|b|min|max))$/.test(token);
}

function boxCovers(parts: string[]): boolean {
  const get = (name: string) => parts.map((part) => pieceProp(part)).find((piece) => piece?.prop === name);
  const inset = get("inset");
  if (inset && everyZero(inset.val)) return true;
  const sides = ["top", "right", "bottom", "left"].map((name) => get(name));
  if (sides.every((side) => side && everyZero(side.val))) return true;
  const width = get("width") ?? get("inline-size");
  const height = get("height") ?? get("block-size");
  return Boolean(width && height && isFullLength(width.val, "x") && isFullLength(height.val, "y"));
}

function leadSelector(selector: string): boolean {
  const parts = splitSelectorList(selector).map((part) => part.trim()).filter(Boolean);
  return parts.length > 0 && parts.every((part) => /^(?:header|textarea)$/i.test(part));
}

/** A pseudo on the desk, or on every child, can paint over the page. A class pseudo cannot. */
function deskPseudoSelector(selector: string, kind: "any" | "before" = "any"): boolean {
  const pseudoRe = kind === "before" ? /(?:::?before)\s*$/i : /(?:::?before|::?after)\s*$/i;
  return splitSelectorList(selector).some((part) => {
    const trimmed = part.trim();
    const pseudo = pseudoRe.exec(trimmed);
    if (!pseudo || pseudo.index == null) return false;
    const head = trimmed.slice(0, pseudo.index).trim();
    if (!head || head === "*" || head === "*|*") return true;
    if (selectorMatchesDesk(head)) return true;
    const steps = splitCombinators(head.replace(/\s+/g, " "));
    if (steps.length < 2) return false;
    const last = steps[steps.length - 1];
    if (!last || !compoundIsUniversal(last.compound) || (last.combinator !== " " && last.combinator !== ">")) return false;
    const left = steps.slice(0, -1);
    return matchSteps(left, left.length - 1, HTML_EL) || matchSteps(left, left.length - 1, BODY_EL);
  });
}

/** A bare element can paint a sheet over the page. A class, an id, or an attribute hook cannot be judged here. :not(.missing) is still that element. */
function looseSheetSelector(selector: string): boolean {
  const parts = splitSelectorList(selector).map((part) => part.trim()).filter(Boolean);
  if (!parts.length) return false;
  return parts.every((part) => {
    if (/::/.test(part)) return false;
    const bare = part.replace(/:not\((?:[^()]|\([^()]*\))*\)/gi, "");
    if (/[.#[]/.test(bare)) return false;
    return true;
  });
}

/** A real element needs no content to paint a sheet. A pseudo still does. */
function elementCovers(body: string): boolean {
  const parts = splitCssDeclarations(body)
    .map((part) => part.trim())
    .filter(Boolean);
  const get = (name: string) => parts.map((part) => pieceProp(part)).find((piece) => piece?.prop === name);
  const position = get("position");
  if (!position || !/\b(?:fixed|absolute|sticky)\b/i.test(position.val)) return false;
  const background = parts.map((part) => pieceProp(part)).find((piece) => piece && (piece.prop === "background" || piece.prop === "background-color" || piece.prop === "background-image"));
  if (!background) return false;
  const paint = background.val.replace(/!important/gi, "").trim();
  if (!paint || /^(?:none|transparent)$/i.test(paint) || pieceIsClearColor(paint)) return false;
  if (boxCovers(parts)) return true;
  const inset = get("inset");
  if (inset) {
    const top = firstLengthPx(inset.val);
    return top != null && top < 64;
  }
  const topSide = get("top");
  const left = get("left");
  const right = get("right");
  if (!topSide || !left || !right) return false;
  const topToken = (splitTopWords(topSide.val.replace(/!important/gi, "")).find(Boolean) ?? "").trim();
  const top = hidesAsZero(topToken) ? 0 : firstLengthPx(topSide.val);
  return top != null && top < 64;
}

/** ::before and ::after on a bare element. A class, an id, or an attribute hook is not this. */
function loosePseudoHead(selector: string): boolean {
  const pseudoRe = /(?:::?before|::?after)\s*$/i;
  return splitSelectorList(selector).some((part) => {
    const trimmed = part.trim();
    const pseudo = pseudoRe.exec(trimmed);
    if (!pseudo || pseudo.index == null) return false;
    const head = trimmed.slice(0, pseudo.index).trim();
    return Boolean(head) && looseSheetSelector(head);
  });
}

function tokenPx(token: string): number | null {
  if (hidesAsZero(token)) return 0;
  return firstLengthPx(token);
}

/** A sheet parked over the viewport. Top under 240px still covers the first line. 240px leaves it. */
function looseCoverGeometry(parts: string[]): boolean {
  if (boxCovers(parts)) return true;
  const get = (name: string) => parts.map((part) => pieceProp(part)).find((piece) => piece?.prop === name);
  const inset = get("inset");
  if (inset && insetTopCovers(inset.val)) return true;
  const topSide = get("top");
  const left = get("left");
  const right = get("right");
  if (!topSide || !left || !right) return false;
  const top = tokenPx(topSide.val);
  const l = tokenPx(left.val);
  const r = tokenPx(right.val);
  return top != null && top < 240 && l != null && l < 64 && r != null && r < 64;
}

function insetTopCovers(value: string): boolean {
  const tokens = splitTopWords(value.replace(/!important/gi, "")).filter(Boolean);
  const nums = tokens.map((token) => tokenPx(token));
  if (nums.some((n) => n == null)) return false;
  const top = nums[0] ?? null;
  if (top == null || top >= 240) return false;
  if (tokens.length === 1) return true;
  if (tokens.length === 2) return (nums[1] ?? 240) < 240;
  const right = nums[1] ?? null;
  const left = tokens.length >= 4 ? (nums[3] ?? null) : right;
  return right != null && right < 160 && left != null && left < 160;
}

/** A bare button, input, or select parked over the page still paints its own face after the background is gone. The position and the size are dropped. A footer stays. A gilt button with no cover stays. A class stays. */
function controlFaceSelector(selector: string): boolean {
  const parts = splitSelectorList(selector).map((part) => part.trim()).filter(Boolean);
  if (!parts.length) return false;
  return parts.every((part) => {
    if (/::/.test(part)) return false;
    const bare = part.replace(/:not\((?:[^()]|\([^()]*\))*\)/gi, "").trim();
    if (/[.#[]/.test(bare)) return false;
    return /^(?:button|input|select)$/i.test(bare);
  });
}

function controlFaceCovers(body: string): boolean {
  const parts = splitCssDeclarations(body)
    .map((part) => part.trim())
    .filter(Boolean);
  const position = parts.map((part) => pieceProp(part)).find((piece) => piece?.prop === "position");
  if (!position || !/\b(?:fixed|absolute|sticky)\b/i.test(position.val)) return false;
  return boxCovers(parts) || looseCoverGeometry(parts);
}

function scrubControlFace(body: string): string {
  const drop = new Set(["position", "inset", "top", "right", "bottom", "left", "width", "height", "inline-size", "block-size", "min-width", "min-height", "max-width", "max-height"]);
  return splitCssDeclarations(body)
    .map((part) => part.trim())
    .filter((part) => {
      const piece = pieceProp(part);
      return !piece || !drop.has(piece.prop);
    })
    .join("; ");
}

/** A generated sheet on footer, button, or span can cover the page. The same sheet inside the writing is judged elsewhere. A class stays. */
function loosePseudoCovers(body: string): boolean {
  const parts = splitCssDeclarations(body)
    .map((part) => part.trim())
    .filter(Boolean);
  const get = (name: string) => parts.map((part) => pieceProp(part)).find((piece) => piece?.prop === name);
  const position = get("position");
  if (!position || !/\b(?:fixed|absolute|sticky)\b/i.test(position.val)) return false;
  const content = get("content");
  if (!content || /^\s*(?:none|normal)\b/i.test(content.val)) return false;
  const background = parts.map((part) => pieceProp(part)).find((piece) => piece && (piece.prop === "background" || piece.prop === "background-color" || piece.prop === "background-image"));
  if (!background) return false;
  const paint = background.val.replace(/!important/gi, "").trim();
  if (!paint || /^(?:none|transparent)$/i.test(paint) || pieceIsClearColor(paint)) return false;
  return looseCoverGeometry(parts);
}

/** brightness(0), contrast(0), invert(0.5), or a 12px blur on a fixed sheet wash the page. invert(1), brightness(0.5), and an 8px blur still read. */
function backdropValueWashes(val: string): boolean {
  const plain = val.replace(/!important/gi, "");
  const amounts = (name: string) =>
    functionCallsNamed(plain, [name])
      .map((inner) => filterAmount(inner.replace(/!important/gi, "").trim()))
      .filter((n): n is number => n != null);
  if (amounts("brightness").some((n) => n <= 0.2)) return true;
  if (amounts("contrast").some((n) => n <= 0.25)) return true;
  if (amounts("invert").some((n) => n > 0.35 && n < 0.65)) return true;
  return functionCallsNamed(plain, ["blur"]).some((inner) => {
    const px = firstLengthPx(inner);
    return px != null && px >= 12;
  });
}

function elementBackdropWashes(body: string): boolean {
  const parts = splitCssDeclarations(body)
    .map((part) => part.trim())
    .filter(Boolean);
  const get = (name: string) => parts.map((part) => pieceProp(part)).find((piece) => piece?.prop === name);
  const position = get("position");
  if (!position || !/\b(?:fixed|absolute|sticky)\b/i.test(position.val)) return false;
  if (!looseCoverGeometry(parts)) return false;
  return parts.some((part) => {
    const piece = pieceProp(part);
    return Boolean(piece && (piece.prop === "backdrop-filter" || piece.prop === "-webkit-backdrop-filter") && backdropValueWashes(piece.val));
  });
}

function scrubElementBackdrop(body: string): string {
  return splitCssDeclarations(body)
    .map((part) => part.trim())
    .filter((part) => {
      const piece = pieceProp(part);
      if (!piece) return true;
      if (piece.prop !== "backdrop-filter" && piece.prop !== "-webkit-backdrop-filter") return true;
      return !backdropValueWashes(piece.val);
    })
    .join("; ");
}

function pseudoCovers(body: string, hidden: Set<string>): boolean {
  const parts = splitCssDeclarations(body)
    .map((part) => part.trim())
    .filter(Boolean);
  const get = (name: string) => parts.map((part) => pieceProp(part)).find((piece) => piece?.prop === name);
  const position = get("position");
  if (!position || !/\b(?:fixed|absolute|sticky)\b/i.test(position.val)) return false;
  const content = get("content");
  if (!content || /^\s*(?:none|normal)\b/i.test(content.val)) return false;
  const opacity = get("opacity");
  if (opacity) {
    const raw = opacity.val.replace(/!important/gi, "").trim();
    if (hidesAsZero(raw) || valueCanHide(raw, hidden, hidesAsZero)) return false;
    const pct = /^([+-]?(?:\d*\.?\d+)?)%$/.exec(raw);
    const n = pct ? Number(pct[1]) / 100 : Number(raw);
    if (Number.isFinite(n) && n > 0 && n < 0.95) return false;
  }
  const background = parts.map((part) => pieceProp(part)).find((piece) => piece && (piece.prop === "background" || piece.prop === "background-color" || piece.prop === "background-image"));
  if (!background) return false;
  const paint = background.val.replace(/!important/gi, "").trim();
  if (!paint || /^(?:none|transparent)$/i.test(paint) || pieceIsClearColor(paint)) return false;
  return boxCovers(parts);
}

/** An absolute sheet over the line paints the words out when its top sits under 64px. 40px, 12px, and a negative inset do that. 64px and 4em still leave the first line. A class pseudo, a faint wash, and an 8px marker stay. */
function pseudoInsetCovers(body: string, hidden: Set<string>): boolean {
  const parts = splitCssDeclarations(body)
    .map((part) => part.trim())
    .filter(Boolean);
  const get = (name: string) => parts.map((part) => pieceProp(part)).find((piece) => piece?.prop === name);
  const position = get("position");
  if (!position || !/\b(?:fixed|absolute|sticky)\b/i.test(position.val)) return false;
  const content = get("content");
  if (!content || /^\s*(?:none|normal)\b/i.test(content.val)) return false;
  const opacity = get("opacity");
  if (opacity) {
    const raw = opacity.val.replace(/!important/gi, "").trim();
    if (hidesAsZero(raw) || valueCanHide(raw, hidden, hidesAsZero)) return false;
    const pct = /^([+-]?(?:\d*\.?\d+)?)%$/.exec(raw);
    const n = pct ? Number(pct[1]) / 100 : Number(raw);
    if (Number.isFinite(n) && n > 0 && n < 0.95) return false;
  }
  const background = parts.map((part) => pieceProp(part)).find((piece) => piece && (piece.prop === "background" || piece.prop === "background-color" || piece.prop === "background-image"));
  if (!background) return false;
  const paint = background.val.replace(/!important/gi, "").trim();
  if (!paint || /^(?:none|transparent)$/i.test(paint) || pieceIsClearColor(paint)) return false;
  const width = get("width") ?? get("inline-size");
  const height = get("height") ?? get("block-size");
  if (width && height) {
    const w = firstLengthPx(width.val);
    const h = firstLengthPx(height.val);
    if (w != null && h != null && w >= 0 && h >= 0 && w <= 24 && h <= 24) return false;
  }
  let top: number | null = null;
  const inset = get("inset");
  if (inset) top = firstLengthPx(inset.val);
  else {
    const topSide = get("top");
    const left = get("left");
    const right = get("right");
    if (topSide && left && right) top = firstLengthPx(topSide.val);
  }
  if (top == null) return false;
  return top < 64;
}

/** A 6rem first letter in the sheet colour covers The fox. 3rem only nicks T. A gilt letter still shows. A class hook stays. */
function firstLetterSelector(selector: string): boolean {
  return splitSelectorList(selector).some((part) => {
    const trimmed = part.trim();
    if (!/::first-letter\s*$/i.test(trimmed) && !/(?<!:):first-letter\s*$/i.test(trimmed)) return false;
    const head = trimmed.replace(/::first-letter\s*$/i, "").replace(/:first-letter\s*$/i, "").trim();
    if (!head || head.includes("::") || /[.#[]/.test(head)) return false;
    if (head === "*" || head === "*|*") return true;
    if (WRITING_TAGS.has(head.toLowerCase())) return true;
    return selectorMatchesDesk(head) || looseSheetSelector(head);
  });
}

function firstLetterCovers(body: string): boolean {
  const props = splitCssDeclarations(body)
    .map((part) => pieceProp(part.trim()))
    .filter((piece): piece is { prop: string; val: string } => Boolean(piece));
  const size = props.find((piece) => piece.prop === "font-size");
  if (!size) return false;
  const token = (splitTopWords(size.val.replace(/!important/gi, "")).find(Boolean) ?? "").replace(/\s+/g, "");
  const px = writingFacePx(token) ?? lengthDeskPx(token);
  if (px == null || px < 64) return false;
  return props.some((piece) => {
    if (piece.prop !== "color" && piece.prop !== "background" && piece.prop !== "background-color") return false;
    const paint = (piece.val.replace(/!important/gi, "").trim().split(/\s+/)[0] ?? "").trim();
    return Boolean(paint) && (pieceIsClearColor(paint) || colorSitsOnSheet(paint));
  });
}

function scrubFirstLetter(body: string): string {
  return splitCssDeclarations(body)
    .map((part) => part.trim())
    .filter((part) => {
      const piece = pieceProp(part);
      if (!piece || (piece.prop !== "color" && piece.prop !== "background" && piece.prop !== "background-color")) return true;
      const paint = (piece.val.replace(/!important/gi, "").trim().split(/\s+/)[0] ?? "").trim();
      return !(paint && (pieceIsClearColor(paint) || colorSitsOnSheet(paint)));
    })
    .join("; ");
}

function scrubPseudoCover(body: string): string {
  return splitCssDeclarations(body)
    .map((part) => part.trim())
    .filter((part) => {
      const piece = pieceProp(part);
      return !piece || (piece.prop !== "background" && piece.prop !== "background-color" && piece.prop !== "background-image");
    })
    .join("; ");
}

/** A full-width band at the top of every div, 4em or taller, covers the first line. 2em still leaves it. A band on the writing itself, edged on the left and the right, covers at 1em. 0.8em still leaves the line. A width of 100% with no right edge covers at 1em on the writing face. 0.9em of that band still reads. A nested band with both edges covers at 1.15em. 1.1em of that nested band still reads. A band pinned to the bottom of the line covers at 1.1em. 1em there still reads. A band that starts at 240px stays. */
function pseudoBandCovers(body: string, minPx = 64): boolean {
  const parts = splitCssDeclarations(body)
    .map((part) => part.trim())
    .filter(Boolean);
  const get = (name: string) => parts.map((part) => pieceProp(part)).find((piece) => piece?.prop === name);
  const position = get("position");
  if (!position || !/\b(?:fixed|absolute|sticky)\b/i.test(position.val)) return false;
  const content = get("content");
  if (!content || /^\s*(?:none|normal)\b/i.test(content.val)) return false;
  const background = parts.map((part) => pieceProp(part)).find((piece) => piece && (piece.prop === "background" || piece.prop === "background-color" || piece.prop === "background-image"));
  if (!background) return false;
  const paint = background.val.replace(/!important/gi, "").trim();
  if (!paint || /^(?:none|transparent)$/i.test(paint) || pieceIsClearColor(paint)) return false;
  const width = get("width") ?? get("inline-size");
  const fullWidth = Boolean(width && isFullLength(width.val, "x"));
  const top = get("top");
  const bottom = get("bottom");
  const left = get("left");
  const right = get("right");
  const height = get("height") ?? get("block-size");
  if (!left || !height) return false;
  if (!right && !fullWidth) return false;
  const edge = (value: string) => {
    const token = (splitTopWords(value.replace(/!important/gi, "")).find(Boolean) ?? "").replace(/\s+/g, "");
    if (/^[+-]?0+(?:\.0+)?(?:px)?$/i.test(token)) return true;
    const px = lengthDeskPx(token);
    return px != null && Math.abs(px) <= 1;
  };
  if (!edge(left.val)) return false;
  if (right && !edge(right.val)) return false;
  const token = (splitTopWords(height.val.replace(/!important/gi, "")).find(Boolean) ?? "").replace(/\s+/g, "");
  const px = lengthDeskPx(token);
  const spanned = Boolean(right && edge(right.val));
  const writingCall = minPx <= 24;
  const measured = writingCall ? (writingFacePx(token) ?? px) : px;
  const pinnedTop = Boolean(top && edge(top.val));
  if (writingCall && !pinnedTop && bottom && edge(bottom.val)) return measured != null && measured >= 19.2 - 1e-9;
  if (!pinnedTop) return false;
  let need = spanned ? minPx : Math.max(minPx, 24);
  if (writingCall && !spanned) need = 18;
  else if (writingCall && spanned && minPx >= 20) need = 20.1;
  if (measured != null && measured >= need - 1e-9) return true;
  const pct = percentOf(token);
  if (pct == null || pct <= 0) return false;
  return pct >= (bandPositioned ? 0.5 : 0.03);
}

function pseudoOnWriting(selector: string): boolean {
  return splitSelectorList(selector).some((part) => {
    let head = part.trim().replace(/::?(?:before|after)\s*$/i, "").trim();
    if (!head || head.includes("::")) return false;
    const wrapped = /^:(?:is|where|matches|-webkit-any)\(([^()]*)\)$/i.exec(head);
    if (wrapped?.[1]) head = wrapped[1].trim();
    if (!head || /[.#[]/.test(head) || head.includes("::")) return false;
    return /(?:^|[\s>+~])p$/i.test(head);
  });
}

/** An absolute string in the sheet colour, tall enough to be a line, paints the writing out. A short marker stays. The background is dropped. The words of the pseudo stay. */
function pseudoGlyphCover(body: string): boolean {
  const parts = splitCssDeclarations(body)
    .map((part) => part.trim())
    .filter(Boolean);
  const get = (name: string) => parts.map((part) => pieceProp(part)).find((piece) => piece?.prop === name);
  const position = get("position");
  if (!position || !/\b(?:fixed|absolute)\b/i.test(position.val)) return false;
  const content = get("content");
  if (!content) return false;
  const quoted = /(["'])([\s\S]*?)\1/.exec(content.val);
  if (!quoted?.[2] || quoted[2].length < 12) return false;
  const background = parts.map((part) => pieceProp(part)).find((piece) => piece && (piece.prop === "background" || piece.prop === "background-color"));
  if (!background) return false;
  const paint = background.val.replace(/!important/gi, "").trim();
  if (!colorSitsOnSheet(paint) && !/^#221e1a$/i.test((paint.split(/\s+/)[0] ?? "").replace(/!important/gi, ""))) return false;
  const size = get("font-size");
  if (!size) return true;
  const token = (splitTopWords(size.val.replace(/!important/gi, "")).find(Boolean) ?? "").replace(/\s+/g, "");
  const px = writingFacePx(token) ?? lengthDeskPx(token);
  return px != null && px >= 16;
}

/** A fixed sheet with a viewport border paints over the desk. An 8px frame stays. */
function pseudoBorderCovers(body: string): boolean {
  const parts = splitCssDeclarations(body)
    .map((part) => part.trim())
    .filter(Boolean);
  const get = (name: string) => parts.map((part) => pieceProp(part)).find((piece) => piece?.prop === name);
  const position = get("position");
  if (!position || !/\b(?:fixed|absolute|sticky)\b/i.test(position.val)) return false;
  const content = get("content");
  if (!content || /^\s*(?:none|normal)\b/i.test(content.val)) return false;
  if (!boxCovers(parts)) return false;
  return parts.some((part) => {
    const piece = pieceProp(part);
    if (!piece) return false;
    if (piece.prop !== "border" && piece.prop !== "border-width" && !/^border(?:-[a-z]+)*-width$/.test(piece.prop)) return false;
    return declaresViewport(piece.val);
  });
}

function scrubPseudoBorder(body: string): string {
  return splitCssDeclarations(body)
    .map((part) => part.trim())
    .filter((part) => {
      const piece = pieceProp(part);
      if (!piece) return true;
      if (piece.prop !== "border" && piece.prop !== "border-width" && !/^border(?:-[a-z]+)*-width$/.test(piece.prop)) return true;
      return !declaresViewport(piece.val);
    })
    .join("; ");
}

function pseudoFilterWashes(body: string, hidden: Set<string>): boolean {
  const parts = splitCssDeclarations(body)
    .map((part) => part.trim())
    .filter(Boolean);
  const get = (name: string) => parts.map((part) => pieceProp(part)).find((piece) => piece?.prop === name);
  const position = get("position");
  if (!position || !/\b(?:fixed|absolute|sticky)\b/i.test(position.val)) return false;
  const content = get("content");
  if (!content || /^\s*(?:none|normal)\b/i.test(content.val)) return false;
  if (!boxCovers(parts)) return false;
  return parts.some((part) => {
    const piece = pieceProp(part);
    if (!piece) return false;
    if (piece.prop !== "filter" && piece.prop !== "-webkit-filter" && piece.prop !== "backdrop-filter" && piece.prop !== "-webkit-backdrop-filter") return false;
    return declarationHidesDesk(`${piece.prop}: ${piece.val}`, hidden);
  });
}

function scrubPseudoFilter(body: string, hidden: Set<string>): string {
  return splitCssDeclarations(body)
    .map((part) => part.trim())
    .filter((part) => {
      const piece = pieceProp(part);
      if (!piece) return true;
      if (piece.prop !== "filter" && piece.prop !== "-webkit-filter" && piece.prop !== "backdrop-filter" && piece.prop !== "-webkit-backdrop-filter") return true;
      return !declarationHidesDesk(`${piece.prop}: ${piece.val}`, hidden);
    })
    .join("; ");
}

const PUSH_SIZE = new Set(["height", "min-height", "block-size", "min-block-size"]);
const PUSH_SHIFT = new Set([
  "margin",
  "margin-top",
  "margin-bottom",
  "margin-block",
  "margin-block-start",
  "margin-block-end",
  "padding",
  "padding-top",
  "padding-bottom",
  "padding-block",
  "padding-block-start",
  "padding-block-end",
]);

/** A full viewport length on a block before the writing. A percentage height does not push. 46em still leaves the line on the first screen. 47em does not. */
function viewportFills(value: string, hidden: Set<string>): boolean {
  return valueCanHide(value, hidden, (raw) => {
    const parts = splitTopWords(raw.replace(/!important/gi, "")).filter(Boolean);
    if (parts.length !== 1) return false;
    const token = (parts[0] ?? "").replace(/\s+/g, "");
    if (token.includes("%")) return false;
    return shiftAxisCovers(token) || pushPx(token);
  });
}

function pushPx(token: string): boolean {
  if (!token || token.includes("%")) return false;
  const px = lengthDeskPx(token);
  return px != null && px >= 752;
}

function pushShiftFills(value: string, hidden: Set<string>): boolean {
  if (shiftValueCovers(value, hidden)) return true;
  return valueCanHide(value, hidden, (raw) => splitTopWords(raw.replace(/!important/gi, "")).some((token) => pushPx(token.replace(/\s+/g, ""))));
}

function pseudoPushes(body: string, hidden: Set<string>): boolean {
  const parts = splitCssDeclarations(body)
    .map((part) => part.trim())
    .filter(Boolean);
  const position = parts.map((part) => pieceProp(part)).find((piece) => piece?.prop === "position");
  if (position && /\b(?:fixed|absolute)\b/i.test(position.val)) return false;
  const content = parts.map((part) => pieceProp(part)).find((piece) => piece?.prop === "content");
  if (!content || /^\s*(?:none|normal)\b/i.test(content.val)) return false;
  return parts.some((part) => {
    const piece = pieceProp(part);
    if (!piece) return false;
    if (PUSH_SIZE.has(piece.prop)) return viewportFills(piece.val, hidden);
    if (PUSH_SHIFT.has(piece.prop)) return pushShiftFills(piece.val, hidden);
    return false;
  });
}

function tokenPushPx(token: string, hidden: Set<string>, seen?: Set<string>): number {
  const raw = token.replace(/!important/gi, "").trim();
  if (!raw || /^auto$/i.test(raw)) return 0;
  const compact = raw.replace(/\s+/g, "");
  if (!compact.includes("%") && shiftAxisCovers(compact)) return 8000;
  const px = lengthDeskPx(compact);
  if (px != null && px > 0) return px;
  let best = 0;
  const trail = seen ?? new Set<string>();
  const defined = (hidden as HideVars).defined;
  for (const call of varCalls(raw)) {
    const val = defined?.get(call.name);
    if (val && !trail.has(call.name)) {
      const next = new Set(trail);
      next.add(call.name);
      best = Math.max(best, valuePushPx(val, hidden, next));
    }
    if (call.fallback) best = Math.max(best, valuePushPx(call.fallback, hidden, trail));
  }
  return best;
}

function valuePushPx(value: string, hidden: Set<string>, seen?: Set<string>): number {
  let best = 0;
  for (const token of splitTopWords(value.replace(/!important/gi, "")).filter(Boolean)) {
    best = Math.max(best, tokenPushPx(token, hidden, seen));
  }
  return best;
}

function beforePushPx(body: string, hidden: Set<string>): number {
  const parts = splitCssDeclarations(body)
    .map((part) => part.trim())
    .filter(Boolean);
  const position = parts.map((part) => pieceProp(part)).find((piece) => piece?.prop === "position");
  if (position && /\b(?:fixed|absolute)\b/i.test(position.val)) return 0;
  const content = parts.map((part) => pieceProp(part)).find((piece) => piece?.prop === "content");
  if (!content || /^\s*(?:none|normal)\b/i.test(content.val)) return 0;
  let size = 0;
  let shift = 0;
  for (const part of parts) {
    const piece = pieceProp(part);
    if (!piece) continue;
    const px = valuePushPx(piece.val, hidden);
    if (px <= 0) continue;
    if (PUSH_SIZE.has(piece.prop)) size = Math.max(size, px);
    else if (PUSH_SHIFT.has(piece.prop)) shift = Math.max(shift, px);
  }
  return size + shift;
}

function beforeTarget(selector: string): "html" | "body" | "star" | "both" | null {
  const trimmed = selector.trim();
  const pseudo = /(?:::?before)\s*$/i.exec(trimmed);
  if (!pseudo || pseudo.index == null) return null;
  const head = trimmed.slice(0, pseudo.index).trim();
  if (!head || head === "*" || head === "*|*") return "star";
  const steps = splitCombinators(head.replace(/\s+/g, " "));
  if (steps.length >= 2) {
    const last = steps[steps.length - 1];
    if (last && compoundIsUniversal(last.compound) && (last.combinator === " " || last.combinator === ">")) {
      const left = steps.slice(0, -1);
      if (matchSteps(left, left.length - 1, HTML_EL) || matchSteps(left, left.length - 1, BODY_EL)) return "star";
    }
    return null;
  }
  if (steps.length !== 1) return null;
  const compound = steps[0]?.compound ?? head;
  const html = selectorMatchesEl(compound, HTML_EL);
  const body = selectorMatchesEl(compound, BODY_EL);
  if (html && body) return "both";
  if (html) return "html";
  if (body) return "body";
  return null;
}

/** Several blocks before the writing can clear the first screen even when each one is under 47em. */
function beforeStackClears(css: string, hidden: Set<string>): boolean {
  let htmlOnly = 0;
  let bodyOnly = 0;
  let star = 0;
  const add = (kind: "html" | "body" | "star" | "both", push: number) => {
    if (kind === "star") star = Math.max(star, push);
    if (kind === "html" || kind === "both") htmlOnly = Math.max(htmlOnly, push);
    if (kind === "body" || kind === "both") bodyOnly = Math.max(bodyOnly, push);
  };
  const take = (selector: string, body: string) => {
    const push = beforePushPx(body, hidden);
    if (push <= 0) return;
    for (const part of splitSelectorList(selector)) {
      const kind = beforeTarget(part);
      if (kind) add(kind, push);
    }
  };
  const walk = (sheet: string, scopeSel: string | null): void => {
    let i = 0;
    while (i < sheet.length) {
      if (sheet[i] === "@") {
        const name = /^@(-?[\w-]+)/.exec(sheet.slice(i));
        if (!name) {
          i += 1;
          continue;
        }
        const kind = (name[1] ?? "").replace(/^-webkit-/, "");
        const j = i + name[0].length;
        if (/keyframes/i.test(kind) || /^(?:font-face|page|counter-style|property)$/i.test(kind)) {
          const open = sheet.indexOf("{", j);
          const semi = sheet.indexOf(";", j);
          if (open < 0 || (semi >= 0 && semi < open)) {
            i = semi < 0 ? sheet.length : semi + 1;
            continue;
          }
          const close = matchingBrace(sheet, open);
          i = close < 0 ? sheet.length : close + 1;
          continue;
        }
        if (/^scope$/i.test(kind) || RECURSE_AT.test(kind)) {
          const open = sheet.indexOf("{", j);
          if (open < 0) return;
          const close = matchingBrace(sheet, open);
          if (close < 0) return;
          const nextScope = /^scope$/i.test(kind) ? (scopeRootSelector(sheet.slice(j, open)) ?? null) : scopeSel;
          walk(sheet.slice(open + 1, close), nextScope ? rewriteAmp(nextScope, scopeSel) : nextScope);
          i = close + 1;
          continue;
        }
      }
      const open = sheet.indexOf("{", i);
      if (open < 0) return;
      const selector = sheet.slice(i, open);
      const close = matchingBrace(sheet, open);
      if (close < 0) return;
      const opened = rewriteAmp(selector, scopeSel);
      const body = sheet.slice(open + 1, close);
      take(opened, body);
      if (body.includes("{")) walk(body, opened);
      i = close + 1;
    }
  };
  walk(css, null);
  const htmlPart = Math.max(htmlOnly, star);
  const bodyPart = Math.max(bodyOnly, star);
  const extra = star > 0 ? star * 2 : 0;
  return htmlPart + bodyPart + extra >= 752;
}

function scrubPseudoPush(body: string, hidden: Set<string>, anyPositive = false): string {
  return splitCssDeclarations(body)
    .map((part) => part.trim())
    .filter((part) => {
      const piece = pieceProp(part);
      if (!piece) return true;
      if (PUSH_SIZE.has(piece.prop)) {
        if (anyPositive) return valuePushPx(piece.val, hidden) <= 0;
        return !viewportFills(piece.val, hidden);
      }
      if (PUSH_SHIFT.has(piece.prop)) {
        if (anyPositive) return valuePushPx(piece.val, hidden) <= 0;
        return !pushShiftFills(piece.val, hidden);
      }
      return true;
    })
    .join("; ");
}

const RECURSE_AT = /^(?:media|supports|layer|container|document|starting-style)$/i;

function scrubLooseDeskRules(css: string, hidden: Set<string>, anims: Set<string>, scopeSel: string | null = null, nestingSel: string | null = null, stackBefore = false): string {
  let out = "";
  let i = 0;
  while (i < css.length) {
    if (css[i] === "@") {
      const name = /^@(-?[\w-]+)/.exec(css.slice(i));
      if (!name) {
        out += css[i];
        i += 1;
        continue;
      }
      const kind = (name[1] ?? "").replace(/^-webkit-/, "");
      const j = i + name[0].length;
      if (/keyframes/i.test(kind) || /^(?:font-face|page|counter-style|property)$/i.test(kind)) {
        const open = css.indexOf("{", j);
        const semi = css.indexOf(";", j);
        if (open < 0 || (semi >= 0 && semi < open)) {
          const end = semi < 0 ? css.length : semi + 1;
          out += css.slice(i, end);
          i = end;
          continue;
        }
        const close = matchingBrace(css, open);
        const end = close < 0 ? css.length : close + 1;
        out += css.slice(i, end);
        i = end;
        continue;
      }
      if (/^scope$/i.test(kind) || RECURSE_AT.test(kind)) {
        const open = css.indexOf("{", j);
        if (open < 0) {
          out += css.slice(i);
          break;
        }
        const close = matchingBrace(css, open);
        if (close < 0) {
          out += css.slice(i);
          break;
        }
        const nextScope = /^scope$/i.test(kind)
          ? (scopeRootSelector(css.slice(j, open)) ?? null)
          : scopeSel;
        const resolvedScope = nextScope ? rewriteAmp(nextScope, nestingSel) : nextScope;
        out += css.slice(i, open + 1);
        out += scrubLooseDeskRules(css.slice(open + 1, close), hidden, anims, resolvedScope, resolvedScope ?? nestingSel, stackBefore);
        out += "}";
        i = close + 1;
        continue;
      }
      const stmtOpen = css.indexOf("{", j);
      const stmtSemi = css.indexOf(";", j);
      if (stmtSemi >= 0 && (stmtOpen < 0 || stmtSemi < stmtOpen)) {
        out += css.slice(i, stmtSemi + 1);
        i = stmtSemi + 1;
        continue;
      }
      if (stmtOpen >= 0) {
        const stmtClose = matchingBrace(css, stmtOpen);
        if (stmtClose < 0) {
          out += css.slice(i);
          break;
        }
        out += css.slice(i, stmtClose + 1);
        i = stmtClose + 1;
        continue;
      }
    }
    const open = css.indexOf("{", i);
    if (open < 0) {
      out += css.slice(i);
      break;
    }
    const selector = css.slice(i, open);
    const close = matchingBrace(css, open);
    if (close < 0) {
      out += css.slice(i);
      break;
    }
    const opened = rewriteAmp(selector, scopeSel);
    const rawBody = css.slice(open + 1, close);
    if (selectorMatchesDesk(opened, scopeSel)) out += `${selector}{${scrubNestedBody(rawBody, hidden, anims, true, scopeSel, opened, hideProfiles(opened, scopeSel), stackBefore)}}`;
    else if (schemePaintsDoc(opened)) out += `${selector}{${scrubSchemeInkBody(rawBody, schemeLightOpen)}}`;
    else if (!rawBody.includes("{") && (deskPseudoSelector(opened) || looseSheetSelector(opened) || loosePseudoHead(opened) || firstLetterSelector(opened))) {
      let next = rawBody;
      let touched = false;
      const looseOnly = loosePseudoHead(opened) && !deskPseudoSelector(opened);
      if (pseudoCovers(next, hidden) || pseudoInsetCovers(next, hidden) || pseudoBandCovers(next) || (pseudoOnWriting(opened) && (pseudoBandCovers(next, 16) || pseudoGlyphCover(next))) || (looseSheetSelector(opened) && elementCovers(next)) || (looseOnly && loosePseudoCovers(next))) {
        next = scrubPseudoCover(next);
        touched = true;
      }
      if (looseSheetSelector(opened) && elementBackdropWashes(next)) {
        next = scrubElementBackdrop(next);
        touched = true;
      }
      if (controlFaceSelector(opened) && controlFaceCovers(next)) {
        next = scrubControlFace(next);
        touched = true;
      }
      if (firstLetterSelector(opened) && firstLetterCovers(next)) {
        next = scrubFirstLetter(next);
        touched = true;
      }
      if (pseudoBorderCovers(next)) {
        next = scrubPseudoBorder(next);
        touched = true;
      }
      if (pseudoFilterWashes(next, hidden)) {
        next = scrubPseudoFilter(next, hidden);
        touched = true;
      }
      if (leadSelector(opened)) {
        const scrubbed = scrubLeadPush(next, hidden);
        if (scrubbed.replace(/\s+/g, "") !== next.replace(/\s+/g, "")) {
          next = scrubbed;
          touched = true;
        }
      }
      if (deskPseudoSelector(opened, "before")) {
        const stacked = stackBefore && beforePushPx(next, hidden) > 0 && !pseudoPushes(next, hidden);
        if (pseudoPushes(next, hidden) || stacked) {
          next = scrubPseudoPush(next, hidden, stacked);
          touched = true;
        }
      }
      out += touched ? `${selector}{${next}}` : css.slice(i, close + 1);
    } else out += css.slice(i, close + 1);
    i = close + 1;
  }
  return out;
}

function scrubDeskHide(css: string, hidden: Set<string>) {
  const anims = hidingKeyframeNames(css, hidden);
  const stackBefore = beforeStackClears(css, hidden);
  let out = css;
  out = out.replace(
    /(^|[{},]\s*)(\*(?![A-Za-z0-9_-])(?:(?::[a-zA-Z-]+(?:\([^)]*\))?)*)\s*)\{([^}]*)\}/g,
    (_all, pre: string, sel: string, body: string) => `${pre}${sel}{${scrubHideBody(body, hidden, anims)}}`,
  );
  out = out.replace(
    /(^|[{},]\s*)((?::is|:where|:matches|:-webkit-any)\(([^()]*)\)(?:(?::[a-zA-Z-]+(?:\([^)]*\))?)*)\s*)\{([^}]*)\}/gi,
    (all, pre: string, sel: string, inner: string, body: string) => {
      if (!hasUniversalArgument(inner)) return all;
      return `${pre}${sel}{${scrubHideBody(body, hidden, anims)}}`;
    },
  );
  out = out.replace(/(^|[{}])\s*([^{};]+)\{([^}]*)\}/g, (all, pre: string, selector: string, body: string) => {
    if (body.includes("{") || !isStarPairSelector(selector)) return all;
    return `${pre}${selector}{${scrubHideBody(body, hidden, anims)}}`;
  });
  return scrubLooseDeskRules(out, hidden, anims, null, null, stackBefore);
}

function collectDeskPerspectives(css: string): number[] {
  const found: number[] = [];
  const take = (body: string) => {
    for (const part of topLevelDeclarations(body)) {
      const piece = pieceProp(part);
      if (!piece || piece.prop !== "perspective") continue;
      const px = lengthPx(piece.val);
      if (px != null && px >= 0) found.push(px);
    }
  };
  const walk = (sheet: string, scopeSel: string | null, nestingSel: string | null): void => {
    let i = 0;
    while (i < sheet.length) {
      if (sheet[i] === "@") {
        const name = /^@(-?[\w-]+)/.exec(sheet.slice(i));
        if (!name) {
          i += 1;
          continue;
        }
        const kind = (name[1] ?? "").replace(/^-webkit-/, "");
        const j = i + name[0].length;
        if (/keyframes/i.test(kind) || /^(?:font-face|page|counter-style|property)$/i.test(kind)) {
          const open = sheet.indexOf("{", j);
          const semi = sheet.indexOf(";", j);
          if (open < 0 || (semi >= 0 && semi < open)) {
            i = semi < 0 ? sheet.length : semi + 1;
            continue;
          }
          const close = matchingBrace(sheet, open);
          i = close < 0 ? sheet.length : close + 1;
          continue;
        }
        if (/^scope$/i.test(kind) || RECURSE_AT.test(kind)) {
          const open = sheet.indexOf("{", j);
          if (open < 0) return;
          const close = matchingBrace(sheet, open);
          if (close < 0) return;
          const nextScope = /^scope$/i.test(kind) ? (scopeRootSelector(sheet.slice(j, open)) ?? null) : scopeSel;
          const resolved = nextScope ? rewriteAmp(nextScope, nestingSel) : nextScope;
          walk(sheet.slice(open + 1, close), resolved, resolved ?? nestingSel);
          i = close + 1;
          continue;
        }
      }
      const open = sheet.indexOf("{", i);
      if (open < 0) return;
      const selector = sheet.slice(i, open);
      const close = matchingBrace(sheet, open);
      if (close < 0) return;
      const opened = rewriteAmp(selector, scopeSel);
      const body = sheet.slice(open + 1, close);
      if (selectorMatchesDesk(opened, scopeSel)) take(body);
      if (body.includes("{")) walk(body, scopeSel, opened);
      i = close + 1;
    }
  };
  walk(css, null, null);
  return found;
}

function scrubRemoteImageCalls(css: string) {
  const calls = imageCalls(css);
  if (!calls.length) return css;
  let out = "";
  let cursor = 0;
  for (const call of calls) {
    out += css.slice(cursor, call.start);
    out += imageCallIsRemote(call.inner) ? "none" : css.slice(call.start, call.end + 1);
    cursor = call.end + 1;
  }
  return out + css.slice(cursor);
}

function collectPaintZero(css: string, hidden: Set<string>): void {
  const found = { htmlPaint: false, htmlZero: false, bodyPaint: false, bodyZero: false, contentsPaint: false, contentsZero: false };
  const take = (body: string, html: boolean, bodyEl: boolean, contents: boolean) => {
    const parts = topLevelDeclarations(body);
    const paint = parts.some((part) => isPaintContain(part));
    const zero = (profiles: Sib[]) => parts.some((part) => isBoxZeroFor(part, hidden, profiles));
    if (html && paint) found.htmlPaint = true;
    if (html && zero([HTML_SIB])) found.htmlZero = true;
    if (bodyEl && paint) found.bodyPaint = true;
    if (bodyEl && zero([BODY_SIB])) found.bodyZero = true;
    if (contents && paint) found.contentsPaint = true;
    if (contents && zero([])) found.contentsZero = true;
  };
  const walk = (sheet: string, scopeSel: string | null, nestingSel: string | null): void => {
    let i = 0;
    while (i < sheet.length) {
      if (sheet[i] === "@") {
        const name = /^@(-?[\w-]+)/.exec(sheet.slice(i));
        if (!name) {
          i += 1;
          continue;
        }
        const kind = (name[1] ?? "").replace(/^-webkit-/, "");
        const j = i + name[0].length;
        if (/keyframes/i.test(kind) || /^(?:font-face|page|counter-style|property)$/i.test(kind)) {
          const open = sheet.indexOf("{", j);
          const semi = sheet.indexOf(";", j);
          if (open < 0 || (semi >= 0 && semi < open)) {
            i = semi < 0 ? sheet.length : semi + 1;
            continue;
          }
          const close = matchingBrace(sheet, open);
          i = close < 0 ? sheet.length : close + 1;
          continue;
        }
        if (/^scope$/i.test(kind) || RECURSE_AT.test(kind)) {
          const open = sheet.indexOf("{", j);
          if (open < 0) return;
          const close = matchingBrace(sheet, open);
          if (close < 0) return;
          const nextScope = /^scope$/i.test(kind) ? (scopeRootSelector(sheet.slice(j, open)) ?? null) : scopeSel;
          const resolved = nextScope ? rewriteAmp(nextScope, nestingSel) : nextScope;
          walk(sheet.slice(open + 1, close), resolved, resolved ?? nestingSel);
          i = close + 1;
          continue;
        }
      }
      const open = sheet.indexOf("{", i);
      if (open < 0) return;
      const selector = sheet.slice(i, open);
      const close = matchingBrace(sheet, open);
      if (close < 0) return;
      const opened = rewriteAmp(selector, scopeSel);
      const body = sheet.slice(open + 1, close);
      let html = false;
      let bodyEl = false;
      let contents = false;
      for (const part of splitSelectorList(opened)) {
        if (selectorMatchesEl(part, HTML_EL, scopeSel)) html = true;
        if (selectorMatchesEl(part, BODY_EL, scopeSel)) bodyEl = true;
        if (hidesDeskContents(part, scopeSel)) contents = true;
      }
      if (html || bodyEl || contents) take(body, html, bodyEl, contents);
      if (body.includes("{")) walk(body, scopeSel, opened);
      i = close + 1;
    }
  };
  walk(css, null, null);
  const flags = hidden as HideVars;
  flags.htmlPaintZero = found.htmlPaint && found.htmlZero;
  flags.bodyPaintZero = found.bodyPaint && found.bodyZero;
  flags.contentsPaintZero = found.contentsPaint && found.contentsZero;
}

function collectMaskZero(css: string, hidden: Set<string>): void {
  const found = { htmlImage: false, htmlZero: false, bodyImage: false, bodyZero: false, contentsImage: false, contentsZero: false };
  const take = (body: string, html: boolean, bodyEl: boolean, contents: boolean) => {
    const parts = topLevelDeclarations(body);
    const image = parts.some((part) => isRealMask(part, hidden));
    const zero = parts.some((part) => isMaskSizeZero(part, hidden));
    if (html && image) found.htmlImage = true;
    if (html && zero) found.htmlZero = true;
    if (bodyEl && image) found.bodyImage = true;
    if (bodyEl && zero) found.bodyZero = true;
    if (contents && image) found.contentsImage = true;
    if (contents && zero) found.contentsZero = true;
  };
  const walk = (sheet: string, scopeSel: string | null, nestingSel: string | null): void => {
    let i = 0;
    while (i < sheet.length) {
      if (sheet[i] === "@") {
        const name = /^@(-?[\w-]+)/.exec(sheet.slice(i));
        if (!name) {
          i += 1;
          continue;
        }
        const kind = (name[1] ?? "").replace(/^-webkit-/, "");
        const j = i + name[0].length;
        if (/keyframes/i.test(kind) || /^(?:font-face|page|counter-style|property)$/i.test(kind)) {
          const open = sheet.indexOf("{", j);
          const semi = sheet.indexOf(";", j);
          if (open < 0 || (semi >= 0 && semi < open)) {
            i = semi < 0 ? sheet.length : semi + 1;
            continue;
          }
          const close = matchingBrace(sheet, open);
          i = close < 0 ? sheet.length : close + 1;
          continue;
        }
        if (/^scope$/i.test(kind) || RECURSE_AT.test(kind)) {
          const open = sheet.indexOf("{", j);
          if (open < 0) return;
          const close = matchingBrace(sheet, open);
          if (close < 0) return;
          const nextScope = /^scope$/i.test(kind) ? (scopeRootSelector(sheet.slice(j, open)) ?? null) : scopeSel;
          const resolved = nextScope ? rewriteAmp(nextScope, nestingSel) : nextScope;
          walk(sheet.slice(open + 1, close), resolved, resolved ?? nestingSel);
          i = close + 1;
          continue;
        }
      }
      const open = sheet.indexOf("{", i);
      if (open < 0) return;
      const selector = sheet.slice(i, open);
      const close = matchingBrace(sheet, open);
      if (close < 0) return;
      const opened = rewriteAmp(selector, scopeSel);
      const body = sheet.slice(open + 1, close);
      let html = false;
      let bodyEl = false;
      let contents = false;
      for (const part of splitSelectorList(opened)) {
        if (selectorMatchesEl(part, HTML_EL, scopeSel)) html = true;
        if (selectorMatchesEl(part, BODY_EL, scopeSel)) bodyEl = true;
        if (hidesDeskContents(part, scopeSel)) contents = true;
      }
      if (html || bodyEl || contents) take(body, html, bodyEl, contents);
      if (body.includes("{")) walk(body, scopeSel, opened);
      i = close + 1;
    }
  };
  walk(css, null, null);
  const flags = hidden as HideVars;
  flags.htmlMaskZero = found.htmlImage && found.htmlZero;
  flags.bodyMaskZero = found.bodyImage && found.bodyZero;
  flags.contentsMaskZero = found.contentsImage && found.contentsZero;
}

function markDeskPaint(body: string, hidden: HideVars) {
  const light = (value: string) => valueCanHide(value, hidden, (raw) => colorIsPageLight(raw));
  for (const part of topLevelDeclarations(body)) {
    const piece = pieceProp(part);
    if (!piece) continue;
    if (piece.prop === "-webkit-text-stroke-width" || piece.prop === "text-stroke-width") {
      if (valueCanHide(piece.val, hidden, wideStroke)) hidden.strokeWide = true;
    }
    if (piece.prop === "-webkit-text-stroke-color" || piece.prop === "text-stroke-color") {
      if (light(piece.val)) hidden.strokeLight = true;
    }
    if (piece.prop === "-webkit-text-stroke" || piece.prop === "text-stroke") {
      const tokens = splitTopWords(piece.val.replace(/!important/gi, "")).filter(Boolean);
      if (tokens.some((token) => valueCanHide(token, hidden, wideStroke))) hidden.strokeWide = true;
      if (tokens.some((token) => light(token))) hidden.strokeLight = true;
    }
    if (piece.prop === "text-decoration-line" && /\bline-through\b/i.test(piece.val)) hidden.decorStrike = true;
    if (piece.prop === "text-decoration-thickness" && valueCanHide(piece.val, hidden, decorationThick)) hidden.decorThick = true;
    if (piece.prop === "text-decoration-color" && light(piece.val)) hidden.decorLight = true;
    if (piece.prop === "text-decoration") {
      const tokens = splitTopWords(piece.val.replace(/!important/gi, "")).filter(Boolean);
      if (tokens.some((token) => /^line-through$/i.test(token))) hidden.decorStrike = true;
      if (tokens.some((token) => valueCanHide(token, hidden, decorationThick))) hidden.decorThick = true;
      if (tokens.some((token) => light(token))) hidden.decorLight = true;
    }
  }
}

/** A wide light stroke, or a thick line-through in the page colour, still hides when the two halves are different rules. */
function collectDeskPaint(css: string, hidden: HideVars): void {
  const walk = (sheet: string, scopeSel: string | null, nestingSel: string | null): void => {
    let i = 0;
    while (i < sheet.length) {
      if (sheet[i] === "@") {
        const name = /^@(-?[\w-]+)/.exec(sheet.slice(i));
        if (!name) {
          i += 1;
          continue;
        }
        const kind = (name[1] ?? "").replace(/^-webkit-/, "");
        const j = i + name[0].length;
        if (/keyframes/i.test(kind) || /^(?:font-face|page|counter-style|property)$/i.test(kind)) {
          const open = sheet.indexOf("{", j);
          const semi = sheet.indexOf(";", j);
          if (open < 0 || (semi >= 0 && semi < open)) {
            i = semi < 0 ? sheet.length : semi + 1;
            continue;
          }
          const close = matchingBrace(sheet, open);
          i = close < 0 ? sheet.length : close + 1;
          continue;
        }
        if (/^scope$/i.test(kind) || RECURSE_AT.test(kind)) {
          const open = sheet.indexOf("{", j);
          if (open < 0) return;
          const close = matchingBrace(sheet, open);
          if (close < 0) return;
          const nextScope = /^scope$/i.test(kind) ? (scopeRootSelector(sheet.slice(j, open)) ?? null) : scopeSel;
          const resolved = nextScope ? rewriteAmp(nextScope, nestingSel) : nextScope;
          walk(sheet.slice(open + 1, close), resolved, resolved ?? nestingSel);
          i = close + 1;
          continue;
        }
      }
      const open = sheet.indexOf("{", i);
      if (open < 0) return;
      const selector = sheet.slice(i, open);
      const close = matchingBrace(sheet, open);
      if (close < 0) return;
      const opened = rewriteAmp(selector, scopeSel);
      const body = sheet.slice(open + 1, close);
      if (selectorMatchesDesk(opened, scopeSel)) markDeskPaint(body, hidden);
      if (body.includes("{")) walk(body, scopeSel, opened);
      i = close + 1;
    }
  };
  walk(css, null, null);
  hidden.strokePair = Boolean(hidden.strokeWide && hidden.strokeLight);
  hidden.decorPair = Boolean(hidden.decorStrike && hidden.decorThick && hidden.decorLight);
}

function containerZerosBlock(body: string): boolean {
  let size = false;
  let definite = false;
  for (const part of topLevelDeclarations(body)) {
    const piece = pieceProp(part);
    if (!piece) continue;
    if (piece.prop === "container-type") {
      const tokens = piece.val.toLowerCase().replace(/!important/gi, "").split(/[\s,/]+/).filter(Boolean);
      if (tokens.includes("size")) size = true;
    }
    if ((piece.prop === "height" || piece.prop === "block-size" || piece.prop === "min-height" || piece.prop === "min-block-size") && !/\bauto\b/i.test(piece.val)) definite = true;
  }
  return size && !definite;
}

function containerInlineZeros(body: string): boolean {
  let kind = false;
  let zero = false;
  for (const part of topLevelDeclarations(body)) {
    const piece = pieceProp(part);
    if (!piece) continue;
    if (piece.prop === "container-type") {
      const tokens = piece.val.toLowerCase().replace(/!important/gi, "").split(/[\s,/]+/).filter(Boolean);
      if (tokens.includes("inline-size") || tokens.includes("size")) kind = true;
    }
    if ((piece.prop === "width" || piece.prop === "inline-size" || piece.prop === "max-width" || piece.prop === "max-inline-size") && hidesAsZero(piece.val.replace(/!important/gi, "").trim())) zero = true;
  }
  return kind && zero;
}

function selectorTargetsOpenPage(selector: string): boolean {
  return splitSelectorList(selector).some((part) => {
    const text = part.trim();
    if (!text || text.includes("::") || /[.#[]/.test(text)) return false;
    if (/^(?:section|div|html|body|\*)$/i.test(text)) return true;
    return liveHit(text, null).desk;
  });
}

/** container-type: size on the open page, with no block size, makes a cqh face zero. A zero inline size does the same to cqi and cqw. A class container stays. */
function sheetContainerMatch(css: string, pred: (body: string) => boolean): boolean {
  let found = false;
  const walk = (sheet: string): void => {
    let i = 0;
    while (i < sheet.length && !found) {
      if (sheet[i] === "@") {
        const name = /^@(-?[\w-]+)/.exec(sheet.slice(i));
        if (!name) {
          i += 1;
          continue;
        }
        const kind = (name[1] ?? "").replace(/^-webkit-/, "");
        const j = i + name[0].length;
        if (/keyframes/i.test(kind) || /^(?:font-face|page|counter-style|property)$/i.test(kind)) {
          const open = sheet.indexOf("{", j);
          const semi = sheet.indexOf(";", j);
          if (open < 0 || (semi >= 0 && semi < open)) {
            i = semi < 0 ? sheet.length : semi + 1;
            continue;
          }
          const close = matchingBrace(sheet, open);
          i = close < 0 ? sheet.length : close + 1;
          continue;
        }
        if (/^scope$/i.test(kind) || RECURSE_AT.test(kind)) {
          const open = sheet.indexOf("{", j);
          if (open < 0) return;
          const close = matchingBrace(sheet, open);
          if (close < 0) return;
          walk(sheet.slice(open + 1, close));
          i = close + 1;
          continue;
        }
      }
      const open = sheet.indexOf("{", i);
      if (open < 0) return;
      const selector = sheet.slice(i, open);
      const close = matchingBrace(sheet, open);
      if (close < 0) return;
      const body = sheet.slice(open + 1, close);
      if (selectorTargetsOpenPage(selector) && pred(body)) found = true;
      if (body.includes("{")) walk(body);
      i = close + 1;
    }
  };
  walk(css);
  return found;
}

function containerSizePx(body: string, axis: "inline" | "block"): number | null {
  let kind = false;
  let size: number | null = null;
  const props = axis === "inline" ? ["width", "inline-size", "max-width", "max-inline-size"] : ["height", "block-size", "max-height", "max-block-size"];
  for (const part of topLevelDeclarations(body)) {
    const piece = pieceProp(part);
    if (!piece) continue;
    if (piece.prop === "container-type") {
      const tokens = piece.val.toLowerCase().replace(/!important/gi, "").split(/[\s,/]+/).filter(Boolean);
      if (axis === "inline" && (tokens.includes("inline-size") || tokens.includes("size"))) kind = true;
      if (axis === "block" && tokens.includes("size")) kind = true;
    }
    if (!props.includes(piece.prop)) continue;
    const token = piece.val.replace(/!important/gi, "").trim();
    if (hidesAsZero(token)) {
      size = 0;
      continue;
    }
    const px = lengthDeskPx(token);
    if (px != null && px >= 0) size = size == null ? px : Math.min(size, px);
  }
  if (!kind) return null;
  return size;
}

function containerAxisOpen(body: string, axis: "inline" | "block"): boolean {
  for (const part of topLevelDeclarations(body)) {
    const piece = pieceProp(part);
    if (!piece || piece.prop !== "container-type") continue;
    const tokens = piece.val.toLowerCase().replace(/!important/gi, "").split(/[\s,/]+/).filter(Boolean);
    if (axis === "inline" && (tokens.includes("inline-size") || tokens.includes("size"))) return true;
    if (axis === "block" && tokens.includes("size")) return true;
  }
  return false;
}

function classContainerBasis(selector: string, axis: "inline" | "block"): number | null {
  const text = selector.toLowerCase();
  if (axis === "inline") {
    if (/\.paper-sheet\b/.test(text)) return 816;
    if (/\.(?:paper-body|quire-doc|tiptap)\b/.test(text)) return WRITING_W;
  }
  if (axis === "block") {
    if (/\.paper-sheet\b/.test(text)) return 1056;
    if (/\.(?:paper-body|quire-doc|tiptap)\b/.test(text)) return 900;
  }
  return null;
}

function sheetContainerPx(css: string, axis: "inline" | "block"): number | null {
  let min: number | null = null;
  const walk = (sheet: string): void => {
    let i = 0;
    while (i < sheet.length) {
      if (sheet[i] === "@") {
        const name = /^@(-?[\w-]+)/.exec(sheet.slice(i));
        if (!name) {
          i += 1;
          continue;
        }
        const kind = (name[1] ?? "").replace(/^-webkit-/, "");
        const j = i + name[0].length;
        if (/keyframes/i.test(kind) || /^(?:font-face|page|counter-style|property)$/i.test(kind)) {
          const open = sheet.indexOf("{", j);
          const semi = sheet.indexOf(";", j);
          if (open < 0 || (semi >= 0 && semi < open)) {
            i = semi < 0 ? sheet.length : semi + 1;
            continue;
          }
          const close = matchingBrace(sheet, open);
          i = close < 0 ? sheet.length : close + 1;
          continue;
        }
        if (/^scope$/i.test(kind) || RECURSE_AT.test(kind)) {
          const open = sheet.indexOf("{", j);
          if (open < 0) return;
          const close = matchingBrace(sheet, open);
          if (close < 0) return;
          walk(sheet.slice(open + 1, close));
          i = close + 1;
          continue;
        }
      }
      const open = sheet.indexOf("{", i);
      if (open < 0) return;
      const selector = sheet.slice(i, open);
      const close = matchingBrace(sheet, open);
      if (close < 0) return;
      const body = sheet.slice(open + 1, close);
      const basis = classContainerBasis(selector, axis);
      if (selectorTargetsOpenPage(selector) || selectorMatchesRecipe(selector, null) || selectorMatchesBorder(selector, null) || basis != null) {
        const px = containerSizePx(body, axis);
        const column = (selectorMatchesRecipe(selector, null) || selectorMatchesBorder(selector, null)) && axis === "inline" && px == null && containerAxisOpen(body, axis) ? WRITING_W : null;
        const rootSel = splitSelectorList(selector).some((part) => /^(?:html|body|\*)$/i.test(part.trim()));
        const root = rootSel && px == null && containerAxisOpen(body, axis) ? (axis === "inline" ? 1280 : 800) : null;
        const known = basis != null && px == null && containerAxisOpen(body, axis) ? basis : null;
        const used = px ?? column ?? known ?? root;
        if (used != null) min = min == null ? used : Math.min(min, used);
      }
      if (body.includes("{")) walk(body);
      i = close + 1;
    }
  };
  walk(css);
  return min;
}

function inkVarSitsOnSheet(token: string): boolean {
  const raw = token.replace(/!important/gi, "").trim();
  if (!raw) return false;
  if (pieceIsClearColor(raw) || isPaperVarToken(raw)) return true;
  const rgb = resolvedInk(raw);
  if (!rgb) return false;
  return DESK_SHEETS.slice(1).some((paper) => contrastVs(rgb[0], rgb[1], rgb[2], paper) < 1.95);
}

function paperVarWashes(token: string): boolean {
  const raw = token.replace(/!important/gi, "").trim();
  if (!raw || pieceIsClearColor(raw)) return false;
  if (inkVarColor(raw)) return true;
  const rgb = resolvedInk(raw);
  if (!rgb) return false;
  return contrastVs(rgb[0], rgb[1], rgb[2], INK_RGB) < 1.6;
}

function themeDeclHides(prop: string, value: string): boolean {
  const name = prop.toLowerCase();
  const hidden = new Set<string>();
  if (INK_VARS.has(name)) return valueCanHide(value, hidden, inkVarSitsOnSheet);
  if (PAPER_VARS.has(name)) return valueCanHide(value, hidden, paperVarWashes);
  return false;
}

/** An add-on may retint the ink. It may not paint the ink with the sheet, or the sheet with the ink. */
function scrubThemeVars(css: string): string {
  const scrubBody = (body: string): string =>
    splitCssDeclarations(body)
      .map((part) => part.trim())
      .filter((part) => {
        const piece = pieceProp(part);
        return !piece || !themeDeclHides(piece.prop, piece.val);
      })
      .join("; ");
  const walk = (sheet: string): string => {
    let out = "";
    let i = 0;
    while (i < sheet.length) {
      const open = sheet.indexOf("{", i);
      if (open < 0) {
        out += sheet.slice(i);
        break;
      }
      const close = matchingBrace(sheet, open);
      if (close < 0) {
        out += sheet.slice(i);
        break;
      }
      const body = sheet.slice(open + 1, close);
      out += sheet.slice(i, open + 1);
      out += body.includes("{") ? walk(body) : scrubBody(body);
      out += "}";
      i = close + 1;
    }
    return out;
  };
  return walk(css);
}

function sheetContainerZerosBlock(css: string): boolean {
  return sheetContainerMatch(css, containerZerosBlock);
}

function sheetContainerZerosInline(css: string): boolean {
  return sheetContainerMatch(css, containerInlineZeros);
}

/** Two p rules can hide the line together when neither one does alone. A 30px pad inside a 40px border-box, and a clip margin of -20px, do that. The pad or the margin is dropped. A split line-height stays. */
function scrubSplitPairs(css: string, hidden: Set<string>): string {
  type Rule = { selector: string; bodyStart: number; bodyEnd: number; body: string; nested: boolean };
  const rules: Rule[] = [];
  const edits: { start: number; end: number; text: string }[] = [];
  let i = 0;
  while (i < css.length) {
    if (css[i] === "@") {
      const name = /^@(-?[\w-]+)/.exec(css.slice(i));
      if (!name) {
        i += 1;
        continue;
      }
      const kind = (name[1] ?? "").replace(/^-webkit-/, "");
      const j = i + name[0].length;
      if (/keyframes/i.test(kind) || /^(?:font-face|page|counter-style|property)$/i.test(kind)) {
        const open = css.indexOf("{", j);
        const semi = css.indexOf(";", j);
        if (open < 0 || (semi >= 0 && semi < open)) {
          i = semi < 0 ? css.length : semi + 1;
          continue;
        }
        const close = matchingBrace(css, open);
        i = close < 0 ? css.length : close + 1;
        continue;
      }
      if (/^scope$/i.test(kind) || RECURSE_AT.test(kind)) {
        const open = css.indexOf("{", j);
        if (open < 0) break;
        const close = matchingBrace(css, open);
        if (close < 0) break;
        const inner = css.slice(open + 1, close);
        const next = scrubSplitPairs(inner, hidden);
        if (next !== inner) edits.push({ start: open + 1, end: close, text: next });
        i = close + 1;
        continue;
      }
      const stmtOpen = css.indexOf("{", j);
      const stmtSemi = css.indexOf(";", j);
      if (stmtSemi >= 0 && (stmtOpen < 0 || stmtSemi < stmtOpen)) {
        i = stmtSemi + 1;
        continue;
      }
      if (stmtOpen >= 0) {
        const stmtClose = matchingBrace(css, stmtOpen);
        if (stmtClose < 0) break;
        i = stmtClose + 1;
        continue;
      }
      break;
    }
    const open = css.indexOf("{", i);
    if (open < 0) break;
    const close = matchingBrace(css, open);
    if (close < 0) break;
    const body = css.slice(open + 1, close);
    const nested = body.includes("{");
    rules.push({ selector: css.slice(i, open), bodyStart: open + 1, bodyEnd: close, body, nested });
    if (nested) {
      const next = scrubSplitPairs(body, hidden);
      if (next !== body) edits.push({ start: open + 1, end: close, text: next });
    }
    i = close + 1;
  }
  const groups = new Map<string, number[]>();
  rules.forEach((rule, idx) => {
    if (rule.nested) return;
    const sel = rule.selector.trim();
    if (!sel || sel.includes("@")) return;
    if (!/^p$/i.test(sel.replace(/\s+/g, "")) && !coversLine(sel, null)) return;
    const key = sel.replace(/\s+/g, " ").trim().toLowerCase();
    const list = groups.get(key) ?? [];
    list.push(idx);
    groups.set(key, list);
  });
  for (const idxs of groups.values()) {
    if (idxs.length < 2) continue;
    const first = rules[idxs[0] ?? -1];
    if (!first) continue;
    const sel = first.selector.trim();
    const merged = idxs.map((n) => rules[n]?.body ?? "").join(";");
    const scrubbed = scrubNestedBody(merged, hidden, new Set(), true, null, sel, hideProfiles(sel, null), false);
    const after = new Set<string>();
    for (const part of splitCssDeclarations(scrubbed)) {
      const piece = pieceProp(part.trim());
      if (piece) after.add(piece.prop);
    }
    const gone = new Set<string>();
    for (const part of splitCssDeclarations(merged)) {
      const piece = pieceProp(part.trim());
      if (!piece || after.has(piece.prop)) continue;
      if (piece.prop.startsWith("padding") || piece.prop === "overflow-clip-margin" || piece.prop === "left" || piece.prop === "right" || piece.prop === "inset-inline-start" || piece.prop === "inset-inline-end" || piece.prop === "inset-inline" || piece.prop === "top" || piece.prop === "bottom" || piece.prop === "inset-block-start" || piece.prop === "inset-block-end" || piece.prop === "inset" || piece.prop === "inset-block" || piece.prop === "mask-image" || piece.prop === "-webkit-mask-image" || piece.prop === "mask-size" || piece.prop === "-webkit-mask-size" || piece.prop === "mask-position" || piece.prop === "-webkit-mask-position" || piece.prop === "mask-position-y" || piece.prop === "-webkit-mask-position-y" || piece.prop === "transform" || piece.prop === "-webkit-transform" || piece.prop === "translate" || piece.prop === "height" || piece.prop === "block-size" || piece.prop === "max-height" || piece.prop === "max-block-size" || piece.prop === "overflow" || piece.prop === "overflow-x" || piece.prop === "overflow-y" || piece.prop === "overflow-inline" || piece.prop === "overflow-block" || piece.prop === "letter-spacing" || piece.prop === "word-spacing" || piece.prop === "border-inline-start" || piece.prop === "border-inline-end" || piece.prop === "border-left" || piece.prop === "border-right" || piece.prop === "border-inline" || piece.prop === "width" || piece.prop === "inline-size" || piece.prop === "max-width" || piece.prop === "max-inline-size") gone.add(piece.prop);
    }
    if (!gone.size) continue;
    for (const n of idxs) {
      const rule = rules[n];
      if (!rule) continue;
      let hit = false;
      for (const part of splitCssDeclarations(rule.body)) {
        const piece = pieceProp(part.trim());
        if (piece && gone.has(piece.prop)) hit = true;
      }
      if (!hit) continue;
      const text = splitCssDeclarations(rule.body)
        .map((part) => part.trim())
        .filter((part) => {
          const piece = pieceProp(part);
          return !piece || !gone.has(piece.prop);
        })
        .join("; ");
      edits.push({ start: rule.bodyStart, end: rule.bodyEnd, text });
    }
  }
  edits.sort((a, b) => b.start - a.start);
  let out = css;
  for (const edit of edits) out = out.slice(0, edit.start) + edit.text + out.slice(edit.end);
  return out;
}

/** A clipped recipe or frame this short cannot hold a large face. 20px still holds 1.75rem. It does not hold 2rem. 160px does not hold 4rem. 200px does. */
function frameClipHeight(css: string): number | null {
  let min: number | null = null;
  eachCssRule(css, (selector, body) => {
    if (!selectorMatchesRecipe(selector, null) && !selectorMatchesBorder(selector, null)) return;
    const parts = topLevelDeclarations(body);
    if (!parts.some((part) => isBoxClip(part))) return;
    for (const part of parts) {
      const piece = pieceProp(part);
      if (!piece || !/^(?:height|max-height|block-size|max-block-size)$/.test(piece.prop)) continue;
      const token = (splitTopWords(piece.val.replace(/!important/gi, "")).find(Boolean) ?? "").trim();
      const px = lengthDeskPx(token);
      if (px == null || px <= 0) continue;
      min = min == null ? px : Math.min(min, px);
    }
  });
  return min;
}

/** .quire-doc p and .tiptap p are the open line. So is a class on the shell, the sheet, or the writing box. The box itself is not. p.flex is not that line. .note p is not that line. */
function editorLineSelector(selector: string): boolean {
  return splitSelectorList(selector).some((part) => {
    let text = part.trim();
    if (!text) return false;
    const linePseudo = /::first-line\s*$/i.test(text) || /(?<!:):first-line\s*$/i.test(text);
    if (text.includes("::") && !linePseudo) return false;
    text = text.replace(/::first-line/gi, "").replace(/:first-line/gi, "");
    const plain = text.replace(/:not\((?:[^()]|\([^()]*\))*\)/gi, " ");
    if (!/(?:^|[^\w-])(?:p|h1|h2|h3|li|blockquote|pre|td|th)(?![\w-])/i.test(plain)) return false;
    const steps = splitCombinators(plain.replace(/\s+/g, " "));
    if (!steps.some((step) => compoundHasEditorClass(step.compound))) return false;
    const last = steps[steps.length - 1]?.compound ?? "";
    if (!compoundHasEditorClass(last)) return true;
    if (steps.length < 2) return false;
    return steps.slice(0, -1).some((step) => compoundHasEditorClass(step.compound));
  });
}

const EDITOR_LINE_CLASSES = new Set([
  "quire-doc", "tiptap", "prosemirror", "paper-body", "paper-sheet", "print-sheet", "page-frame", "quire-spread", "quire-page", "quire-shell", "min-h-full",
  "is-facing", "is-typewriter", "is-oversized", "is-bare",
  "px-1", "pb-6", "px-6", "py-6", "md:px-8", "focus:outline-none",
  "recipe-letter", "recipe-journal", "recipe-poem", "recipe-list", "recipe-freewrite",
  "is-recipe-letter", "is-recipe-journal", "is-recipe-poem", "is-recipe-list", "is-recipe-freewrite",
  "flex", "flex-col", "flex-1", "h-dvh", "h-full", "min-h-0", "overflow-hidden", "overflow-auto",
  "bg-paper", "text-ink", "relative", "items-start", "justify-center", "gap-4",
]);

function compoundHasEditorClass(compound: string): boolean {
  const text = compound.toLowerCase();
  for (const hit of text.matchAll(/\.((?:\\.|[\w-])+)/g)) {
    const name = (hit[1] ?? "").replace(/\\(.)/g, "$1");
    if (EDITOR_LINE_CLASSES.has(name)) return true;
  }
  if (text.includes(".md:px-8") || text.includes(".focus:outline-none")) return true;
  for (const hit of text.matchAll(/\[\s*class\s*([~|^$*]?=)\s*(?:"([^"]*)"|'([^']*)'|([^\s\]]+))\s*(?:[is]\s*)?\]/g)) {
    const op = hit[1] ?? "";
    const value = (hit[2] ?? hit[3] ?? hit[4] ?? "").trim().toLowerCase();
    if (!value) continue;
    if (value.split(/\s+/).some((token) => EDITOR_LINE_CLASSES.has(token))) return true;
    if (value.length < 5 || (op !== "*=" && op !== "^=" && op !== "$=" && op !== "|=")) continue;
    for (const name of EDITOR_LINE_CLASSES) {
      if (op === "*=" && (name.includes(value) || value.includes(name))) return true;
      if ((op === "^=" || op === "|=") && name.startsWith(value)) return true;
      if (op === "$=" && name.endsWith(value)) return true;
    }
  }
  return false;
}

function withOpenLine<T>(run: () => T): T {
  const prevPaint = activePaint;
  const prevStar = activeStar;
  const prevRepeat = activeRepeat;
  const prevPage = activePage;
  const prevInk = activeInk;
  const prevRoot = activeRoot;
  const prevHtml = activeHtml;
  const prevDivs = activeDivs;
  const prevChain = activeChain;
  const prevStack = activeStack;
  const prevLine = activeLine;
  const prevEditor = activeEditorLine;
  const prevRecipe = activeRecipe;
  const prevBorder = activeBorder;
  const prevFrame = activeFrameOnly;
  activePaint = true;
  activeStar = false;
  activeRepeat = false;
  activePage = true;
  activeInk = false;
  activeRoot = false;
  activeHtml = false;
  activeDivs = 0;
  activeChain = false;
  activeStack = false;
  activeLine = true;
  activeEditorLine = true;
  activeRecipe = false;
  activeBorder = false;
  activeFrameOnly = false;
  try {
    return run();
  } finally {
    activePaint = prevPaint;
    activeStar = prevStar;
    activeRepeat = prevRepeat;
    activePage = prevPage;
    activeInk = prevInk;
    activeRoot = prevRoot;
    activeHtml = prevHtml;
    activeDivs = prevDivs;
    activeChain = prevChain;
    activeStack = prevStack;
    activeLine = prevLine;
    activeEditorLine = prevEditor;
    activeRecipe = prevRecipe;
    activeBorder = prevBorder;
    activeFrameOnly = prevFrame;
  }
}

/** The editor class paints the open page. A sheet colour or a hairline face on it still paints the writing. #1c1917 stays. A real size stays. display:none does not. A clip that still shows the line stays. */
function editorClassPaints(selector: string): boolean {
  return splitSelectorList(selector).some((part) => {
    const text = part.trim();
    if (!text || text.includes("::")) return false;
    const withoutNot = text.replace(/:not\((?:[^()]|\([^()]*\))*\)/gi, "");
    return /\.(?:quire-doc|tiptap|prosemirror|paper-body)\b/i.test(withoutNot);
  });
}

function editorDeclDrops(part: string, hidden: Set<string>): boolean {
  const piece = pieceProp(part);
  if (!piece) return false;
  if (piece.prop === "color" || piece.prop === "-webkit-text-fill-color" || piece.prop === "text-fill-color") {
    return valueCanHide(piece.val, hidden, (raw) => {
      const plain = raw.replace(/!important/gi, "").trim();
      if (!plain || /^(?:inherit|initial|unset|revert|revert-layer|currentcolor)$/i.test(plain)) return false;
      return pieceIsClearColor(plain) || colorSitsOnSheet(plain);
    });
  }
  if (piece.prop === "font-size") return faceResolvesTiny(piece.val);
  if (piece.prop !== "font") return false;
  const value = piece.val.replace(/!important/gi, "").trim();
  if (!value || FONT_SYS.test(value)) return false;
  for (const word of splitTopWords(value)) {
    const head = (word.split("/")[0] ?? "").trim();
    if (!head || FONT_SKIP.test(head) || /^[1-9]00$/.test(head) || /(?:deg|turn|grad|rad)$/i.test(head)) continue;
    if (FONT_ABS.test(head)) return false;
    return faceResolvesTiny(head);
  }
  return false;
}

function bareWritingSelector(selector: string): boolean {
  const text = selector.trim();
  if (!text || text.includes(".") || text.includes("[") || text.includes("::")) return false;
  return /(?:^|[^\w-])(?:p|h1|h2|h3|li|blockquote|pre|td|th)(?![\w-])/i.test(text);
}

/** A class on the sheet, the frame, or the writing box. The open line is not this. .note is not this. */
function editorBoxSelector(selector: string): boolean {
  if (!selector || selector.includes("@")) return false;
  if (editorLineSelector(selector)) return false;
  return splitSelectorList(selector).some((part) => {
    const text = part.trim();
    if (!text || text.includes("::")) return false;
    const plain = text.replace(/:not\((?:[^()]|\([^()]*\))*\)/gi, " ");
    const steps = splitCombinators(plain.replace(/\s+/g, " "));
    const last = steps[steps.length - 1]?.compound ?? "";
    return compoundHasEditorClass(last);
  });
}

/** Colour and face on the writing element. An ancestor class inherits under .quire-doc, so it is not this. */
function compoundIsWritingInk(compound: string): boolean {
  const text = compound.toLowerCase();
  if (!text || /(?:^|[^\w-])(?:p|h1|h2|h3|li|blockquote|pre|td|th)(?![\w-])/i.test(text)) return false;
  const names = ["quire-doc", "tiptap", "prosemirror", "min-h-full", "px-1", "pb-6", "focus:outline-none"];
  for (const hit of text.matchAll(/\.((?:\\.|[\w-])+)/g)) {
    const name = (hit[1] ?? "").replace(/\\(.)/g, "$1");
    if (names.includes(name)) return true;
  }
  for (const hit of text.matchAll(/\[\s*class\s*([~|^$*]?=)\s*(?:"([^"]*)"|'([^']*)'|([^\s\]]+))\s*(?:[is]\s*)?\]/g)) {
    const op = hit[1] ?? "";
    const value = (hit[2] ?? hit[3] ?? hit[4] ?? "").trim().toLowerCase();
    if (!value) continue;
    if (value.split(/\s+/).some((token) => names.includes(token))) return true;
    if (op === "*=" || op === "^=" || op === "$=" || op === "|=") {
      if (names.some((name) => (op === "*=" ? name.includes(value) || value.includes(name) : op === "$=" ? name.endsWith(value) : name.startsWith(value)))) return true;
    }
  }
  return false;
}

function editorInkSelector(selector: string): boolean {
  if (!selector || selector.includes("::")) return false;
  return splitSelectorList(selector).some((part) => {
    const text = part.trim().replace(/:not\((?:[^()]|\([^()]*\))*\)/gi, " ");
    const steps = splitCombinators(text.replace(/\s+/g, " "));
    const last = steps[steps.length - 1]?.compound ?? "";
    return compoundIsWritingInk(last);
  });
}

function editorCoverSelector(selector: string): boolean {
  return splitSelectorList(selector).some((part) => {
    const trimmed = part.trim();
    const pseudo = /::?(?:before|after)\s*$/i.exec(trimmed);
    if (!pseudo || pseudo.index == null) return false;
    const head = trimmed.slice(0, pseudo.index).trim();
    if (!head) return false;
    return editorBoxSelector(head) || editorLineSelector(head) || editorInkSelector(head);
  });
}

const SHEET_FACE = /^(?:canvas|window|menu|infobackground|appworkspace|background)$/i;

/** The writing element's own colour. #1c1917 and buttonface still read. #221e1a, canvas, and light-dark's dark sheet do not. */
function editorSurfaceColorHides(raw: string): boolean {
  const plain = raw.replace(/!important/gi, "").trim();
  if (!plain || /^(?:inherit|initial|unset|revert|revert-layer|currentcolor)$/i.test(plain)) return false;
  if (/^var\(\s*--color-paper(?:-raised|-inset)?\s*\)$/i.test(plain.replace(/\s+/g, ""))) return true;
  if (pieceIsClearColor(plain) || colorSitsOnSheet(plain)) return true;
  if (SHEET_FACE.test(plain)) return true;
  const hit = /^light-dark\(([\s\S]*)\)$/i.exec(plain);
  if (!hit) return false;
  const bits = splitArgs(hit[1] ?? "").map((part) => part.trim()).filter(Boolean);
  const dark = bits[1] ?? "";
  return Boolean(dark) && editorSurfaceColorHides(dark);
}

function boxLengthPx(token: string): number | null {
  const plain = token.replace(/!important/gi, "").trim();
  if (!plain) return null;
  return lengthDeskPx(plain) ?? viewportDeskPx(plain);
}

/** translateY(-58px) parks the line above the sheet. -57px and -56px still read. 760px walks it off the first screen. 700px still shows it. */
function boxShiftOff(token: string): boolean {
  const px = boxLengthPx(token);
  return px != null && (px <= -58 || px >= 760);
}

/** padding-top of 98vh or 800px walks the line off this screen. 96vh and 90vh and 700px still show it. */
function boxWalkOff(token: string): boolean {
  const px = boxLengthPx(token);
  return px != null && px >= 784 - 0.5;
}

function boxFilterHides(val: string): boolean {
  if (functionCallsNamed(val, ["brightness"]).some((inner) => {
    const arg = (splitArgs(inner)[0] ?? inner).trim();
    const amount = filterAmount(arg.replace(/!important/gi, "").trim());
    return amount != null && amount >= 0 && amount < 0.1;
  })) return true;
  if (functionCallsNamed(val, ["blur"]).some((inner) => {
    const arg = (splitArgs(inner)[0] ?? inner).trim();
    const px = lengthPx(arg) ?? lengthDeskPx(arg);
    return px != null && Math.abs(px) >= 6;
  })) return true;
  return functionCallsNamed(val, ["opacity"]).some((inner) => {
    const arg = (splitArgs(inner)[0] ?? inner).trim();
    const amount = filterAmount(arg.replace(/!important/gi, "").trim());
    return amount != null && amount >= 0 && amount < 0.1;
  });
}

function boxTransformHides(val: string, hidden: Set<string>): boolean {
  for (const call of namedFunctionCalls(val, ["scale3d", "scalex", "scaley", "scale", "translate3d", "translatex", "translatey", "translate", "skewx", "skewy", "skew"])) {
    if (call.name === "scale" || call.name === "scale3d" || call.name === "scalex" || call.name === "scaley") {
      const nums = splitArgs(call.inner).map((part) => scaleNumber(part.trim()));
      if (call.name === "scaley") {
        const n = nums[0];
        if (n != null && (Math.abs(n) < 0.2 || Math.abs(n) >= 1.11)) return true;
      } else if (call.name === "scalex") {
        const n = nums[0];
        if (n != null && Math.abs(n) < 0.2) return true;
      } else {
        if (nums.some((n) => n != null && Math.abs(n) < 0.2)) return true;
        const y = nums.length > 1 ? nums[1] : nums[0];
        if (y != null && Math.abs(y) >= 1.11) return true;
      }
    } else if (call.name === "skewx" || call.name === "skewy" || call.name === "skew") {
      if (splitArgs(call.inner).some((arg) => boxSkewAngle(arg, hidden))) return true;
    } else {
      const args = splitArgs(call.inner).flatMap((part) => splitTopWords(part)).filter(Boolean);
      const x = call.name === "translatex" ? args[0] : call.name === "translate" || call.name === "translate3d" ? args[0] : undefined;
      const y = call.name === "translatey" ? args[0] : call.name === "translate" || call.name === "translate3d" ? args[1] : undefined;
      if (x && (boxShiftInline(x) || boxXPast(x))) return true;
      if (y && boxShiftOff(y)) return true;
    }
  }
  return boxMatrixHides(val, hidden) || boxTransformPerspective(val, hidden);
}

function boxPercentOff(token: string): boolean {
  const pct = /^([+-]?\d+(?:\.\d+)?)%$/.exec(token.replace(/!important/gi, "").replace(/\s+/g, ""));
  if (!pct?.[1]) return false;
  const n = Number(pct[1]);
  return Number.isFinite(n) && (n >= 100 || n <= -100);
}

/** translateY(-6%) on the page box or the writing walks the line off the sheet. -5% still reads. 100% does the same downward. 90% still sits on the sheet. A shift of the line itself, and of the sheet, still paints. */
function tallBoxPercentHides(token: string): boolean {
  const pct = /^([+-]?\d+(?:\.\d+)?)%$/.exec(token.replace(/!important/gi, "").replace(/\s+/g, ""));
  if (!pct?.[1]) return false;
  const n = Number(pct[1]);
  return Number.isFinite(n) && (n <= -6 || n >= 100);
}

function transformTallShift(val: string): boolean {
  for (const call of namedFunctionCalls(val, ["translate3d", "translatey", "translate"])) {
    const args = splitArgs(call.inner).map((part) => part.trim()).filter(Boolean);
    const y = call.name === "translatey" ? args[0] : args[1];
    if (y && tallBoxPercentHides(y)) return true;
  }
  return false;
}

/** -340px leaves ge. -320px still leaves page. -7vw still shows the line. 790px is a speck. 780px still leaves T. */
function boxShiftInline(token: string): boolean {
  const px = boxLengthPx(token);
  if (px != null && (px <= -340 || px >= 790)) return true;
  return boxPercentOff(token);
}

function withPageBox<T>(run: () => T): T {
  const prevPage = activePage;
  const prevPaint = activePaint;
  const prevStar = activeStar;
  const prevRepeat = activeRepeat;
  const prevRoot = activeRoot;
  const prevHtml = activeHtml;
  activePage = true;
  activePaint = false;
  activeStar = false;
  activeRepeat = false;
  activeRoot = false;
  activeHtml = false;
  try {
    return run();
  } finally {
    activePage = prevPage;
    activePaint = prevPaint;
    activeStar = prevStar;
    activeRepeat = prevRepeat;
    activeRoot = prevRoot;
    activeHtml = prevHtml;
  }
}

/** invert near 1 on the letters turns the cream into the sheet. invert(0.85) still reads. invert(1) on the sheet stays, because the paper turns with the ink. brightness(0.2) blanks the letters. brightness(0.25) still reads. filter:opacity(0.1) blanks them. filter:opacity(0.2) still reads. */
function boxFilterExtra(val: string, hidden: Set<string>, ink: boolean): boolean {
  void hidden;
  if (!ink) return false;
  if (functionCallsNamed(val, ["invert"]).some((inner) => {
    const amount = filterAmount((splitArgs(inner)[0] ?? inner).replace(/!important/gi, "").trim());
    return amount != null && amount >= 0.9;
  })) return true;
  if (functionCallsNamed(val, ["brightness"]).some((inner) => {
    const amount = filterAmount((splitArgs(inner)[0] ?? inner).replace(/!important/gi, "").trim());
    return amount != null && amount > 0 && amount < 0.25;
  })) return true;
  return functionCallsNamed(val, ["opacity"]).some((inner) => {
    const amount = filterAmount((splitArgs(inner)[0] ?? inner).replace(/!important/gi, "").trim());
    return amount != null && amount >= 0 && amount <= 0.1;
  });
}

function boxAxisHides(val: string, hidden: Set<string>, ink: boolean): boolean {
  const run = () => {
    if (namedFunctionCalls(val, ["rotatex", "rotatey"]).some((call) => splitArgs(call.inner).some((arg) => angleIsEdge(arg, hidden) || (ink ? paintRotateFlattens(arg, hidden) : pageRotateFlattens(arg, hidden))))) return true;
    const parts = rotatePropertyParts(val);
    if (parts.length === 2) {
      const axis = (parts[0] ?? "").toLowerCase();
      const angle = parts[1] ?? "";
      if ((axis === "x" || axis === "y") && (angleIsEdge(angle, hidden) || (ink ? paintRotateFlattens(angle, hidden) : pageRotateFlattens(angle, hidden)))) return true;
    }
    return false;
  };
  return ink ? withOpenLine(run) : withPageBox(run);
}

function editorPageClips(selector: string | null): boolean {
  return Boolean(selector && /\.(?:paper-body|paper-sheet|print-sheet|quire-shell|quire-page|page-frame|overflow-hidden)\b/i.test(selector));
}

function declBlockGone(part: string): boolean {
  const piece = pieceProp(part);
  if (!piece || !/^(?:height|max-height|block-size|max-block-size)$/.test(piece.prop)) return false;
  const token = (splitTopWords(piece.val.replace(/!important/gi, "")).find(Boolean) ?? "").trim();
  if (!token || /^(?:auto|none|min-content|max-content|fit-content)$/i.test(token)) return false;
  if (hidesAsZero(token)) return true;
  const px = lengthDeskPx(token) ?? viewportDeskPx(token);
  return px != null && px >= 0 && px < 1;
}

function declOverflowClips(part: string): boolean {
  const piece = pieceProp(part);
  return Boolean(piece && /^(?:overflow|overflow-y|overflow-block)$/.test(piece.prop) && /\b(?:hidden|clip)\b/i.test(piece.val));
}

function declOverflowClipsInline(part: string): boolean {
  const piece = pieceProp(part);
  return Boolean(piece && /^(?:overflow|overflow-x|overflow-inline)$/.test(piece.prop) && /\b(?:hidden|clip)\b/i.test(piece.val));
}

function declInlineGone(part: string): boolean {
  const piece = pieceProp(part);
  if (!piece || !/^(?:width|max-width|inline-size|max-inline-size)$/.test(piece.prop)) return false;
  const token = (splitTopWords(piece.val.replace(/!important/gi, "")).find(Boolean) ?? "").trim();
  if (!token || /^(?:auto|none|min-content|max-content|fit-content)$/i.test(token)) return false;
  if (hidesAsZero(token)) return true;
  const px = lengthDeskPx(token) ?? viewportDeskPx(token);
  return px != null && px >= 0 && px < 1;
}

/** A width under 12px, clipped, is a slit. 16px still wraps a letter. 200px still reads. */
function declInlineUnder(part: string, limit: number): boolean {
  const piece = pieceProp(part);
  if (!piece || !/^(?:width|max-width|inline-size|max-inline-size)$/.test(piece.prop)) return false;
  const token = (splitTopWords(piece.val.replace(/!important/gi, "")).find(Boolean) ?? "").trim();
  if (!token || /^(?:auto|none|min-content|max-content|fit-content)$/i.test(token)) return false;
  if (hidesAsZero(token)) return true;
  const px = lengthDeskPx(token) ?? viewportDeskPx(token);
  return px != null && px >= 0 && px < limit;
}

/** -1em of word-spacing still shows the sentence. -1.2em piles the words. The writing face is 18px. */
function boxWordStack(raw: string): boolean {
  const px = writingFacePx(raw);
  return px != null && px <= -21;
}

/** 470px still leaves page. 490px takes it off. -360px is already a full shift. */
function boxXPast(token: string): boolean {
  const px = boxLengthPx(token);
  return px != null && px >= 490;
}

/** skewX(40deg) blanks the sheet. skewX(30deg) still leaves page. */
function boxSkewAngle(token: string, hidden: Set<string>): boolean {
  const deg = angleDegrees(token, hidden);
  if (deg == null) return false;
  const m = ((deg % 180) + 180) % 180;
  const acute = Math.min(m, 180 - m);
  return acute >= 40;
}

/** perspective of 100px or less with a tilt of 10 degrees is a hairline or a blank. perspective(40px) rotateX(30deg) blanks the sheet. perspective(200px) rotateX(30deg) and perspective(400px) rotateX(20deg) still read. rotateX(60deg) with no short perspective still reads. */
function boxPerspectiveFlat(dist: number, deg: number): boolean {
  const m360 = ((deg % 360) + 360) % 360;
  const fromFlat = Math.min(m360, Math.abs(m360 - 180), 360 - m360);
  if (dist > 0 && dist <= 100 && fromFlat >= 10) return true;
  if (dist <= 80 && fromFlat >= 30) return true;
  return dist <= 220 && fromFlat >= 45;
}

function boxTransformPerspective(val: string, hidden: Set<string>): boolean {
  const found = namedFunctionCalls(val, ["perspective", "rotatex", "rotatey"]);
  let own: number | null = null;
  let turned = false;
  for (const call of found) {
    if (call.name === "perspective") {
      if (turned) continue;
      const token = (splitArgs(call.inner)[0] ?? "").trim();
      const px = lengthPx(token) ?? lengthDeskPx(token) ?? viewportDeskPx(token);
      if (px != null && px >= 0) own = px;
      continue;
    }
    turned = true;
    const dists = own != null ? [own] : ((hidden as HideVars).boxPerspectives ?? []);
    for (const arg of splitArgs(call.inner)) {
      const deg = angleDegrees(arg.trim(), hidden);
      if (deg == null) continue;
      if (dists.some((dist) => boxPerspectiveFlat(dist, deg))) return true;
    }
  }
  return false;
}

/** A matrix that parks, turns, or grows the box is the same hide as the transform it writes. A skew is not a scale. */
function boxMatrixHides(val: string, hidden: Set<string>): boolean {
  return namedFunctionCalls(val, ["matrix3d", "matrix"]).some((call) => {
    const nums = splitArgs(call.inner).map((arg) => coeffOf(arg, hidden));
    let a: number | null = null;
    let b: number | null = null;
    let c: number | null = null;
    let d: number | null = null;
    let tx: number | null = null;
    let ty: number | null = null;
    if (call.name === "matrix") {
      if (nums.length < 6) return false;
      [a, b, c, d, tx, ty] = [nums[0] ?? null, nums[1] ?? null, nums[2] ?? null, nums[3] ?? null, nums[4] ?? null, nums[5] ?? null];
    } else {
      if (nums.length < 16) return false;
      [a, b, c, d, tx, ty] = [nums[0] ?? null, nums[1] ?? null, nums[4] ?? null, nums[5] ?? null, nums[12] ?? null, nums[13] ?? null];
    }
    if (tx != null && (tx <= -340 || tx >= 490)) return true;
    if (ty != null && (ty <= -58 || ty >= 760)) return true;
    if (a == null || b == null || c == null || d == null) return false;
    const hx = Math.hypot(a, b);
    const hy = Math.hypot(c, d);
    const dot = a * c + b * d;
    const ortho = hx < 1e-6 || hy < 1e-6 || Math.abs(dot) <= 1e-2 * hx * hy;
    if (ortho) {
      if (hy >= 1.11) return true;
      const tilt = Math.abs((Math.atan2(b, a) * 180) / Math.PI);
      const acute = Math.min(tilt, Math.abs(180 - tilt));
      return acute >= 65;
    }
    const cross = a * d - b * c;
    const between = Math.abs((Math.atan2(cross, dot) * 180) / Math.PI);
    return Math.abs(between - 90) >= 40 - 1e-6;
  });
}

function sheetMinCollapsed(decls: string[]): boolean {
  return decls.some((part) => {
    const piece = pieceProp(part);
    if (!piece || !/^(?:min-height|min-block-size)$/.test(piece.prop)) return false;
    const token = (splitTopWords(piece.val.replace(/!important/gi, "")).find(Boolean) ?? "").trim();
    if (!token) return false;
    if (hidesAsZero(token)) return true;
    const px = lengthDeskPx(token) ?? viewportDeskPx(token);
    return px != null && px <= 48;
  });
}

function declSheetShort(part: string): boolean {
  const piece = pieceProp(part);
  if (!piece || !/^(?:height|max-height|block-size|max-block-size)$/.test(piece.prop)) return false;
  const token = (splitTopWords(piece.val.replace(/!important/gi, "")).find(Boolean) ?? "").trim();
  if (!token || /^(?:auto|none|min-content|max-content|fit-content)$/i.test(token)) return false;
  if (hidesAsZero(token)) return true;
  const px = lengthDeskPx(token) ?? viewportDeskPx(token);
  return px != null && px >= 0 && px <= 48;
}

function selectorIsSheet(selector: string | null): boolean {
  return Boolean(selector && /\.(?:paper-sheet|print-sheet)\b/i.test(selector));
}

function selectorIsBody(selector: string | null): boolean {
  return Boolean(selector && /\.(?:paper-body|px-6|py-6|md:px-8)\b/i.test(selector));
}

function selectorIsFrame(selector: string | null): boolean {
  return Boolean(selector && /\.(?:quire-shell|quire-page|page-frame)\b/i.test(selector));
}

function declUnder(part: string, limit: number, inclusive: boolean): boolean {
  const piece = pieceProp(part);
  if (!piece || !/^(?:height|max-height|block-size|max-block-size)$/.test(piece.prop)) return false;
  const token = (splitTopWords(piece.val.replace(/!important/gi, "")).find(Boolean) ?? "").trim();
  if (!token || /^(?:auto|none|min-content|max-content|fit-content)$/i.test(token)) return false;
  if (hidesAsZero(token)) return true;
  const px = lengthDeskPx(token) ?? viewportDeskPx(token);
  if (px == null || px < 0) return false;
  return inclusive ? px <= limit : px < limit;
}

/** A no-repeat mask window under 80px is a speck. 10px that repeats still shows the sentence. A 120px band, or a size with a percentage, still shows it. */
function maskWindowDecls(decls: string[]): boolean {
  let norepeat = false;
  let small = false;
  for (const part of decls) {
    const piece = pieceProp(part);
    if (!piece) continue;
    if ((piece.prop === "mask-repeat" || piece.prop === "-webkit-mask-repeat") && /\bno-repeat\b/i.test(piece.val)) norepeat = true;
    if (piece.prop === "mask-size" || piece.prop === "-webkit-mask-size") {
      const tokens = splitTopWords(piece.val.replace(/!important/gi, "")).filter(Boolean);
      if (!tokens.length || tokens.some((token) => token.includes("%"))) continue;
      const lengths: number[] = [];
      let resolved = true;
      for (const token of tokens) {
        const px = boxLengthPx(token);
        if (px == null) {
          resolved = false;
          break;
        }
        lengths.push(px);
      }
      if (resolved && lengths.length && Math.max(...lengths) < 80) small = true;
    }
  }
  return norepeat && small;
}

function collectEditorBoxPerspectives(css: string): number[] {
  const found: number[] = [];
  eachCssRule(css, (selector, body) => {
    if (!editorBoxSelector(selector)) return;
    for (const part of splitCssDeclarations(body)) {
      const piece = pieceProp(part.trim());
      if (!piece || piece.prop !== "perspective") continue;
      const token = (splitTopWords(piece.val.replace(/!important/gi, "")).find(Boolean) ?? "").trim();
      const px = lengthPx(token) ?? lengthDeskPx(token) ?? viewportDeskPx(token);
      if (px != null && px >= 0) found.push(px);
    }
  });
  return found;
}

function percentNumber(token: string): number | null {
  const plain = token.replace(/!important/gi, "").replace(/\s+/g, "");
  const pct = /^([+-]?\d+(?:\.\d+)?)%$/.exec(plain) ?? /^calc\(([+-]?\d+(?:\.\d+)?)%\)$/i.exec(plain);
  if (!pct?.[1]) return null;
  const n = Number(pct[1]);
  return Number.isFinite(n) ? n : null;
}

/** -56% walks the open line off the sheet. -55% still leaves a scrap. calc(-56%) is the same shift. */
function boxPercentLeft(token: string): boolean {
  const n = percentNumber(token);
  return n != null && n <= -56;
}

function declNowrap(part: string): boolean {
  const piece = pieceProp(part);
  if (!piece) return false;
  const val = piece.val.replace(/!important/gi, "").trim();
  if (piece.prop === "white-space") return /^(?:nowrap|pre)$/i.test(val);
  if (piece.prop === "text-wrap" || piece.prop === "text-wrap-mode") return /^nowrap$/i.test(val);
  return false;
}

/** 790px of indent, with the line forbidden to wrap, leaves the sheet blank. 780px and 788px still leave a scrap of T. 102% is 783px and still leaves that scrap. 103% is 791px and does not. 100% and calc(100%) still leave The. calc(100% + 20px) is 788px of the open line and still leaves that scrap. calc(100% + 24px) is 792px and does not. An indent with no nowrap still wraps onto the next line. */
function declIndentClears(part: string): boolean {
  const piece = pieceProp(part);
  if (!piece || piece.prop !== "text-indent") return false;
  const token = (splitTopWords(piece.val.replace(/!important/gi, "")).find(Boolean) ?? "").trim();
  const pct = /^([+-]?\d+(?:\.\d+)?)%$/.exec(token.replace(/\s+/g, ""));
  if (pct?.[1]) {
    const n = Number(pct[1]);
    // 100% of the open line is 768px. The same 790px line decides the percent.
    return Number.isFinite(n) && n * 7.68 >= 790;
  }
  const mixed = sheetContentPx(token);
  if (mixed != null) return mixed >= 790;
  const px = boxLengthPx(token);
  return px != null && px >= 790;
}

/** 100% of the open line is the sheet minus the page pad, 768px. A lone percent is not this. */
function sheetContentPx(token: string): number | null {
  if (!token.includes("%")) return null;
  const swapped = token.replace(/([0-9]*\.?[0-9]+)%/g, (_, n) => `${(Number(n) * 7.68).toFixed(4)}px`);
  const compact = swapped.replace(/\s+/g, "");
  const parsed = parseMathSum(compact, 0);
  if (!parsed || parsed.i !== compact.length) return null;
  return lengthQtyPx(parsed);
}

/** Padding-left of 100% with a clip blanks the line. 99% and 98% still leave a column of letters. 97% still wraps The, qui, bro. */
function declPadColumn(part: string): boolean {
  const piece = pieceProp(part);
  if (!piece || (piece.prop !== "padding-left" && piece.prop !== "padding-inline-start")) return false;
  const token = (splitTopWords(piece.val.replace(/!important/gi, "")).find(Boolean) ?? "").trim();
  const n = percentNumber(token);
  return n != null && n >= 100;
}

/** padding: 0 0 0 100% is the same blank. Both sides at 100% still stack the words. */
function declPadLeftBlank(part: string): boolean {
  const piece = pieceProp(part);
  if (!piece || piece.prop !== "padding") return false;
  const parts = boxTokens(piece.val);
  if (parts.length < 4) return false;
  const right = percentNumber(parts[1] ?? "");
  if (right != null && right >= 100) return false;
  const left = percentNumber(parts[3] ?? "");
  return left != null && left >= 100;
}

/** padding-inline: 100% 0 is a left pad of 100%. One value sets both sides, and the words still stack. */
function declPadInlineStartBlank(part: string): boolean {
  const piece = pieceProp(part);
  if (!piece || piece.prop !== "padding-inline") return false;
  const tokens = boxTokens(piece.val);
  if (tokens.length < 2) return false;
  const end = percentNumber(tokens[1] ?? "");
  if (end != null && end >= 100) return false;
  const start = percentNumber(tokens[0] ?? "");
  return start != null && start >= 100;
}

function strokePaintPx(token: string): number | null {
  const plain = token.replace(/!important/gi, "").trim();
  return lengthPx(plain) ?? lengthDeskPx(plain);
}

/** A sheet-coloured stroke of 2px paints the letters out. 1.5px still reads. A red stroke, and a stroke in the ink, still read. */
function sheetStrokeHides(raw: string): boolean {
  const tokens = splitTopWords(raw.replace(/!important/gi, "")).filter(Boolean);
  let px = 0;
  let sheet = false;
  for (const token of tokens) {
    const n = strokePaintPx(token);
    if (n != null) px = Math.max(px, n);
    if (editorSurfaceColorHides(token)) sheet = true;
  }
  return sheet && px >= 2;
}

function ruleHasSheetStroke(decls: string[]): boolean {
  let px = 0;
  let sheet = false;
  for (const part of decls) {
    const piece = pieceProp(part);
    if (!piece) continue;
    if (piece.prop === "-webkit-text-stroke-width" || piece.prop === "text-stroke-width") {
      for (const token of splitTopWords(piece.val.replace(/!important/gi, ""))) {
        const n = strokePaintPx(token);
        if (n != null) px = Math.max(px, n);
      }
    }
    if ((piece.prop === "-webkit-text-stroke-color" || piece.prop === "text-stroke-color") && editorSurfaceColorHides(piece.val)) sheet = true;
    if ((piece.prop === "-webkit-text-stroke" || piece.prop === "text-stroke") && sheetStrokeHides(piece.val)) return true;
  }
  return sheet && px >= 2;
}

function declSheetStrokePart(part: string): boolean {
  const piece = pieceProp(part);
  if (!piece) return false;
  if (piece.prop === "-webkit-text-stroke" || piece.prop === "text-stroke") return sheetStrokeHides(piece.val);
  return /^(?:-webkit-)?text-stroke-(?:width|color)$/.test(piece.prop);
}

/** 0.02 on the writing is a blank page. 0.03 still leaves the sentence, the way 0.05 and 0.2 do. */
function boxAspectBlank(raw: string): boolean {
  let token = raw.replace(/!important/gi, "").trim().toLowerCase();
  if (!token || token === "none" || token === "from-font") return false;
  token = token.replace(/^(?:ex-height|cap-height|ch-width|ic-width|ic-height)\s+/, "");
  if (!token || token === "none" || token === "from-font") return false;
  if (hidesAsZero(token)) return true;
  const plain = Number(token);
  if (Number.isFinite(plain)) return plain > 0 && plain < 0.03;
  const compact = token.replace(/\s+/g, "");
  const parsed = parseMathSum(compact, 0);
  if (!parsed || parsed.i !== compact.length || !Number.isFinite(parsed.n)) return false;
  const units = Object.keys(parsed.u).filter((key) => parsed.u[key]);
  if (units.length) return false;
  return parsed.n > 0 && parsed.n < 0.03;
}

/** matrix(1, 0, 0, 0.16) flattens the line to a hair. 0.17 still reads. scaleY(0.5) is not this. */
function matrixSquashesLine(val: string, hidden: Set<string>): boolean {
  return namedFunctionCalls(val, ["matrix3d", "matrix"]).some((call) => {
    const nums = splitArgs(call.inner).map((arg) => coeffOf(arg, hidden));
    const c = call.name === "matrix" ? (nums[2] ?? null) : (nums[4] ?? null);
    const d = call.name === "matrix" ? (nums[3] ?? null) : (nums[5] ?? null);
    if (call.name === "matrix" && nums.length < 4) return false;
    if (call.name === "matrix3d" && nums.length < 16) return false;
    if (c == null || d == null) return false;
    return Math.hypot(c, d) < 0.17;
  });
}

/** rect(0, 0, 0, 0) and rect(1px, 1px, 1px, 1px) have no area. A rect that still shows a letter stays. clip: auto stays. */
function legacyClipHides(val: string): boolean {
  const raw = val.replace(/!important/gi, "").trim();
  if (!raw || /^auto$/i.test(raw)) return false;
  const hit = /^rect\(([\s\S]*)\)$/i.exec(raw);
  if (!hit) return false;
  const inner = hit[1] ?? "";
  const parts = (inner.includes(",") ? splitArgs(inner) : splitTopWords(inner)).map((part) => part.trim()).filter(Boolean);
  if (parts.length < 4) return false;
  const nums = parts.slice(0, 4).map((part) => {
    if (hidesAsZero(part)) return 0;
    return lengthDeskPx(part) ?? viewportDeskPx(part);
  });
  if (nums.some((n) => n == null)) return false;
  const top = nums[0] ?? 0;
  const right = nums[1] ?? 0;
  const bottom = nums[2] ?? 0;
  const left = nums[3] ?? 0;
  if (right - left <= 0 || bottom - top <= 0) return true;
  // A window that ends at 24px is the tops, or nothing. 32px still reads.
  return top <= 2 && bottom <= 24;
}

/** -15px is a hairline of dots, not a sentence. -14px and -12px still leave the sentence. A positive margin stays. */
function overflowClipMarginHides(val: string): boolean {
  const raw = val.replace(/!important/gi, "");
  const lengths = raw.match(/[+-]?(?:\d+\.?\d*|\.\d+)[a-z%]+/gi) ?? [];
  return lengths.some((token) => {
    const px = lengthDeskPx(token) ?? viewportDeskPx(token);
    return px != null && px <= -15;
  });
}

/** A fixed row under 28px, clipped, blanks the line. 28px still reads. 0fr still reads. */
function gridRowUnder(val: string, limit: number): boolean {
  const body = val.replace(/!important/gi, "").trim();
  if (!body || /^(?:none|subgrid)$/i.test(body)) return false;
  const track = splitTopWords(body).find((part) => part && !/^(?:none|auto|subgrid|masonry)$/i.test(part));
  if (!track || /fr$/i.test(track.replace(/\s+/g, ""))) return false;
  if (hidesAsZero(track)) return true;
  const px = lengthDeskPx(track) ?? viewportDeskPx(track);
  return px != null && px >= 0 && px < limit;
}
/** A sheet-coloured line-through of 17px paints the letters out. 16px still leaves scraps of the line. A red strike stays. */
function sheetStrikeHides(raw: string): boolean {
  const tokens = splitTopWords(raw.replace(/!important/gi, "")).filter(Boolean);
  if (!tokens.some((token) => /^line-through$/i.test(token))) return false;
  let px = 0;
  let sheet = false;
  for (const token of tokens) {
    const n = strokePaintPx(token);
    if (n != null) px = Math.max(px, n);
    if (editorSurfaceColorHides(token)) sheet = true;
  }
  return sheet && px >= 17;
}

function ruleHasSheetStrike(decls: string[]): boolean {
  let px = 0;
  let sheet = false;
  let strike = false;
  for (const part of decls) {
    const piece = pieceProp(part);
    if (!piece) continue;
    if ((piece.prop === "text-decoration-line" || piece.prop === "text-decoration") && /\bline-through\b/i.test(piece.val)) strike = true;
    if (piece.prop === "text-decoration-thickness" || piece.prop === "text-decoration") {
      for (const token of splitTopWords(piece.val.replace(/!important/gi, ""))) {
        const n = strokePaintPx(token);
        if (n != null) px = Math.max(px, n);
      }
    }
    if ((piece.prop === "text-decoration-color" || piece.prop === "text-decoration") && editorSurfaceColorHides(piece.val)) sheet = true;
    if (piece.prop === "text-decoration" && sheetStrikeHides(piece.val)) return true;
  }
  return strike && sheet && px >= 17;
}

function declSheetStrikePart(part: string): boolean {
  const piece = pieceProp(part);
  if (!piece) return false;
  if (piece.prop === "text-decoration") return sheetStrikeHides(piece.val);
  return piece.prop === "text-decoration-thickness";
}


function declGridRowShort(part: string, limit = 28): boolean {
  const piece = pieceProp(part);
  if (!piece) return false;
  let value = piece.val;
  if (piece.prop === "grid-template") value = (value.split("/")[0] ?? value);
  else if (piece.prop !== "grid-template-rows") return false;
  return gridRowUnder(value, limit);
}

function basisOf(token: string): { px: number; auto: boolean } | null {
  const raw = token.replace(/!important/gi, "").trim();
  if (!raw) return null;
  if (/^(?:auto|content)$/i.test(raw)) return { px: 0, auto: true };
  if (hidesAsZero(raw) || /^0%$/.test(raw.replace(/\s+/g, ""))) return { px: 0, auto: false };
  const px = lengthDeskPx(raw) ?? viewportDeskPx(raw);
  if (px == null) return null;
  return { px, auto: false };
}

/** flex: 0 is grow 0 and a zero basis. flex: none is basis auto and still shows the sheet. */
function readFlex(val: string): { grow: number; basisPx: number; basisAuto: boolean } | null {
  const raw = val.replace(/!important/gi, "").trim().toLowerCase();
  if (!raw) return null;
  if (raw === "none" || raw === "initial") return { grow: 0, basisPx: 0, basisAuto: true };
  if (raw === "auto") return { grow: 1, basisPx: 0, basisAuto: true };
  const parts = splitTopWords(raw);
  if (parts.length === 1) {
    const n = Number(parts[0]);
    if (Number.isFinite(n)) return { grow: n, basisPx: 0, basisAuto: false };
    const basis = basisOf(parts[0] ?? "");
    if (!basis) return null;
    return { grow: 1, basisPx: basis.px, basisAuto: basis.auto };
  }
  const grow = Number(parts[0]);
  if (!Number.isFinite(grow)) return null;
  if (parts.length === 2 && /^\d+(?:\.\d+)?$/.test(parts[1] ?? "")) return { grow, basisPx: 0, basisAuto: false };
  const basis = basisOf(parts.length >= 3 ? (parts[2] ?? "") : (parts[1] ?? ""));
  if (!basis) return null;
  return { grow, basisPx: basis.px, basisAuto: basis.auto };
}

/** .flex-1 is already basis 0. grow 0, or a basis under 56px with no grow, collapses the column. 56px still shows the sentence. 40px does not. A basis of auto stays. */
function flexColumnCollapses(decls: string[]): boolean {
  let grow: number | null = null;
  let basisPx = 0;
  let basisAuto = false;
  let sawBasis = false;
  let sawGrow = false;
  for (const part of decls) {
    const piece = pieceProp(part);
    if (!piece) continue;
    if (piece.prop === "flex-grow") {
      const n = Number(piece.val.replace(/!important/gi, "").trim());
      if (!Number.isFinite(n)) return false;
      sawGrow = true;
      grow = n;
    } else if (piece.prop === "flex-basis") {
      const basis = basisOf(piece.val);
      if (!basis) return false;
      sawBasis = true;
      basisAuto = basis.auto;
      basisPx = basis.px;
    } else if (piece.prop === "flex") {
      const parsed = readFlex(piece.val);
      if (!parsed) return false;
      sawGrow = true;
      sawBasis = true;
      grow = parsed.grow;
      basisAuto = parsed.basisAuto;
      basisPx = parsed.basisPx;
    }
  }
  if (!sawGrow || grow == null || grow > 0) return false;
  if (!sawBasis) return true;
  if (basisAuto) return false;
  return basisPx < 56;
}

function declFlexPart(part: string): boolean {
  const piece = pieceProp(part);
  return Boolean(piece && /^(?:flex|flex-grow|flex-basis)$/.test(piece.prop));
}

function scopeRootOf(parentSel: string | null): string | null {
  if (!parentSel || !/^@scope\b/i.test(parentSel.trim())) return null;
  const match = /^\s*@scope(?:\s*\(([\s\S]*?)\))?(?:\s+to\s*\(([\s\S]*?)\))?\s*$/i.exec(parentSel.trim());
  const root = match?.[1]?.trim();
  return root || null;
}

function rewriteScope(selector: string, parentSel: string | null): string {
  const root = scopeRootOf(parentSel);
  if (!root || !/:scope\b/i.test(selector)) return selector;
  const repl = root.includes(",") ? `:is(${root})` : root;
  return selector.replace(/:scope\b/gi, repl);
}

/** A clear band through 65% of the writing box takes the line. 64% and 60% still read. black, transparent 0 closes the window at the top. black, transparent still fades the other way and stays. */
function boxMaskBand(value: string): boolean {
  const grads = namedFunctionCalls(value, ["linear-gradient", "-webkit-linear-gradient"]);
  return grads.some((grad) => {
    const inner = stripGradientDirection(grad.inner).trim();
    const band = /^transparent(?:\s+0%?)?\s+([0-9.]+)%/i.exec(inner);
    if (band) {
      const n = Number(band[1]);
      if (Number.isFinite(n) && n >= 65) return true;
    }
    return /^(?:#[0-9a-f]{3,8}|black)\s*,\s*transparent\s+0(?:px|%)?\s*$/i.test(inner);
  });
}

/** brightness(0.22) on the page box, which has no paper of its own, leaves no line. brightness(0.25) still reads. The sheet at 0.15 still reads, because the paper turns with the ink. invert(1) on the page box does the same. invert(0.85) still reads. invert(1) on the sheet stays. */
function pageBodyFilterHides(val: string): boolean {
  if (functionCallsNamed(val, ["brightness"]).some((inner) => {
    const amount = filterAmount((splitArgs(inner)[0] ?? inner).replace(/!important/gi, "").trim());
    return amount != null && amount > 0 && amount < 0.25;
  })) return true;
  return functionCallsNamed(val, ["invert"]).some((inner) => {
    const amount = filterAmount((splitArgs(inner)[0] ?? inner).replace(/!important/gi, "").trim());
    return amount != null && amount >= 0.9;
  });
}

/** rotate(78deg), rotateZ(80deg), and rotate3d(0, 0, 1, 90deg) on the page box leave a blank sheet or a speck that is not a sentence. rotate(75deg) and rotate(77deg) still read. The same turn written as the rotate property is the same blank. A quarter turn of the sheet or the frame still paints. */
function pageBodyTurnHides(val: string, hidden: Set<string>): boolean {
  const dead = (deg: number | null) => {
    if (deg == null) return false;
    const m = ((deg % 180) + 180) % 180;
    return Math.abs(m - 90) <= 12;
  };
  for (const call of namedFunctionCalls(val, ["rotate3d", "rotatez", "rotate"])) {
    if (call.name === "rotate3d") {
      if (dead(zAxisAngle(splitArgs(call.inner), hidden))) return true;
      continue;
    }
    if (splitArgs(call.inner).length > 1) continue;
    if (dead(angleDegrees(call.inner, hidden))) return true;
  }
  const parts = splitTopWords(val.replace(/!important/gi, "")).filter(Boolean);
  if (parts.length === 1) return dead(angleDegrees(parts[0] ?? "", hidden));
  if (parts.length === 2 && (parts[0] ?? "").toLowerCase() === "z") return dead(angleDegrees(parts[1] ?? "", hidden));
  if (parts.length === 4) return dead(zAxisAngle(parts, hidden));
  return false;
}

/** mask-size: 0 0 paints nothing. A 20px window still reads. */
function maskSizeBlank(val: string): boolean {
  const raw = val.replace(/!important/gi, "").trim();
  if (!raw || /^(?:auto|cover|contain)$/i.test(raw)) return false;
  const tokens = splitTopWords(raw).filter((token) => !/^(?:auto|cover|contain)$/i.test(token));
  if (!tokens.length) return false;
  return tokens.some((token) => {
    if (hidesAsZero(token)) return true;
    const px = lengthDeskPx(token) ?? viewportDeskPx(token);
    return px != null && Math.abs(px) < 1;
  });
}

/** The box around the open line. A width of 200px still shows the line. A width under 12px does not. opacity 0.12 stays. scaleY(0.5) stays. zoom 0.2 stays. display:none does not. A clip that blanks the line does not. contain:strict does not. all:initial does not. font-size-adjust under 0.03 does not. 0.03 still reads. */
function editorBoxDeclDrops(part: string, hidden: Set<string>, anims: Set<string>, ink: boolean, pageBody = false): boolean {
  const piece = pieceProp(part);
  if (!piece) return false;
  const prop = piece.prop;
  if (prop === "pointer-events" || INLINE_SLIVER.has(prop) || prop === "min-width" || prop === "min-inline-size") return false;
  if (prop === "clip") return legacyClipHides(piece.val);
  if (ink && prop === "overflow-clip-margin") return overflowClipMarginHides(piece.val);
  if (prop === "display") return valueCanHide(piece.val, hidden, (raw) => /\bnone\b/i.test(raw.replace(/!important/gi, "")));
  if ((hidden as HideVars).gridRowClip && (prop === "grid-template-rows" || prop === "grid-template") && firstRowZero(piece.val)) return true;
  if (prop === "clip-path" || prop === "-webkit-clip-path") {
    const prev = activeBoxWindow;
    activeBoxWindow = true;
    try {
      return clipHides(piece.val, hidden);
    } finally {
      activeBoxWindow = prev;
    }
  }
  if (prop === "-webkit-text-security" || prop === "text-security") {
    return valueCanHide(piece.val, hidden, (raw) => /^(?:disc|circle|square)$/i.test(raw.replace(/!important/gi, "").trim()));
  }
  if (prop === "all") return valueCanHide(piece.val, hidden, (raw) => /^initial$/i.test(raw.replace(/!important/gi, "").trim()));
  if (prop === "contain") {
    const words = piece.val.toLowerCase().replace(/!important/gi, "").split(/[\s,]+/).filter(Boolean);
    return words.includes("strict") || (words.includes("size") && words.includes("paint"));
  }
  if (prop === "font-size-adjust") return valueCanHide(piece.val, hidden, boxAspectBlank);
  if (prop === "-webkit-text-stroke" || prop === "text-stroke") return sheetStrokeHides(piece.val);
  if (prop === "text-decoration") return sheetStrikeHides(piece.val);
  if (declarationUsesHidingAnim(part, anims)) return true;
  if (prop === "-webkit-text-fill-color" || prop === "text-fill-color") {
    return valueCanHide(piece.val, hidden, (raw) => {
      const plain = raw.replace(/!important/gi, "").trim();
      if (pluginSheetInk && /^(?:currentcolor|inherit)$/i.test(plain)) return true;
      return editorSurfaceColorHides(raw);
    });
  }
  if (prop === "color") {
    return ink && valueCanHide(piece.val, hidden, (raw) => {
      const plain = raw.replace(/!important/gi, "").trim();
      if (pluginSheetInk && /^(?:currentcolor|inherit)$/i.test(plain)) return true;
      return editorSurfaceColorHides(raw);
    });
  }
  if (prop === "font-size") return ink && valueCanHide(piece.val, hidden, (raw) => faceResolvesTiny(raw) || hidesAsZero(raw));
  if (prop === "font") return ink && withOpenLine(() => valueCanHide(piece.val, hidden, fontShorthandHides));
  if (prop === "letter-spacing") return valueCanHide(piece.val, hidden, (raw) => spacingHides(raw, hidden, 3.1, 0.3));
  if (prop === "word-spacing") return valueCanHide(piece.val, hidden, (raw) => spacingHides(raw, hidden, 20) || boxWordStack(raw));
  if (prop === "text-indent") {
    return valueCanHide(piece.val, hidden, (raw) => {
      const token = (splitTopWords(raw.replace(/!important/gi, "")).find(Boolean) ?? "").trim();
      const face = writingFacePx(token);
      if (face != null && face <= -90) return true;
      const px = boxLengthPx(token);
      return px != null && px <= -90;
    });
  }
  if (prop === "opacity") {
    return valueCanHide(piece.val, hidden, (raw) => {
      const n = filterAmount(raw.replace(/!important/gi, "").trim());
      return n != null && n >= 0 && n < 0.1;
    });
  }
  if (prop === "visibility") return valueCanHide(piece.val, hidden, (raw) => /\b(?:hidden|collapse)\b/i.test(raw));
  if (prop === "content-visibility") return valueCanHide(piece.val, hidden, (raw) => /\bhidden\b/i.test(raw));
  if (prop === "filter" || prop === "-webkit-filter") return boxFilterHides(piece.val) || boxFilterExtra(piece.val, hidden, ink) || (pageBody && pageBodyFilterHides(piece.val));
  if (prop === "zoom") {
    return splitScaleParts(piece.val.replace(/!important/gi, "")).some((arg) => valueCanHide(arg, hidden, (raw) => {
      const n = scaleNumber(raw);
      return n != null && Math.abs(n) < 0.2;
    }));
  }
  if (prop === "scale") {
    const parts = splitScaleParts(piece.val.replace(/!important/gi, ""));
    if (parts.some((arg) => valueCanHide(arg, hidden, (raw) => {
      const n = scaleNumber(raw);
      return n != null && Math.abs(n) < 0.2;
    }))) return true;
    const yToken = parts.length > 1 ? parts[1] : parts[0];
    return Boolean(yToken && valueCanHide(yToken, hidden, (raw) => {
      const n = scaleNumber(raw);
      return n != null && Math.abs(n) >= 1.11;
    }));
  }
  if (prop === "transform" || prop === "-webkit-transform") {
    if (pageBody && pageBodyTurnHides(piece.val, hidden)) return true;
    if ((pageBody || ink) && transformTallShift(piece.val)) return true;
    if (namedFunctionCalls(piece.val, ["translatex", "translate", "translate3d"]).some((call) => boxPercentLeft((splitArgs(call.inner)[0] ?? "").trim()))) return true;
    if (matrixSquashesLine(piece.val, hidden)) return true;
    return boxTransformHides(piece.val, hidden) || boxAxisHides(piece.val, hidden, ink) || matrixFlattens(piece.val, hidden) || (ink && withOpenLine(() => transformAxisHides(piece.val, hidden)));
  }
  if (prop === "rotate") {
    if (pageBody && pageBodyTurnHides(piece.val, hidden)) return true;
    return boxAxisHides(piece.val, hidden, ink) || (ink && withOpenLine(() => rotatePropertyHides(piece.val, hidden)));
  }
  if (prop === "translate") {
    const args = splitTopWords(piece.val.replace(/!important/gi, ""));
    if ((pageBody || ink) && args[1] && tallBoxPercentHides(args[1])) return true;
    return Boolean((args[0] && (boxShiftInline(args[0]) || boxXPast(args[0]) || boxPercentLeft(args[0]))) || (args[1] && boxShiftOff(args[1])));
  }
  if (prop === "top" || prop === "inset-block-start") {
    const token = splitTopWords(piece.val.replace(/!important/gi, "")).find(Boolean) ?? "";
    return boxWalkOff(token) || boxShiftOff(token) || boxPercentOff(token);
  }
  if (prop === "inset" || prop === "inset-block") {
    const token = splitTopWords(piece.val.replace(/!important/gi, "")).find(Boolean) ?? "";
    return boxWalkOff(token) || boxShiftOff(token) || boxPercentOff(token);
  }
  if (prop === "padding-top" || prop === "padding-block-start") {
    const token = splitTopWords(piece.val.replace(/!important/gi, "")).find(Boolean) ?? "";
    return boxWalkOff(token) || boxPercentOff(token);
  }
  if (prop === "margin-top" || prop === "margin-block-start") {
    const token = splitTopWords(piece.val.replace(/!important/gi, "")).find(Boolean) ?? "";
    const px = boxLengthPx(token);
    return boxWalkOff(token) || boxPercentOff(token) || (px != null && px <= -56);
  }
  if (prop === "bottom" || prop === "inset-block-end") {
    const token = splitTopWords(piece.val.replace(/!important/gi, "")).find(Boolean) ?? "";
    const pct = percentNumber(token);
    if (pct != null && pct >= 100) return true;
  }
  if (prop === "right" || prop === "inset-inline-end") {
    const token = splitTopWords(piece.val.replace(/!important/gi, "")).find(Boolean) ?? "";
    const px = boxLengthPx(token);
    return boxShiftInline(token) || (px != null && px >= 360);
  }
  if (prop === "left" || prop === "inset-inline-start" || prop === "margin-left" || prop === "margin-inline-start" || prop === "padding-left" || prop === "padding-inline-start") {
    const token = splitTopWords(piece.val.replace(/!important/gi, "")).find(Boolean) ?? "";
    const px = boxLengthPx(token);
    if (prop === "margin-left" || prop === "margin-inline-start") return boxShiftInline(token) || boxPercentLeft(token) || (px != null && px >= 780);
    if (prop === "padding-left" || prop === "padding-inline-start") return (px != null && px >= (ink ? 800 : 816));
    return boxShiftInline(token) || boxPercentLeft(token);
  }
  if (prop === "margin-inline" || prop === "inset-inline") {
    const start = boxTokens(piece.val)[0] ?? "";
    const px = boxLengthPx(start);
    if (prop === "margin-inline") return boxPercentLeft(start) || boxShiftInline(start) || (px != null && px >= 780);
    return boxPercentLeft(start) || boxShiftInline(start);
  }
  if (prop === "padding" || prop === "padding-block") {
    return boxTokens(piece.val).slice(0, 1).some((token) => boxWalkOff(token) || boxPercentOff(token));
  }
  if (prop === "margin" || prop === "margin-block") {
    const parts = boxTokens(piece.val);
    const topOff = parts.slice(0, 1).some((token) => {
      const px = boxLengthPx(token);
      return boxWalkOff(token) || boxPercentOff(token) || (px != null && px <= -56);
    });
    if (topOff) return true;
    if (prop !== "margin") return false;
    const left = parts.length >= 4 ? (parts[3] ?? "") : parts.length === 1 ? (parts[0] ?? "") : (parts[1] ?? "");
    const px = boxLengthPx(left);
    return boxPercentLeft(left) || boxShiftInline(left) || (px != null && px >= 780);
  }
  if (prop === "mix-blend-mode") {
    const plain = (raw: string) => raw.replace(/!important/gi, "").trim();
    if (ink && valueCanHide(piece.val, hidden, (raw) => /^(?:darken|color|hue|saturation|multiply)$/i.test(plain(raw)))) return true;
    return valueCanHide(piece.val, hidden, (raw) => /^(?:multiply|darken|hue|color|saturation)$/i.test(plain(raw)));
  }
  if (prop === "mask" || prop === "mask-image" || prop === "-webkit-mask" || prop === "-webkit-mask-image") {
    const prev = activeBoxWindow;
    activeBoxWindow = true;
    try {
      return maskHides(piece.val, hidden) || boxMaskBand(piece.val);
    } finally {
      activeBoxWindow = prev;
    }
  }
  if (prop === "mask-size" || prop === "-webkit-mask-size") return maskSizeBlank(piece.val);
  if (prop === "z-index") {
    const n = Number(piece.val.replace(/!important/gi, "").trim());
    return Number.isFinite(n) && n < 0;
  }
  if (prop === "offset-path") return piece.val.replace(/!important/gi, "").trim().toLowerCase() !== "none";
  if (prop === "offset") {
    const tight = piece.val.replace(/!important/gi, "").trim().toLowerCase();
    if (tight === "none" || tight === "auto") return false;
    return /\b(?:path|ray|url|shape|border-box|content-box|padding-box|fill-box|stroke-box|view-box|margin-box)\b/.test(tight);
  }
  return false;
}

function selectorOpensLine(selector: string): boolean {
  if (!selector || selector.includes("::")) return false;
  const plain = selector.replace(/:not\((?:[^()]|\([^()]*\))*\)/gi, " ");
  return splitCombinators(plain.replace(/\s+/g, " ")).some((step) => compoundHasEditorClass(step.compound));
}

function lineNowrapKey(selector: string): string {
  return selector.replace(/\s+/g, " ").trim().toLowerCase();
}

function lineSelectorIsNowrap(selector: string | null): boolean {
  if (!selector) return false;
  return splitSelectorList(selector).some((part) => editorLineNowrap.has(lineNowrapKey(part)));
}

/** ::first-line on the open page paints the sentence. A sheet colour or a clear colour there is a blank line. A red first line still reads. #1c1917 still reads. canvas on the first line does not take the ink, and stays. .note stays. */
function editorFirstLineSelector(selector: string | null): boolean {
  if (!selector) return false;
  return splitSelectorList(selector).some((part) => {
    const base = firstLineSelector(part);
    if (base == null) return false;
    return editorBoxSelector(base) || editorInkSelector(base) || editorLineSelector(base);
  });
}

function declFirstLineSheetColor(part: string): boolean {
  const piece = pieceProp(part);
  if (!piece || piece.prop !== "color") return false;
  const plain = piece.val.replace(/!important/gi, "").trim();
  return pieceIsClearColor(plain) || colorSitsOnSheet(plain);
}

function scrubEditorBody(body: string, paints: boolean, hidden: Set<string>, line = false, fromBox = false, box = false, ink = false, anims: Set<string> = new Set(), parentSel: string | null = null, selfSel: string | null = null, ctx = ""): string {
  const chunks = partitionCssBody(body);
  const decls = chunks.filter((chunk): chunk is { kind: "decl"; text: string } => chunk.kind === "decl").map((chunk) => chunk.text);
  const lineNowrap = line && (decls.some((part) => declNowrap(part)) || lineSelectorIsNowrap(selfSel));
  const lineDecls = lineNowrap ? decls.filter((part) => !declIndentClears(part)) : decls;
  const keptLine = line && lineDecls.length ? withOpenLine(() => scrubHideBody(lineDecls.join(";"), hidden, anims, [], { body: false, whole: false })) : "";
  const firstLineInk = editorFirstLineSelector(selfSel);
  const backPair = decls.some((part) => isBackHidden(part)) && decls.some((part) => isBackTurn(part, hidden));
  const clipSize = box && (editorPageClips(selfSel) || decls.some((part) => declOverflowClips(part)));
  const inlineClip = box && decls.some((part) => declOverflowClipsInline(part));
  const writingClip = box && ink && decls.some((part) => declOverflowClips(part));
  const writingInline = box && ink && decls.some((part) => declOverflowClipsInline(part));
  const union = box ? editorUnionFlags(ctx, selfSel) : { inlineClip: false, blockClip: false, inkClip: false };
  const sheetShort = box && selectorIsSheet(selfSel) && sheetMinCollapsed(decls);
  const sheetBox = box && selectorIsSheet(selfSel);
  const bodyShort = box && selectorIsBody(selfSel);
  const frameShort = box && selectorIsFrame(selfSel);
  const coverWash = ink || bodyShort || sheetBox ? coverWashDrops(decls) : () => false;
  const tinyMask = box && maskWindowDecls(decls);
  const nowrapLine = box && (decls.some((part) => declNowrap(part)) || editorNowrap);
  const sheetStrokeRule = box && (ruleHasSheetStroke(decls) || (editorStrokeSheet && editorStrokePx >= 2));
  const flexGone = box && /\.flex-1\b/i.test(selfSel ?? "") && flexColumnCollapses(decls);
  const strikeAcross = editorStrikeBySel.get(strikeKey(selfSel ?? ""));
  const sheetStrikeRule = box && (ruleHasSheetStrike(decls) || Boolean(strikeAcross && strikeAcross.on && strikeAcross.sheet && strikeAcross.px >= 17));
  let out = "";
  let emittedLine = false;
  for (const chunk of chunks) {
    if (chunk.kind === "raw") {
      out += chunk.text;
      continue;
    }
    if (chunk.kind === "decl") {
      if (line) {
        if (!emittedLine) {
          emittedLine = true;
          if (keptLine) out += `${keptLine}; `;
        }
        continue;
      }
      if (box && backPair && (isBackHidden(chunk.text) || isBackTurn(chunk.text, hidden))) continue;
      if (clipSize && declBlockGone(chunk.text)) continue;
      if (inlineClip && declInlineGone(chunk.text)) continue;
      if (writingClip && declUnder(chunk.text, 36, false)) continue;
      if (writingInline && declInlineUnder(chunk.text, 12)) continue;
      if (union.inlineClip && declInlineGone(chunk.text)) continue;
      if (union.inlineClip && ink && declInlineUnder(chunk.text, 12)) continue;
      if (union.blockClip && declBlockGone(chunk.text)) continue;
      if (union.inkClip && ink && declUnder(chunk.text, 28, false)) continue;
      if ((writingClip || (union.inkClip && ink)) && declGridRowShort(chunk.text)) continue;
      if (sheetBox && declGridRowShort(chunk.text, 56)) continue;
      if (flexGone && declFlexPart(chunk.text)) continue;
      if (nowrapLine && declIndentClears(chunk.text)) continue;
      if (firstLineInk && declFirstLineSheetColor(chunk.text)) continue;
      if ((inlineClip || writingInline || (union.inlineClip && ink)) && (declPadColumn(chunk.text) || declPadLeftBlank(chunk.text) || declPadInlineStartBlank(chunk.text))) continue;
      if (sheetStrokeRule && declSheetStrokePart(chunk.text)) continue;
      if (sheetStrikeRule && declSheetStrikePart(chunk.text)) continue;
      if (bodyShort && declUnder(chunk.text, 48, false)) continue;
      if (frameShort && declUnder(chunk.text, 48, true)) continue;
      if (sheetShort && declSheetShort(chunk.text)) continue;
      if (coverWash(chunk.text)) continue;
      if (tinyMask) {
        const maskProp = pieceProp(chunk.text);
        if (maskProp && /^(?:-webkit-)?mask(?:-image|-size)?$/.test(maskProp.prop)) continue;
      }
      if (box && editorBoxDeclDrops(chunk.text, hidden, anims, ink, bodyShort)) continue;
      if (!(paints && editorDeclDrops(chunk.text, hidden))) out += `${chunk.text}; `;
      continue;
    }
    const selector = chunk.selector;
    const at = selector.startsWith("@");
    const kind = at ? (/^@(-?[\w-]+)/.exec(selector)?.[1] ?? "").replace(/^-webkit-/, "") : "";
    if (at && (/keyframes/i.test(kind) || /^(?:font-face|page|counter-style|property)$/i.test(kind))) out += `${selector}{${chunk.inner}}`;
    else if (at) {
      const nextParent = /^@scope\b/i.test(selector) ? selector : parentSel;
      out += `${selector}{${scrubEditorBody(chunk.inner, paints, hidden, line, fromBox, box, ink, anims, nextParent, selfSel, `${ctx}>${selector}`)}}`;
    }
    else if (editorCoverSelector(rewriteAmp(selector, parentSel)) && !chunk.inner.includes("{")) {
      let next = chunk.inner;
      if (pseudoCovers(next, hidden) || pseudoInsetCovers(next, hidden) || pseudoBandCovers(next) || pseudoBandCovers(next, 24) || pseudoGlyphCover(next)) next = scrubPseudoCover(next);
      out += `${selector}{${next}}`;
    } else {
      const scoped = rewriteScope(selector, parentSel);
      const resolved = parentSel && scoped.includes("&") ? rewriteAmp(scoped, parentSel) : scoped;
      const opens = selectorOpensLine(resolved);
      const childLine = editorLineSelector(resolved) || (fromBox && bareWritingSelector(resolved));
      const childBox = !childLine && editorBoxSelector(resolved);
      const childInk = editorInkSelector(resolved);
      out += `${selector}{${scrubEditorBody(chunk.inner, paints || editorClassPaints(resolved), hidden, childLine, fromBox || opens, childBox, childInk, anims, resolved, resolved, ctx)}}`;
    }
  }
  return out.replace(/;\s*$/g, "").trim();
}

function partitionCssBody(body: string): Array<{ kind: "decl"; text: string } | { kind: "block"; selector: string; inner: string } | { kind: "raw"; text: string }> {
  const chunks: Array<{ kind: "decl"; text: string } | { kind: "block"; selector: string; inner: string } | { kind: "raw"; text: string }> = [];
  let decl = "";
  let i = 0;
  let quote = "";
  let paren = 0;
  while (i < body.length) {
    const ch = body[i] ?? "";
    const next = body[i + 1] ?? "";
    if (quote) {
      decl += ch;
      if (ch === "\\" && next) {
        decl += next;
        i += 2;
        continue;
      }
      if (ch === quote) quote = "";
      i += 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      decl += ch;
      i += 1;
      continue;
    }
    if (ch === "(") {
      paren += 1;
      decl += ch;
      i += 1;
      continue;
    }
    if (ch === ")" && paren > 0) {
      paren -= 1;
      decl += ch;
      i += 1;
      continue;
    }
    if (ch === "{" && paren === 0) {
      const selector = decl.trim();
      const close = matchingBrace(body, i);
      if (close < 0) {
        chunks.push({ kind: "raw", text: body.slice(i) });
        return chunks;
      }
      chunks.push({ kind: "block", selector, inner: body.slice(i + 1, close) });
      decl = "";
      i = close + 1;
      continue;
    }
    if (ch === ";" && paren === 0) {
      const part = decl.trim();
      if (part) chunks.push({ kind: "decl", text: part });
      decl = "";
      i += 1;
      continue;
    }
    decl += ch;
    i += 1;
  }
  const tail = decl.trim();
  if (tail) chunks.push({ kind: "decl", text: tail });
  return chunks;
}

function scrubEditorFace(css: string, hidden: Set<string>): string {
  return scrubEditorBody(css, false, hidden, false, false, false, false, hidingKeyframeNames(css, hidden));
}

function editorUnionKey(ctx: string, selector: string): string {
  return `${ctx}\n${selector.replace(/\s+/g, " ").trim().toLowerCase()}`;
}

function editorUnionFlags(ctx: string, selector: string | null): { inlineClip: boolean; blockClip: boolean; inkClip: boolean } {
  const flags = { inlineClip: false, blockClip: false, inkClip: false };
  if (!selector) return flags;
  for (const part of splitSelectorList(selector)) {
    const hit = editorBoxUnion.get(editorUnionKey(ctx, part));
    if (!hit) continue;
    flags.inlineClip = flags.inlineClip || hit.inlineClip;
    flags.blockClip = flags.blockClip || hit.blockClip;
    flags.inkClip = flags.inkClip || hit.inkClip;
  }
  return flags;
}

/** A clip, a nowrap, or a sheet stroke split across two rules for the same box is still that hide. */
function collectEditorBoxUnions(css: string) {
  editorNowrap = false;
  editorLineNowrap.clear();
  editorStrokePx = 0;
  editorStrokeSheet = false;
  editorStrikeBySel.clear();
  editorBoxUnion.clear();
  const walk = (body: string, ctx: string) => {
    let i = 0;
    let quote = "";
    while (i < body.length) {
      const ch = body[i] ?? "";
      const next = body[i + 1] ?? "";
      if (quote) {
        if (ch === "\\" && next) {
          i += 2;
          continue;
        }
        if (ch === quote) quote = "";
        i += 1;
        continue;
      }
      if (ch === '"' || ch === "'") {
        quote = ch;
        i += 1;
        continue;
      }
      if (ch === "@") {
        const open = body.indexOf("{", i);
        const semi = body.indexOf(";", i);
        if (semi >= 0 && (open < 0 || semi < open)) {
          i = semi + 1;
          continue;
        }
        if (open < 0) break;
        const close = matchingBrace(body, open);
        if (close < 0) break;
        walk(body.slice(open + 1, close), `${ctx}>${body.slice(i, open).trim()}`);
        i = close + 1;
        continue;
      }
      const open = body.indexOf("{", i);
      if (open < 0) break;
      const close = matchingBrace(body, open);
      if (close < 0) break;
      const selector = body.slice(i, open).trim();
      const inner = body.slice(open + 1, close);
      if (selector && editorBoxSelector(selector)) {
        const decls = partitionCssBody(inner).flatMap((chunk) => (chunk.kind === "decl" ? [chunk.text] : []));
        if (decls.some((part) => declNowrap(part))) editorNowrap = true;
        for (const part of decls) {
          const piece = pieceProp(part);
          if (!piece) continue;
          if (piece.prop === "-webkit-text-stroke-width" || piece.prop === "text-stroke-width") {
            for (const token of splitTopWords(piece.val.replace(/!important/gi, ""))) {
              const n = strokePaintPx(token);
              if (n != null) editorStrokePx = Math.max(editorStrokePx, n);
            }
          }
          if ((piece.prop === "-webkit-text-stroke-color" || piece.prop === "text-stroke-color") && editorSurfaceColorHides(piece.val)) editorStrokeSheet = true;
        }
        const strike = editorStrikeBySel.get(strikeKey(selector)) ?? { on: false, sheet: false, px: 0 };
        for (const part of decls) {
          const piece = pieceProp(part);
          if (!piece) continue;
          if ((piece.prop === "text-decoration-line" || piece.prop === "text-decoration") && /\bline-through\b/i.test(piece.val)) strike.on = true;
          if (piece.prop === "text-decoration-thickness" || piece.prop === "text-decoration") {
            for (const token of splitTopWords(piece.val.replace(/!important/gi, ""))) {
              const n = strokePaintPx(token);
              if (n != null) strike.px = Math.max(strike.px, n);
            }
          }
          if ((piece.prop === "text-decoration-color" || piece.prop === "text-decoration") && editorSurfaceColorHides(piece.val)) strike.sheet = true;
        }
        if (strike.on || strike.sheet || strike.px > 0) editorStrikeBySel.set(strikeKey(selector), strike);
        const inline = decls.some((part) => declOverflowClipsInline(part));
        const block = decls.some((part) => declOverflowClips(part));
        for (const part of splitSelectorList(selector)) {
          if (!editorBoxSelector(part)) continue;
          const key = editorUnionKey(ctx, part);
          const flags = editorBoxUnion.get(key) ?? { inlineClip: false, blockClip: false, inkClip: false };
          if (inline) flags.inlineClip = true;
          if (block) {
            flags.blockClip = true;
            if (editorInkSelector(part)) flags.inkClip = true;
          }
          editorBoxUnion.set(key, flags);
        }
      }
      if (selector && editorLineSelector(selector)) {
        const lineDecls = partitionCssBody(inner).flatMap((chunk) => (chunk.kind === "decl" ? [chunk.text] : []));
        if (lineDecls.some((part) => declNowrap(part))) {
          for (const part of splitSelectorList(selector)) {
            if (editorLineSelector(part)) editorLineNowrap.add(lineNowrapKey(part));
          }
        }
      }
      if (inner.includes("{")) walk(inner, ctx);
      i = close + 1;
    }
  };
  walk(css, "");
}

/** An ancestor painted the sheet colour. currentcolor on the writing then becomes that sheet. The writing's own colour is not this. */
function collectPluginSheetInk(css: string) {
  pluginSheetInk = false;
  eachCssRule(css, (selector, body) => {
    if (editorInkSelector(selector)) return;
    const ancestor = editorBoxSelector(selector) || /(?:^|[^\w-])(?:body|html)(?![\w-])/i.test(selector);
    if (!ancestor) return;
    for (const part of splitCssDeclarations(body)) {
      const piece = pieceProp(part.trim());
      if (piece?.prop === "color" && editorSurfaceColorHides(piece.val)) pluginSheetInk = true;
    }
  });
}

/** Add-on CSS can restyle the desk. It cannot pull a remote sheet or image, or hide the desk. */
export function sanitizePluginCss(css: string): string {
  const readable = stripCssComments(decodeCssEscapes(stripCssComments(css), false));
  const cleaned = scrubThemeVars(scrubAttrUrls(scrubRemoteImageCalls(scrubPluginCss(readable))));
  bandPositioned = /position\s*:\s*(?:relative|absolute|fixed|sticky)\b/i.test(cleaned);
  schemeLightOpen = collectSchemeLight(cleaned);
  const hidden = collectHideVars(cleaned);
  hidden.perspectives = collectDeskPerspectives(cleaned);
  collectPaintZero(cleaned, hidden);
  collectMaskZero(cleaned, hidden);
  collectDeskSliver(cleaned, hidden);
  collectDeskPaint(cleaned, hidden);
  hidden.containerBlock = sheetContainerZerosBlock(cleaned);
  hidden.containerInline = sheetContainerZerosInline(cleaned);
  hidden.containerInlinePx = sheetContainerPx(cleaned, "inline");
  hidden.containerBlockPx = sheetContainerPx(cleaned, "block");
  hidden.frameClipPx = frameClipHeight(cleaned);
  hidden.boxPerspectives = collectEditorBoxPerspectives(cleaned);
  containerBlockOpen = Boolean(hidden.containerBlock);
  containerInlineOpen = Boolean(hidden.containerInline);
  containerInlinePxOpen = hidden.containerInlinePx ?? null;
  containerBlockPxOpen = hidden.containerBlockPx ?? null;
  const prevDefined = activeDefined;
  activeDefined = hidden.defined;
  collectPluginSheetInk(cleaned);
  (hidden as HideVars).gridRowClip = editorGridCollapses(cleaned);
  try {
    const faced = scrubSplitPairs(scrubDeskHide(scrubTinyFaces(cleaned, hidden), hidden), hidden);
    collectEditorBoxUnions(faced);
    return scrubEditorFace(faced, hidden);
  } finally {
    activeDefined = prevDefined;
  }
}

const GENERIC_FACE = new Set([
  "serif", "sans-serif", "monospace", "cursive", "fantasy", "system-ui", "math", "emoji", "fangsong",
  "ui-serif", "ui-sans-serif", "ui-monospace", "ui-rounded",
]);

/** A generic family in @font-face is not a face the page can load. size-adjust on serif does not shrink the line. A named face does. */
function faceIsGeneric(body: string): boolean {
  let saw = false;
  for (const part of splitCssDeclarations(body)) {
    const piece = pieceProp(part);
    if (!piece || piece.prop !== "font-family") continue;
    const names = splitArgs(piece.val.replace(/!important/gi, ""))
      .map((name) => name.trim().replace(/^["']+|["']+$/g, "").trim().toLowerCase())
      .filter(Boolean);
    if (!names.length) continue;
    saw = true;
    if (names.some((name) => !GENERIC_FACE.has(name))) return false;
  }
  return saw;
}

function scrubTinyFaceBody(body: string, hidden: Set<string>): string {
  const generic = faceIsGeneric(body);
  return splitCssDeclarations(body)
    .map((part) => part.trim())
    .filter((part) => {
      const piece = pieceProp(part);
      if (generic) return true;
      return !piece || piece.prop !== "size-adjust" || !sizeAdjustHides(piece.val, hidden);
    })
    .join("; ");
}

const FONT_SKIP = /^(?:italic|oblique|normal|small-caps|bold|bolder|lighter|ultra-condensed|extra-condensed|condensed|semi-condensed|semi-expanded|expanded|extra-expanded|ultra-expanded)$/i;
const FONT_ABS = /^(?:xx-small|x-small|small|medium|large|x-large|xx-large|xxx-large|larger|smaller)$/i;
const FONT_SYS = /^(?:caption|icon|menu|message-box|small-caption|status-bar)$/i;

/** font: 0px serif is font-size: 0. A real size stays. An oblique angle is not the size. font: 1cqh serif is a blank face when the page is an open size container. font: 180px serif and font: 13cqi serif are the same hides as font-size. */
function fontShorthandHides(raw: string): boolean {
  const value = raw.replace(/!important/gi, "").trim();
  if (!value || FONT_SYS.test(value)) return false;
  for (const word of splitTopWords(value)) {
    const head = (word.split("/")[0] ?? "").trim();
    if (!head || FONT_SKIP.test(head) || /^[1-9]00$/.test(head) || /(?:deg|turn|grad|rad)$/i.test(head)) continue;
    if (FONT_ABS.test(head)) return false;
    if (rootPercentBlank(head) || starFaceBlank(head)) return true;
    if (containerBlockOpen && containerBlockFace(head)) return true;
    if (containerInlineOpen && containerInlineZeroFace(head)) return true;
    if (fontFaceHuge(head)) return true;
    if ((writingGlyph() || activeInk) && containerInlineFace(head)) return true;
    if (cqFaceTooSmall(head, containerInlinePxOpen, "inline") || cqFaceTooSmall(head, containerBlockPxOpen, "block")) return true;
    if (writingGlyph() && faceResolvesTiny(head)) return true;
    return hidesAsZero(head) || fontFaceTiny(head);
  }
  return false;
}

/** A zero size-adjust blanks a named face. A generic serif face does not. The family stays. The shrink does not. */
function scrubTinyFaces(css: string, hidden: Set<string>): string {
  let out = "";
  let i = 0;
  let quote = "";
  while (i < css.length) {
    const ch = css[i] ?? "";
    const next = css[i + 1] ?? "";
    if (quote) {
      out += ch;
      if (ch === "\\" && next) {
        out += next;
        i += 2;
        continue;
      }
      if (ch === quote) quote = "";
      i += 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      out += ch;
      i += 1;
      continue;
    }
    if (ch === "@" && /^@font-face(?![A-Za-z0-9_-])/i.test(css.slice(i))) {
      const open = css.indexOf("{", i);
      if (open < 0) {
        out += css.slice(i);
        break;
      }
      const close = matchingBrace(css, open);
      if (close < 0) {
        out += css.slice(i);
        break;
      }
      out += css.slice(i, open + 1);
      out += scrubTinyFaceBody(css.slice(open + 1, close), hidden);
      out += "}";
      i = close + 1;
      continue;
    }
    out += ch;
    i += 1;
  }
  return out;
}
