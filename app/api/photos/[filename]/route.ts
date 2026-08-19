import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

export async function GET(
  request: Request,
  context: {
    params: Promise<{ filename: string }>;
  }
) {
  try {
    const { filename } = await context.params;

    const safeFilename = path.basename(filename);

    const uploadDirectory = path.join(
      process.cwd(),
      "uploads"
    );

    const filePath = path.join(
      uploadDirectory,
      safeFilename
    );

    const file = await fs.readFile(filePath);

    const extension = path
      .extname(safeFilename)
      .toLowerCase();

    const contentTypes: Record<string, string> = {
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".png": "image/png",
      ".webp": "image/webp",
      ".gif": "image/gif",
    };

    const contentType =
      contentTypes[extension] ||
      "application/octet-stream";

    return new NextResponse(file, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error(
      "ERROR AL OBTENER LA FOTOGRAFÍA:",
      error
    );

    return NextResponse.json(
      {
        error: "Fotografía no encontrada.",
      },
      {
        status: 404,
      }
    );
  }
}