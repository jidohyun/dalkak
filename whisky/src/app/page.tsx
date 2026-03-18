"use client"

import { useState, useMemo, useCallback } from "react"
import { ImageUploadCard } from "@/components/upload/image-upload-card"
import { CombinationTable, type Combination } from "@/components/generation/combination-table"
import { ResultGrid } from "@/components/results/result-grid"
import { Spinner } from "@/components/ui/spinner"
import { useGenerate } from "@/hooks/use-generate"
import { useToast } from "@/components/ui/toast"
import { useLocale } from "@/hooks/use-locale"
import { t, PROMPT_SUGGESTIONS } from "@/lib/i18n"
import type { UploadedImage, GenerationResult } from "@/types"

type Mode = "prompt" | "image"

export default function HomePage() {
  const [mode, setMode] = useState<Mode>("prompt")
  const { locale } = useLocale()

  const [promptText, setPromptText] = useState("")
  const [subjects, setSubjects] = useState<(UploadedImage | null)[]>([null])
  const [scenes, setScenes] = useState<(UploadedImage | null)[]>([null])
  const [styles, setStyles] = useState<(UploadedImage | null)[]>([null])
  const [combinationSelections, setCombinationSelections] = useState<Record<string, boolean>>({})
  const [results, setResults] = useState<GenerationResult[]>([])

  const { generateSingle, generateBatch, isLoading, progress } = useGenerate()
  const { showToast } = useToast()

  const parsedPrompts = promptText
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0)

  const activeSubjects = subjects.filter((s): s is UploadedImage => !!s && !!s.caption)
  const activeScenes = scenes.filter((s): s is UploadedImage => !!s && !!s.caption)
  const activeStyles = styles.filter((s): s is UploadedImage => !!s && !!s.caption)

  const combinations = useMemo(() => {
    if (activeStyles.length === 0) return []
    const combos: Combination[] = []
    const subjectList = activeSubjects.length > 0 ? activeSubjects : [null]
    const sceneList = activeScenes.length > 0 ? activeScenes : [null]
    for (const subject of subjectList) {
      for (const scene of sceneList) {
        for (const style of activeStyles) {
          const id = `${subject?.caption || "none"}_${scene?.caption || "none"}_${style.caption}`
          combos.push({
            id,
            subjectCaption: subject?.caption,
            sceneCaption: scene?.caption,
            styleCaption: style.caption,
            selected: combinationSelections[id] ?? true,
          })
        }
      }
    }
    return combos
  }, [activeSubjects, activeScenes, activeStyles, combinationSelections])

  const selectedCombinations = combinations.filter((c) => c.selected)

  const handleToggle = useCallback((id: string) => {
    setCombinationSelections((prev) => ({ ...prev, [id]: !(prev[id] ?? true) }))
  }, [])

  const handleToggleAll = useCallback(() => {
    const allSelected = combinations.every((c) => c.selected)
    const newSelections: Record<string, boolean> = {}
    for (const combo of combinations) {
      newSelections[combo.id] = !allSelected
    }
    setCombinationSelections(newSelections)
  }, [combinations])

  async function handlePromptGenerate() {
    if (parsedPrompts.length === 0) return
    const requests = parsedPrompts.map((prompt) => ({ styleCaption: prompt }))

    if (requests.length === 1) {
      const result = await generateSingle(requests[0])
      if (result) {
        setResults((prev) => [result, ...prev])
        showToast(t(locale, "imageGenerated"), "success")
      }
    } else {
      const response = await generateBatch(requests)
      if (response) {
        setResults((prev) => [...response.results, ...prev])
        showToast(
          `${response.summary.success}/${response.summary.total} ${t(locale, "imageGenerated")}`,
          response.summary.failed > 0 ? "info" : "success"
        )
      }
    }
  }

  async function handleImageGenerate() {
    if (selectedCombinations.length === 0) return
    const requests = selectedCombinations.map((c) => ({
      subjectCaption: c.subjectCaption,
      sceneCaption: c.sceneCaption,
      styleCaption: c.styleCaption,
    }))

    if (requests.length === 1) {
      const result = await generateSingle(requests[0])
      if (result) {
        setResults((prev) => [result, ...prev])
        showToast(t(locale, "imageGenerated"), "success")
      }
    } else {
      const response = await generateBatch(requests)
      if (response) {
        setResults((prev) => [...response.results, ...prev])
        showToast(
          `${response.summary.success}/${response.summary.total} ${t(locale, "imageGenerated")}`,
          response.summary.failed > 0 ? "info" : "success"
        )
      }
    }
  }

  function handleImageChange(
    setter: React.Dispatch<React.SetStateAction<(UploadedImage | null)[]>>,
    index: number,
    value: UploadedImage | null
  ) {
    setter((prev) => {
      const next = [...prev]
      next[index] = value
      if (value && index === prev.length - 1 && prev.length < 3) {
        next.push(null)
      }
      if (!value && prev.length > 1) {
        next.splice(index, 1)
      }
      return next
    })
  }

  function handleUseSuggestion(text: string) {
    setPromptText((prev) => (prev.trim() === "" ? text : prev + "\n" + text))
  }

  const canGenerate = mode === "prompt" ? parsedPrompts.length > 0 : selectedCombinations.length > 0
  const generateCount = mode === "prompt" ? parsedPrompts.length : selectedCombinations.length
  const suggestions = PROMPT_SUGGESTIONS[locale]

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      {/* Hero */}
      <div className="mb-12">
        <h1 className="text-4xl font-bold tracking-tight text-[#F8FAFC] md:text-5xl">
          {t(locale, "title")}
        </h1>
        <p className="mt-3 max-w-lg text-base text-[#94A3B8]">
          {t(locale, "subtitle")}
        </p>
      </div>

      {/* Mode Switch */}
      <div className="mb-10 flex gap-1 border-b border-[#1E293B]">
        <button
          onClick={() => setMode("prompt")}
          className={`cursor-pointer border-b-2 px-4 pb-3 text-sm font-medium transition-colors duration-200 ${
            mode === "prompt"
              ? "border-[#22C55E] text-[#F8FAFC]"
              : "border-transparent text-[#64748B] hover:text-[#94A3B8]"
          }`}
        >
          {t(locale, "promptTab")}
        </button>
        <button
          onClick={() => setMode("image")}
          className={`cursor-pointer border-b-2 px-4 pb-3 text-sm font-medium transition-colors duration-200 ${
            mode === "image"
              ? "border-[#22C55E] text-[#F8FAFC]"
              : "border-transparent text-[#64748B] hover:text-[#94A3B8]"
          }`}
        >
          {t(locale, "imageTab")}
        </button>
      </div>

      {/* Prompt Mode */}
      {mode === "prompt" && (
        <div className="mb-10 space-y-8 animate-fade-in">
          {/* Prompt Input */}
          <div>
            <label className="mb-2 block text-xs font-medium uppercase tracking-widest text-[#64748B]">
              {t(locale, "promptLabel")}
            </label>
            <textarea
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              placeholder={t(locale, "promptPlaceholder")}
              className="w-full rounded-lg border border-[#1E293B] bg-[#0F172A] p-4 text-sm leading-relaxed text-[#E2E8F0] placeholder:text-[#334155] transition-colors duration-200 focus:border-[#22C55E]/50 focus:ring-1 focus:ring-[#22C55E]/20"
              rows={5}
            />
            {parsedPrompts.length > 0 && (
              <div className="mt-2 flex items-center gap-3">
                <span className="rounded bg-[#22C55E]/10 px-2 py-0.5 text-xs font-medium text-[#22C55E]">
                  {parsedPrompts.length}{t(locale, "promptCount")}
                </span>
                {parsedPrompts.length > 1 && (
                  <span className="text-xs text-[#64748B]">{t(locale, "eachLineNote")}</span>
                )}
              </div>
            )}
          </div>

          {/* Suggestions */}
          <div>
            <h3 className="mb-1 text-xs font-medium uppercase tracking-widest text-[#64748B]">
              {t(locale, "promptSuggestions")}
            </h3>
            <p className="mb-4 text-[13px] text-[#475569]">{t(locale, "tryThese")}</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {suggestions.map((suggestion, i) => (
                <button
                  key={i}
                  onClick={() => handleUseSuggestion(suggestion.text)}
                  className="group cursor-pointer flex items-start gap-3 rounded-lg border border-[#1E293B] bg-[#0F172A] px-4 py-3 text-left transition-all duration-200 hover:border-[#22C55E]/30 hover:bg-[#1E293B]/50"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded bg-[#1E293B] text-[10px] font-bold text-[#64748B] transition-colors group-hover:bg-[#22C55E]/20 group-hover:text-[#22C55E]">
                    {i + 1}
                  </span>
                  <span className="flex-1 text-[13px] leading-snug text-[#94A3B8] transition-colors group-hover:text-[#E2E8F0]">
                    {suggestion.text}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Image Upload Mode */}
      {mode === "image" && (
        <div className="animate-fade-in">
          <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div>
              <h2 className="mb-3 text-xs font-medium uppercase tracking-widest text-[#3B82F6]">
                {t(locale, "subject")}
              </h2>
              <div className="flex flex-col gap-3">
                {subjects.map((subject, i) => (
                  <ImageUploadCard
                    key={`subject-${i}`}
                    type="subject"
                    label={t(locale, "subject")}
                    description={t(locale, "subjectDesc")}
                    value={subject}
                    onChange={(v) => handleImageChange(setSubjects, i, v)}
                  />
                ))}
              </div>
            </div>
            <div>
              <h2 className="mb-3 text-xs font-medium uppercase tracking-widest text-[#10B981]">
                {t(locale, "scene")}
              </h2>
              <div className="flex flex-col gap-3">
                {scenes.map((scene, i) => (
                  <ImageUploadCard
                    key={`scene-${i}`}
                    type="scene"
                    label={t(locale, "scene")}
                    description={t(locale, "sceneDesc")}
                    value={scene}
                    onChange={(v) => handleImageChange(setScenes, i, v)}
                  />
                ))}
              </div>
            </div>
            <div>
              <h2 className="mb-3 text-xs font-medium uppercase tracking-widest text-[#A78BFA]">
                {t(locale, "style")}
              </h2>
              <div className="flex flex-col gap-3">
                {styles.map((style, i) => (
                  <ImageUploadCard
                    key={`style-${i}`}
                    type="style"
                    label={t(locale, "style")}
                    description={t(locale, "styleDesc")}
                    value={style}
                    onChange={(v) => handleImageChange(setStyles, i, v)}
                  />
                ))}
              </div>
            </div>
          </div>

          {combinations.length > 0 && (
            <div className="mb-6">
              <CombinationTable
                subjects={activeSubjects}
                scenes={activeScenes}
                styles={activeStyles}
                combinations={combinations}
                onToggle={handleToggle}
                onToggleAll={handleToggleAll}
              />
            </div>
          )}
        </div>
      )}

      {/* Generate Button */}
      {canGenerate && (
        <div className="mb-12 flex justify-start">
          <button
            onClick={mode === "prompt" ? handlePromptGenerate : handleImageGenerate}
            disabled={isLoading}
            className="cursor-pointer flex items-center gap-2 rounded-lg bg-[#22C55E] px-6 py-2.5 text-sm font-bold text-[#0F172A] transition-all duration-200 hover:bg-[#16A34A] disabled:opacity-50 animate-pulse-glow"
          >
            {isLoading ? (
              <>
                <Spinner size="sm" />
                <span>
                  {t(locale, "generating")}{progress.total > 1 ? ` (${progress.completed}/${progress.total})` : "..."}
                </span>
              </>
            ) : (
              <>
                {generateCount > 1
                  ? `${generateCount}${t(locale, "generateImages")}`
                  : t(locale, "generateImage")}
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M3 8h10m0 0L9 4m4 4L9 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </>
            )}
          </button>
        </div>
      )}

      {/* Results */}
      {results.length > 0 && (
        <div className="animate-slide-up">
          <h2 className="mb-6 text-xs font-medium uppercase tracking-widest text-[#64748B]">
            {t(locale, "results")}
          </h2>
          <ResultGrid results={results} />
        </div>
      )}
    </div>
  )
}
