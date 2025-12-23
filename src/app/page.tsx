"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

type ColorSlice = {
  name: string;
  hex: string;
};

const INITIAL_COLORS: ColorSlice[] = [
  { name: "Rojo", hex: "#ef4444" },
  { name: "Azul", hex: "#2563eb" },
  { name: "Amarillo", hex: "#facc15" },
  { name: "Verde", hex: "#22c55e" },
  { name: "Blanco", hex: "#f8fafc" },
  { name: "Celeste", hex: "#38bdf8" },
];

const isLightColor = (hex: string) => {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.substring(0, 2), 16);
  const g = parseInt(clean.substring(2, 4), 16);
  const b = parseInt(clean.substring(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.7;
};

export default function Home() {
  const [colors, setColors] = useState<ColorSlice[]>(INITIAL_COLORS);
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [selectedColor, setSelectedColor] = useState<ColorSlice | null>(null);
  const [showPopup, setShowPopup] = useState(false);
  const [spinDuration, setSpinDuration] = useState(10.3);

  const gradientBackground = useMemo(() => {
    if (!colors.length) return "conic-gradient(#cbd5e1 0deg 360deg)";
    const slice = 360 / colors.length;
    const segments = colors
      .map(
        (color, index) =>
          `${color.hex} ${index * slice}deg ${(index + 1) * slice}deg`,
      )
      .join(", ");
    return `conic-gradient(${segments})`;
  }, [colors]);

  const handleSpin = () => {
    if (isSpinning || colors.length === 0) return;

    const duration = 10 + Math.random(); 
    const selectedIndex = Math.floor(Math.random() * colors.length);
    const chosenColor = colors[selectedIndex];
    const segmentAngle = 360 / colors.length;
    const extraSpins = 6 + Math.floor(Math.random() * 3); // 6-8 vueltas completas
    const targetAngle =
      360 - (selectedIndex * segmentAngle + segmentAngle / 2);
    const newRotation = extraSpins * 360 + targetAngle;

    setSpinDuration(duration);
    setIsSpinning(true);
    setRotation((prev) => prev + newRotation);

    window.setTimeout(() => {
      setSelectedColor(chosenColor);
      setShowPopup(true);
      setColors((prev) => prev.filter((_, i) => i !== selectedIndex));
      setIsSpinning(false);
    }, duration * 1000 + 50);
  };

  const handleClosePopup = () => {
    setShowPopup(false);
  };

  const handleReset = () => {
    setColors(INITIAL_COLORS);
    setRotation(0);
    setSelectedColor(null);
    setShowPopup(false);
  };

  const popupTextColor =
    selectedColor && isLightColor(selectedColor.hex)
      ? "#0f172a"
      : "#f8fafc";

  useEffect(() => {
    if (!showPopup || !selectedColor) return;
    let cancelled = false;

    import("canvas-confetti").then(({ default: confetti }) => {
      if (cancelled) return;
      const palette = [selectedColor.hex, "#ffffff", "#facc15"];

      confetti({
        particleCount: 140,
        spread: 70,
        startVelocity: 45,
        decay: 0.9,
        gravity: 0.9,
        scalar: 0.9,
        origin: { x: 0.5, y: 0.35 },
        colors: palette,
      });

      confetti({
        particleCount: 90,
        spread: 110,
        startVelocity: 35,
        decay: 0.9,
        gravity: 1,
        scalar: 0.85,
        origin: { x: 0.15, y: 0.8 },
        colors: palette,
      });

      confetti({
        particleCount: 90,
        spread: 110,
        startVelocity: 35,
        decay: 0.9,
        gravity: 1,
        scalar: 0.85,
        origin: { x: 0.85, y: 0.8 },
        colors: palette,
      });
    });

    return () => {
      cancelled = true;
    };
  }, [showPopup, selectedColor]);

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-6">
      <div className="w-full max-w-xl space-y-6 rounded-3xl bg-white/5 p-6 shadow-2xl backdrop-blur-xl ring-1 ring-white/10">
        <div className="space-y-2 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-sky-200">
            Ruleta navideña
          </p>
          <h1 className="text-3xl font-bold text-white sm:text-4xl">
            ¡Gira y descubre el regalo!
          </h1>
          <p className="text-sm text-slate-200">
            Toca la ruleta para hacerla girar. Cada color
            que salga se eliminará hasta que no quede ninguno.
          </p>
        </div>

        <div className="relative mx-auto mt-6 w-[min(360px,90vw)]">
          <div className="pointer-events-none absolute -top-7 left-1/2 z-20 h-14 w-14 -translate-x-1/2">
            <div className="absolute left-1/2 top-5 h-4 w-4 -translate-x-1/2 rotate-45 rounded-sm bg-amber-300 shadow-xl shadow-amber-400/60" />
            <div className="absolute left-1/2 top-0 h-7 w-7 -translate-x-1/2 rounded-full bg-white/90 shadow-md shadow-amber-200/40" />
          </div>

          <motion.div
            onClick={handleSpin}
            whileTap={{ scale: isSpinning ? 1 : 0.98 }}
            animate={{ rotate: rotation }}
            transition={
              isSpinning
                ? { duration: spinDuration, ease: [0.12, 0.9, 0.35, 1] }
                : { duration: 0.25, ease: "easeOut" }
            }
            className="relative aspect-square w-full cursor-pointer select-none rounded-full border-4 border-white/60 bg-white/10 shadow-[0_25px_80px_-35px_rgba(0,0,0,0.8)]"
            style={{
              backgroundImage: gradientBackground,
            }}
          >
            <div className="absolute inset-6 rounded-full bg-slate-900/70 backdrop-blur-sm ring-4 ring-white/40" />
            <div className="absolute inset-10 rounded-full bg-white/90 shadow-lg shadow-black/30 backdrop-blur">
              <div className="flex h-full flex-col items-center justify-center gap-1 text-center text-slate-900">
                <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-slate-500">
                  Ruleta
                </p>
                <p className="text-sm font-bold">
                  {isSpinning ? "Girando..." : "Toca para girar"}
                </p>
                <span className="text-[11px] text-slate-500">
                  {colors.length} colores restantes
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="space-y-3 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-white">
              Colores restantes
            </p>
            <span className="text-xs text-slate-200">
              {colors.length}/6 disponibles
            </span>
          </div>
          {colors.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {colors.map((color) => (
                <span
                  key={color.name}
                  className="rounded-full px-3 py-2 text-xs font-semibold shadow-md shadow-black/25"
                  style={{
                    backgroundColor: color.hex,
                    color: isLightColor(color.hex) ? "#0f172a" : "#f8fafc",
                  }}
                >
                  {color.name}
                </span>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 rounded-xl bg-slate-900/60 p-4 text-center">
              <p className="text-sm text-slate-100">
                ¡Todos los colores han salido! Puedes reiniciar la ruleta.
              </p>
              <motion.button
                onClick={handleReset}
                whileTap={{ scale: 0.97 }}
                whileHover={{ scale: 1.02 }}
                className="w-full rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-900 shadow-lg shadow-white/30"
              >
                Reiniciar colores
              </motion.button>
            </div>
          )}
        </div>

        <AnimatePresence>
          {showPopup && selectedColor && (
            <motion.div
              className="fixed inset-0 z-30 flex items-center justify-center bg-black/60 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                initial={{ scale: 0.85, y: 20, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ scale: 0.9, y: 10, opacity: 0 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className="w-[90%] max-w-sm rounded-3xl p-6 text-center shadow-2xl shadow-black/40"
                style={{
                  backgroundColor: selectedColor.hex,
                  color: popupTextColor,
                }}
              >
                <p className="text-xs font-semibold uppercase tracking-[0.3em]">
                  Resultado
                </p>
                <h2 className="mt-2 text-3xl font-black">{selectedColor.name}</h2>
                <p className="mt-1 text-sm opacity-90">
                  El color se eliminó de la ruleta. ¡Sigue jugando!
                </p>
                <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    whileHover={{ scale: 1.02 }}
                    onClick={handleClosePopup}
                    className="w-full rounded-full bg-white/90 px-4 py-2 text-sm font-semibold text-slate-900 shadow-lg shadow-black/20 sm:w-auto"
                  >
                    Cerrar
                  </motion.button>
                  {colors.length === 0 && (
                    <motion.button
                      whileTap={{ scale: 0.96 }}
                      whileHover={{ scale: 1.02 }}
                      onClick={() => {
                        handleClosePopup();
                        handleReset();
                      }}
                      className="w-full rounded-full bg-slate-900/80 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-black/30 sm:w-auto"
                    >
                      Reiniciar
                    </motion.button>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
