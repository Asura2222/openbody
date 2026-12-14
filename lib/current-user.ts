import { currentUser } from "@clerk/nextjs/server";

import { OWNER_USER_ID, resolveUserIdForClerk } from "./user-tokens";

/**
 * Resolves the signed-in Clerk user to the id used by Convex. The owner keeps
 * the existing single-user data; every new account gets its own namespace.
 */
export async function getCurrentUserId(): Promise<string | null> {
  if (
    process.env.NODE_ENV !== "production" &&
    process.env.OPENBODY_DEV_UNLOCK === "1"
  ) {
    return OWNER_USER_ID;
  }
  try {
    const user = await currentUser();
    if (!user) return null;
    return resolveUserIdForClerk(user);
  } catch {
    return null;
  }
}
