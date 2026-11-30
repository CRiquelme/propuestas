import { NextResponse, type NextRequest } from "next/server";
import { PENDING_OPEN_COOKIE, PENDING_OPEN_INVALID } from "@/shared/http/pending-open-cookie";

export function proxy(request: NextRequest): NextResponse {
  const requested = request.nextUrl.pathname.split("/")[2];
  const response = NextResponse.redirect(new URL("/proposals", request.url));
  if (requested !== undefined && requested.length <= 64) {
    const valid =
      /^\d+$/.test(requested) && Number.isSafeInteger(Number(requested)) && Number(requested) > 0;
    response.cookies.set(PENDING_OPEN_COOKIE, valid ? requested : PENDING_OPEN_INVALID, {
      maxAge: 60,
      path: "/",
      sameSite: "lax",
    });
  }
  return response;
}

export const config = { matcher: ["/proposals/:id"] };
