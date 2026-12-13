"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";

export function LoginForm() {
    const router = useRouter();
    const params = useSearchParams();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (busy) return;
        setBusy(true);
        setError("");
        try {
            const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || "Unable to sign in.");
            const next = params.get("next");
            router.replace(next && next.startsWith("/") && !next.startsWith("//") ? next : "/");
            router.refresh();
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : "Unable to sign in.");
        } finally {
            setBusy(false);
        }
    }

    return <main className="flex min-h-[100dvh] items-center justify-center overflow-y-auto bg-[#060606] px-5 py-10">
        <div className="w-full max-w-[420px]">
            <div className="mb-9 flex items-center justify-center gap-2">
                <Image src="/icon.svg" width={34} height={34} alt="" priority />
                <span className="text-lg font-semibold tracking-tight text-white">Open<span className="text-primary">Higgsfield</span></span>
            </div>
            <section className="rounded-3xl border border-white/10 bg-[#101112] p-7 shadow-2xl sm:p-9">
                <div className="mb-7">
                    <p className="mb-2 text-xs font-bold uppercase tracking-[.22em] text-primary">Private workspace</p>
                    <h1 className="text-2xl font-semibold text-white">Welcome back</h1>
                    <p className="mt-2 text-sm leading-6 text-zinc-400">Sign in to access your creative studio.</p>
                </div>
                <form onSubmit={submit} className="space-y-5">
                    <label className="block space-y-2 text-sm font-medium text-zinc-200">
                        Username
                        <input autoComplete="username" required value={username} onChange={e => setUsername(e.target.value)} className="h-12 w-full rounded-xl border border-white/10 bg-black/40 px-4 text-white outline-none transition focus:border-primary" placeholder="Your username" />
                    </label>
                    <label className="block space-y-2 text-sm font-medium text-zinc-200">
                        Password
                        <input type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} className="h-12 w-full rounded-xl border border-white/10 bg-black/40 px-4 text-white outline-none transition focus:border-primary" placeholder="Your password" />
                    </label>
                    {error && <p role="alert" className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}
                    <button disabled={busy} className="flex h-12 w-full items-center justify-center rounded-xl bg-primary px-4 text-sm font-bold text-black transition hover:brightness-105 disabled:cursor-wait disabled:opacity-60">
                        {busy ? "Signing in..." : "Sign in"}
                    </button>
                </form>
                <p className="mt-6 text-center text-xs text-zinc-500">Authorised access only</p>
            </section>
        </div>
    </main>;
}
