"use client";

import { useEffect, useRef, useState } from "react";

const MAX_SIZE = 1920;
const JPEG_QUALITY = 0.88;

async function optimizeImage(file: File): Promise<File> {
  const image = new Image();
  const imageUrl = URL.createObjectURL(file);

  try {
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () =>
        reject(new Error("No se pudo procesar la imagen."));
      image.src = imageUrl;
    });

    let width = image.naturalWidth;
    let height = image.naturalHeight;

    if (width > MAX_SIZE || height > MAX_SIZE) {
      if (width > height) {
        height = Math.round((height * MAX_SIZE) / width);
        width = MAX_SIZE;
      } else {
        width = Math.round((width * MAX_SIZE) / height);
        height = MAX_SIZE;
      }
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("No se pudo preparar la imagen.");
    }

    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(image, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY);
    });

    if (!blob) {
      throw new Error("No se pudo comprimir la imagen.");
    }

    return new File(
      [blob],
      `${file.name.replace(/\.[^/.]+$/, "")}.jpg`,
      { type: "image/jpeg", lastModified: Date.now() }
    );
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}

export default function CameraButton() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetVisible, setSheetVisible] = useState(false);

  useEffect(() => {
    if (sheetOpen) {
      const id = requestAnimationFrame(() => setSheetVisible(true));
      return () => cancelAnimationFrame(id);
    }
    setSheetVisible(false);
  }, [sheetOpen]);

  function closeSheet() {
    setSheetVisible(false);
    setTimeout(() => {
      setSheetOpen(false);
      setSelectedFile(null);
      setSuccess(false);
      setError("");
      if (preview) URL.revokeObjectURL(preview);
      setPreview(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }, 220);
  }

  async function handleFileChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];
    if (!file) return;

    setError("");
    setSuccess(false);

    if (!file.type.startsWith("image/")) {
      setError("El archivo seleccionado no es una imagen.");
      setSheetOpen(true);
      return;
    }

    try {
      setOptimizing(true);
      setSheetOpen(true);

      const optimizedFile = await optimizeImage(file);
      const previewUrl = URL.createObjectURL(optimizedFile);

      setSelectedFile(optimizedFile);
      setPreview(previewUrl);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo procesar la imagen."
      );
    } finally {
      setOptimizing(false);
    }
  }

  function openCamera() {
    setError("");
    fileInputRef.current?.click();
  }

  async function uploadPhoto() {
    if (!selectedFile) {
      setError("Primero selecciona una fotografía.");
      return;
    }

    try {
      setUploading(true);
      setError("");

      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error || "No se pudo subir la fotografía."
        );
      }

      setSuccess(true);

      if (typeof navigator !== "undefined" && navigator.vibrate) {
        navigator.vibrate(40);
      }

      setTimeout(closeSheet, 1200);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo subir la fotografía."
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="w-full">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />

      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={openCamera}
          className="w-full touch-manipulation rounded-xl border border-[#E9C97B] bg-[#0F1B4C] px-6 py-4 text-lg font-semibold tracking-wide text-white transition active:scale-95"
        >
          📸 Tomar una fotografía
        </button>

        <p className="text-center text-sm italic text-gray-500">
          También puedes elegir una fotografía de tu galería.
        </p>
      </div>

      {sheetOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end">
          <div
            onClick={uploading ? undefined : closeSheet}
            className={`absolute inset-0 bg-[#0F1B4C]/60 transition-opacity duration-200 ${
              sheetVisible ? "opacity-100" : "opacity-0"
            }`}
          />

          <div
            className={`relative flex max-h-[88vh] flex-col rounded-t-3xl border-t border-[#E9C97B]/50 bg-[#FBF7F0] shadow-2xl transition-transform duration-200 ease-out ${
              sheetVisible ? "translate-y-0" : "translate-y-full"
            }`}
          >
            <div className="flex justify-center pt-3">
              <div className="h-1.5 w-10 rounded-full bg-[#E9C97B]/60" />
            </div>

            <div className="flex-1 overflow-y-auto px-5 pb-3 pt-4">
              {optimizing && (
                <div className="flex flex-col items-center gap-3 py-10 text-center">
                  <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#E9C97B]/30 border-t-[#0F1B4C]" />
                  <p className="font-semibold text-[#0F1B4C]">
                    Optimizando fotografía...
                  </p>
                  <p className="text-sm italic text-gray-500">
                    Preparando la imagen para el álbum.
                  </p>
                </div>
              )}

              {success && (
                <div className="flex flex-col items-center gap-2 py-10 text-center">
                  <div className="text-5xl">✅</div>
                  <p className="font-semibold text-[#0F1B4C]">
                    ¡Fotografía publicada!
                  </p>
                  <p className="text-sm italic text-gray-500">
                    Ya está disponible en el álbum.
                  </p>
                </div>
              )}

              {preview && selectedFile && !optimizing && !success && (
                <div className="space-y-3">
                  <div className="overflow-hidden rounded-2xl border border-[#E9C97B]/40 bg-black">
                    <img
                      src={preview}
                      alt="Vista previa"
                      className="max-h-[50vh] w-full object-contain"
                    />
                  </div>

                  <p className="text-center text-xs italic text-gray-400">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB ·
                    lista para publicar
                  </p>
                </div>
              )}

              {error && !optimizing && (
                <div className="mt-3 rounded-xl bg-red-50 p-4 text-center text-red-700">
                  <p className="font-semibold">❌ {error}</p>
                </div>
              )}
            </div>

            {!optimizing && !success && (
              <div
                className="grid grid-cols-2 gap-3 border-t border-[#E9C97B]/30 px-5 pt-3"
                style={{
                  paddingBottom: "max(1rem, env(safe-area-inset-bottom))",
                }}
              >
                <button
                  type="button"
                  onClick={closeSheet}
                  disabled={uploading}
                  className="touch-manipulation rounded-xl border border-[#0F1B4C]/30 bg-white px-4 py-4 text-base font-semibold text-[#0F1B4C] transition active:scale-95 disabled:opacity-50"
                >
                  Cancelar
                </button>

                <button
                  type="button"
                  onClick={uploadPhoto}
                  disabled={uploading || !selectedFile}
                  className="touch-manipulation rounded-xl bg-[#0F1B4C] px-4 py-4 text-base font-semibold text-[#E9C97B] transition active:scale-95 disabled:opacity-50"
                >
                  {uploading ? "Publicando..." : "Publicar"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}