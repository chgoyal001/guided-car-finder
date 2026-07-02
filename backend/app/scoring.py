"""The recommendation engine — the heart of the product.

Every car is scored 0-100 on how well it fits the buyer's answers, and each
score comes with plain-English reasons. Two design rules matter most:

1. Explainable & deterministic — the same answers always produce the same
   ranking, and we can always say *why* a car was recommended.
2. Budget is a hard ceiling — a car priced above the buyer's max is never
   shown. An unaffordable car is useless to a buyer, however good it is.
"""
from __future__ import annotations

from app.models import RecommendRequest, ScoredCar

# Each factor's contribution to the 0-100 base score (weights sum to 100).
WEIGHTS = {
    "budget": 25,
    "body_type": 20,
    "use_case": 20,
    "mileage": 15,
    "safety": 10,
    "fuel": 10,
}
MUST_HAVE_BONUS = 6      # extra points for each satisfied must-have
MILEAGE_FOR_FULL = 28.0  # kmpl that earns full mileage points


def _sentence(text: str) -> str:
    return text[:1].upper() + text[1:]


def _use_case_fit(car: dict, use_case: str) -> tuple[float, str | None]:
    """How well the car suits the intended use → (0..1 fit, optional reason)."""
    body = car["body_type"]
    if use_case == "family":
        if car["seats"] >= 7:
            return 1.0, "7 seats — ideal for a family"
        if car["seats"] == 6:
            return 0.8, "6 seats — good for a family"
        if body in ("SUV", "MUV"):
            return 0.5, None
        return 0.2, None
    if use_case == "city":
        eff = 1.0 if car["fuel"] == "electric" else min(car["mileage_kmpl"] / MILEAGE_FOR_FULL, 1.0)
        size = 1.0 if body == "hatchback" else 0.6 if body in ("SUV", "sedan") else 0.5
        frac = 0.6 * eff + 0.4 * size
        return frac, ("efficient and easy to run in the city" if frac >= 0.7 else None)
    if use_case == "highway":
        safe = car["safety_rating"] / 5
        size = 1.0 if body in ("SUV", "sedan", "MUV") else 0.5
        frac = 0.6 * safe + 0.4 * size
        return frac, ("safe and stable for highway driving" if frac >= 0.7 else None)
    return 1.0, None


def _must_have_met(car: dict, mh: str) -> bool:
    if mh == "high_safety":
        return car["safety_rating"] >= 4
    if mh == "high_mileage":
        return car["fuel"] == "electric" or car["mileage_kmpl"] >= 20
    if mh in ("7_seater", "seven_seater", "spacious"):
        return car["seats"] >= 7
    if mh in ("electric", "cng", "diesel", "petrol"):
        return car["fuel"] == mh
    return False


_MH_LABELS = {
    "high_safety": "high safety",
    "high_mileage": "great mileage",
    "7_seater": "7 seats",
    "seven_seater": "7 seats",
    "spacious": "extra space",
    "electric": "electric",
    "cng": "CNG",
    "diesel": "diesel",
    "petrol": "petrol",
}


def score_car(car: dict, req: RecommendRequest) -> tuple[float, list[str]]:
    """Return (raw score, reasons). Assumes the car is already within budget."""
    reasons: list[str] = []
    score = 0.0

    # Budget — within the requested band scores full; below the floor is still
    # affordable so we trim only slightly. (Over budget is filtered out earlier.)
    if req.budget_min <= car["price_inr"] <= req.budget_max:
        score += WEIGHTS["budget"]
        reasons.append(f"Fits your ₹{req.budget_min:,}–₹{req.budget_max:,} budget")
    else:
        score += WEIGHTS["budget"] * 0.85
        reasons.append("Comfortably under your budget")

    # Body type
    if not req.body_type or car["body_type"] == req.body_type:
        score += WEIGHTS["body_type"]
        if req.body_type:
            reasons.append(f"Matches your {req.body_type} preference")

    # Fuel
    if not req.fuel or car["fuel"] == req.fuel:
        score += WEIGHTS["fuel"]
        if req.fuel:
            reasons.append(f"Runs on {req.fuel}, as you asked")
    else:
        score += WEIGHTS["fuel"] * 0.3

    # Use case
    if req.use_case:
        frac, reason = _use_case_fit(car, req.use_case)
        score += WEIGHTS["use_case"] * frac
        if reason:
            reasons.append(_sentence(reason))
    else:
        score += WEIGHTS["use_case"]

    # Safety (always contributes)
    score += WEIGHTS["safety"] * (car["safety_rating"] / 5)
    if car["safety_rating"] >= 5:
        reasons.append("Top 5-star safety rating")
    elif car["safety_rating"] == 4:
        reasons.append("Strong 4-star safety rating")

    # Mileage / running cost
    if car["fuel"] == "electric":
        score += WEIGHTS["mileage"]
        reasons.append("Electric — very low running cost")
    else:
        score += WEIGHTS["mileage"] * min(car["mileage_kmpl"] / MILEAGE_FOR_FULL, 1.0)
        if car["mileage_kmpl"] >= 20:
            reasons.append(f"Excellent mileage ({car['mileage_kmpl']} kmpl)")

    # Must-haves — strong boosts plus a clear reason
    for mh in req.must_haves:
        if _must_have_met(car, mh):
            score += MUST_HAVE_BONUS
            reasons.append(f"Has your must-have: {_MH_LABELS.get(mh, mh.replace('_', ' '))}")

    return score, reasons


def recommend_cars(req: RecommendRequest, cars: list[dict], top_n: int = 5) -> list[ScoredCar]:
    """Drop over-budget cars, score the rest, return the best `top_n`."""
    affordable = [c for c in cars if c["price_inr"] <= req.budget_max]

    scored = []
    for car in affordable:
        raw, reasons = score_car(car, req)
        scored.append((raw, car, reasons))

    # Best score first; break ties by lower price (better value for the buyer).
    scored.sort(key=lambda t: (-t[0], t[1]["price_inr"]))

    return [
        ScoredCar(**car, score=min(round(raw), 100), reasons=reasons)
        for raw, car, reasons in scored[:top_n]
    ]
