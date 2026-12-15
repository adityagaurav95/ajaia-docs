import mammoth from "mammoth";
import { marked } from "marked";

export const MAX_BYTES = 2 * 1024 * 1024;

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function textToHtml(text: string): string {
  return text
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

export function titleFromFilename(name: string): string {
  return name.replace(/\.[^.]+$/, "").trim() || "Imported document";
}

export async function convertToHtml(filename: string, buffer: Buffer) {
  const lower = filename.toLowerCase();
  const title = titleFromFilename(filename);

  if (lower.endsWith(".txt")) {
    return { title, html: textToHtml(buffer.toString("utf-8")) };
  }
  if (lower.endsWith(".md")) {
    return { title, html: marked.parse(buffer.toString("utf-8"), { async: false }) as string };
  }
  if (lower.endsWith(".docx")) {
    const result = await mammoth.convertToHtml({ buffer });
    return { title, html: result.value };
  }
  throw new Error("Unsupported file type. Use .txt, .md or .docx");
}