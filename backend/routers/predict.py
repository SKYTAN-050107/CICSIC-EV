from fastapi import APIRouter

from models.inference import mock_predict_from_cycles
from schemas.battery import (
    BatchPredictRequest,
    BatchPredictResponse,
    PredictRequest,
    PredictResponse,
)

router = APIRouter(prefix="/predict", tags=["predict"])


@router.post("", response_model=PredictResponse)
def predict(payload: PredictRequest) -> PredictResponse:
    return PredictResponse(**mock_predict_from_cycles(payload.cell_id, payload.cycles))


@router.post("/batch", response_model=BatchPredictResponse)
def predict_batch(payload: BatchPredictRequest) -> BatchPredictResponse:
    results = [
        PredictResponse(**mock_predict_from_cycles(item.cell_id, item.cycles))
        for item in payload.cells
    ]
    return BatchPredictResponse(results=results)
