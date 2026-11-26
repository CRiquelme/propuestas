import { NextResponse, type NextRequest } from "next/server";
import { PENDING_OPEN_COOKIE } from "@/lib/pending-open-cookie";

export function proxy(request: NextRequest): NextResponse {
  const requested = request.nextUrl.pathname.split("/")[2];
  const response = NextResponse.redirect(new URL("/proposals", request.url));
  if (requested !== undefined && /^\d+$/.test(requested)) {
    response.cookies.set(PENDING_OPEN_COOKIE, requested, { maxAge: 60, path: "/", sameSite: "lax" });
  }
  return response;
}

export const config = { matcher: ["/proposals/:id"] };
