import type { Config } from "@react-router/dev/config";

export default {
  ssr: false,
  appDirectory: "src",
  basename: process.env.ROUTER_BASE ?? "/",
} satisfies Config;
