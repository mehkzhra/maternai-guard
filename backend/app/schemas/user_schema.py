from pydantic import BaseModel, EmailStr
from typing import Literal

class UserRegister(BaseModel):
    full_name: str
    email: EmailStr
    password: str
    role: Literal["patient", "doctor"]

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    role: str

    class Config:
        from_attributes = True

class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse