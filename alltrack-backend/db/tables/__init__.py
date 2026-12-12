"""Import every table module here so Base.metadata knows about all of them."""

from db.tables.subscription import BillingCycle, Subscription

__all__ = ["BillingCycle", "Subscription"]
