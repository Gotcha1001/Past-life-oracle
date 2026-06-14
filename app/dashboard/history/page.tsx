"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { historicalEras } from "@/lib/eras";
import {
  ScrollText,
  Clock,
  ChevronDown,
  ChevronUp,
  Trash2,
} from "lucide-react";

export default function HistoryPage() {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const pastLives = useQuery(api.pastLives.getUserPastLives);
  const deletePastLife = useMutation(api.pastLives.deletePastLife);

  const handleDelete = async (e: React.MouseEvent, id: Id<"pastLives">) => {
    e.stopPropagation();
    setDeletingId(id);
    try {
      await deletePastLife({ id });
    } catch (err) {
      console.error("Failed to delete past life", err);
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (timestamp: number) =>
    new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(timestamp));

  return (
    <div className="min-h-screen p-6 md:p-10">
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10 space-y-2"
      >
        <p className="text-purple-400 font-serif text-xs tracking-[0.5em] uppercase">
          ✦ Akashic Archive ✦
        </p>
        <h1 className="font-serif text-4xl text-white glow-text">
          Past Life Chronicles
        </h1>
        <p className="text-purple-300/60 font-body text-sm max-w-md mx-auto">
          Every past life revealed to you, preserved in the Akashic Records.
        </p>
        <div className="mystical-divider max-w-48 mx-auto" />
      </motion.div>

      <div className="max-w-2xl mx-auto space-y-3">
        {/* Loading */}
        {pastLives === undefined && (
          <div className="text-center py-20">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full mx-auto mb-4"
            />
            <p className="text-purple-400 font-serif text-sm">
              Searching the Akashic Records...
            </p>
          </div>
        )}

        {/* Empty */}
        {pastLives?.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20 mystical-card rounded-2xl p-10"
          >
            <div className="text-4xl mb-4">🔮</div>
            <p className="text-purple-300 font-serif text-lg mb-2">
              No past lives revealed yet
            </p>
            <p className="text-purple-500 font-body text-sm">
              Your first past life story will be preserved here.
            </p>
          </motion.div>
        )}

        {/* List */}
        <AnimatePresence>
          {pastLives?.map((pastLife, i) => {
            const isExpanded = expandedId === pastLife._id;
            const isBeingDeleted = deletingId === pastLife._id;
            const era = historicalEras.find((e) => e.id === pastLife.eraId);

            return (
              <motion.div
                key={pastLife._id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -30, transition: { duration: 0.25 } }}
                transition={{ delay: i * 0.06 }}
                className="mystical-card rounded-xl border border-purple-800/20 overflow-hidden"
              >
                <div
                  className="w-full p-4 flex items-center gap-4 text-left hover:bg-purple-900/20 transition-colors cursor-pointer"
                  onClick={() =>
                    setExpandedId(isExpanded ? null : pastLife._id)
                  }
                >
                  {/* Era colour dot */}
                  <div
                    className="w-10 h-10 rounded-full shrink-0 flex items-center justify-center"
                    style={{
                      backgroundColor: (era?.hex ?? "#8b3ff0") + "33",
                      border: `2px solid ${(era?.hex ?? "#8b3ff0")}80`,
                      boxShadow: `0 0 12px ${(era?.glow ?? "#8b3ff0")}60`,
                    }}
                  >
                    <ScrollText className="w-4 h-4 text-purple-300" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-xs font-serif px-2 py-0.5 rounded-full border text-fuchsia-300 border-fuchsia-700/50 bg-fuchsia-900/30">
                        Past Life
                      </span>
                      <span className="text-xs text-purple-500 font-serif">
                        {pastLife.eraName} · {pastLife.eraYear}
                      </span>
                    </div>
                    <p className="text-white font-serif text-sm font-medium truncate">
                      {pastLife.storyTitle}
                    </p>
                    <p className="text-purple-400 text-xs font-body mt-0.5 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatDate(pastLife.createdAt)}
                    </p>
                  </div>

                  {/* Delete */}
                  <motion.button
                    onClick={(e) => handleDelete(e, pastLife._id as Id<"pastLives">)}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    disabled={isBeingDeleted}
                    className="shrink-0 w-8 h-8 flex items-center justify-center rounded-full text-purple-600 hover:text-red-400 hover:bg-red-900/20 border border-transparent hover:border-red-800/30 transition-all duration-200 disabled:opacity-40"
                    title="Erase this past life"
                  >
                    {isBeingDeleted ? (
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        className="w-3 h-3 border border-red-400 border-t-transparent rounded-full"
                      />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                  </motion.button>

                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-purple-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-purple-400 shrink-0" />
                  )}
                </div>

                {/* Expanded past life */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 pb-4 border-t border-purple-800/20 pt-4 space-y-4">

                        {/* Identity badge */}
                        <p className="text-fuchsia-300 font-serif text-xs italic">
                          ✦ {pastLife.identity}
                        </p>

                        {/* Story */}
                        <p className="text-purple-200/80 font-body text-sm leading-7 whitespace-pre-wrap">
                          {pastLife.story}
                        </p>

                        {/* Soul lesson */}
                        <div
                          className="rounded-xl px-4 py-3 border-l-2"
                          style={{ borderColor: era?.hex ?? "#8b3ff0" }}
                        >
                          <p className="text-xs uppercase tracking-widest text-fuchsia-400 font-serif mb-1">
                            Soul Lesson
                          </p>
                          <p className="text-purple-300 font-body text-xs italic leading-5">
                            {pastLife.soulLesson}
                          </p>
                        </div>

                        {/* Answers */}
                        <div className="pt-2 border-t border-purple-800/20">
                          <p className="text-purple-500 font-serif text-xs mb-2">
                            Answers given:
                          </p>
                          <ul className="space-y-1">
                            {pastLife.answers.map((answer, idx) => (
                              <li key={idx} className="text-purple-300 font-body text-xs">
                                <span className="text-purple-600">Q{idx + 1}:</span>{" "}
                                {answer}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}