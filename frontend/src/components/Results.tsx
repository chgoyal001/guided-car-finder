import { useState } from 'react'
import type { ScoredCar } from '../types'
import CarCard from './CarCard'
import Compare from './Compare'

interface Props {
  results: ScoredCar[]
  onRestart: () => void
}

export default function Results({ results, onRestart }: Props) {
  const [compareIds, setCompareIds] = useState<number[]>([])

  function toggle(id: number) {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length >= 3 ? prev : [...prev, id],
    )
  }

  const compareCars = results.filter((c) => compareIds.includes(c.id))

  // Empty state — no car fit the buyer's budget/filters.
  if (results.length === 0) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <div className="mb-3 text-4xl">🔍</div>
        <h2 className="mb-2 text-lg font-semibold">No cars matched your budget</h2>
        <p className="mb-6 text-sm text-slate-500">
          Nothing in the catalogue fits those filters — most likely the budget is a
          little tight. Try widening your budget or relaxing a preference, and you'll
          usually find a few good options.
        </p>
        <button
          onClick={onRestart}
          className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Adjust my answers
        </button>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">Your top {results.length} matches</h2>
          <p className="text-sm text-slate-500">
            Ranked by how well they fit your answers. Tick “Compare” on 2–3 cars to
            see them side by side.
          </p>
        </div>
        <button
          onClick={onRestart}
          className="shrink-0 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          Start over
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {results.map((car) => (
          <CarCard
            key={car.id}
            car={car}
            selected={compareIds.includes(car.id)}
            disabled={compareIds.length >= 3}
            onToggle={toggle}
          />
        ))}
      </div>

      {compareCars.length >= 2 ? (
        <Compare cars={compareCars} onClear={() => setCompareIds([])} />
      ) : compareCars.length === 1 ? (
        <p className="mt-6 text-center text-sm text-slate-500">
          Pick one more car to compare.
        </p>
      ) : null}
    </div>
  )
}
