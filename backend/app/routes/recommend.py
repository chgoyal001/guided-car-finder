"""The recommendation endpoint — the core of the product."""
from __future__ import annotations

from fastapi import APIRouter

from app.database import fetch_all_cars
from app.models import RecommendRequest, RecommendResponse
from app.scoring import recommend_cars

router = APIRouter(tags=["recommend"])


@router.post("/recommend", response_model=RecommendResponse)
def recommend(req: RecommendRequest) -> RecommendResponse:
    """Return the top 5 cars matching the buyer's answers, best match first.

    Body fields: `budget_min`/`budget_max` (required), plus optional
    `body_type`, `use_case` (city/highway/family) and `fuel`, and a list of
    `must_haves` (e.g. high_safety, high_mileage, 7_seater).

    Cars priced above `budget_max` are filtered out entirely — an unaffordable
    car is useless to a buyer, so it never appears. Every remaining car is
    scored 0-100 by the recommendation engine and the highest scorers are
    returned, each with the plain-English reasons it was chosen.
    """
    cars = fetch_all_cars()
    return RecommendResponse(results=recommend_cars(req, cars))
