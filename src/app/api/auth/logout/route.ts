import { NextRequest, NextResponse } from "next/server";
import { expiredSessionCookie } from "@/server/security/auth";
import { applyWorkspaceHeaders } from "@/server/security/workspace-access";

export async function POST(request: NextRequest) {
    if (request.headers.get("origin") !== process.env.APP_ORIGIN) {
        return applyWorkspaceHeaders(NextResponse.json({ error: "Request origin rejected." }, { status: 403 }));
    }
    const response = NextResponse.json({ ok: true });
    response.headers.append("Set-Cookie", expiredSessionCookie());
    return applyWorkspaceHeaders(response);
}
