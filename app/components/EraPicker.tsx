"use client";
import { motion } from "framer-motion";
import { historicalEras } from "@/lib/eras";
import { cn } from "@/lib/utils";

interface EraPickerProps {
  selected: number | null;
  onSelect: (id: number) => void;
}

export function EraPicker({ selected, onSelect }: EraPickerProps) {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <p className="text-purple-300 font-body text-sm italic">
          Close your eyes. Breathe. Then choose the era your soul feels drawn to...
        </p>
      </div>
      <div className="flex flex-col gap-3">
        {historicalEras.map((era, i) => (
          <motion.button
            key={era.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08, type: "spring", stiffness: 200 }}
            whileHover={{ scale: 1.02, x: 4 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelect(era.id)}
            className={cn(
              "relative w-full flex items-center gap-4 px-6 py-4 rounded-2xl border transition-all duration-300 text-left",
              selected === era.id
                ? "border-white/40 bg-white/5"
                : "border-purple-800/40 bg-black/30 hover:border-purple-600/60",
            )}
            style={{
              boxShadow:
                selected === era.id
                  ? `0 0 20px ${era.glow}40, inset 0 0 20px ${era.glow}10`
                  : undefined,
            }}
          >
            {/* Era colour dot */}
            <div
              className="w-3 h-3 rounded-full shrink-0"
              style={{
                backgroundColor: era.hex,
                boxShadow: `0 0 8px ${era.glow}`,
              }}
            />

            {/* Era name + year */}
            <div className="flex-1">
              <p className="font-serif text-white text-base">{era.name}</p>
              <p className="text-purple-400 text-xs font-body">{era.year}</p>
            </div>

            {/* Selected indicator */}
            {selected === era.id && (
              <motion.span
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-fuchsia-400 text-xs font-serif"
              >
                ✦
              </motion.span>
            )}
          </motion.button>
        ))}
      </div>

      {selected !== null && (
        <motion.p
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center text-sm font-serif text-fuchsia-300/70 italic"
        >
          ✦ The Akashic Records have received your choice ✦
        </motion.p>
      )}
    </div>
  );
}