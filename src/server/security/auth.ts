import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

export const AUTH_COOKIE = "openhiggsfield_session";
const SESSION_SECONDS = 60 * 60 * 24 * 7;

function credentials() {
    const username = process.env.APP_AUTH_USERNAME;
    const password = process.env.APP_AUTH_PASSWORD;
    const secret = process.env.APP_AUTH_SECRET;
    if (!username || username.length > 120 || !password || password.length < 12 || password.length > 256 ||
        !secret || secret.length < 32 || secret.length > 256) return null;
    return { username, password, secret };
}

function safeEqual(a: string, b: string): boolean {
    const left = createHmac("sha256", "openhiggsfield-compare").update(a).digest();
    const right = createHmac("sha256", "openhiggsfield-compare").update(b).digest();
    return timingSafeEqual(left, right);
}

function signature(payload: string, secret: string): string {
    return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function authIsConfigured(): boolean {
    return credentials() !== null;
}

export function verifyLogin(username: string, password: string): boolean {
    const config = credentials();
    if (!config) return false;
    return safeEqual(username, config.username) && safeEqual(password, config.password);
}

export function createSessionToken(): string | null {
    const config = credentials();
    if (!config) return null;
    const payload = Buffer.from(JSON.stringify({ sub: config.username, exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS })).toString("base64url");
    return `${payload}.${signature(payload, config.secret)}`;
}

export function isValidSession(token: string | undefined): boolean {
    const config = credentials();
    if (!config || !token || token.length > 2048) return false;
    const [payload, supplied, extra] = token.split(".");
    if (!payload || !supplied || extra !== undefined) return false;
    const expected = signature(payload, config.secret);
    if (!safeEqual(supplied, expected)) return false;
    try {
        const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { sub?: string; exp?: number };
        return decoded.sub === config.username && typeof decoded.exp === "number" && decoded.exp > Math.floor(Date.now() / 1000);
    } catch {
        return false;
    }
}

export function sessionCookie(token: string): string {
    return `${AUTH_COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSION_SECONDS}`;
}

export function expiredSessionCookie(): string {
    return `${AUTH_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;
}
