import { index, layout, route, type RouteConfig } from "@react-router/dev/routes";

// 日英で同じモジュールを使い、言語は URL から決める（utils/langPath.ts）
export default [
  layout("routes/site.tsx", { id: "site-ja" }, [
    index("routes/home.tsx", { id: "home-ja" }),
    route("infrastructure", "routes/infrastructure.tsx", { id: "infrastructure-ja" }),
  ]),
  route("en", "routes/site.tsx", { id: "site-en" }, [
    index("routes/home.tsx", { id: "home-en" }),
    route("infrastructure", "routes/infrastructure.tsx", { id: "infrastructure-en" }),
  ]),
  route("llms.txt", "routes/llms-txt.ts"),
  route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;
