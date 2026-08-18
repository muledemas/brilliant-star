import { headers } from "next/headers";
import { auth, type AppRole, type SessionUser } from "@/lib/auth";
import { UnauthenticatedError } from "@/lib/access/errors";

type InferredSession = typeof auth.$Infer.Session;

function toSessionUser(user: InferredSession["user"]): SessionUser {
  return {
    id: user.id,
    role: user.role as AppRole,
    centerId: user.centerId ?? null,
  };
}

/** Reads the current request's session from Better Auth. Null if signed out. */
export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  return toSessionUser(session.user);
}

/** Same as getSessionUser, but throws for callers that require a signed-in user. */
export async function requireSessionUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) {
    throw new UnauthenticatedError();
  }
  return user;
}
