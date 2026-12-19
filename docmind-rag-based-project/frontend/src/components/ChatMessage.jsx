import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import {
  AlertCircle,
  BookOpen,
  Check,
  Clock,
  Copy,
  Sparkles,
} from 'lucide-react'
import { formatDuration } from '../utils/format'
import CitationCard from './CitationCard'

const BR_TAG_REGEX = /<br\s*\/?>/gi

function splitBrNodes(value) {
  const parts = value.split(BR_TAG_REGEX)
  if (parts.length === 1) return null

  const nodes = []
  for (let i = 0; i < parts.length; i++) {
    if (parts[i]) {
      nodes.push({ type: 'text', value: parts[i] })
    }
    if (i < parts.length - 1) {
      nodes.push({
        type: 'element',
        tagName: 'br',
        properties: {},
        children: [],
      })
    }
  }
  return nodes
}

// Safely convert only <br>, <br/>, and <br /> tags into real <br> elements
// (including inside GFM table cells) without enabling rehype-raw.
function rehypeBrTags() {
  return (tree) => {
    const transformChildren = (node) => {
      if (!node || !Array.isArray(node.children)) return
      if (
        node.type === 'element' &&
        (node.tagName === 'code' || node.tagName === 'pre')
      ) {
        return
      }

      const nextChildren = []
      let changed = false

      for (const child of node.children) {
        if (
          (child.type === 'text' || child.type === 'raw') &&
          typeof child.value === 'string'
        ) {
          const replacement = splitBrNodes(child.value)
          if (replacement) {
            nextChildren.push(...replacement)
            changed = true
            continue
          }
        } else {
          transformChildren(child)
        }
        nextChildren.push(child)
      }

      if (changed) {
        node.children = nextChildren
      }
    }

    transformChildren(tree)
  }
}

const MARKDOWN_COMPONENTS = {
  table: ({ children }) => (
    <div className="table-wrapper">
      <table>{children}</table>
    </div>
  ),
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ),
}

export default function ChatMessage({ message }) {
  const [copied, setCopied] = useState(false)
  const isUser = message.role === 'user'

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(message.content || '')
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard API unavailable
    }
  }

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-tr-sm border border-accent-border bg-user-bubble px-4 py-2.5 text-[14.5px] leading-relaxed text-content sm:max-w-[75%]">
          <p className="whitespace-pre-wrap break-words">{message.content}</p>
        </div>
      </div>
    )
  }

  const citations = message.citations || []
  const duration = formatDuration(message.responseTimeMs)

  return (
    <div className="group flex items-start gap-3">
      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent-text ring-1 ring-inset ring-accent-border">
        <Sparkles size={14} />
      </div>

      <div className="min-w-0 flex-1 space-y-3">
        {message.isError ? (
          <div className="flex items-start gap-2.5 rounded-2xl border border-danger-border bg-danger-soft px-4 py-3 text-sm text-danger-text">
            <AlertCircle
              size={16}
              className="mt-0.5 shrink-0 text-danger-dot"
            />
            <span>{message.content}</span>
          </div>
        ) : (
          <div className="rounded-2xl rounded-tl-sm border border-line bg-elevated-soft px-4 py-3.5 sm:px-5">
            <div className="markdown-body">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeBrTags]}
                components={MARKDOWN_COMPONENTS}
              >
                {message.content}
              </ReactMarkdown>
            </div>

            {/* Footer metadata */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2.5 text-[11px] text-content-faint">
              <div className="flex items-center gap-3">
                {duration && (
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Clock size={11} />
                    {duration}
                  </span>
                )}
                {citations.length > 0 && (
                  <span className="inline-flex items-center gap-1 text-content-muted">
                    <BookOpen size={11} className="text-accent-text" />
                    {citations.length}{' '}
                    {citations.length === 1 ? 'citation' : 'citations'}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-content-faint transition hover:bg-elevated-strong hover:text-content"
              >
                {copied ? (
                  <>
                    <Check size={11} className="text-success-text" />
                    <span className="text-success-text">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={11} />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Expandable Citation Cards */}
        {citations.length > 0 && (
          <div className="space-y-1.5">
            <div className="px-0.5 text-[11px] font-medium uppercase tracking-wider text-content-faint">
              Sources ({citations.length})
            </div>
            <div className="grid gap-1.5">
              {citations.map((citation, idx) => (
                <CitationCard
                  key={`${citation.documentId || 'doc'}-${citation.chunkIndex ?? idx}-${idx}`}
                  citation={citation}
                  index={idx}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
