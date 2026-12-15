import { describe, it, expect } from "vitest";
import { announcementId } from "@/lib/announcement";

// The id is what a dismissal is recorded against, so these rules decide
// whether a visitor sees an announcement again. Getting them wrong is silent:
// either a new announcement never reaches the people who dismissed the last
// one, or an old one keeps coming back for everybody.
describe("announcementId", () => {
  it("is stable for the same text", () => {
    const text = "The Foundation is now on Facebook.";
    expect(announcementId(text)).toBe(announcementId(text));
  });

  it("changes when the wording changes, so a new notice reaches everyone", () => {
    expect(announcementId("The Foundation is now on Facebook.")).not.toBe(
      announcementId("The Foundation is now on Facebook and Instagram.")
    );
  });

  it("ignores surrounding and repeated whitespace", () => {
    // Staff re-indenting a cell, or a stray trailing space, must not re-show a
    // notice everybody has already dismissed.
    expect(announcementId("  Follow us   on Facebook  ")).toBe(
      announcementId("Follow us on Facebook")
    );
  });

  it("is empty for empty text, which is what hides the strip", () => {
    expect(announcementId("")).toBe("");
    expect(announcementId("   ")).toBe("");
  });

  it("is URL-safe, since it is inlined into a script and stored as a key", () => {
    const id = announcementId("Quotes \" and ' and <tags> & ampersands");
    expect(id).toMatch(/^[a-z0-9]+$/);
  });
});
