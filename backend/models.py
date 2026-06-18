import enum
from datetime import datetime
from sqlalchemy import Boolean, Column, DateTime, Enum, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship
from database import Base


class PlatformEnum(str, enum.Enum):
    instagram = "instagram"
    youtube = "youtube"
    tiktok = "tiktok"
    twitter = "twitter"
    weibo = "weibo"
    other = "other"


class CategoryEnum(str, enum.Enum):
    fashion = "fashion"
    beauty = "beauty"
    tech = "tech"
    food = "food"
    travel = "travel"
    fitness = "fitness"
    gaming = "gaming"
    lifestyle = "lifestyle"
    other = "other"


class ContentStatusEnum(str, enum.Enum):
    draft = "draft"
    assigned = "assigned"
    in_progress = "in_progress"
    submitted = "submitted"
    approved = "approved"
    rejected = "rejected"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    content_briefs = relationship("ContentBrief", foreign_keys="ContentBrief.assigned_by", back_populates="assigner")


class KOL(Base):
    __tablename__ = "kols"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, index=True)
    platform = Column(Enum(PlatformEnum), nullable=False)
    category = Column(Enum(CategoryEnum), nullable=False)
    followers = Column(Integer, default=0)
    engagement_rate = Column(Float, default=0.0)
    contact_email = Column(String, nullable=True)
    contact_phone = Column(String, nullable=True)
    notes = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    content_briefs = relationship("ContentBrief", back_populates="kol")
    metrics = relationship("ContentMetrics", back_populates="kol")


class ContentBrief(Base):
    __tablename__ = "content_briefs"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    kol_id = Column(Integer, ForeignKey("kols.id"), nullable=False)
    assigned_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    status = Column(Enum(ContentStatusEnum), default=ContentStatusEnum.draft)
    due_date = Column(DateTime, nullable=True)
    budget = Column(Float, default=0.0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    kol = relationship("KOL", back_populates="content_briefs")
    assigner = relationship("User", foreign_keys=[assigned_by], back_populates="content_briefs")
    metrics = relationship("ContentMetrics", back_populates="content_brief")


class ContentMetrics(Base):
    __tablename__ = "content_metrics"

    id = Column(Integer, primary_key=True, index=True)
    content_brief_id = Column(Integer, ForeignKey("content_briefs.id"), nullable=False)
    kol_id = Column(Integer, ForeignKey("kols.id"), nullable=False)
    views = Column(Integer, default=0)
    likes = Column(Integer, default=0)
    comments = Column(Integer, default=0)
    shares = Column(Integer, default=0)
    conversions = Column(Integer, default=0)
    revenue_generated = Column(Float, default=0.0)
    recorded_at = Column(DateTime, default=datetime.utcnow)

    content_brief = relationship("ContentBrief", back_populates="metrics")
    kol = relationship("KOL", back_populates="metrics")
