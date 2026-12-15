import { describe, it, expect } from "vitest";
import { getAccess, canEdit, canShare, canView } from "./access";

const doc = {
  ownerId: "alice",
  shares: [
    { userId: "bob", role: "editor" },
    { userId: "carol", role: "viewer" },
  ],
};

describe("getAccess", () => {
  it("owner gets owner", () => expect(getAccess("alice", doc)).toBe("owner"));
  it("editor share", () => expect(getAccess("bob", doc)).toBe("editor"));
  it("viewer share", () => expect(getAccess("carol", doc)).toBe("viewer"));
  it("stranger gets none", () => expect(getAccess("dave", doc)).toBe("none"));
});

describe("permissions", () => {
  it("viewer cannot edit or share", () => {
    expect(canEdit("viewer")).toBe(false);
    expect(canShare("viewer")).toBe(false);
  });
  it("editor can edit but not share", () => {
    expect(canEdit("editor")).toBe(true);
    expect(canShare("editor")).toBe(false);
  });
  it("none cannot view", () => expect(canView("none")).toBe(false));
});