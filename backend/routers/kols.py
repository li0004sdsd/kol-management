from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
import models
import schemas
from auth import get_current_user

router = APIRouter(prefix="/api/kols", tags=["kols"])


@router.get("", response_model=List[schemas.KOLResponse])
def list_kols(
    platform: Optional[models.PlatformEnum] = None,
    category: Optional[models.CategoryEnum] = None,
    is_active: Optional[bool] = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    query = db.query(models.KOL)
    if platform is not None:
        query = query.filter(models.KOL.platform == platform)
    if category is not None:
        query = query.filter(models.KOL.category == category)
    if is_active is not None:
        query = query.filter(models.KOL.is_active == is_active)
    return query.all()


@router.post("", response_model=schemas.KOLResponse, status_code=status.HTTP_201_CREATED)
def create_kol(
    kol_data: schemas.KOLCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    new_kol = models.KOL(**kol_data.model_dump())
    db.add(new_kol)
    db.commit()
    db.refresh(new_kol)
    return new_kol


@router.get("/{kol_id}", response_model=schemas.KOLResponse)
def get_kol(
    kol_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    kol = db.query(models.KOL).filter(models.KOL.id == kol_id).first()
    if not kol:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="KOL not found")
    return kol


@router.put("/{kol_id}", response_model=schemas.KOLResponse)
def update_kol(
    kol_id: int,
    kol_data: schemas.KOLUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    kol = db.query(models.KOL).filter(models.KOL.id == kol_id).first()
    if not kol:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="KOL not found")
    update_data = kol_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(kol, field, value)
    db.commit()
    db.refresh(kol)
    return kol


@router.delete("/{kol_id}", response_model=schemas.KOLResponse)
def delete_kol(
    kol_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    kol = db.query(models.KOL).filter(models.KOL.id == kol_id).first()
    if not kol:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="KOL not found")
    kol.is_active = False
    db.commit()
    db.refresh(kol)
    return kol
