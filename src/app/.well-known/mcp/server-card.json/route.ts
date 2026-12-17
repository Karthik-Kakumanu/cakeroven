export function GET() {
  return Response.json({ name: "Cake Roven Agent Server", version: "1.0.0", endpoint: "https://www.cakeroven.com/api/agent", capabilities: { tools: true, resources: ["menu", "cakes", "delivery-information"] }, documentation: "https://www.cakeroven.com/llms.txt" });
}
