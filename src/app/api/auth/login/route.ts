import { NextRequest, NextResponse } from "next/server";
import { authIsConfigured, createSessionToken, sessionCookie, verifyLogin } from "@/server/security/auth";
import { applyWorkspaceHeaders } from "@/server/security/workspace-access";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
    const origin = request.headers.get("origin");
    if (origin !== process.env.APP_ORIGIN) {
        return applyWorkspaceHeaders(NextResponse.json({ error: "Request origin rejected." }, { status: 403 }));
    }
    if (!authIsConfigured()) {
        return applyWorkspaceHeaders(NextResponse.json({ error: "Login is not configured. Add the three APP_AUTH environment variables in Hostinger." }, { status: 503 }));
    }
    let body: unknown;
    try { body = await request.json(); } catch {
        return applyWorkspaceHeaders(NextResponse.json({ error: "Invalid request." }, { status: 400 }));
    }
    if (!body || typeof body !== "object") {
        return applyWorkspaceHeaders(NextResponse.json({ error: "Invalid request." }, { status: 400 }));
    }
    const { username, password } = body as { username?: unknown; password?: unknown };
    if (typeof username !== "string" || typeof password !== "string" || username.length > 120 || password.length > 256 ||
        !verifyLogin(username, password)) {
        return applyWorkspaceHeaders(NextResponse.json({ error: "Incorrect username or password." }, { status: 401 }));
    }
    const token = createSessionToken();
    if (!token) return applyWorkspaceHeaders(NextResponse.json({ error: "Login is not configured." }, { status: 503 }));
    const response = NextResponse.json({ ok: true });
    response.headers.append("Set-Cookie", sessionCookie(token));
    return applyWorkspaceHeaders(response);
}
