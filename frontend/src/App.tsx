import { useEffect, useState } from 'react'
import { getCars, recommend } from './api'
import type { RecommendRequest, ScoredCar } from './types'
import Questionnaire from './components/Questionnaire'
import Results from './components/Results'

type View = 'form' | 'results'

export default function App() {
  const [catalogueSize, setCatalogueSize] = useState<number | null>(null)
  const [offline, setOffline] = useState(false)

  const [view, setView] = useState<View>('form')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [results, setResults] = useState<ScoredCar[]>([])

  // Prove the backend connection on load and show the catalogue size.
  useEffect(() => {
    getCars()
      .then((cars) => setCatalogueSize(cars.length))
      .catch(() => setOffline(true))
  }, [])

  async function handleSubmit(req: RecommendRequest) {
    setLoading(true)
    setError(null)
    try {
      const res = await recommend(req)
      setResults(res.results)
      setView('results')
    } catch {
      setError('Something went wrong reaching the server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function restart() {
    setResults([])
    setError(null)
    setView('form')
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight">🚗 Guided Car Finder</h1>
            <p className="text-sm text-slate-500">
              Answer a few questions, get a shortlist you can trust.
            </p>
          </div>
          <span
            className={
              'rounded-full px-3 py-1 text-xs font-medium ' +
              (offline
                ? 'bg-red-100 text-red-700'
                : catalogueSize !== null
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-slate-100 text-slate-500')
            }
          >
            {offline
              ? 'Backend offline'
              : catalogueSize !== null
                ? `${catalogueSize} cars in catalogue`
                : 'Connecting…'}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-10">
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {view === 'form' ? (
          <Questionnaire onSubmit={handleSubmit} loading={loading} />
        ) : (
          <Results results={results} onRestart={restart} />
        )}
      </main>
    </div>
  )
}
