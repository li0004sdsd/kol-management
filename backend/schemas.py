from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, EmailStr
from models import CategoryEnum, ContentStatusEnum, PlatformEnum


class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str
    email: str
    is_active: bool
    created_at: datetime


class Token(BaseModel):
    access_token: str
    token_type: str


class TokenData(BaseModel):
    username: Optional[str] = None


class KOLCreate(BaseModel):
    name: str
    platform: PlatformEnum
    category: CategoryEnum
    followers: Optional[int] = 0
    engagement_rate: Optional[float] = 0.0
    contact_email: Optional[str] = None
    contact_phone: Optional[str] = None
    notes: Optional[str] = None
    is_active: Optional[bool] = True


class KOLUpdate(BaseModel):
    name: Optional[str] = None
    platform: Optional[PlatformEnum] = None
    category: Optional[CategoryEnum] = None
    followers: Optional[int] = None
    engagement_rate: Optional[float] = None
    contact_email: Optional[str] = None
    contact_phone: Optional[str] = None
    notes: Optional[str] = None
    is_active: Optional[bool] = None


class KOLResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    platform: PlatformEnum
    category: CategoryEnum
    followers: int
    engagement_rate: float
    contact_email: Optional[str]
    contact_phone: Optional[str]
    notes: Optional[str]
    is_active: bool
    created_at: datetime
    updated_at: datetime


class ContentBriefCreate(BaseModel):
    title: str
    description: Optional[str] = None
    kol_id: int
    status: Optional[ContentStatusEnum] = ContentStatusEnum.draft
    due_date: Optional[datetime] = None
    budget: Optional[float] = 0.0


class ContentBriefUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    kol_id: Optional[int] = None
    status: Optional[ContentStatusEnum] = None
    due_date: Optional[datetime] = None
    budget: Optional[float] = None


class ContentBriefResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: Optional[str]
    kol_id: int
    assigned_by: int
    status: ContentStatusEnum
    due_date: Optional[datetime]
    budget: float
    created_at: datetime
    updated_at: datetime


class ContentMetricsCreate(BaseModel):
    content_brief_id: int
    kol_id: int
    views: Optional[int] = 0
    likes: Optional[int] = 0
    comments: Optional[int] = 0
    shares: Optional[int] = 0
    conversions: Optional[int] = 0
    revenue_generated: Optional[float] = 0.0
    recorded_at: Optional[datetime] = None


class ContentMetricsUpdate(BaseModel):
    views: Optional[int] = None
    likes: Optional[int] = None
    comments: Optional[int] = None
    shares: Optional[int] = None
    conversions: Optional[int] = None
    revenue_generated: Optional[float] = None
    recorded_at: Optional[datetime] = None


class ContentMetricsResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    content_brief_id: int
    kol_id: int
    views: int
    likes: int
    comments: int
    shares: int
    conversions: int
    revenue_generated: float
    recorded_at: datetime


class OverviewResponse(BaseModel):
    total_kols: int
    active_kols: int
    content_by_status: dict
    total_views: int
    total_likes: int
    total_comments: int
    total_shares: int
    total_conversions: int
    total_revenue: float


class ROIItem(BaseModel):
    kol_id: int
    kol_name: str
    total_budget: float
    total_revenue: float
    roi_percent: float
    total_views: int
    total_conversions: int


class CategoryPerformanceItem(BaseModel):
    category: str
    kol_count: int
    total_views: int
    total_likes: int
    total_comments: int
    total_shares: int
    total_conversions: int
    total_revenue: float


class TopPerformerItem(BaseModel):
    kol_id: int
    kol_name: str
    platform: str
    category: str
    total_views: int
    total_likes: int
    total_comments: int
    total_engagement: int


class CostPerEngagementItem(BaseModel):
    kol_id: int
    kol_name: str
    total_budget: float
    total_engagements: int
    cost_per_engagement: float
