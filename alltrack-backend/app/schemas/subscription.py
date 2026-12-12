from datetime import date, datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field

from db.tables.subscription import BillingCycle


class SubscriptionBase(BaseModel):
    company_name: str = Field(max_length=120)
    cost: Decimal = Field(ge=0, decimal_places=2)
    description: str | None = None
    website_url: str | None = Field(default=None, max_length=500)
    username: str | None = Field(default=None, max_length=255)
    email: str | None = Field(default=None, max_length=255)
    category: str | None = Field(default=None, max_length=60)
    payment_method: str | None = Field(default=None, max_length=100)
    notes: str | None = None
    currency: str = Field(default="CAD", min_length=3, max_length=3)
    billing_cycle: BillingCycle = BillingCycle.MONTHLY
    start_date: date | None = None
    next_billing_date: date | None = None
    is_active: bool = True
    is_free: bool = False


class SubscriptionCreate(SubscriptionBase):
    """Payload for creating a subscription."""


class SubscriptionRead(SubscriptionBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime


class SubscriptionUpdate(BaseModel):
    """Partial update: only the fields present in the request are changed."""

    company_name: str | None = Field(default=None, max_length=120)
    cost: Decimal | None = Field(default=None, ge=0, decimal_places=2)
    description: str | None = None
    website_url: str | None = Field(default=None, max_length=500)
    username: str | None = Field(default=None, max_length=255)
    email: str | None = Field(default=None, max_length=255)
    category: str | None = Field(default=None, max_length=60)
    payment_method: str | None = Field(default=None, max_length=100)
    notes: str | None = None
    currency: str | None = Field(default=None, min_length=3, max_length=3)
    billing_cycle: BillingCycle | None = None
    start_date: date | None = None
    next_billing_date: date | None = None
    is_active: bool | None = None
    is_free: bool | None = None
