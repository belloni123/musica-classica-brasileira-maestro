import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  experimental: {
    serverActions: {
      // A 5 MB portrait plus the composer fields needs multipart overhead.
      bodySizeLimit: "6mb",
    },
  },
  async redirects() {
    return [
      ...["ferramenta", "praticas-instrumentais", "altura-e-transposicao", "abreviaturas", "programacao"].map((slug) => ({
        source: `/recursos/${slug}`,
        destination: "/",
        permanent: false,
      })),
      // Assinatura suspensa no período de testes; o texto de app/(public)/planos fica guardado para voltar.
      { source: "/planos", destination: "/", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            // Fase de testes: fora dos buscadores (vale também para imagens e PDFs).
            key: "X-Robots-Tag",
            value: "noindex, nofollow, noarchive",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=()",
          },
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
