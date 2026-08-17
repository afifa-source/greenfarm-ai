from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from .database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    phone = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    role = Column(String, nullable=False)  # "farmer" | "officer"
    region = Column(String, nullable=True)
    organization = Column(String, nullable=True)
    farmer_count = Column(Integer, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    fields = relationship("Field", back_populates="owner", cascade="all, delete-orphan")
    managed_farmers = relationship("Farmer", back_populates="officer", cascade="all, delete-orphan")


class Field(Base):
    __tablename__ = "fields"

    id = Column(Integer, primary_key=True, index=True)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    lat = Column(Float, nullable=False)
    lng = Column(Float, nullable=False)
    acres = Column(Float, nullable=True)
    soil_type = Column(String, nullable=True)
    water_source = Column(String, nullable=True)
    previous_crop = Column(String, nullable=True)
    recommended_crop = Column(String, nullable=True)
    confidence_score = Column(Float, nullable=True)
    predicted_yield = Column(Float, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    owner = relationship("User", back_populates="fields")


class Farmer(Base):
    __tablename__ = "farmers"

    id = Column(Integer, primary_key=True, index=True)
    officer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    name = Column(String, nullable=False)
    phone = Column(String, nullable=True)
    region = Column(String, nullable=True)
    field_lat = Column(Float, nullable=True)
    field_lng = Column(Float, nullable=True)
    acres = Column(Float, nullable=True)
    water_source = Column(String, nullable=True)
    previous_crop = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    officer = relationship("User", back_populates="managed_farmers")
