import { defaultLocale } from "@/i18n/locales";
import { localizedManifest } from "@/i18n/metadata";

// Compatibility endpoint for the legacy unlocalized manifest URL.
// Keep this route independent of next-intl request configuration so it can
// be prerendered reliably by hosts with constrained build environments.
const labels: Record<string, string> = {
    appName: "Open-Higgsfield - Estúdio de Imagem e Vídeo com IA",
    description: "Crie imagens e vídeos com IA usando Magnific, Gemini, Vertex AI, Vercel AI Gateway e suas próprias contas nos provedores.",
};

export async function GET() {
    return Response.json(localizedManifest(defaultLocale, (key) => labels[key] ?? key), {
        headers: { "Content-Type": "application/manifest+json", "Cache-Control": "private, no-store" },
    });
}
