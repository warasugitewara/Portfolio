import type { Config } from "@react-router/dev/config";

export default {
  appDirectory: "src",
  buildDirectory: "dist",
  // 本番は dist/client を Hono が静的配信するだけ。リクエスト時の SSR はしない
  ssr: false,
  prerender: ["/", "/infrastructure", "/en", "/en/infrastructure", "/llms.txt"],
} satisfies Config;
