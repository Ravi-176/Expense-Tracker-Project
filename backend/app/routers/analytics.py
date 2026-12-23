from datetime import date

from fastapi import APIRouter, Depends
from sqlalchemy import extract, func, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_user
from app.models import Expense, User

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/by-category")
def totals_by_category(
    start_date: date | None = None,
    end_date: date | None = None,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    query = (
        select(Expense.category, func.sum(Expense.amount).label("total"))
        .where(Expense.user_id == user.id)
        .group_by(Expense.category)
        .order_by(func.sum(Expense.amount).desc())
    )
    if start_date:
        query = query.where(Expense.spent_on >= start_date)
    if end_date:
        query = query.where(Expense.spent_on <= end_date)
    rows = db.execute(query).all()
    return [{"category": category, "total": float(total)} for category, total in rows]


@router.get("/by-month")
def totals_by_month(
    year: int | None = None,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    year = year or date.today().year
    month = extract("month", Expense.spent_on)
    rows = db.execute(
        select(month.label("month"), func.sum(Expense.amount))
        .where(Expense.user_id == user.id, extract("year", Expense.spent_on) == year)
        .group_by(month)
        .order_by(month)
    ).all()
    totals = {int(m): float(total) for m, total in rows}
    return [{"month": m, "total": totals.get(m, 0.0)} for m in range(1, 13)]


@router.get("/summary")
def summary(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    month_start = date.today().replace(day=1)
    total_query = select(func.coalesce(func.sum(Expense.amount), 0)).where(
        Expense.user_id == user.id
    )
    total_all = db.scalar(total_query)
    total_month = db.scalar(total_query.where(Expense.spent_on >= month_start))
    count = db.scalar(select(func.count(Expense.id)).where(Expense.user_id == user.id))
    top = db.execute(
        select(Expense.category, func.sum(Expense.amount).label("total"))
        .where(Expense.user_id == user.id)
        .group_by(Expense.category)
        .order_by(func.sum(Expense.amount).desc())
        .limit(1)
    ).first()
    return {
        "total_all_time": float(total_all),
        "total_this_month": float(total_month),
        "expense_count": count,
        "top_category": top[0] if top else None,
    }