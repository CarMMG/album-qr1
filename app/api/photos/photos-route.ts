import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

const BUCKET = "album-fotos";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin.storage
      .from(BUCKET)
      .list("", {
        sortBy: { column: "created_at", order: "desc" },
      });

    if (error) {
      throw error;
    }

    const photos = (data ?? [])
      .filter((item) => item.name !== ".emptyFolderPlaceholder")
      .map((item) => item.name);

    return NextResponse.json(photos, {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    });
  } catch (error) {
    console.error("Error en /api/photos:", error);

    return NextResponse.json(
      { error: "No se pudieron obtener las fotografías." },
      { status: 500 }
    );
  }
}
