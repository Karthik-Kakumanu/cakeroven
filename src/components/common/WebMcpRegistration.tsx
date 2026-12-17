"use client";

import { useEffect } from "react";

declare global {
  namespace React {
    interface FormHTMLAttributes<T> {
      toolname?: string;
      tooldescription?: string;
    }
  }
  interface Navigator {
    modelContext?: { registerTool: (tool: { name: string; description: string; inputSchema: Record<string, unknown>; execute: (input: Record<string, unknown>) => Promise<unknown> }) => void };
  }
}

export function WebMcpRegistration() {
  useEffect(() => {
    const modelContext = navigator.modelContext;
    if (!modelContext?.registerTool) return;
    try {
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
    } catch {
      // A browser that exposes an older WebMCP implementation should not break the page.
    }
  }, []);
  return <form toolname="find_cake_roven_menu_items" tooldescription="Find food and cake items available from Cake Roven in Guntur." className="sr-only" aria-hidden="true"><input name="query" type="search" /></form>;
}
