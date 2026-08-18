import { describe, it, expect, vi } from "vitest";
import type { SessionUser } from "@/lib/auth";
import type { ChildRecord, ChildRepository } from "@/lib/access/child-repository";

// child-access.ts imports the real (Prisma-backed) repository for its
// default parameter. Stub out @/lib/db so importing that chain never tries
// to open a real database connection in this unit test.
vi.mock("@/lib/db", () => ({ prisma: {} }));

const { canViewChild, getChildForViewer, listChildrenForViewer, getOwnChildForParent } =
  await import("@/lib/access/child-access");
const { NotFoundError } = await import("@/lib/access/errors");

function makeChild(overrides: Partial<ChildRecord> = {}): ChildRecord {
  return {
    id: "child-1",
    name: "Emma Jones",
    dateOfBirth: new Date("2020-01-01"),
    healthNote: "Peanut allergy",
    centerId: "center-a",
    parentId: "parent-1",
    ...overrides,
  };
}

function makeRepo(children: ChildRecord[]): ChildRepository {
  return {
    findById: async (id) => children.find((c) => c.id === id) ?? null,
    findByCenterId: async (centerId) => children.filter((c) => c.centerId === centerId),
    findByParentId: async (parentId) => children.find((c) => c.parentId === parentId) ?? null,
  };
}

describe("canViewChild", () => {
  it("allows a parent to view their own child", () => {
    const child = makeChild({ parentId: "parent-1" });
    const viewer: SessionUser = { id: "parent-1", role: "parent", centerId: null };
    expect(canViewChild(viewer, child)).toBe(true);
  });

  it("denies a parent viewing a different parent's child", () => {
    const child = makeChild({ parentId: "parent-2" });
    const viewer: SessionUser = { id: "parent-1", role: "parent", centerId: null };
    expect(canViewChild(viewer, child)).toBe(false);
  });

  it("allows a center manager to view a child in their own center", () => {
    const child = makeChild({ centerId: "center-a" });
    const viewer: SessionUser = { id: "manager-1", role: "center_manager", centerId: "center-a" };
    expect(canViewChild(viewer, child)).toBe(true);
  });

  it("denies a center manager viewing a child from another center", () => {
    const child = makeChild({ centerId: "center-b" });
    const viewer: SessionUser = { id: "manager-1", role: "center_manager", centerId: "center-a" };
    expect(canViewChild(viewer, child)).toBe(false);
  });
});

describe("getChildForViewer", () => {
  const centerAChild = makeChild({ id: "child-a1", centerId: "center-a", parentId: "parent-a1" });
  const centerBChild = makeChild({ id: "child-b1", centerId: "center-b", parentId: "parent-b1" });
  const repo = makeRepo([centerAChild, centerBChild]);

  it("returns the child when the parent owns it", async () => {
    const viewer: SessionUser = { id: "parent-a1", role: "parent", centerId: null };
    await expect(getChildForViewer("child-a1", viewer, repo)).resolves.toEqual(centerAChild);
  });

  it("throws NotFoundError when a parent requests a child that is not theirs, even though it exists", async () => {
    const viewer: SessionUser = { id: "parent-a1", role: "parent", centerId: null };
    await expect(getChildForViewer("child-b1", viewer, repo)).rejects.toBeInstanceOf(NotFoundError);
  });

  it("throws NotFoundError when a center manager requests a child from another center", async () => {
    const viewer: SessionUser = { id: "manager-b", role: "center_manager", centerId: "center-b" };
    await expect(getChildForViewer("child-a1", viewer, repo)).rejects.toBeInstanceOf(NotFoundError);
  });

  it("throws NotFoundError for an id that does not exist at all", async () => {
    const viewer: SessionUser = { id: "parent-a1", role: "parent", centerId: null };
    await expect(getChildForViewer("does-not-exist", viewer, repo)).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });
});

describe("listChildrenForViewer", () => {
  it("scopes a center manager's list to only their center", async () => {
    const centerAChild = makeChild({ id: "child-a1", centerId: "center-a" });
    const centerBChild = makeChild({ id: "child-b1", centerId: "center-b" });
    const repo = makeRepo([centerAChild, centerBChild]);
    const viewer: SessionUser = { id: "manager-a", role: "center_manager", centerId: "center-a" };

    await expect(listChildrenForViewer(viewer, repo)).resolves.toEqual([centerAChild]);
  });

  it("never returns a roster for a parent", async () => {
    const repo = makeRepo([makeChild()]);
    const viewer: SessionUser = { id: "parent-1", role: "parent", centerId: null };
    await expect(listChildrenForViewer(viewer, repo)).resolves.toEqual([]);
  });
});

describe("getOwnChildForParent", () => {
  it("returns null when the parent has no linked child", async () => {
    const repo = makeRepo([]);
    const viewer: SessionUser = { id: "parent-x", role: "parent", centerId: null };
    await expect(getOwnChildForParent(viewer, repo)).resolves.toBeNull();
  });
});
