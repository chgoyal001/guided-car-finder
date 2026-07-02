"""Pydantic schemas — the API's request/response contract."""
from __future__ import annotations

from typing import Optional

from pydantic import BaseModel


class Car(BaseModel):
    id: int
    make: str
    model: str
    variant: str
    price_inr: int
    body_type: str
    fuel: str
    mileage_kmpl: float
    safety_rating: int
    seats: int
    review: str


class RecommendRequest(BaseModel):
    budget_min: int = 0
    budget_max: int
    body_type: Optional[str] = None
    use_case: Optional[str] = None
    fuel: Optional[str] = None
    must_haves: list[str] = []


class ScoredCar(Car):
    score: int
    reasons: list[str]


class RecommendResponse(BaseModel):
    results: list[ScoredCar]
