# my-portfolio

Tennis.Date 테니스 일정 관리 사이트 (HTML/CSS/JS 프론트 + Python FastAPI + Supabase).

## 회원가입 서버 실행

1. `server/.env.example`을 복사해 `server/.env`를 만들고 값을 채웁니다.
   - `SUPABASE_URL`: Supabase > Project Settings > API
   - `SUPABASE_SERVICE_KEY`: 비밀 키(`sb_secret_...`). 서버에서만 사용하며 git에 올리지 않습니다.
2. 패키지 설치 및 실행

```
cd server
pip install -r requirements.txt
python -m uvicorn main:app --port 8000
```

3. `tennis-date-registraiton.html`을 브라우저로 엽니다.

## Supabase 설정 (최초 1회, 이미 완료됨)

`TUSER` 테이블의 `service_role` 권한과 `user_id` unique 제약이 필요합니다.

```sql
GRANT ALL ON public."TUSER" TO service_role;
ALTER TABLE public."TUSER" ADD CONSTRAINT tuser_user_id_key UNIQUE (user_id);
```
