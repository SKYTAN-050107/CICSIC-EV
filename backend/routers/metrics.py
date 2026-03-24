from fastapi import APIRouter

from schemas.battery import MetricsResponse
from utils.mock_data import mock_metrics

router = APIRouter(tags=["metrics"])


@router.get("/metrics", response_model=MetricsResponse)
def metrics() -> MetricsResponse:
    return MetricsResponse(**mock_metrics())
