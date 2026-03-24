# Mock-First Implementation Setup

This project is now scaffolded in **mock mode** so all connections work before model training/EDA completion.

## What is implemented

- `backend/` FastAPI app with mock endpoints:
  - `GET /health`
  - `POST /predict`
  - `POST /predict/batch`
  - `GET /battery/{cell_id}`
  - `GET /battery/{cell_id}/risk`
  - `GET /battery/{cell_id}/scorecard`
  - `GET /fleet/summary`
  - `GET /fleet/alerts`
  - `GET /metrics`
  - `POST /upload`
- `frontend/` React + Vite app with planned pages and API wiring.
- EV connection gate flow: data pages unlock only after vehicle connection.
- Role split: `Fleet Operator` and `Insurance Enterprise`.
- Notebook dependencies updated for mock/dev flow.

## Run backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Swagger docs: `http://localhost:8000/docs`

## Run frontend

```bash
cd frontend
npm install
npm run dev
```

App: `http://localhost:5173`

## Frontend API base URL

Create `frontend/.env`:

```bash
VITE_API_BASE_URL=http://localhost:8000
```

Optional (force mock mode even if backend is available):

```bash
VITE_FORCE_MOCK=true
```

Frontend behavior:
- Tries backend first by default.
- If API call fails, automatically falls back to local mock data.
- UI shows source badges (`API` or `MOCK`) so you can see active mode.

## EV Connection First (required)

- Insurance Enterprise users navigate to `/connect-vehicle` after login.
- Enter vehicle/cell id and connect.
- While connecting, UI shows loading phase.
- Dashboard, Battery Detail, Prediction, Monitoring, and Insurance pages remain locked until connected.
- Fleet Operator users cannot connect directly; they see a waiting screen until insurer connects EV input.

## Battery Health Scorecard (integrated)

The mock backend/frontend now computes a formula-based scorecard for insurance-oriented policy decisions:

- Capacity Retention = `(Q_calc / Q0) * 100`
- Voltage Health = `100 - abs((U_min - U_nominal) / U_nominal) * 100`
- Temp Stability = `100 * exp(-sigma_T / T_max_limit)`
- Efficiency = `(E_out / E_in) * 100`
- Cycle Health = `(1 - cycle_index / cycle_life_ref) * 100`
- IR Health = `(IR0 / IR_current) * 100`

Composite scores:

- `SoC = 0.4*Capacity + 0.3*Efficiency + 0.3*Voltage`
- `SoH = 0.5*Capacity + 0.2*Temp + 0.15*Cycles + 0.15*IR`

Battery Detail now displays:
- SoC score
- SoH score
- per-factor table
- recommended policy tier (`Preferred`, `Standard`, `Conditional`, `High-Risk`)
- maintenance flag

## Insurance Enterprise Role

- `Developer` role is replaced with `Insurance Enterprise`.
- Insurance Enterprise scope is limited to:
  - connecting EV input (`/connect-vehicle`)
  - detecting scorecard from connected vehicle
  - displaying policy suggestion and insured amount (`/insurance`)
  - displaying full package catalog (`Essential Protect`, `Balanced Care`, `Premium Shield`)
- Other operational pages are excluded from Insurance Enterprise navigation and access.

## Notebook integration (mock phase)

For `notebooks/05_fastapi_integration_test.ipynb`, keep using:
- `BASE_URL = "http://localhost:8000"`
- Existing `/predict` calls will now return deterministic mock predictions.

## Notes

- Predictions and metrics are synthetic (`model_version: mock-v1`).
- Replace mock logic in `backend/models/inference.py` and `backend/utils/mock_data.py` when real artifacts are available.
