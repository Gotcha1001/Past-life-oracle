"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { historicalEras } from "@/lib/eras";
import { getOracleQuestions } from "@/lib/questions";
import { CrystalBall } from "@/app/components/CrystalBall";

import { RevealText } from "@/app/components/RevealText";
import { Sparkles, ChevronRight, RotateCcw } from "lucide-react";
import { EraPicker } from "@/app/components/EraPicker";

type Phase = "era" | "questions" | "generating" | "reveal";

export default function OraclePage() {
  const [phase, setPhase] = useState<Phase>("era");
  const [selectedEra, setSelectedEra] = useState<number | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [storyTitle, setStoryTitle] = useState("");
  const [identity, setIdentity] = useState("");
  const [story, setStory] = useState("");
  const [soulLesson, setSoulLesson] = useState("");
  const [revealDone, setRevealDone] = useState(false);
const [questions] = useState<string[]>(() => getOracleQuestions());




  const savePastLife = useMutation(api.pastLives.savePastLife);

  // PHASE 1 — era chosen
  const handleEraSelect = useCallback((eraId: number) => {
    setSelectedEra(eraId);
    setTimeout(() => setPhase("questions"), 600);
  }, []);

  // PHASE 2 — answer submitted
const handleAnswerSubmit = useCallback(async () => {
  if (!currentAnswer.trim()) return;

  const updatedAnswers = [...answers, currentAnswer.trim()];
  const nextQuestion = currentQuestion + 1;

  setAnswers(updatedAnswers);
  setCurrentAnswer("");

  if (nextQuestion < questions.length) {
    setCurrentQuestion(nextQuestion);
  } else {
    // All 10 answered — generate
    setPhase("generating");
    try {
      const era = historicalEras[selectedEra!];
      const response = await fetch("/api/oracle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers: updatedAnswers,
          eraName: era.name,
          eraYear: era.year,
        }),
      });
      const parsed = await response.json();

      if (!parsed.title || !parsed.story) {
        console.error("Bad response from /api/oracle:", parsed);
        setPhase("questions");
        return;
      }

      setStoryTitle(parsed.title);
      setIdentity(parsed.identity);
      setStory(parsed.story);
      setSoulLesson(parsed.soulLesson);

      await savePastLife({
        answers: updatedAnswers,
        eraId: selectedEra!,
        eraName: era.name,
        eraYear: era.year,
        storyTitle: parsed.title,
        identity: parsed.identity,
        story: parsed.story,
        soulLesson: parsed.soulLesson,
      });

      setPhase("reveal");
    } catch (err) {
      console.error("Failed to generate past life", err);
      setPhase("questions");
    }
  }
}, [currentAnswer, answers, currentQuestion, questions, selectedEra, savePastLife]);

  const handleReset = () => {
    setPhase("era");
    setSelectedEra(null);
    setCurrentQuestion(0);
    setAnswers([]);
    setCurrentAnswer("");
    setStoryTitle("");
    setIdentity("");
    setStory("");
    setSoulLesson("");
    setRevealDone(false);
  };

  const era = selectedEra !== null ? historicalEras[selectedEra] : null;

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-2xl">
        <AnimatePresence mode="wait">

          {/* PHASE 1 — ERA */}
          {phase === "era" && (
            <motion.div
              key="era"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-10 text-center"
            >
              <div>
                <h1 className="font-serif text-4xl text-white glow-text mb-3">
                  Past Life Oracle
                </h1>
                <p className="text-purple-300 font-body italic">
                  Choose the era your soul resonates with, then answer 10 questions
                  to reveal who you once were
                </p>
              </div>
              <div className="flex justify-center">
                <CrystalBall size="md" glowing />
              </div>
              <EraPicker selected={selectedEra} onSelect={handleEraSelect} />
            </motion.div>
          )}


         {/* PHASE 2 — QUESTIONS */}
{/* PHASE 2 — QUESTIONS */}
{phase === "questions" && (
  <motion.div
    key="questions-shell"
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -20 }}
    className="space-y-8"
  >
    <div className="text-center space-y-2">
      <span className="text-xs uppercase tracking-widest text-fuchsia-400 font-serif">
        Question {currentQuestion + 1} of {questions.length}
      </span>
      <div className="w-full bg-purple-950/60 rounded-full h-1.5 mt-3">
        <motion.div
          className="h-1.5 rounded-full bg-fuchsia-500"
          animate={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
          transition={{ duration: 0.4 }}
        />
      </div>
    </div>

    <div className="mystical-card rounded-3xl p-10 space-y-8">
      <div className="flex justify-center">
        <div
          className="w-3 h-3 rounded-full"
          style={{
            backgroundColor: era?.hex,
            boxShadow: `0 0 12px ${era?.glow}`,
          }}
        />
      </div>

      {/* Question animates in independently — no unmount/remount */}
      <AnimatePresence mode="wait">
        <motion.h2
          key={`q-text-${currentQuestion}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
          className="font-serif text-2xl text-white text-center leading-relaxed min-h-[4rem]"
        >
          {questions[currentQuestion]}
        </motion.h2>
      </AnimatePresence>

      <textarea
        key={`textarea-${currentQuestion}`}
        value={currentAnswer}
        onChange={(e) => setCurrentAnswer(e.target.value)}
        placeholder="Speak your truth..."
        rows={4}
        autoFocus
        className="w-full bg-black/60 border border-purple-700 focus:border-fuchsia-500 rounded-2xl px-6 py-4 text-white placeholder:text-purple-500 focus:outline-none resize-none font-body text-base leading-relaxed"
        onKeyDown={(e) => {
          if (e.key === "Enter" && e.metaKey) handleAnswerSubmit();
        }}
      />
      <button
        onClick={handleAnswerSubmit}
        disabled={!currentAnswer.trim()}
        className="w-full flex items-center justify-center gap-2 bg-fuchsia-600 hover:bg-fuchsia-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-serif rounded-2xl py-4 text-lg transition-all duration-200"
      >
        {currentQuestion < questions.length - 1 ? (
          <>
            <ChevronRight className="w-5 h-5" /> Continue
          </>
        ) : (
          <>
            <Sparkles className="w-5 h-5" /> Reveal My Past Life
          </>
        )}
      </button>
      <p className="text-center text-purple-600 text-xs">
        ⌘ + Enter to continue
      </p>
    </div>
  </motion.div>
)}
          {/* PHASE 3 — GENERATING */}
          {phase === "generating" && (
            <motion.div
              key="generating"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center space-y-8 py-20"
            >
              <CrystalBall size="lg" glowing />
              <div className="text-center space-y-3">
                <p className="font-serif text-2xl text-white glow-text">
                  Consulting the Akashic Records...
                </p>
                <p className="text-purple-400 font-body italic text-sm">
                  Your past life is emerging from the mists of time
                </p>
              </div>
            </motion.div>
          )}

          {/* PHASE 4 — REVEAL */}
          {phase === "reveal" && (
            <motion.div
              key="reveal"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-8"
            >
              {/* Header */}
              <div className="text-center space-y-2">
                <Sparkles className="w-6 h-6 text-fuchsia-400 mx-auto" />
                <h2 className="font-serif text-3xl text-white glow-text">
                  {storyTitle}
                </h2>
                <p className="text-purple-400 font-body italic text-sm">
                  {era?.name} · {era?.year}
                </p>
                <div
                  className="w-8 h-0.5 mx-auto rounded-full"
                  style={{ backgroundColor: era?.hex }}
                />
              </div>

              {/* Identity badge */}
              <div className="text-center">
                <span
                  className="inline-block px-4 py-1.5 rounded-full text-sm font-serif text-white border"
                  style={{
                    borderColor: era?.hex,
                    boxShadow: `0 0 10px ${era?.glow}`,
                  }}
                >
                  {identity}
                </span>
              </div>

              {/* Story card */}
              <div className="mystical-card rounded-3xl p-10">
                <div className="flex justify-center mb-8">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{
                      backgroundColor: era?.hex,
                      boxShadow: `0 0 20px ${era?.glow}`,
                    }}
                  />
                </div>
                <p className="font-body text-purple-100 leading-8 text-base whitespace-pre-wrap">
                  {revealDone ? (
                    story
                  ) : (
                    <RevealText
                      text={story}
                      speed={15}
                      onComplete={() => setRevealDone(true)}
                    />
                  )}
                </p>
              </div>

              {/* Soul lesson — appears after story finishes */}
              {revealDone && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <div
                    className="mystical-card rounded-2xl px-8 py-6 border-l-2"
                    style={{ borderColor: era?.hex }}
                  >
                    <p className="text-xs uppercase tracking-widest text-fuchsia-400 font-serif mb-2">
                      Soul Lesson
                    </p>
                    <p className="font-body text-purple-200 italic leading-7">
                      {soulLesson}
                    </p>
                  </div>

                  <button
                    onClick={handleReset}
                    className="w-full flex items-center justify-center gap-2 border border-purple-700 hover:border-fuchsia-500 text-purple-300 hover:text-white rounded-2xl py-3 font-serif transition-all duration-200"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Consult the Oracle Again
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}