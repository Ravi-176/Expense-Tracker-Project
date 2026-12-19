from datetime import date,datetime,timezone
from decimal import Decimal
from sqlalchemy import Date,DateTime,ForeignKey,Numeric,String
from sqlalchemy.orm import Mapped,mapped_column,relationship
from app.database import Base

def utcnow():
    return datetime.now(timezone.utc)
class User(Base):
    __tablename__="users"
    id:Mapped[int] = mapped_column(primary_key=True)
    email:Mapped[String] = mapped_column(String(255),unique=True,index=True)
    hashed_password:Mapped[String] = mapped_column(String(255))
    created_at:Mapped[datetime] = mapped_column(DateTime(timezone=True),default=utcnow)
    expenses:Mapped[list["Expense"]] = relationship(
        back_populates="owner",cascade="all,delete-orphan"
    )

    
class Expense(Base):
    __tablename__="expenses"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    title: Mapped[str] = mapped_column(String(120))
    amount: Mapped[Decimal] = mapped_column(Numeric(10, 2))
    category: Mapped[str] = mapped_column(String(50), index=True)
    spent_on: Mapped[date] = mapped_column(Date, index=True)
    notes: Mapped[str | None] = mapped_column(String(500), default=None)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    owner: Mapped["User"] = relationship(back_populates="expenses")
    