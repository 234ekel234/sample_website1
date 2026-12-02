import { describe, it, expect, vi, beforeEach } from "vitest";
import { parsePhotoRows } from "@/lib/photo-sheet";

/** Image URL | Caption | Date | Published */
const row = (
  image: string,
  caption = "Cadets at Fort del Pilar",
  date = "2026-01-01",
  published = "Yes"
) => [image, caption, date, published];

const DRIVE = "https://drive.google.com/file/d/ABC123/view?usp=sharing";

beforeEach(() => {
  vi.restoreAllMocks();
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

describe("parsePhotoRows", () => {
  it("names the calling tab in the warning, so staff know which sheet to fix", () => {
    // The whole reason the label is a parameter rather than a constant: with
    // two tabs sharing one parser, "[photo-sheet] Row 2 ..." would send someone
    // to the wrong sheet.
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    parsePhotoRows([row("", "no image")], "gallery");
    expect(warn.mock.calls[0][0]).toContain("[gallery]");
  });

  it("keeps several frames of one occasion, which /gallery relies on", () => {
    // AtWork.tsx admits each occasion once; this page deliberately does not.
    // Nothing in the parser may collapse rows that share a caption or a date.
    const out = parsePhotoRows(
      [
        row(DRIVE, "The Board's annual visit", "2025-11-14"),
        row("https://drive.google.com/file/d/DEF456/view", "The Board's annual visit", "2025-11-14"),
      ],
      "gallery"
    );
    expect(out).toHaveLength(2);
  });

  it("refuses a published row with no caption, because the caption is the alt text", () => {
    const out = parsePhotoRows([row(DRIVE, ""), row(DRIVE, "fine")], "gallery");
    expect(out.map((p) => p.caption)).toEqual(["fine"]);
  });

  it("refuses a link on a host next/image cannot load", () => {
    // next/image throws during server render on an unlisted host, which takes
    // the whole page down rather than dropping one photograph.
    const out = parsePhotoRows(
      [row("https://facebook.com/photo/123"), row(DRIVE, "kept")],
      "gallery"
    );
    expect(out.map((p) => p.caption)).toEqual(["kept"]);
  });

  it("orders newest first and sinks undated photographs", () => {
    // Most gallery frames are undated on purpose — EXIF is stripped from every
    // file PMAFI sends, so a date is only used when legible inside the frame.
    // Undated must therefore be the ordinary case, not one that sorts wrongly.
    const out = parsePhotoRows(
      [
        row(DRIVE, "older", "2024-11-15"),
        row(DRIVE, "undated", ""),
        row(DRIVE, "newer", "2025-11-14"),
      ],
      "gallery"
    );
    expect(out.map((p) => p.caption)).toEqual(["newer", "older", "undated"]);
  });

  it("treats a bare file name as a name to look up, not a URL", () => {
    const [photo] = parsePhotoRows([row("drill-team.jpg", "named")], "gallery");
    expect(photo.fileName).toBe("drill-team.jpg");
    expect(photo.image).toBe("");
  });
});
