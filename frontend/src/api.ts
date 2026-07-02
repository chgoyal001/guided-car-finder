// Thin typed API client. All calls are relative (`/api/...`) and go through
// the Vite dev-server proxy to the FastAPI backend.
import type { Car, RecommendRequest, RecommendResponse } from './types'

async function asJson<T>(res: Response): Promise<T> {
  if (!res.ok) throw new Error(`Request failed: ${res.status}`)
  return res.json() as Promise<T>
}

export function getCars(): Promise<Car[]> {
  return fetch('/api/cars').then((r) => asJson<Car[]>(r))
}

export function getCar(id: number): Promise<Car> {
  return fetch(`/api/cars/${id}`).then((r) => asJson<Car>(r))
}

export function recommend(req: RecommendRequest): Promise<RecommendResponse> {
  return fetch('/api/recommend', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  }).then((r) => asJson<RecommendResponse>(r))
}
