import UnFilterTranslator from './components/UnFilterTranslator.jsx'

export default function App() {
  return (
    <div className="min-h-full flex flex-col">
      <header className="px-6 pt-8 pb-4 sm:pt-12 sm:pb-6">
        <div className="mx-auto max-w-5xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-white">
                Un-Filter Translator
              </h1>
              <p className="text-xs text-neutral-400 -mt-0.5">
                Say it nicely. We'll say what you actually meant.
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 px-6 pb-12">
        <div className="mx-auto max-w-5xl">
          <UnFilterTranslator />
        </div>
      </main>

      <footer className="px-6 pb-6 text-center text-xs text-neutral-500">
        No feelings were spared in the making of this app.
      </footer>
    </div>
  )
}
