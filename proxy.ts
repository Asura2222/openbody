import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isPublicRoute = createRouteMatcher([
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/legal(.*)",
  "/about(.*)",
  "/api/mcp(.*)",
  "/api/ingest(.*)",
  "/api/status(.*)",
  "/api/export(.*)",
  "/api/delete(.*)",
]);

export default clerkMiddleware(async (auth, request) => {
  if (isPublicRoute(request)) return;

  // Local visual checks only. Never set this in a deployment.
  if (
    process.env.NODE_ENV !== "production" &&
    process.env.OPENBODY_DEV_UNLOCK === "1"
  ) {
    return;
  }

  const { userId } = await auth();
  if (!userId) {
    const url = new URL("/sign-in", request.url);
    url.searchParams.set("redirect_url", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
});

export const config = {
  matcher: ["/((?!_next|.*\\..*).*)"],
};
