import UnFilterTranslator from './components/UnFilterTranslator.jsx'

export default function App() {
  return (
    <div className="flex min-h-full flex-col">
      <header className="border-b border-border bg-background/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-4xl flex-col gap-1 px-6 py-8 sm:py-10">
          <h1 className="font-heading text-xl font-semibold tracking-tight sm:text-2xl">
            Un-Filter Translator
          </h1>
          <p className="text-sm text-muted-foreground">
            Say it nicely. We'll say what you actually meant.
          </p>
        </div>
      </header>

      <main className="flex-1 px-6 py-8">
        <div className="mx-auto max-w-4xl">
          <UnFilterTranslator />
        </div>
      </main>

      <footer className="border-t border-border px-6 py-6 text-center text-xs text-muted-foreground">
        No feelings were spared in the making of this app.
      </footer>
    </div>
  )
}
