import { loadLlmsTxt } from "../data.server";

// No component: the build writes the text to dist/client/llms.txt.
export const loader = async () =>
  new Response(await loadLlmsTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
