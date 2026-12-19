import { useEffect, useRef, useState } from 'react'
import {
  ArrowUp,
  Check,
  Copy,
  FileText,
  Layers,
  Menu,
  MessageSquarePlus,
  Sparkles,
  X,
} from 'lucide-react'
import { shortId } from '../utils/format'
import ChatMessage from './ChatMessage'
import RagSettingsPopover from './RagSettingsPopover'

const ALL_DOC_PROMPTS = [
  'Summarize the key takeaways across my documents',
  'Create a comparison table of the main topics covered',
  'What are the most important dates, figures, or action items?',
]

const SINGLE_DOC_PROMPTS = [
  'Give me a structured summary of this document',
  'Extract key findings and present them in a table',
  'List all action items, risks, or recommendations mentioned',
]

export default function ChatWorkspace({
  messages,
  sending,
  onSendMessage,
  selectedDocument,
  onClearSelectedDoc,
  conversationId,
  onNewChat,
  onOpenSidebar,
  hasIndexedDocs,
  topK,
  minSimilarity,
  onChangeTopK,
  onChangeMinSimilarity,
  onResetRagSettings,
}) {
  const [input, setInput] = useState('')
  const [copiedId, setCopiedId] = useState(false)
  const messagesEndRef = useRef(null)
  const textareaRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, sending])

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 168)}px`
  }, [input])

  function handleSubmit(e) {
    e?.preventDefault()
    const trimmed = input.trim()
    if (!trimmed || sending) return
    setInput('')
    onSendMessage(trimmed)
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  async function handleCopyConversationId() {
    if (!conversationId) return
    try {
      await navigator.clipboard.writeText(conversationId)
      setCopiedId(true)
      setTimeout(() => setCopiedId(false), 1600)
    } catch {
      // Clipboard API unavailable
    }
  }

  const starterPrompts = selectedDocument
    ? SINGLE_DOC_PROMPTS
    : ALL_DOC_PROMPTS

  const activeDocName =
    selectedDocument?.filename || selectedDocument?.fileName || null

  return (
    <main className="flex min-w-0 flex-1 flex-col bg-canvas">
      {/* Top Workspace Header */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-line bg-header px-3.5 backdrop-blur-md sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Open documents sidebar"
            className="rounded-lg p-1.5 text-content-muted transition hover:bg-elevated-strong hover:text-content lg:hidden"
          >
            <Menu size={18} />
          </button>

          {activeDocName ? (
            <div className="flex min-w-0 items-center gap-2 rounded-lg border border-accent-border bg-accent-soft px-2.5 py-1">
              <FileText size={13} className="shrink-0 text-accent-text" />
              <span
                title={activeDocName}
                className="truncate text-xs font-medium text-accent-on-soft"
              >
                {activeDocName}
              </span>
              <button
                type="button"
                onClick={onClearSelectedDoc}
                title="Switch back to all documents"
                aria-label="Clear selected document filter"
                className="shrink-0 rounded p-0.5 text-accent-text transition hover:bg-accent-soft hover:text-content"
              >
                <X size={12} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-lg border border-line bg-elevated-soft px-2.5 py-1">
              <Layers size={13} className="shrink-0 text-content-muted" />
              <span className="truncate text-xs font-medium text-content-secondary">
                All indexed documents
              </span>
            </div>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <RagSettingsPopover
            topK={topK}
            minSimilarity={minSimilarity}
            onChangeTopK={onChangeTopK}
            onChangeMinSimilarity={onChangeMinSimilarity}
            onReset={onResetRagSettings}
          />

          {conversationId && (
            <button
              type="button"
              onClick={handleCopyConversationId}
              title={`Conversation ID: ${conversationId} (click to copy)`}
              className="hidden items-center gap-1.5 rounded-lg border border-line bg-elevated-soft px-2.5 py-1 font-mono text-[11px] text-content-faint transition hover:border-line-strong hover:text-content-secondary sm:flex"
            >
              <span>id:{shortId(conversationId, 8)}</span>
              {copiedId ? (
                <Check size={11} className="text-success-text" />
              ) : (
                <Copy size={11} />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onNewChat}
            title="Start new conversation"
            className="flex items-center gap-1.5 rounded-lg border border-line bg-elevated-soft px-2.5 py-1.5 text-xs font-medium text-content-secondary transition hover:border-line-strong hover:bg-elevated-strong hover:text-content"
          >
            <MessageSquarePlus size={14} />
            <span className="hidden sm:inline">New</span>
          </button>
        </div>
      </header>

      {/* Message Feed */}
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-6">
        <div className="mx-auto flex max-w-3xl flex-col gap-6">
          {messages.length === 0 ? (
            <div className="flex min-h-[55vh] flex-col items-center justify-center py-8 text-center">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent-text ring-1 ring-inset ring-accent-border">
                <Sparkles size={22} />
              </div>

              <h1 className="text-2xl font-semibold tracking-tight text-content">
                Ask anything about your documents
              </h1>

              <p className="mt-2 max-w-md text-sm leading-relaxed text-content-muted">
                {activeDocName ? (
                  <>
                    Querying{' '}
                    <span className="font-medium text-content">
                      {activeDocName}
                    </span>
                    . Answers include expandable citations with page numbers and
                    similarity scores.
                  </>
                ) : hasIndexedDocs ? (
                  'Searching across all of your indexed documents. Select a specific file from the sidebar to narrow the scope.'
                ) : (
                  'Upload a PDF or text document in the left sidebar to index it, then ask questions to get grounded, cited answers.'
                )}
              </p>

              <div className="mt-8 grid w-full max-w-xl gap-2.5 sm:grid-cols-3">
                {starterPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => onSendMessage(prompt)}
                    className="rounded-xl border border-line bg-elevated-soft p-3.5 text-left text-xs leading-relaxed text-content-secondary transition hover:border-accent-border hover:bg-elevated hover:text-content"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => <ChatMessage key={msg.id} message={msg} />)
          )}

          {/* Thinking / Loading Indicator */}
          {sending && (
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent-text ring-1 ring-inset ring-accent-border">
                <Sparkles size={14} className="animate-pulse" />
              </div>
              <div className="flex items-center gap-2.5 rounded-2xl rounded-tl-sm border border-line bg-elevated-soft px-4 py-3 text-xs text-content-muted">
                <div className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-accent [animation-delay:-0.3s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-accent [animation-delay:-0.15s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-accent" />
                </div>
                <span>Searching vectors &amp; generating answer…</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Bottom Composer */}
      <div className="shrink-0 border-t border-line bg-composer px-4 pb-4 pt-3 backdrop-blur-md sm:px-6">
        <form onSubmit={handleSubmit} className="mx-auto max-w-3xl">
          <div className="relative flex items-end gap-2 rounded-2xl border border-line-strong bg-elevated p-2 pl-4 transition focus-within:border-accent focus-within:ring-2 focus-within:ring-accent-ring">
            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={sending}
              placeholder={
                activeDocName
                  ? `Ask about ${activeDocName}…`
                  : 'Ask a question across your documents…'
              }
              className="max-h-42 min-h-[28px] flex-1 resize-none bg-transparent py-1.5 text-sm leading-relaxed text-content placeholder-content-faint outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={!input.trim() || sending}
              aria-label="Send message"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-fg transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:bg-elevated-strong disabled:text-content-faint"
            >
              <ArrowUp size={16} strokeWidth={2.25} />
            </button>
          </div>
          <div className="mt-2 flex items-center justify-between px-1 text-[11px] text-content-faint">
            <span>
              Press{' '}
              <kbd className="rounded border border-line bg-elevated px-1 py-0.5 font-mono text-[10px] text-content-muted">
                Enter
              </kbd>{' '}
              to send ·{' '}
              <kbd className="rounded border border-line bg-elevated px-1 py-0.5 font-mono text-[10px] text-content-muted">
                Shift+Enter
              </kbd>{' '}
              for newline
            </span>
            <span className="hidden truncate sm:inline">
              {activeDocName
                ? 'Scoped to 1 document'
                : 'Scoped to all documents'}
            </span>
          </div>
        </form>
      </div>
    </main>
  )
}
