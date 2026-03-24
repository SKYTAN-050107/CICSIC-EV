from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers.predict import router as predict_router
from routers.battery import router as battery_router
from routers.metrics import router as metrics_router

app = FastAPI(title="EV Battery Health API (Mock)", version="0.1.0-mock")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "mode": "mock"}


app.include_router(predict_router)
app.include_router(battery_router)
app.include_router(metrics_router)
