from datetime import date, datetime
from decimal import Decimal
from pydantic import BaseModel, ConfigDict, EmailStr, Field

class UserCreate(BaseModel):
    email:EmailStr
    password:str=Field(min_length=8)
class UserRead(BaseModel):
    id:int
    email:EmailStr
    created_at:datetime

    model_config=ConfigDict(from_attributes=True)     # type: ignore
class ExpenseBase(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    amount: Decimal = Field(gt=0, max_digits=10, decimal_places=2)
    category: str = Field(min_length=1, max_length=50)
    spent_on: date
    notes: str | None = Field(default=None, max_length=500)
class ExpenseCreate(ExpenseBase):
    pass


class ExpenseUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=120)
    amount: Decimal | None = Field(default=None, gt=0, max_digits=10, decimal_places=2)
    category: str | None = Field(default=None, min_length=1, max_length=50)
    spent_on: date | None = None
    notes: str | None = Field(default=None, max_length=500)


class ExpenseRead(ExpenseBase):
    id: int
    user_id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)   