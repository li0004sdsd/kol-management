from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
import models
import schemas
from auth import get_current_user

router = APIRouter(prefix="/api/performance", tags=["performance"])


@router.get("", response_model=List[schemas.ContentMetricsResponse])
def list_metrics(
    kol_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    query = db.query(models.ContentMetrics)
    if kol_id is not None:
        query = query.filter(models.ContentMetrics.kol_id == kol_id)
    return query.all()


@router.post("", response_model=schemas.ContentMetricsResponse, status_code=status.HTTP_201_CREATED)
def create_metrics(
    metrics_data: schemas.ContentMetricsCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    brief = db.query(models.ContentBrief).filter(
        models.ContentBrief.id == metrics_data.content_brief_id
    ).first()
    if not brief:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Content brief not found")
    kol = db.query(models.KOL).filter(models.KOL.id == metrics_data.kol_id).first()
    if not kol:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="KOL not found")
    data = metrics_data.model_dump()
    if data.get("recorded_at") is None:
        data["recorded_at"] = datetime.utcnow()
    new_metrics = models.ContentMetrics(**data)
    db.add(new_metrics)
    db.commit()
    db.refresh(new_metrics)
    return new_metrics


@router.get("/kol/{kol_id}", response_model=List[schemas.ContentMetricsResponse])
def get_kol_metrics(
    kol_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    kol = db.query(models.KOL).filter(models.KOL.id == kol_id).first()
    if not kol:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="KOL not found")
    metrics = db.query(models.ContentMetrics).filter(
        models.ContentMetrics.kol_id == kol_id
    ).all()
    return metrics


@router.get("/{metric_id}", response_model=schemas.ContentMetricsResponse)
def get_metric(
    metric_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    metric = db.query(models.ContentMetrics).filter(models.ContentMetrics.id == metric_id).first()
    if not metric:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Metric record not found")
    return metric


@router.put("/{metric_id}", response_model=schemas.ContentMetricsResponse)
def update_metric(
    metric_id: int,
    metrics_data: schemas.ContentMetricsUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    metric = db.query(models.ContentMetrics).filter(models.ContentMetrics.id == metric_id).first()
    if not metric:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Metric record not found")
    update_data = metrics_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(metric, field, value)
    db.commit()
    db.refresh(metric)
    return metric


@router.delete("/{metric_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_metric(
    metric_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    metric = db.query(models.ContentMetrics).filter(models.ContentMetrics.id == metric_id).first()
    if not metric:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Metric record not found")
    db.delete(metric)
    db.commit()
