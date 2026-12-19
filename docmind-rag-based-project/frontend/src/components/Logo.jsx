import { Sparkles } from 'lucide-react'

export default function Logo({ size = 'md', showTagline = false }) {
  const iconBox =
    size === 'lg'
      ? 'h-10 w-10 rounded-xl'
      : size === 'sm'
        ? 'h-7 w-7 rounded-lg'
        : 'h-8 w-8 rounded-lg'

  const iconSize = size === 'lg' ? 20 : size === 'sm' ? 14 : 16
  const textSize =
    size === 'lg' ? 'text-xl' : size === 'sm' ? 'text-sm' : 'text-[15px]'

  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`${iconBox} flex shrink-0 items-center justify-center bg-gradient-to-br from-accent to-accent-to text-accent-fg shadow-sm`}
      >
        <Sparkles size={iconSize} strokeWidth={2.2} />
      </div>
      <div className="flex flex-col leading-none">
        <span className={`${textSize} font-semibold tracking-tight text-content`}>
          Doc<span className="text-accent-text">Mind</span>
        </span>
        {showTagline && (
          <span className="mt-1 text-[11px] font-medium text-content-faint">
            RAG Document Workspace
          </span>
        )}
      </div>
    </div>
  )
}
