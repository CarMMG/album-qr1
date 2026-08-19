import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

const BUCKET = "album-fotos";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No se recibió ningún archivo." },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const fileName = `${Date.now()}-${crypto.randomUUID()}.jpg`;

    const { error } = await supabaseAdmin.storage
      .from(BUCKET)
      .upload(fileName, buffer, {
        contentType: file.type || "image/jpeg",
        upsert: false,
      });

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      fileName,
    });
  } catch (error) {
    console.error("Error subiendo a Supabase:", error);

    return NextResponse.json(
      { error: "No se pudo guardar la fotografía." },
      { status: 500 }
    );
  }
}
