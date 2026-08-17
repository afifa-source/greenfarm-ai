from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db
from ..deps import get_current_user

router = APIRouter(prefix="/farmers", tags=["farmers"])


def require_officer(user: models.User = Depends(get_current_user)) -> models.User:
    if user.role != "officer":
        raise HTTPException(status_code=403, detail="Only extension officers can manage farmers.")
    return user


@router.get("", response_model=List[schemas.FarmerOut])
def list_farmers(db: Session = Depends(get_db), officer: models.User = Depends(require_officer)):
    return db.query(models.Farmer).filter(models.Farmer.officer_id == officer.id).all()


@router.post("", response_model=schemas.FarmerOut)
def add_farmer(payload: schemas.FarmerIn, db: Session = Depends(get_db), officer: models.User = Depends(require_officer)):
    farmer = models.Farmer(officer_id=officer.id, **payload.model_dump())
    db.add(farmer)
    db.commit()
    db.refresh(farmer)
    return farmer


@router.put("/{farmer_id}", response_model=schemas.FarmerOut)
def update_farmer(farmer_id: int, payload: schemas.FarmerIn, db: Session = Depends(get_db), officer: models.User = Depends(require_officer)):
    farmer = db.query(models.Farmer).filter(models.Farmer.id == farmer_id, models.Farmer.officer_id == officer.id).first()
    if not farmer:
        raise HTTPException(status_code=404, detail="Farmer not found.")
    for key, value in payload.model_dump().items():
        setattr(farmer, key, value)
    db.commit()
    db.refresh(farmer)
    return farmer


@router.delete("/{farmer_id}")
def remove_farmer(farmer_id: int, db: Session = Depends(get_db), officer: models.User = Depends(require_officer)):
    farmer = db.query(models.Farmer).filter(models.Farmer.id == farmer_id, models.Farmer.officer_id == officer.id).first()
    if not farmer:
        raise HTTPException(status_code=404, detail="Farmer not found.")
    db.delete(farmer)
    db.commit()
    return {"ok": True}
