/** Context7 library IDs, each looked up on Context7 on 2026-12-29 or 2026-12-30. */
export const LIBRARY_IDS = {
  'Anthropic TypeScript SDK': '/anthropics/anthropic-sdk-typescript',
  Astro: '/withastro/docs',
  'Claude Cookbooks': '/anthropics/claude-cookbooks',
  CrewAI: '/crewaiinc/crewai',
  FastAPI: '/websites/fastapi_tiangolo',
  'Next.js': '/vercel/next.js',
  'Node.js': '/nodejs/node',
  Pydantic: '/pydantic/pydantic',
  React: '/reactjs/react.dev',
  Supabase: '/supabase/supabase',
  'Supabase MCP': '/supabase/mcp',
  'Tailwind CSS': '/tailwindlabs/tailwindcss.com',
  TypeScript: '/microsoft/typescript',
  Vercel: '/vercel/vercel',
  Vite: '/vitejs/vite',
  Zod: '/colinhacks/zod',
} as const;

const IDS_BY_NAME = new Map(Object.entries(LIBRARY_IDS).map(([name, id]) => [name.toLowerCase(), id]));

export function findLibraryId(name: string): string | undefined {
  return IDS_BY_NAME.get(name.trim().toLowerCase());
}
