import { NextRequest, NextResponse } from "next/server";

const TOKEN_COOKIE = "lms_token";
const ROLE_COOKIE = "lms_role";

// Rutas que requieren sesión iniciada
const PROTECTED_PREFIXES = ["/dashboard", "/profile"];

// Rutas que además exigen un rol específico
const ROLE_PREFIXES: { prefix: string; roles: string[] }[] = [
  { prefix: "/dashboard/admin", roles: ["administrador"] },
  { prefix: "/dashboard/docente", roles: ["docente", "administrador"] },
  { prefix: "/dashboard/estudiante", roles: ["estudiante", "administrador"] },
];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));
  if (!isProtected) return NextResponse.next();

  const token = req.cookies.get(TOKEN_COOKIE)?.value;
  const role = req.cookies.get(ROLE_COOKIE)?.value;

  if (!token) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const roleRule = ROLE_PREFIXES.find((r) => pathname.startsWith(r.prefix));
  if (roleRule && role && !roleRule.roles.includes(role)) {
    return NextResponse.redirect(new URL("/unauthorized", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/profile/:path*"],
};
