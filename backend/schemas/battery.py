from typing import List, Optional
from pydantic import BaseModel, Field, ConfigDict


class APIBaseModel(BaseModel):
    model_config = ConfigDict(protected_namespaces=())


class CycleInput(APIBaseModel):
    cycle_index: int
    Q_discharge: float
    Q_charge: Optional[float] = None
    IR: Optional[float] = None
    T_max: Optional[float] = None
    T_avg: Optional[float] = None
    charge_time: Optional[float] = None


class PredictRequest(APIBaseModel):
    cell_id: str = Field(..., min_length=1)
    cycles: List[CycleInput] = Field(default_factory=list)


class PredictResponse(APIBaseModel):
    cell_id: str
    SOH: float
    RUL: int
    RUL_p10: int
    RUL_p90: int
    risk_score: float
    early_fade_flag: bool
    thermal_abuse_flag: bool
    predicted_EOL_cycle: int
    model_version: str


class BatchPredictRequest(APIBaseModel):
    cells: List[PredictRequest]


class BatchPredictResponse(APIBaseModel):
    results: List[PredictResponse]


class BatteryHistoryPoint(APIBaseModel):
    cycle_index: int
    SOH_actual: float
    SOH_predicted: float


class BatteryHistoryResponse(APIBaseModel):
    cell_id: str
    points: List[BatteryHistoryPoint]
    RUL: int
    SOH: float


class RiskBreakdown(APIBaseModel):
    early_fade: float
    thermal_abuse: float
    charge_aggressiveness: float
    ir_growth: float


class BatteryRiskResponse(APIBaseModel):
    cell_id: str
    risk_score: float
    tier: str
    breakdown: RiskBreakdown


class ScorecardFactorMetrics(APIBaseModel):
    capacity_retention: float
    voltage_health: float
    temp_stability: float
    efficiency: float
    cycle_health: float
    ir_health: float


class ScorecardRawInputs(APIBaseModel):
    q0: float
    q_calc: float
    u_nominal: float
    u_min: float
    temp_std: float
    temp_max_limit: float
    e_out: float
    e_in: float
    cycle_index: int
    cycle_life_ref: int
    ir0: float
    ir_current: float


class BatteryScorecardResponse(APIBaseModel):
    cell_id: str
    soc_score: float
    soh_score: float
    factors: ScorecardFactorMetrics
    raw_inputs: ScorecardRawInputs
    recommended_policy_tier: str
    maintenance_flag: bool


class InsuranceQuoteResponse(APIBaseModel):
    cell_id: str
    policy_tier: str
    base_insured_amount: float
    recommended_insured_amount: float
    premium_rate_percent: float
    estimated_annual_premium: float
    notes: str


class InsurancePackage(APIBaseModel):
    package_code: str
    package_name: str
    policy_tier: str
    insured_amount: float
    premium_rate_percent: float
    estimated_annual_premium: float
    coverage_summary: str
    recommended: bool


class InsurancePackagesResponse(APIBaseModel):
    cell_id: str
    packages: List[InsurancePackage]


class FleetSummaryResponse(APIBaseModel):
    total_batteries: int
    avg_soh: float
    avg_rul: float
    active_alerts: int


class FleetAlert(APIBaseModel):
    cell_id: str
    soh: float
    rul: int
    severity: str


class FleetAlertsResponse(APIBaseModel):
    alerts: List[FleetAlert]


class MetricsResponse(APIBaseModel):
    rmse_soh: float
    mae_soh: float
    rmse_rul: float
    r2_rul: float
    model_version: str


class UploadResponse(APIBaseModel):
    message: str
    rows_received: int
    missing_required_columns: List[str]
