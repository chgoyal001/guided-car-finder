import { useState } from 'react'
import type { RecommendRequest } from '../types'

interface Props {
  onSubmit: (req: RecommendRequest) => void
  loading: boolean
}

const BUDGETS = [
  { label: 'Under ₹6 Lakh', min: 0, max: 600000 },
  { label: '₹6–10 Lakh', min: 600000, max: 1000000 },
  { label: '₹10–15 Lakh', min: 1000000, max: 1500000 },
  { label: '₹15–20 Lakh', min: 1500000, max: 2000000 },
  { label: '₹20–30 Lakh', min: 2000000, max: 3000000 },
  { label: 'Above ₹30 Lakh', min: 3000000, max: 100000000 },
]

const BODY_TYPES = [
  { label: 'Any', value: null },
  { label: 'Hatchback', value: 'hatchback' },
  { label: 'Sedan', value: 'sedan' },
  { label: 'SUV', value: 'SUV' },
  { label: 'MUV / MPV', value: 'MUV' },
]

const USE_CASES = [
  { label: 'Any', value: null },
  { label: 'City commute', value: 'city' },
  { label: 'Highway trips', value: 'highway' },
  { label: 'Family car', value: 'family' },
]

const FUELS = [
  { label: 'Any', value: null },
  { label: 'Petrol', value: 'petrol' },
  { label: 'Diesel', value: 'diesel' },
  { label: 'CNG', value: 'cng' },
  { label: 'Electric', value: 'electric' },
]

const MUST_HAVES = [
  { label: 'High safety (4–5★)', value: 'high_safety' },
  { label: 'Great mileage', value: 'high_mileage' },
  { label: '7 seats', value: '7_seater' },
]

const STEPS = ['Budget', 'Body type', 'Use case', 'Fuel', 'Must-haves']

export default function Questionnaire({ onSubmit, loading }: Props) {
  const [step, setStep] = useState(0)
  const [budgetIdx, setBudgetIdx] = useState<number | null>(null)
  const [bodyType, setBodyType] = useState<string | null>(null)
  const [useCase, setUseCase] = useState<string | null>(null)
  const [fuel, setFuel] = useState<string | null>(null)
  const [mustHaves, setMustHaves] = useState<string[]>([])

  const isLast = step === STEPS.length - 1
  const canProceed = step !== 0 || budgetIdx !== null

  function submit() {
    if (budgetIdx === null) return
    const b = BUDGETS[budgetIdx]
    onSubmit({
      budget_min: b.min,
      budget_max: b.max,
      body_type: bodyType,
      use_case: useCase,
      fuel,
      must_haves: mustHaves,
    })
  }

  function next() {
    if (isLast) submit()
    else setStep((s) => s + 1)
  }

  function toggleMustHave(v: string) {
    setMustHaves((prev) => (prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]))
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <div className="mb-2 flex justify-between text-xs font-medium text-slate-500">
          <span>{STEPS[step]}</span>
          <span>
            Step {step + 1} of {STEPS.length}
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-slate-200">
          <div
            className="h-1.5 rounded-full bg-indigo-600 transition-all"
            style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        {step === 0 && (
          <OptionGrid
            title="What's your budget?"
            options={BUDGETS.map((b, i) => ({
              label: b.label,
              active: budgetIdx === i,
              onClick: () => setBudgetIdx(i),
            }))}
          />
        )}
        {step === 1 && (
          <OptionGrid
            title="Any body-type preference?"
            options={BODY_TYPES.map((o) => ({
              label: o.label,
              active: bodyType === o.value,
              onClick: () => setBodyType(o.value),
            }))}
          />
        )}
        {step === 2 && (
          <OptionGrid
            title="How will you mainly use it?"
            options={USE_CASES.map((o) => ({
              label: o.label,
              active: useCase === o.value,
              onClick: () => setUseCase(o.value),
            }))}
          />
        )}
        {step === 3 && (
          <OptionGrid
            title="Preferred fuel?"
            options={FUELS.map((o) => ({
              label: o.label,
              active: fuel === o.value,
              onClick: () => setFuel(o.value),
            }))}
          />
        )}
        {step === 4 && (
          <OptionGrid
            title="Any must-haves? (pick any that apply)"
            multi
            options={MUST_HAVES.map((o) => ({
              label: o.label,
              active: mustHaves.includes(o.value),
              onClick: () => toggleMustHave(o.value),
            }))}
          />
        )}

        <div className="mt-6 flex items-center justify-between">
          <button
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-40"
          >
            Back
          </button>
          <button
            onClick={next}
            disabled={!canProceed || loading}
            className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"
          >
            {loading ? 'Finding matches…' : isLast ? 'See my matches' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  )
}

interface Opt {
  label: string
  active: boolean
  onClick: () => void
}

function OptionGrid({ title, options, multi }: { title: string; options: Opt[]; multi?: boolean }) {
  return (
    <div>
      <h2 className="mb-4 text-lg font-semibold">{title}</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {options.map((o) => (
          <button
            key={o.label}
            onClick={o.onClick}
            className={
              'rounded-xl border px-4 py-3 text-sm font-medium transition ' +
              (o.active
                ? 'border-indigo-600 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300')
            }
          >
            {multi && o.active ? '✓ ' : ''}
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}
