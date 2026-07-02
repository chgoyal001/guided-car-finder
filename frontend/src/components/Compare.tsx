import type { ScoredCar } from '../types'

interface Props {
  cars: ScoredCar[]
  onClear: () => void
}

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const ROWS: { label: string; value: (c: ScoredCar) => string }[] = [
  { label: 'Match score', value: (c) => `${c.score}/100` },
  { label: 'Price', value: (c) => inr.format(c.price_inr) },
  { label: 'Body type', value: (c) => c.body_type },
  { label: 'Fuel', value: (c) => c.fuel },
  { label: 'Mileage', value: (c) => (c.fuel === 'electric' ? 'Electric' : `${c.mileage_kmpl} kmpl`) },
  { label: 'Safety', value: (c) => `${c.safety_rating}/5` },
  { label: 'Seats', value: (c) => `${c.seats}` },
]

export default function Compare({ cars, onClear }: Props) {
  return (
    <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Compare ({cars.length})</h2>
        <button onClick={onClear} className="text-sm font-medium text-indigo-600 hover:underline">
          Clear
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px] border-collapse text-sm">
          <thead>
            <tr>
              <th className="border-b border-slate-200 py-2 text-left font-medium text-slate-500" />
              {cars.map((c) => (
                <th key={c.id} className="border-b border-slate-200 py-2 text-left font-semibold">
                  {c.make} {c.model}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.label}>
                <td className="border-b border-slate-100 py-2 pr-4 font-medium text-slate-500">
                  {row.label}
                </td>
                {cars.map((c) => (
                  <td key={c.id} className="border-b border-slate-100 py-2 capitalize">
                    {row.value(c)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
