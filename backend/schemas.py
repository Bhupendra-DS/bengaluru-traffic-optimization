from pydantic import BaseModel
from typing import Optional, List

class TrafficRequest(BaseModel):
    start_location: str
    destination: str
    class_time: str
    vehicle_mode: str = "driving"  # Options: "driving", "two_wheeler", "transit"
    base_time_min: Optional[float] = None  # Base travel time from Google Maps (in minutes)


class TrafficResponse(BaseModel):
    predicted_volume: float
    travel_time_index: float
    estimated_travel_time_min: float
    delay_minutes: float
    recommended_departure_time: str
    confidence_score: int  # Prediction confidence (0-100)
    explanation_factors: List[str]  # Explainable AI factors
    late_risk_percent: int
    late_risk_level: str
