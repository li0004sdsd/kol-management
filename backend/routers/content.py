from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
import models
import schemas
from auth import get_current_user

router = APIRouter(prefix="/api/content", tags=["content"])


@router.get("", response_model=List[schemas.ContentBriefResponse])
def list_content_briefs(
    kol_id: Optional[int] = None,
    status: Optional[models.ContentStatusEnum] = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    query = db.query(models.ContentBrief)
    if kol_id is not None:
        query = query.filter(models.ContentBrief.kol_id == kol_id)
    if status is not None:
        query = query.filter(models.ContentBrief.status == status)
    return query.all()


@router.post("", response_model=schemas.ContentBriefResponse, status_code=status.HTTP_201_CREATED)
def create_content_brief(
    brief_data: schemas.ContentBriefCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    kol = db.query(models.KOL).filter(models.KOL.id == brief_data.kol_id).first()
    if not kol:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="KOL not found")
    new_brief = models.ContentBrief(**brief_data.model_dump(), assigned_by=current_user.id)
    db.add(new_brief)
    db.commit()
    db.refresh(new_brief)
    return new_brief


@router.get("/{brief_id}", response_model=schemas.ContentBriefResponse)
def get_content_brief(
    brief_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    brief = db.query(models.ContentBrief).filter(models.ContentBrief.id == brief_id).first()
    if not brief:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Content brief not found")
    return brief


@router.put("/{brief_id}", response_model=schemas.ContentBriefResponse)
def update_content_brief(
    brief_id: int,
    brief_data: schemas.ContentBriefUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    brief = db.query(models.ContentBrief).filter(models.ContentBrief.id == brief_id).first()
    if not brief:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Content brief not found")
    if brief_data.kol_id is not None:
        kol = db.query(models.KOL).filter(models.KOL.id == brief_data.kol_id).first()
        if not kol:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="KOL not found")
    update_data = brief_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(brief, field, value)
    db.commit()
    db.refresh(brief)
    return brief


@router.delete("/{brief_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_content_brief(
    brief_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    brief = db.query(models.ContentBrief).filter(models.ContentBrief.id == brief_id).first()
    if not brief:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Content brief not found")
    db.delete(brief)
    db.commit()
