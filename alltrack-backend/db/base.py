"""Declarative base and shared mixins for all tables.

Every table is a Python dataclass (via SQLAlchemy's MappedAsDataclass), so
instances get a generated __init__, __repr__, and __eq__ for free.
Define one table per file under db/tables/ and register it in db/tables/__init__.py.
"""

from datetime import datetime

from sqlalchemy import DateTime, func
from sqlalchemy.orm import DeclarativeBase, Mapped, MappedAsDataclass, mapped_column


class Base(MappedAsDataclass, DeclarativeBase):
    """Base class for all ORM tables."""


class TimestampMixin(MappedAsDataclass):
    """Adds created_at / updated_at columns maintained by the database."""

    created_at: Mapped[datetime] = mapped_column(
        DateTime, server_default=func.now(), init=False, sort_order=100
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, server_default=func.now(), onupdate=func.now(), init=False, sort_order=100
    )
