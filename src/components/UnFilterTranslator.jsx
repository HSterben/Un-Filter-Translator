import { useEffect, useRef, useState } from 'react'
import { translateToUnFilter } from '../lib/openrouter.js'

const MAX_CHARS = 1000

export default function UnFilterTranslator() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const abortRef = useRef(null)

  useEffect(() => {
    return () => abortRef.current?.abort()
  }, [])

  async function handleTranslate(e) {
    e?.preventDefault?.()
    const text = input.trim()
    if (!text || loading) return

    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setLoading(true)
    setError('')
    setOutput('')
    setCopied(false)

    try {
      const result = await translateToUnFilter(text, { signal: controller.signal })
      setOutput(result)
    } catch (err) {
      if (err.name === 'AbortError') return
      setError(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  function handleKeyDown(e) {
    // Enter submits, Shift+Enter inserts a newline.
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleTranslate()
    }
  }

  async function handleCopy() {
    if (!output) return
    try {
      await navigator.clipboard.writeText(output)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      /* ignore */
    }
  }

  function handleClear() {
    setInput('')
    setOutput('')
    setError('')
    abortRef.current?.abort()
    setLoading(false)
  }

  return (
    <form onSubmit={handleTranslate} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <Panel
          label="Filtered"
          sublabel="What you politely said"
          accent="from-neutral-700 to-neutral-600"
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value.slice(0, MAX_CHARS))}
            onKeyDown={handleKeyDown}
            placeholder="Type something polished, polite, or carefully worded..."
            rows={8}
            className="w-full resize-none bg-transparent text-base sm:text-lg text-neutral-100 placeholder:text-neutral-500 outline-none"
          />
          <div className="mt-3 flex items-center justify-between text-xs text-neutral-500">
            <span>
              {input.length}/{MAX_CHARS}
            </span>
            <span className="hidden sm:block">
              <kbd className="px-1.5 py-0.5 rounded bg-neutral-800 border border-neutral-700 text-neutral-300 font-mono text-[10px]">
                Enter
              </kbd>{' '}
              to translate ·{' '}
              <kbd className="px-1.5 py-0.5 rounded bg-neutral-800 border border-neutral-700 text-neutral-300 font-mono text-[10px]">
                Shift
              </kbd>
              +
              <kbd className="px-1.5 py-0.5 rounded bg-neutral-800 border border-neutral-700 text-neutral-300 font-mono text-[10px]">
                Enter
              </kbd>{' '}
              for new line
            </span>
          </div>
        </Panel>

        <Panel
          label="Unfiltered"
          sublabel="What you actually meant"
          accent="from-fuchsia-500 to-purple-600"
          glow
        >
          <div className="min-h-[200px] text-base sm:text-lg leading-relaxed">
            {loading && <LoadingDots />}
            {!loading && error && (
              <p className="text-rose-400 text-sm whitespace-pre-wrap">{error}</p>
            )}
            {!loading && !error && output && (
              <p className="text-neutral-100 whitespace-pre-wrap">{output}</p>
            )}
            {!loading && !error && !output && (
              <p className="text-neutral-500 italic">
                Your gloriously unfiltered translation will appear here.
              </p>
            )}
          </div>

          {output && !loading && !error && (
            <div className="mt-3 flex items-center justify-end">
              <button
                type="button"
                onClick={handleCopy}
                className="text-xs text-neutral-400 hover:text-white transition-colors inline-flex items-center gap-1.5"
              >
                {copied ? (
                  <>
                    <CheckIcon /> Copied
                  </>
                ) : (
                  <>
                    <CopyIcon /> Copy
                  </>
                )}
              </button>
            </div>
          )}
        </Panel>
      </div>

      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2">
        <button
          type="button"
          onClick={handleClear}
          disabled={loading || (!input && !output)}
          className="px-4 py-2.5 rounded-xl text-sm text-neutral-300 hover:text-white hover:bg-white/5 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Clear
        </button>
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="px-5 py-2.5 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-fuchsia-500 to-purple-600 shadow-lg shadow-fuchsia-500/20 hover:shadow-fuchsia-500/40 hover:scale-[1.02] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 transition-all inline-flex items-center justify-center gap-2 min-w-[140px]"
        >
          {loading ? (
            <>
              <Spinner />
              Un-filtering
            </>
          ) : (
            <>
              Translate
              <ArrowIcon />
            </>
          )}
        </button>
      </div>
    </form>
  )
}

function Panel({ label, sublabel, children, accent, glow }) {
  return (
    <div
      className={`relative rounded-2xl border border-white/10 bg-neutral-900/60 backdrop-blur-sm p-5 sm:p-6 transition-shadow ${
        glow ? 'shadow-xl shadow-fuchsia-500/5' : ''
      }`}
    >
      <div className="flex items-center gap-2 mb-3">
        <span
          className={`h-2 w-2 rounded-full bg-gradient-to-br ${accent}`}
          aria-hidden
        />
        <span className="text-xs uppercase tracking-wider text-neutral-300 font-medium">
          {label}
        </span>
        <span className="text-xs text-neutral-500">— {sublabel}</span>
      </div>
      {children}
    </div>
  )
}

function LoadingDots() {
  return (
    <div className="space-y-3" aria-label="Loading">
      <div className="h-4 w-3/4 rounded shimmer" />
      <div className="h-4 w-5/6 rounded shimmer" />
      <div className="h-4 w-2/3 rounded shimmer" />
      <div className="flex items-center gap-1.5 pt-2 text-xs text-neutral-500">
        <span className="inline-block h-1.5 w-1.5 rounded-full bg-fuchsia-400 animate-bounce [animation-delay:-0.3s]" />
        <span className="inline-block h-1.5 w-1.5 rounded-full bg-fuchsia-400 animate-bounce [animation-delay:-0.15s]" />
        <span className="inline-block h-1.5 w-1.5 rounded-full bg-fuchsia-400 animate-bounce" />
        <span className="ml-2">stripping the polite filter...</span>
      </div>
    </div>
  )
}

function Spinner() {
  return (
    <svg
      className="animate-spin h-4 w-4 text-white"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="3"
      />
      <path
        className="opacity-90"
        fill="currentColor"
        d="M4 12a8 8 0 0 1 8-8v3a5 5 0 0 0-5 5H4z"
      />
    </svg>
  )
}

function ArrowIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="currentColor"
      className="h-4 w-4"
    >
      <path
        fillRule="evenodd"
        d="M3 10a.75.75 0 0 1 .75-.75h10.638L10.23 5.29a.75.75 0 1 1 1.04-1.08l5.5 5.25a.75.75 0 0 1 0 1.08l-5.5 5.25a.75.75 0 1 1-1.04-1.08l4.158-3.96H3.75A.75.75 0 0 1 3 10Z"
        clipRule="evenodd"
      />
    </svg>
  )
}

function CopyIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="currentColor"
      className="h-3.5 w-3.5"
    >
      <path d="M7 3.5A1.5 1.5 0 0 1 8.5 2h3.879a1.5 1.5 0 0 1 1.06.44l3.122 3.12A1.5 1.5 0 0 1 17 6.622V12.5a1.5 1.5 0 0 1-1.5 1.5H8.5A1.5 1.5 0 0 1 7 12.5v-9Z" />
      <path d="M4.5 6A1.5 1.5 0 0 0 3 7.5v9A1.5 1.5 0 0 0 4.5 18h7a1.5 1.5 0 0 0 1.5-1.5V15H8.5A2.5 2.5 0 0 1 6 12.5V6h-1.5Z" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="currentColor"
      className="h-3.5 w-3.5 text-emerald-400"
    >
      <path
        fillRule="evenodd"
        d="M16.704 5.29a1 1 0 0 1 .006 1.414l-7.5 7.6a1 1 0 0 1-1.42.006l-3.5-3.5a1 1 0 1 1 1.414-1.414l2.79 2.79 6.795-6.89a1 1 0 0 1 1.415-.006Z"
        clipRule="evenodd"
      />
    </svg>
  )
}
