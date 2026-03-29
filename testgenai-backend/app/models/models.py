from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Text, Float
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..database import Base

class User(Base):
    __tablename__ = "users"

    id         = Column(Integer, primary_key=True, index=True)
    username   = Column(String, unique=True, index=True)
    email      = Column(String, unique=True, index=True)
    password   = Column(String)
    is_admin   = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    websites   = relationship("Website", back_populates="owner")


class Website(Base):
    __tablename__ = "websites"

    id         = Column(Integer, primary_key=True, index=True)
    url        = Column(String, index=True)
    depth      = Column(String, default="standard")
    status     = Column(String, default="pending")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    owner_id   = Column(Integer, ForeignKey("users.id"))

    owner      = relationship("User", back_populates="websites")
    test_cases = relationship("TestCase", back_populates="website")
    reports    = relationship("Report", back_populates="website")


class TestCase(Base):
    __tablename__ = "test_cases"

    id          = Column(Integer, primary_key=True, index=True)
    name        = Column(String)
    type        = Column(String)
    status      = Column(String, default="pending")
    duration    = Column(String, nullable=True)
    severity    = Column(String, nullable=True)
    website_id  = Column(Integer, ForeignKey("websites.id"))
    created_at  = Column(DateTime(timezone=True), server_default=func.now())

    website     = relationship("Website", back_populates="test_cases")


class Report(Base):
    __tablename__ = "reports"

    id             = Column(Integer, primary_key=True, index=True)
    website_id     = Column(Integer, ForeignKey("websites.id"))
    total_cases    = Column(Integer, default=0)
    passed         = Column(Integer, default=0)
    failed         = Column(Integer, default=0)
    coverage       = Column(Float,   default=0.0)
    ai_score       = Column(Float,   default=0.0)
    nlp_tests      = Column(Integer, default=0)
    bugs_found     = Column(Text,    default="[]")
    duration       = Column(String,  nullable=True)
    created_at     = Column(DateTime(timezone=True), server_default=func.now())

    website        = relationship("Website", back_populates="reports")