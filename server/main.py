import os
import re

import bcrypt
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from supabase import create_client

load_dotenv()

TABLE = os.getenv("USER_TABLE", "TUSER")
C_ID = os.getenv("COL_ID", "user_id")
C_PW = os.getenv("COL_PW", "password_hash")
C_NAME = os.getenv("COL_NAME", "name")

sb = create_client(os.environ["SUPABASE_URL"], os.environ["SUPABASE_SERVICE_KEY"])

app = FastAPI(title="Tennis.Date API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5500", "http://127.0.0.1:5500", "http://localhost:8000", "http://127.0.0.1:8000", "null"],
    allow_methods=["*"],
    allow_headers=["*"],
)

ID_RE = re.compile(r"^[a-z0-9]{4,12}$")
PW_RE = re.compile(r"^(?=.*[A-Za-z])(?=.*\d).{8,}$")
NAME_RE = re.compile(r"^[가-힣a-zA-Z\s]{2,20}$")


def exists(user_id: str) -> bool:
    res = sb.table(TABLE).select(C_ID).eq(C_ID, user_id).limit(1).execute()
    return len(res.data) > 0


@app.get("/api/check-id")
def check_id(user_id: str):
    if not ID_RE.match(user_id):
        raise HTTPException(400, "영문 소문자·숫자 4~12자로 입력해주세요.")
    return {"available": not exists(user_id)}


class Register(BaseModel):
    user_id: str
    password: str
    name: str


@app.post("/api/register", status_code=201)
def register(body: Register):
    name = body.name.strip()
    if not ID_RE.match(body.user_id):
        raise HTTPException(400, "아이디 형식이 올바르지 않습니다.")
    if not PW_RE.match(body.password):
        raise HTTPException(400, "비밀번호는 영문+숫자 포함 8자 이상이어야 합니다.")
    if not NAME_RE.match(name):
        raise HTTPException(400, "이름 형식이 올바르지 않습니다.")
    if exists(body.user_id):
        raise HTTPException(409, "이미 사용 중인 아이디입니다.")

    hashed = bcrypt.hashpw(body.password.encode(), bcrypt.gensalt()).decode()
    sb.table(TABLE).insert({C_ID: body.user_id, C_PW: hashed, C_NAME: name}).execute()
    return {"ok": True}


class Login(BaseModel):
    user_id: str
    password: str


@app.post("/api/login")
def login(body: Login):
    res = sb.table(TABLE).select(f"{C_ID},{C_PW},{C_NAME}").eq(C_ID, body.user_id).limit(1).execute()
    if not res.data:
        raise HTTPException(401, "아이디 또는 비밀번호가 올바르지 않습니다.")
    row = res.data[0]
    if not bcrypt.checkpw(body.password.encode(), row[C_PW].encode()):
        raise HTTPException(401, "아이디 또는 비밀번호가 올바르지 않습니다.")
    return {"ok": True, "user_id": row[C_ID], "name": row[C_NAME]}
