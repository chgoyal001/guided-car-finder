import type { ScoredCar } from '../types'

interface Props {
  car: ScoredCar
  selected: boolean
  disabled: boolean
  onToggle: (id: number) => void
}

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

function stars(rating: number): string {
  return '★'.repeat(rating) + '☆'.repeat(5 - rating)
}

export default function CarCard({ car, selected, disabled, onToggle }: Props) {
  return (
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold leading-tight">
            {car.make} {car.model}
          </h3>
          <p className="text-sm text-slate-500">{car.variant}</p>
        </div>
        <div className="shrink-0 rounded-lg bg-indigo-600 px-2.5 py-1 text-center text-white">
          <div className="text-lg font-bold leading-none">{car.score}</div>
          <div className="text-[10px] uppercase tracking-wide opacity-80">match</div>
        </div>
      </div>

      <p className="mb-3 text-xl font-bold">{inr.format(car.price_inr)}</p>

      <div className="mb-3 grid grid-cols-2 gap-y-1 text-sm text-slate-600">
        <span className="capitalize">{car.body_type}</span>
        <span className="capitalize">{car.fuel}</span>
        <span>{car.fuel === 'electric' ? 'Electric' : `${car.mileage_kmpl} kmpl`}</span>
        <span>{car.seats} seats</span>
        <span className="col-span-2 text-amber-500" title={`${car.safety_rating}/5 safety`}>
          {stars(car.safety_rating)}
        </span>
      </div>

      <ul className="mb-4 space-y-1 text-sm">
        {car.reasons.map((reason, i) => (
          <li key={i} className="flex gap-2 text-slate-700">
            <span className="text-emerald-600">✓</span>
            <span>{reason}</span>
          </li>
        ))}
      </ul>

      <p className="mb-4 mt-auto text-sm italic text-slate-500">“{car.review}”</p>

      <label
        className={
          'flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm ' +
          (selected
            ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
            : 'border-slate-200 text-slate-600') +
          (disabled && !selected ? ' cursor-not-allowed opacity-40' : '')
        }
      >
        <input
          type="checkbox"
          checked={selected}
          disabled={disabled && !selected}
          onChange={() => onToggle(car.id)}
          className="h-4 w-4"
        />
        Compare
      </label>
    </div>
  )
}
