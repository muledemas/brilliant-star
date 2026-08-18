import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import type { SessionUser } from "@/lib/auth";
import type { ChildRecord } from "@/lib/access/child-repository";

// This test exercises the real GET handler used by the app. Only the
// session lookup and the DB-backed repository are mocked; the authorization
// decision in getChildForViewer runs for real, so a pass here demonstrates
// the actual HTTP endpoint denies cross-account access, not just the helper
// function in isolation.

const mockGetSessionUser = vi.fn<() => Promise<SessionUser | null>>();
vi.mock("@/lib/session", () => ({
  getSessionUser: () => mockGetSessionUser(),
}));

const centerAChild: ChildRecord = {
  id: "child-a1",
  name: "Emma Jones",
  dateOfBirth: new Date("2020-01-01"),
  healthNote: "Peanut allergy",
  centerId: "center-a",
  parentId: "parent-a1",
};

const centerBChild: ChildRecord = {
  id: "child-b1",
  name: "Mai Nguyen",
  dateOfBirth: new Date("2021-01-01"),
  healthNote: "Lactose intolerant",
  centerId: "center-b",
  parentId: "parent-b1",
};

vi.mock("@/lib/access/child-repository", () => ({
  prismaChildRepository: {
    findById: vi.fn(async (id: string) =>
      [centerAChild, centerBChild].find((child) => child.id === id) ?? null,
    ),
    findByCenterId: vi.fn(async () => []),
    findByParentId: vi.fn(async () => null),
  },
}));

const { GET } = await import("@/app/api/children/[id]/route");

function requestFor(id: string) {
  const request = new NextRequest(`http://localhost/api/children/${id}`);
  return GET(request, { params: Promise.resolve({ id }) });
}

beforeEach(() => {
  mockGetSessionUser.mockReset();
});

describe("GET /api/children/[id]", () => {
  it("returns 401 when there is no session", async () => {
    mockGetSessionUser.mockResolvedValue(null);

    const response = await requestFor("child-a1");

    expect(response.status).toBe(401);
  });

  it("returns the child to the parent who owns it", async () => {
    mockGetSessionUser.mockResolvedValue({ id: "parent-a1", role: "parent", centerId: null });

    const response = await requestFor("child-a1");
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.child.id).toBe("child-a1");
  });

  it("denies a parent trying to load another parent's child by id, even though it exists", async () => {
    mockGetSessionUser.mockResolvedValue({ id: "parent-a1", role: "parent", centerId: null });

    const response = await requestFor("child-b1");
    const body = await response.json();

    expect(response.status).toBe(404);
    expect(body.child).toBeUndefined();
  });

  it("denies a center manager from Center A loading a child from Center B", async () => {
    mockGetSessionUser.mockResolvedValue({
      id: "manager-a",
      role: "center_manager",
      centerId: "center-a",
    });

    const response = await requestFor("child-b1");

    expect(response.status).toBe(404);
  });
});
