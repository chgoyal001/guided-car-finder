// Mirrors the backend's Pydantic schemas (app/models.py).

export interface Car {
  id: number
  make: string
  model: string
  variant: string
  price_inr: number
  body_type: string
  fuel: string
  mileage_kmpl: number
  safety_rating: number
  seats: number
  review: string
}

export interface ScoredCar extends Car {
  score: number
  reasons: string[]
}

export interface RecommendRequest {
  budget_min: number
  budget_max: number
  body_type?: string | null
  use_case?: string | null
  fuel?: string | null
  must_haves: string[]
}

export interface RecommendResponse {
  results: ScoredCar[]
}
