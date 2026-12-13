import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { routing } from "@/i18n/routing";
import { AUTH_COOKIE, isValidSession } from "@/server/security/auth";
import { applyWorkspaceHeaders, guardSchedulerRequest, guardWorkspaceRequest } from "@/server/security/workspace-access";

const localize = createMiddleware(routing);
const AUTH_API_PATHS = new Set(["/api/auth/login", "/api/auth/logout"]);

export default function proxy(request: NextRequest) {
    const pathname = request.nextUrl.pathname;
    if (pathname === "/api/health") return NextResponse.next();

    const isLoginPage = routing.locales.some(locale => pathname === `/${locale}/login`);
    const isAuthApi = AUTH_API_PATHS.has(pathname);
    const denial = pathname === "/api/internal/process-tasks"
        ? guardSchedulerRequest(request) : guardWorkspaceRequest(request);
    if (denial) return denial;

    if (!isLoginPage && !isAuthApi) {
        const token = request.cookies.get(AUTH_COOKIE)?.value;
        if (!isValidSession(token)) {
            if (pathname.startsWith("/api/")) {
                return applyWorkspaceHeaders(NextResponse.json({ error: "ERR_UNAUTHORIZED" }, { status: 401 }));
            }
            const locale = routing.locales.find(code => pathname === `/${code}` || pathname.startsWith(`/${code}/`)) ?? routing.defaultLocale;
            const login = new URL(`/${locale}/login`, request.url);
            login.searchParams.set("next", pathname + request.nextUrl.search);
            return applyWorkspaceHeaders(NextResponse.redirect(login));
        }
    }

    const response = pathname.startsWith("/api/") || pathname.startsWith("/_next/") || pathname.includes(".")
        ? NextResponse.next() : localize(request);
    return applyWorkspaceHeaders(response);
}

export const config = {
    // SDK handlers validate the queue's own delivery credentials.
    matcher: ["/((?!_next/static/|_next/webpack-hmr$|\\.well-known/workflow/).*)"],
};
