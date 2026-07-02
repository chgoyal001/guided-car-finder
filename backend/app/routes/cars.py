"""Endpoints for browsing the car catalogue."""
from __future__ import annotations

from fastapi import APIRouter, HTTPException

from app.database import fetch_all_cars, fetch_car
from app.models import Car

router = APIRouter(tags=["cars"])


@router.get("/cars", response_model=list[Car])
def list_cars():
    """Return the full car catalogue, ordered by id.

    The frontend calls this on load to show how many cars are available and
    to power browsing/lookup. No filtering happens here — ranking is the job
    of the /recommend endpoint.
    """
    return fetch_all_cars()


@router.get("/cars/{car_id}", response_model=Car)
def get_car(car_id: int):
    """Return a single car by its id, or 404 if no car has that id."""
    car = fetch_car(car_id)
    if car is None:
        raise HTTPException(status_code=404, detail=f"Car {car_id} not found")
    return car
