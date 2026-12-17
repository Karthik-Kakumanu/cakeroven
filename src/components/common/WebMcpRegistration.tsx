"use client";

import { useEffect } from "react";

declare global {
  interface Navigator {
    modelContext?: { registerTool: (tool: { name: string; description: string; inputSchema: Record<string, unknown>; execute: (input: Record<string, unknown>) => Promise<unknown> }) => void };
  }
}

export function WebMcpRegistration() {
  useEffect(() => {
    const modelContext = navigator.modelContext;
    if (!modelContext?.registerTool) return;
    modelContext.registerTool({
      name: "find_cake_roven_menu_items",
      description: "Find food and cake items available from Cake Roven in Guntur.",
      inputSchema: { type: "object", properties: { query: { type: "string", description: "Dish or cake name to search for" } } },
      execute: async (input) => {
        const query = typeof input.query === "string" ? input.query : "";
        const response = await fetch(`/api/menu?search=${encodeURIComponent(query)}`);
        return response.json();
      },
    });
  }, []);
  return null;
}
