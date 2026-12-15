import { describe, it, expect } from "vitest";
import { textToHtml, titleFromFilename, convertToHtml } from "./import";

describe("import converter", () => {
  it("splits text into paragraphs and escapes HTML", () => {
    const html = textToHtml("Hello <b>x</b>\n\nSecond para");
    expect(html).toContain("&lt;b&gt;");
    expect(html.match(/<p>/g)?.length).toBe(2);
  });

  it("converts markdown headings", async () => {
    const { html } = await convertToHtml("notes.md", Buffer.from("# Title\n\nbody"));
    expect(html).toContain("<h1");
  });

  it("derives the title from the filename", () => {
    expect(titleFromFilename("My Report.final.docx")).toBe("My Report.final");
  });

  it("rejects unsupported file types", async () => {
    await expect(convertToHtml("a.pdf", Buffer.from("x"))).rejects.toThrow("Unsupported");
  });
});