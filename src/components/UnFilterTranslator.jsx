import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, Copy, Loader2 } from 'lucide-react'
import { translateToUnFilter } from '../lib/openrouter.js'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Kbd } from '@/components/ui/kbd'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'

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
    <form onSubmit={handleTranslate} className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Filtered</CardTitle>
            <CardDescription>What was politely said</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value.slice(0, MAX_CHARS))}
              onKeyDown={handleKeyDown}
              placeholder="Type something polished, polite, or carefully worded..."
              rows={8}
              className="min-h-[200px] resize-none"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>
                {input.length}/{MAX_CHARS}
              </span>
              <span className="hidden items-center gap-1.5 sm:flex">
                <Kbd>Enter</Kbd>
                <span>translate</span>
                <span className="text-border">·</span>
                <Kbd>Shift</Kbd>
                <span>+</span>
                <Kbd>Enter</Kbd>
                <span>new line</span>
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Unfiltered</CardTitle>
            <CardDescription>What was actually meant</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="min-h-[200px] text-sm leading-relaxed sm:text-base">
              {loading && <LoadingSkeleton />}
              {!loading && error && (
                <p className="text-sm whitespace-pre-wrap text-destructive">{error}</p>
              )}
              {!loading && !error && output && (
                <p className="whitespace-pre-wrap text-foreground">{output}</p>
              )}
              {!loading && !error && !output && (
                <p className="text-sm italic text-muted-foreground">
                  Translation will appear here.
                </p>
              )}
            </div>

            {output && !loading && !error && (
              <div className="flex justify-end border-t border-border pt-3">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleCopy}
                  className="gap-1.5 text-muted-foreground hover:text-foreground"
                >
                  {copied ? (
                    <>
                      <Check className="size-4 text-muted-foreground" aria-hidden />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="size-4" aria-hidden />
                      Copy
                    </>
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
        <Button
          type="button"
          variant="ghost"
          onClick={handleClear}
          disabled={loading || (!input && !output)}
        >
          Clear
        </Button>
        <Button type="submit" disabled={loading || !input.trim()} className="gap-1.5 sm:min-w-[140px]">
          {loading ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden />
              Translating
            </>
          ) : (
            <>
              Translate
              <ArrowRight className="size-4" aria-hidden />
            </>
          )}
        </Button>
      </div>
    </form>
  )
}

function LoadingSkeleton() {
  return (
    <div className="space-y-3" aria-label="Loading">
      <Skeleton className="h-4 w-[85%]" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-[70%]" />
      <p className="flex items-center gap-2 pt-1 text-xs text-muted-foreground">
        <Loader2 className="size-3.5 animate-spin shrink-0" aria-hidden />
        Working on it…
      </p>
    </div>
  )
}
