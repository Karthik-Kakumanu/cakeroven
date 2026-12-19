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
    let registered = false;
    const register = () => {
      const modelContext = navigator.modelContext;
      if (registered || !modelContext?.registerTool) return;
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
        registered = true;
      } catch {
        // A browser that exposes an older WebMCP implementation should not break the page.
      }
    };
    register();
    window.addEventListener("load", register, { once: true });
    const retry = window.setInterval(register, 250);
    const stopRetry = window.setTimeout(() => window.clearInterval(retry), 10_000);
    return () => {
      window.removeEventListener("load", register);
      window.clearInterval(retry);
      window.clearTimeout(stopRetry);
    };
  }, []);
  return <form toolname="find_cake_roven_menu_items" tooldescription="Find food and cake items available from Cake Roven in Guntur." className="sr-only" aria-label="Find Cake Roven menu items"><label htmlFor="webmcp-menu-search">Search the Cake Roven menu</label><input id="webmcp-menu-search" name="query" type="search" /></form>;
}
