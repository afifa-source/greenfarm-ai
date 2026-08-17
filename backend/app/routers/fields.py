from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db
from ..deps import get_current_user

router = APIRouter(prefix="/fields", tags=["fields"])


@router.get("", response_model=List[schemas.FieldOut])
def list_fields(db: Session = Depends(get_db), user: models.User = Depends(get_current_user)):
    return (
        db.query(models.Field)
        .filter(models.Field.owner_id == user.id)
        .order_by(models.Field.created_at)
        .all()
    )


@router.post("", response_model=schemas.FieldOut)
def create_field(payload: schemas.FieldIn, db: Session = Depends(get_db), user: models.User = Depends(get_current_user)):
    field = models.Field(owner_id=user.id, **payload.model_dump())
    db.add(field)
    db.commit()
    db.refresh(field)
    return field


@router.delete("/{field_id}")
def delete_field(field_id: int, db: Session = Depends(get_db), user: models.User = Depends(get_current_user)):
    field = db.query(models.Field).filter(models.Field.id == field_id, models.Field.owner_id == user.id).first()
    if not field:
        raise HTTPException(status_code=404, detail="Field not found.")
    db.delete(field)
    db.commit()
    return {"ok": True}
