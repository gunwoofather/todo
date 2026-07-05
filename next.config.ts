import type { NextConfig } from "next";

// GitHub Pages 배포 시에만 정적 export 활성화
const isGithubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  ...(isGithubPages && {
    output: "export",
    basePath: "/todo",
    images: { unoptimized: true },
  }),
};

export default nextConfig;
