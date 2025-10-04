import { NextResponse, type NextRequest } from "next/server";

const LOCALES = new Set(["en", "es"]);

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const segments = pathname.split("/").filter(Boolean);
  const locale = segments[0];

  if (locale && LOCALES.has(locale)) {
    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = `/${segments.slice(1).join("/")}` || "/";
    const response = NextResponse.rewrite(rewriteUrl);
    response.headers.set("x-ticketoss-locale", locale);
    return response;
  }

  const response = NextResponse.next();
  response.headers.set("x-ticketoss-locale", "en");
  return response;
}

export const config = {
  matcher: ["/((?!api|_next|static|.*\\..*).*)"],
};
