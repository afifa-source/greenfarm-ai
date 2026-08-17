from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel


class SignupRequest(BaseModel):
    name: str
    phone: str
    password: str
    role: Literal["farmer", "officer"]
    region: Optional[str] = None
    organization: Optional[str] = None
    farmer_count: Optional[int] = None


class LoginRequest(BaseModel):
    phone: str
    password: str


class UserOut(BaseModel):
    id: int
    name: str
    phone: str
    role: str
    region: Optional[str] = None
    organization: Optional[str] = None
    farmer_count: Optional[int] = None

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class FieldIn(BaseModel):
    lat: float
    lng: float
    acres: Optional[float] = None
    soil_type: Optional[str] = None
    water_source: Optional[str] = None
    previous_crop: Optional[str] = None
    recommended_crop: Optional[str] = None
    confidence_score: Optional[float] = None
    predicted_yield: Optional[float] = None


class FieldOut(FieldIn):
    id: int
    owner_id: int
    created_at: datetime

    class Config:
        from_attributes = True


class FarmerIn(BaseModel):
    name: str
    phone: Optional[str] = None
    region: Optional[str] = None
    field_lat: Optional[float] = None
    field_lng: Optional[float] = None
    acres: Optional[float] = None
    water_source: Optional[str] = None
    previous_crop: Optional[str] = None


class FarmerOut(FarmerIn):
    id: int
    officer_id: int
    created_at: datetime

    class Config:
        from_attributes = True


class CropReasoningRequest(BaseModel):
    crop_name: str
    temp: float
    rain: float
    moisture: float
    change: float
    risk_label: str


class FieldRecommendationRequest(BaseModel):
    lat: float
    lon: float
    acres: float
    soil_type: str
    water_source: str
    crop_name: str
    confidence_pct: int
    temp: float
    rain: float
    moisture: float
    change: float
    risk_label: str
    previous_crop: Optional[str] = None


class PestDiagnosisRequest(BaseModel):
    image_base64: str  # full data: URL, e.g. "data:image/png;base64,...."
