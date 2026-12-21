import { getSearchEntries } from "@/lib/content";

// Built once with the site, and fetched when search is first opened.
export const dynamic = "force-static";

export function GET() {
  return Response.json(getSearchEntries());
}
