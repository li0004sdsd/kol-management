from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session
from database import get_db
import models
import schemas
from auth import get_current_user

router = APIRouter(prefix="/api/analytics", tags=["analytics"])


@router.get("/overview", response_model=schemas.OverviewResponse)
def get_overview(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    total_kols = db.query(func.count(models.KOL.id)).scalar()
    active_kols = db.query(func.count(models.KOL.id)).filter(models.KOL.is_active == True).scalar()

    status_counts = db.query(
        models.ContentBrief.status,
        func.count(models.ContentBrief.id)
    ).group_by(models.ContentBrief.status).all()
    content_by_status = {str(s.value): c for s, c in status_counts}

    metrics_agg = db.query(
        func.coalesce(func.sum(models.ContentMetrics.views), 0),
        func.coalesce(func.sum(models.ContentMetrics.likes), 0),
        func.coalesce(func.sum(models.ContentMetrics.comments), 0),
        func.coalesce(func.sum(models.ContentMetrics.shares), 0),
        func.coalesce(func.sum(models.ContentMetrics.conversions), 0),
        func.coalesce(func.sum(models.ContentMetrics.revenue_generated), 0.0),
    ).first()

    return schemas.OverviewResponse(
        total_kols=total_kols or 0,
        active_kols=active_kols or 0,
        content_by_status=content_by_status,
        total_views=int(metrics_agg[0]),
        total_likes=int(metrics_agg[1]),
        total_comments=int(metrics_agg[2]),
        total_shares=int(metrics_agg[3]),
        total_conversions=int(metrics_agg[4]),
        total_revenue=float(metrics_agg[5]),
    )


@router.get("/roi", response_model=List[schemas.ROIItem])
def get_roi(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    kols = db.query(models.KOL).all()
    result = []
    for kol in kols:
        total_budget = db.query(
            func.coalesce(func.sum(models.ContentBrief.budget), 0.0)
        ).filter(models.ContentBrief.kol_id == kol.id).scalar()

        metrics_agg = db.query(
            func.coalesce(func.sum(models.ContentMetrics.revenue_generated), 0.0),
            func.coalesce(func.sum(models.ContentMetrics.views), 0),
            func.coalesce(func.sum(models.ContentMetrics.conversions), 0),
        ).filter(models.ContentMetrics.kol_id == kol.id).first()

        total_revenue = float(metrics_agg[0])
        total_views = int(metrics_agg[1])
        total_conversions = int(metrics_agg[2])
        total_budget_val = float(total_budget)

        if total_budget_val > 0:
            roi_percent = ((total_revenue - total_budget_val) / total_budget_val) * 100
        else:
            roi_percent = 0.0

        result.append(schemas.ROIItem(
            kol_id=kol.id,
            kol_name=kol.name,
            total_budget=total_budget_val,
            total_revenue=total_revenue,
            roi_percent=roi_percent,
            total_views=total_views,
            total_conversions=total_conversions,
        ))
    return result


@router.get("/category-performance", response_model=List[schemas.CategoryPerformanceItem])
def get_category_performance(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    rows = db.query(
        models.KOL.category,
        func.count(func.distinct(models.KOL.id)),
        func.coalesce(func.sum(models.ContentMetrics.views), 0),
        func.coalesce(func.sum(models.ContentMetrics.likes), 0),
        func.coalesce(func.sum(models.ContentMetrics.comments), 0),
        func.coalesce(func.sum(models.ContentMetrics.shares), 0),
        func.coalesce(func.sum(models.ContentMetrics.conversions), 0),
        func.coalesce(func.sum(models.ContentMetrics.revenue_generated), 0.0),
    ).outerjoin(models.ContentMetrics, models.KOL.id == models.ContentMetrics.kol_id
    ).group_by(models.KOL.category).all()

    result = []
    for row in rows:
        result.append(schemas.CategoryPerformanceItem(
            category=str(row[0].value),
            kol_count=int(row[1]),
            total_views=int(row[2]),
            total_likes=int(row[3]),
            total_comments=int(row[4]),
            total_shares=int(row[5]),
            total_conversions=int(row[6]),
            total_revenue=float(row[7]),
        ))
    return result


@router.get("/top-performers", response_model=List[schemas.TopPerformerItem])
def get_top_performers(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    rows = db.query(
        models.KOL.id,
        models.KOL.name,
        models.KOL.platform,
        models.KOL.category,
        func.coalesce(func.sum(models.ContentMetrics.views), 0).label("total_views"),
        func.coalesce(func.sum(models.ContentMetrics.likes), 0).label("total_likes"),
        func.coalesce(func.sum(models.ContentMetrics.comments), 0).label("total_comments"),
    ).outerjoin(models.ContentMetrics, models.KOL.id == models.ContentMetrics.kol_id
    ).group_by(models.KOL.id
    ).order_by(
        (func.coalesce(func.sum(models.ContentMetrics.views), 0) +
         func.coalesce(func.sum(models.ContentMetrics.likes), 0) +
         func.coalesce(func.sum(models.ContentMetrics.comments), 0)).desc()
    ).limit(10).all()

    result = []
    for row in rows:
        total_views = int(row[4])
        total_likes = int(row[5])
        total_comments = int(row[6])
        result.append(schemas.TopPerformerItem(
            kol_id=row[0],
            kol_name=row[1],
            platform=str(row[2].value),
            category=str(row[3].value),
            total_views=total_views,
            total_likes=total_likes,
            total_comments=total_comments,
            total_engagement=total_views + total_likes + total_comments,
        ))
    return result


@router.get("/bottom-performers", response_model=List[schemas.TopPerformerItem])
def get_bottom_performers(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    rows = db.query(
        models.KOL.id,
        models.KOL.name,
        models.KOL.platform,
        models.KOL.category,
        func.coalesce(func.sum(models.ContentMetrics.views), 0).label("total_views"),
        func.coalesce(func.sum(models.ContentMetrics.likes), 0).label("total_likes"),
        func.coalesce(func.sum(models.ContentMetrics.comments), 0).label("total_comments"),
    ).outerjoin(models.ContentMetrics, models.KOL.id == models.ContentMetrics.kol_id
    ).group_by(models.KOL.id
    ).order_by(
        (func.coalesce(func.sum(models.ContentMetrics.views), 0) +
         func.coalesce(func.sum(models.ContentMetrics.likes), 0) +
         func.coalesce(func.sum(models.ContentMetrics.comments), 0)).asc()
    ).limit(10).all()

    result = []
    for row in rows:
        total_views = int(row[4])
        total_likes = int(row[5])
        total_comments = int(row[6])
        result.append(schemas.TopPerformerItem(
            kol_id=row[0],
            kol_name=row[1],
            platform=str(row[2].value),
            category=str(row[3].value),
            total_views=total_views,
            total_likes=total_likes,
            total_comments=total_comments,
            total_engagement=total_views + total_likes + total_comments,
        ))
    return result


@router.get("/cost-per-engagement", response_model=List[schemas.CostPerEngagementItem])
def get_cost_per_engagement(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    kols = db.query(models.KOL).all()
    result = []
    for kol in kols:
        total_budget = db.query(
            func.coalesce(func.sum(models.ContentBrief.budget), 0.0)
        ).filter(models.ContentBrief.kol_id == kol.id).scalar()

        metrics_agg = db.query(
            func.coalesce(func.sum(models.ContentMetrics.views), 0),
            func.coalesce(func.sum(models.ContentMetrics.likes), 0),
            func.coalesce(func.sum(models.ContentMetrics.comments), 0),
        ).filter(models.ContentMetrics.kol_id == kol.id).first()

        total_engagements = int(metrics_agg[0]) + int(metrics_agg[1]) + int(metrics_agg[2])
        total_budget_val = float(total_budget)

        if total_engagements > 0:
            cost_per_engagement = total_budget_val / total_engagements
        else:
            cost_per_engagement = 0.0

        result.append(schemas.CostPerEngagementItem(
            kol_id=kol.id,
            kol_name=kol.name,
            total_budget=total_budget_val,
            total_engagements=total_engagements,
            cost_per_engagement=cost_per_engagement,
        ))
    return result
