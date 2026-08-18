import type { SessionUser } from "@/lib/auth";
import { NotFoundError } from "@/lib/access/errors";
import {
  prismaChildRepository,
  type ChildRecord,
  type ChildRepository,
} from "@/lib/access/child-repository";

/**
 * The single source of truth for "may this signed-in user see this child".
 * Every code path that returns child data (page or API route) must go
 * through this function rather than querying Prisma directly, so the rule
 * can't be accidentally skipped in one place.
 */
export function canViewChild(viewer: SessionUser, child: ChildRecord): boolean {
  if (viewer.role === "parent") {
    return child.parentId === viewer.id;
  }
  if (viewer.role === "center_manager") {
    return viewer.centerId !== null && child.centerId === viewer.centerId;
  }
  return false;
}

/**
 * Fetches a child by id, scoped to what `viewer` is allowed to see.
 * Children the viewer isn't allowed to see are treated identically to
 * children that don't exist (404, not 403) so an attacker probing ids
 * can't use the response to learn which ids are valid.
 */
export async function getChildForViewer(
  childId: string,
  viewer: SessionUser,
  repository: ChildRepository = prismaChildRepository,
): Promise<ChildRecord> {
  const child = await repository.findById(childId);
  if (!child || !canViewChild(viewer, child)) {
    throw new NotFoundError("Child not found");
  }
  return child;
}

/**
 * Fetches the set of children `viewer` is allowed to list.
 * Parents get at most their own child; center managers get their center's
 * roster. There is no "list everyone" path for any role.
 */
export async function listChildrenForViewer(
  viewer: SessionUser,
  repository: ChildRepository = prismaChildRepository,
): Promise<ChildRecord[]> {
  if (viewer.role === "center_manager") {
    if (!viewer.centerId) return [];
    return repository.findByCenterId(viewer.centerId);
  }
  return [];
}

/** The parent's own child, or null if none is linked yet. */
export function getOwnChildForParent(
  viewer: SessionUser,
  repository: ChildRepository = prismaChildRepository,
): Promise<ChildRecord | null> {
  return repository.findByParentId(viewer.id);
}
