import { NextResponse, type NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const acceptsMarkdown = request.headers.get("accept")?.includes("text/markdown");
  if (request.nextUrl.pathname === "/" && acceptsMarkdown) {
    return new Response("# Cake Roven\n\nCake Roven is a bakery, café and celebration venue in Brindavan Gardens, Guntur.\n\n- Order food: /menu\n- Order cakes: /cakes\n- Plan a party: /party-hall\n- Delivery information: /delivery-info\n- Contact: /contact\n", { headers: { "Content-Type": "text/markdown; charset=utf-8", Link: '<https://www.cakeroven.com/llms.txt>; rel="alternate"; type="text/plain"' } });
  }
  const response = NextResponse.next();
  if (request.nextUrl.pathname === "/") response.headers.set("Link", '<https://www.cakeroven.com/llms.txt>; rel="alternate"; type="text/plain"');
  return response;
}

export const config = { matcher: ["/"] };
