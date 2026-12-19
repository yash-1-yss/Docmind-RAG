import { useEffect, useRef, useState } from 'react'
import { RotateCcw, SlidersHorizontal } from 'lucide-react'

const DEFAULT_TOP_K = 5
const DEFAULT_MIN_SIMILARITY = 0.5

export default function RagSettingsPopover({
  topK,
  minSimilarity,
  onChangeTopK,
  onChangeMinSimilarity,
  onReset,
}) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)

  const isCustomized =
    topK !== DEFAULT_TOP_K ||
    Math.abs(minSimilarity - DEFAULT_MIN_SIMILARITY) > 0.001

  useEffect(() => {
    if (!open) return

    function handlePointerDown(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
      }
    }

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('touchstart', handlePointerDown)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('touchstart', handlePointerDown)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="RAG retrieval settings"
        title="Retrieval settings"
        className={`relative flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
          open || isCustomized
            ? 'border-accent-border bg-accent-soft text-accent-on-soft'
            : 'border-line bg-elevated-soft text-content-secondary hover:border-line-strong hover:bg-elevated-strong hover:text-content'
        }`}
      >
        <SlidersHorizontal size={13} />
        <span className="hidden sm:inline">Tuning</span>
        {isCustomized && (
          <span
            aria-hidden="true"
            className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-accent ring-2 ring-canvas"
          />
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="RAG retrieval settings"
          className="absolute right-0 top-full z-40 mt-2 w-72 rounded-2xl border border-line bg-elevated p-4 text-content"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <div className="mb-3.5 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-semibold text-content">
                Retrieval Settings
              </h3>
              <p className="text-[11px] text-content-faint">
                Controls vector search parameters
              </p>
            </div>
            <button
              type="button"
              onClick={onReset}
              disabled={!isCustomized}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-accent-text transition hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RotateCcw size={11} />
              <span>Reset defaults</span>
            </button>
          </div>

          <div className="space-y-4">
            {/* Top K chunks */}
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="rag-topk-slider"
                  className="text-xs font-medium text-content-secondary"
                >
                  Top K chunks
                </label>
                <span className="rounded-md border border-accent-border bg-accent-soft px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-accent-on-soft">
                  {topK}
                </span>
              </div>
              <input
                id="rag-topk-slider"
                type="range"
                min={1}
                max={15}
                step={1}
                value={topK}
                onChange={(e) => onChangeTopK(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-elevated-strong accent-accent"
              />
              <div className="mt-1 flex items-center justify-between text-[10px] text-content-faint">
                <span>1 (focused)</span>
                <span>15 (broad)</span>
              </div>
            </div>

            {/* Min Similarity */}
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="rag-similarity-slider"
                  className="text-xs font-medium text-content-secondary"
                >
                  Min Similarity
                </label>
                <span className="rounded-md border border-accent-border bg-accent-soft px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-accent-on-soft">
                  {minSimilarity.toFixed(2)}
                </span>
              </div>
              <input
                id="rag-similarity-slider"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={minSimilarity}
                onChange={(e) => onChangeMinSimilarity(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-elevated-strong accent-accent"
              />
              <div className="mt-1 flex items-center justify-between text-[10px] text-content-faint">
                <span>0.00 (any match)</span>
                <span>1.00 (exact)</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

