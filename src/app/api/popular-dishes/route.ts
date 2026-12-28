import { NextResponse } from "next/server";
import { getPopularDishesState } from "@/lib/popular-dishes";

export const dynamic = "force-dynamic";

export async function GET() {
  const state = await getPopularDishesState();
  return NextResponse.json(
    {
      configured: state.configured,
      count: state.items.length,
      items: state.items,
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
