import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-server";
import {
  getPopularDishesState,
  resetPopularDishesToDefaults,
  savePopularDishes,
} from "@/lib/popular-dishes";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;

  try {
    const state = await getPopularDishesState();
    return NextResponse.json(state);
  } catch (error) {
    console.error("Admin popular dishes GET failed", error);
    return NextResponse.json(
      { message: "Unable to load homepage popular dishes." },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;

  try {
    const body = (await request.json()) as { itemIds?: unknown; reset?: unknown };
    if (body.reset === true) {
      const selectedIds = await resetPopularDishesToDefaults();
      revalidatePath("/");
      return NextResponse.json({
        ok: true,
        configured: false,
        selectedIds,
        count: selectedIds.length,
      });
    }

    if (!Array.isArray(body.itemIds)) {
      return NextResponse.json(
        { message: "itemIds array is required." },
        { status: 400 },
      );
    }

    const selectedIds = await savePopularDishes(body.itemIds.map((id) => String(id)));
    revalidatePath("/");
    return NextResponse.json({
      ok: true,
      configured: true,
      selectedIds,
      count: selectedIds.length,
    });
  } catch (error) {
    console.error("Admin popular dishes PUT failed", error);
    return NextResponse.json(
      { message: "Unable to save homepage popular dishes." },
      { status: 500 },
    );
  }
}
