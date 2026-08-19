"use client";

import { useEffect, useRef, useState } from "react";
import CameraButton from "@/components/CameraButton";

const NOMBRE = "Karla";

// TODO: reemplazá esto con el nombre real de tu bucket en Supabase
const BUCKET = "album-fotos";
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;

function getPhotoUrl(fileName: string) {
  return `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${encodeURIComponent(
    fileName
  )}`;
}

export default function Home() {
  const [photos, setPhotos] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openPhoto, setOpenPhoto] = useState<string | null>(null);

  const lastPhotosRef = useRef<string>("");

  async function loadPhotos() {
    try {
      const response = await fetch("/api/photos", {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(`Error HTTP ${response.status}`);
      }

      const data: string[] = await response.json();
      const serialized = JSON.stringify(data);

      if (serialized !== lastPhotosRef.current) {
        lastPhotosRef.current = serialized;
        setPhotos(data);
      }

      setError("");
    } catch (error) {
      console.error("Error cargando fotografías:", error);
      setError("No se pudieron cargar las fotografías.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPhotos();

    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        loadPhotos();
      }
    }, 2000);

    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        loadPhotos();
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, []);

  return (
    <main className="min-h-screen bg-[#FBF7F0]">
      {/* ========================= */}
      {/* HERO — foto de Karla */}
      {/* ========================= */}

      <section className="relative h-[75vh] min-h-[460px] w-full overflow-hidden sm:h-[85vh]">
        <img
          src="/quinceanera-hero.jpg"
          alt={`${NOMBRE}, quinceañera`}
          className="absolute inset-0 h-full w-full object-cover object-top"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-[#0F1B4C] via-[#0F1B4C]/25 to-transparent" />

        <div className="relative flex h-full flex-col items-center justify-end px-4 pb-10 text-center sm:pb-14">
          <p className="text-sm uppercase tracking-[0.35em] text-[#E9C97B]">
            Acompáñame a celebrar
          </p>

          <p className="mt-3 text-3xl italic text-[#E9C97B] sm:text-5xl">
            Mis XV años
          </p>

          <h1 className="mt-1 text-5xl font-bold tracking-wide text-white sm:text-7xl">
            {NOMBRE}
          </h1>

          <svg
            width="130"
            height="26"
            viewBox="0 0 130 26"
            fill="none"
            className="mt-5 text-[#E9C97B]"
          >
            <path d="M0 13 H50 M80 13 H130" stroke="currentColor" strokeWidth="1" />
            <path
              d="M55 13 L65 4 L75 13 L65 22 Z"
              stroke="currentColor"
              strokeWidth="1"
            />
            <circle cx="65" cy="13" r="2.5" fill="currentColor" />
          </svg>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-3 py-8 sm:px-4 sm:py-10">

        {/* ========================= */}
        {/* SUBIR FOTOGRAFÍA */}
        {/* ========================= */}

        <section className="mb-8 rounded-2xl border border-[#E9C97B]/40 bg-white p-5 shadow-sm sm:mb-10 sm:p-6">
          <p className="mb-1 text-center text-lg font-semibold tracking-wide text-[#0F1B4C] sm:text-xl">
            Comparte tus fotografías
          </p>

          <p className="mb-4 text-center text-sm italic text-gray-500">
            Ayúdanos a guardar cada momento de la celebración.
          </p>

          <CameraButton />
        </section>


        {/* ========================= */}
        {/* ÁLBUM */}
        {/* ========================= */}

        <section>
          <div className="mb-4 flex items-center justify-between border-b border-[#E9C97B]/40 pb-3 sm:mb-5">
            <h2 className="text-xl font-bold tracking-wide text-[#0F1B4C] sm:text-2xl">
              Álbum de fotos
            </h2>
            <span className="text-sm italic text-gray-400">
              {photos.length}{" "}
              {photos.length === 1 ? "fotografía" : "fotografías"}
            </span>
          </div>

          {/* CARGANDO */}
          {loading && (
            <div className="mt-4 grid grid-cols-3 gap-1.5 sm:grid-cols-4 sm:gap-2 md:grid-cols-5 lg:grid-cols-6">
              {Array.from({ length: 9 }).map((_, index) => (
                <div
                  key={index}
                  className="aspect-square animate-pulse rounded-lg bg-[#E9C97B]/15"
                />
              ))}
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="mt-4 rounded-2xl bg-white p-8 text-center shadow-sm">
              <div className="text-4xl">❌</div>
              <p className="mt-3 font-semibold text-[#0F1B4C]">
                No se pudieron cargar las fotografías.
              </p>
              <button
                onClick={loadPhotos}
                className="mt-4 touch-manipulation rounded-xl bg-[#0F1B4C] px-5 py-3 font-semibold text-[#E9C97B] active:scale-95"
              >
                Intentar nuevamente
              </button>
            </div>
          )}

          {/* SIN FOTOGRAFÍAS */}
          {!loading && !error && photos.length === 0 && (
            <div className="mt-4 rounded-2xl border border-[#E9C97B]/40 bg-white p-8 text-center shadow-sm">
              <div className="text-5xl">🖼️</div>
              <p className="mt-4 italic text-gray-500">
                Todavía no hay fotografías.
              </p>
              <p className="mt-1 text-sm text-gray-400">
                ¡Sé el primero en compartir una!
              </p>
            </div>
          )}

          {/* GALERÍA */}
          {!loading && photos.length > 0 && (
            <div className="mt-4 grid grid-cols-3 gap-1.5 sm:grid-cols-4 sm:gap-2 md:grid-cols-5 lg:grid-cols-6">
              {photos.map((photo) => {
                const imageUrl = getPhotoUrl(photo);

                return (
                  <button
                    key={photo}
                    type="button"
                    onClick={() => setOpenPhoto(photo)}
                    className="touch-manipulation overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-[#E9C97B]/30 transition active:scale-95"
                  >
                    <img
                      src={imageUrl}
                      alt="Fotografía del álbum"
                      loading="lazy"
                      decoding="async"
                      className="block aspect-square w-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </section>

      </div>

      {/* ========================= */}
      {/* VISOR RÁPIDO AL TOCAR UNA FOTO */}
      {/* ========================= */}

      {openPhoto && (
        <div
          onClick={() => setOpenPhoto(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1B4C]/95 p-4"
        >
          <button
            type="button"
            onClick={() => setOpenPhoto(null)}
            className="absolute right-4 touch-manipulation rounded-full bg-white/10 px-4 py-2 text-lg text-[#E9C97B] active:scale-95"
            style={{ top: "max(1rem, env(safe-area-inset-top))" }}
          >
            ✕
          </button>

          <img
            src={getPhotoUrl(openPhoto)}
            alt="Fotografía ampliada"
            className="max-h-full max-w-full rounded-lg object-contain"
          />
        </div>
      )}
    </main>
  );
}
