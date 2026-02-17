"use client";

// ───────────────────────────────────────────────────────────
// ColorPicker — glassmorphism overlay for real-time 3D color
// Spec: §6.3 Material & Color Configurator
// ───────────────────────────────────────────────────────────

interface ColorOption {
  name: string;
  hex: string;
}

interface ColorPickerProps {
  /** List of available color swatches */
  colors: ColorOption[];
  /** Currently active color hex */
  activeColor: string;
  /** Callback fired when the user selects a color */
  onColorChange: (hex: string) => void;
}

export function ColorPicker({
  colors,
  activeColor,
  onColorChange,
}: ColorPickerProps) {
  return (
    <div
      className="absolute right-6 bottom-6 z-20 rounded-2xl border border-white/20 p-5"
      style={{
        background: "rgba(255, 255, 255, 0.95)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        boxShadow: "0 8px 32px 0 rgba(10, 31, 68, 0.16)",
      }}
    >
      {/* Panel header */}
      <p
        className="mb-3 text-xs font-medium tracking-widest uppercase"
        style={{ color: "var(--color-gray)", fontFamily: "var(--font-mono)" }}
      >
        Material Color
      </p>

      {/* Color swatch grid — 5 columns */}
      <div className="grid grid-cols-5 gap-2">
        {colors.map((color) => {
          const isActive = activeColor === color.hex;
          const isLight = color.hex === "#FFFFFF" || color.hex === "#F3F4F6";
          return (
            <button
              key={color.hex}
              onClick={() => onColorChange(color.hex)}
              className="relative transition-transform duration-200 hover:scale-110"
              style={{
                width: 36,
                height: 36,
                borderRadius: "50%",
                backgroundColor: color.hex,
                border: isActive
                  ? "3px solid #FFFFFF"
                  : isLight
                    ? "2px solid #CBD5E1"
                    : "2px solid transparent",
                boxShadow: isActive
                  ? "0 0 0 2px var(--color-sunrise-500), 0 2px 8px rgba(10,31,68,0.12)"
                  : "0 2px 8px rgba(10,31,68,0.08)",
                cursor: "pointer",
              }}
              title={color.name}
              aria-label={`Select ${color.name} color`}
            />
          );
        })}
      </div>
    </div>
  );
}
