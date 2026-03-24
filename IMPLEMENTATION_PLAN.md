# EV Battery Health Prediction — Full Implementation Plan
# Toyota Li-Ion Dataset · RUL / SOH · Insurance-Grade Analytics

---

## Project Overview

A full-stack ML system that ingests 8 Toyota MATLAB battery batches, predicts
Remaining Useful Life (RUL) and State of Health (SOH) using an RNN-BiLSTM model,
exposes predictions through a FastAPI backend, and visualises results in a
React dashboard designed around fleet operator and insurance use cases.

---

## Directory Structure

```
project-root/
│
│
├── notebooks/
|   ├── data/
│   |   ├── toyota_raw/          ← your 8 .mat batch files go here
│   |   ├── processed/           ← cleaned DataFrames (pkl / parquet)
│   |   └── model_artifacts/     ← saved model weights, scalers, encoders
│   ├── 01_data_loading.ipynb
│   ├── 02_cleaning_preprocessing.ipynb
│   ├── 03_eda_insurance_indicators.ipynb
│   ├── 04_rnn_bilstm_training.ipynb
│   └── 05_fastapi_integration_test.ipynb
│
├── backend/
│   ├── main.py              ← FastAPI app entry point
│   ├── routers/
│   │   ├── predict.py
│   │   ├── battery.py
│   │   └── metrics.py
│   ├── models/
│   │   ├── rnn_bilstm.py    ← model architecture definition
│   │   └── inference.py     ← load weights + run prediction
│   ├── schemas/
│   │   └── battery.py       ← Pydantic request/response schemas
│   ├── utils/
│   │   ├── preprocessing.py ← scaler + window builder (mirrors notebook)
│   │   └── health_index.py  ← SOH, RUL, insurance score helpers
│   └── requirements.txt
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── UploadData.jsx
    │   │   ├── RunPrediction.jsx
    │   │   ├── PipelineHistory.jsx
    │   │   ├── MapView.jsx
    │   │   ├── BatteryDetail.jsx
    │   │   └── ModelMonitoring.jsx
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   ├── SummaryCard.jsx
    │   │   ├── RULChart.jsx
    │   │   ├── SOHChart.jsx
    │   │   ├── HazardChart.jsx
    │   │   ├── BatteryMarker.jsx
    │   │   └── AlertBanner.jsx
    │   ├── api/
    │   │   └── client.js    ← Axios wrapper for FastAPI calls
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── App.jsx
    │   └── main.jsx
    ├── package.json
    └── vite.config.js
```

---

## Phase 1 — Notebooks

### NB01 · Data Loading (`01_data_loading.ipynb`)

**Goal:** Load all 8 Toyota `.mat` batches into a unified, inspectable Python
structure regardless of MATLAB version.

| Step | Detail |
|------|--------|
| Auto-detect MATLAB version | Sniff first 8 bytes — HDF5 magic → v7.3 (h5py), else → v5 (scipy) |
| Structure explorer | Recursive printer to reveal nested field names (voltage, current, temp, capacity, IR, cycle index) |
| Field map | Normalise varying key names across batches to: `cycle_index`, `Q_discharge`, `Q_charge`, `V`, `I`, `T`, `IR` |
| Batch iterator | Loop all 8 files, extract per-cell per-cycle time-series |
| Compute EOL | Cycle number where `Q_discharge` drops below `0.80 × Q_initial` |
| Cycle life label | `cycle_life` = EOL cycle index per cell (survival target) |
| Serialise | Save `raw_summary.pkl`, `raw_cycles.pkl`, `batch_meta.pkl` to `data/processed/` |

**Output columns in `raw_summary.pkl`:**
`cell_id · batch · cycle_index · Q_discharge · Q_charge · IR · T_max · T_min · T_avg · charge_time · cycle_life · EOL_reached`

---

### NB02 · Cleaning & Preprocessing (`02_cleaning_preprocessing.ipynb`)

**Goal:** Produce a model-ready, statistically clean DataFrame.

#### 2.1 — Null / Missing Value Handling

| Scenario | Strategy |
|----------|----------|
| Sparse early cycles (cycle 1–3) | Forward-fill within cell group |
| Mid-life gaps ≤ 3 consecutive | Linear interpolation |
| IR completely missing for a cell | Impute with batch median |
| Cells with > 20 % missing cycles | Flag and drop |

#### 2.2 — Outlier Detection & Treatment

| Signal | Method | Action |
|--------|--------|--------|
| `Q_discharge` | IQR per cell (1.5×) + physics bound [0.5, 1.3] Ah | Clip to bounds, flag cycle |
| `IR` | Z-score per cell > ±3 | Replace with rolling 5-cycle median |
| `T_max` | Hard bounds [−10 °C, 60 °C] | Drop entire cycle if outside range |
| `charge_time` | IQR 1.5× + bound [0, 1800 s] | Clip |
| Sudden capacity jump | Cycle-to-cycle Δ Q > 15 % | Mark as anomaly; exclude from training |

#### 2.3 — Feature Engineering

| Feature | Formula | Use |
|---------|---------|-----|
| SOH | `Q_discharge / Q_initial` | Primary health target |
| Capacity fade rate | `ΔQ_discharge / Δcycle` rolling-5 | Degradation velocity |
| SOH slope | Linear regression slope over last 10 cycles | Trend feature |
| Discharge energy | `Q_discharge × mean_voltage` (if V available) | Energy state |
| Normalised cycle | `cycle_index / cycle_life` | Relative age |
| Δ IR | `IR − IR_initial` | Resistance growth |
| T range | `T_max − T_min` | Thermal stress |
| RUL | `cycle_life − cycle_index` | Primary regression target |

#### 2.4 — Data Quality Report

Print per-cell and per-batch:
- Total cells before / after cleaning
- Outlier cycle count flagged
- Missing value fill statistics
- Final cycle count distribution (histogram)

**Output:** `data/processed/clean_summary.pkl`

---

### NB03 · EDA & Insurance Indicators (`03_eda_insurance_indicators.ipynb`)

**Goal:** Produce visualisations and statistical summaries that directly support
insurance policy decisions (risk tiering, warranty design, fleet scoring).

#### 3.1 — Fleet-Level Overview

- Distribution of cycle life across all 362 cells (histogram + KDE)
- Boxplot: cycle life by batch / charging protocol
- Heatmap: mean SOH at cycle 100, 200, 300, 400 per batch
- Correlation matrix: `[Q_discharge, IR, T_max, charge_time, cycle_life]`

#### 3.2 — Degradation Trajectory Analysis

- SOH vs cycle curves for a random sample of 20 cells per batch
- Overlay of fast-fading vs slow-fading cells
- Capacity knee-point detection (second derivative of SOH curve)
- Early-life (first 50 cycles) SOH slope as early failure predictor

#### 3.3 — Insurance Indicators (Key Deliverables)

| Indicator | Definition | Insurance Use |
|-----------|------------|--------------|
| **Early Fade Risk Score** | SOH slope in first 50 cycles, normalised 0–100 | Underwriting tier assignment |
| **Thermal Abuse Index** | % of cycles where `T_max > 45 °C` | Warranty void risk |
| **Charge Aggressiveness** | `mean charge_time` vs batch median (z-score) | Charge behaviour risk |
| **IR Growth Rate** | `ΔIR / Δcycle` over first 50 cycles | Predict internal failure risk |
| **Survival Probability at Cycle 300** | Kaplan-Meier estimate per batch | Fleet reliability benchmark |
| **P10/P50/P90 RUL Bands** | 10th/50th/90th percentile of cycle life | Actuarial tables |
| **High-Risk Cell Rate** | % cells with `cycle_life < 500` | Pool risk exposure |

#### 3.4 — Survival Analysis (Kaplan-Meier)

- KM survival curves per batch (lifelines)
- Log-rank test between batches (statistical significance)
- Median survival cycle per charging protocol
- Right-censored cell handling

#### 3.5 — Statistical Tests

- ANOVA: cycle life across batches → p-value for protocol effect
- Pearson / Spearman: early IR growth vs final cycle life
- Shapiro-Wilk normality on SOH distribution per batch

**Output:** `data/processed/eda_indicators.pkl` · plots saved to `plots/`

---

### NB04 · RNN-BiLSTM Training (`04_rnn_bilstm_training.ipynb`)

**Goal:** Train a sequence model for joint SOH + RUL prediction using
sliding-window cycle sequences from the cleaned dataset.

#### 4.1 — Dataset Construction

- **Input window:** 30 consecutive cycles of features
  `[SOH, Q_discharge, IR, T_max, T_avg, charge_time, Δ IR, capacity_fade_rate]`
- **Targets:** `[SOH_next, RUL_at_window_end]` (multi-output)
- **Split strategy:** GroupShuffleSplit on `cell_id` (prevent data leakage)
  - 70 % train · 15 % validation · 15 % test
- **Scaling:** RobustScaler per feature (fitted on train only, saved to artifact)
- **Class balance:** Oversample windows from EOL region (last 10 % of life)

#### 4.2 — Model Architecture

```
Input  →  [batch, 30, n_features]

BiLSTM (128 units, return_sequences=True)
    Dropout 0.3
BiLSTM (64 units, return_sequences=False)
    Dropout 0.3
Dense  (64, ReLU)
    BatchNorm
Dense  (32, ReLU)

┌────────────────────┐  ┌────────────────────┐
│  SOH head          │  │  RUL head          │
│  Dense(1, sigmoid) │  │  Dense(1, ReLU)    │
└────────────────────┘  └────────────────────┘
```

- Framework: PyTorch
- Loss: `0.5 × MSE(SOH) + 0.5 × MSE(RUL_normalised)`
- Optimiser: AdamW, lr=1e-3, weight decay=1e-4
- Scheduler: CosineAnnealingLR
- Early stopping: patience=15 on val loss

#### 4.3 — Training Loop

- Mixed precision (torch.cuda.amp if GPU available)
- Epoch-level logging: train loss, val loss, val RMSE (SOH), val RMSE (RUL)
- Best checkpoint saved to `data/model_artifacts/best_model.pth`
- Learning curve plot

#### 4.4 — Evaluation

| Metric | Target | Description |
|--------|--------|-------------|
| RMSE (SOH) | < 0.02 | Normalised SOH |
| MAE (SOH) | < 0.015 | |
| RMSE (RUL) | < 50 cycles | Raw cycle count |
| NASA Score | Minimise | Asymmetric penalty (early > late errors) |
| R² (RUL) | > 0.90 | |

- Predicted vs actual SOH curves for 5 test cells
- RUL prediction error distribution (histogram)
- Confidence intervals via MC Dropout (30 forward passes)

#### 4.5 — Artifacts Saved

```
data/model_artifacts/
  best_model.pth          ← trained weights
  scaler_X.pkl            ← RobustScaler for input features
  scaler_rul.pkl          ← scaler for RUL target
  feature_names.json      ← ordered list of input feature names
  training_history.json   ← loss curves
  model_config.json       ← architecture hyperparams
```

---

### NB05 · FastAPI Integration Test (`05_fastapi_integration_test.ipynb`)

**Goal:** Verify end-to-end prediction pipeline by calling the running FastAPI
server from inside the notebook.

- Load a raw test cell from `raw_cycles.pkl`
- Build window, scale, call `POST /predict`
- Assert response schema and value ranges
- Benchmark latency (10 requests, mean / p95)
- Plot returned SOH curve + RUL from API response

---

## Phase 2 — Backend (FastAPI)

### Stack

```
Python 3.11
FastAPI 0.110
Uvicorn (ASGI)
PyTorch (inference only — CPU or CUDA)
Pydantic v2
Pandas / NumPy
Joblib (scaler loading)
```

### API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/health` | Liveness check |
| `POST` | `/predict` | Single-cell RUL + SOH prediction |
| `POST` | `/predict/batch` | Multi-cell batch prediction |
| `GET` | `/battery/{cell_id}` | Historical data + full SOH curve |
| `GET` | `/battery/{cell_id}/risk` | Insurance risk scores for one cell |
| `GET` | `/fleet/summary` | Aggregate fleet stats |
| `GET` | `/fleet/alerts` | Cells below SOH threshold |
| `GET` | `/metrics` | Model performance metrics (RMSE, MAE) |
| `POST` | `/upload` | Accept new cycle CSV for a cell |

### `POST /predict` — Request / Response

**Request body:**
```json
{
  "cell_id": "b1c0",
  "cycles": [
    {
      "cycle_index": 1,
      "Q_discharge": 1.07,
      "Q_charge": 1.10,
      "IR": 0.016,
      "T_max": 35.2,
      "T_avg": 32.1,
      "charge_time": 1240
    }
  ]
}
```

**Response:**
```json
{
  "cell_id": "b1c0",
  "SOH": 0.94,
  "RUL": 312,
  "RUL_p10": 270,
  "RUL_p90": 360,
  "risk_score": 28.4,
  "early_fade_flag": false,
  "thermal_abuse_flag": false,
  "predicted_EOL_cycle": 541,
  "model_version": "v1.0.0"
}
```

### Inference Pipeline (backend/models/inference.py)

```
raw cycles JSON
    → validate with Pydantic
    → feature engineering (mirrors NB02 logic)
    → RobustScaler transform (loaded from artifact)
    → sliding window (last 30 cycles)
    → BiLSTM forward pass
    → MC Dropout × 30 (uncertainty)
    → inverse-scale RUL
    → compute insurance risk scores
    → return response
```

### Running the Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
# Swagger docs → http://localhost:8000/docs
```

---

## Phase 3 — Frontend (React + Vite)

### Stack

```
React 18 + Vite
Tailwind CSS
Recharts (SOH / RUL line charts)
Leaflet.js (fleet map)
Axios (API calls)
React Router v6
```

### Pages

#### 1. Login (`/`)
- Email + password form (mock auth for demo)
- Role toggle: Fleet Operator · Developer
- JWT stored in localStorage

#### 2. Dashboard Home (`/dashboard`)
- Summary cards: Total Batteries · Avg SOH · Avg RUL · Active Alerts
- SOH distribution bar chart (fleet overview)
- Top 5 at-risk batteries table
- Quick-action buttons: Upload Data · Run Prediction

#### 3. Map View (`/map`)
- Leaflet map with battery/vehicle markers
- Marker colour: green (SOH > 0.90) · orange (0.80–0.90) · red (< 0.80)
- Click marker → drawer opens with mini SOH chart + RUL

#### 4. Battery Detail (`/battery/:id`)
- SOH over cycle chart (actual + predicted + uncertainty band)
- RUL gauge chart
- Insurance risk score breakdown (radar chart):
  `Early Fade · Thermal Abuse · Charge Aggressiveness · IR Growth`
- Raw data table (last 20 cycles)
- "Simulate future cycles" button (streaming prediction via SSE)

#### 5. Upload Data (`/upload`) — Developer only
- Drag-and-drop CSV upload
- Format validator (check required columns)
- Row / missing value preview
- POST to `/upload`

#### 6. Run Prediction (`/predict`) — Developer only
- Select cell IDs (multi-select)
- Progress bar (poll `/predict/status`)
- Results table with download CSV

#### 7. Pipeline History (`/history`)
- Table: run date · cells processed · model version · status
- Click → view result snapshot

#### 8. Model Monitoring (`/monitoring`) — Developer only
- Live RMSE / MAE cards (GET `/metrics`)
- SOH prediction error distribution chart
- Data drift indicator (rolling mean SOH deviation)
- Retrain trigger button

### API Client (`frontend/src/api/client.js`)

```javascript
// Base Axios instance — point to your FastAPI server
const api = axios.create({ baseURL: 'http://localhost:8000' })

// Key calls
api.post('/predict', payload)
api.get('/battery/:id')
api.get('/fleet/summary')
api.get('/fleet/alerts')
api.post('/upload', formData)
api.get('/metrics')
```

### Running the Frontend

```bash
cd frontend
npm install
npm run dev
# App → http://localhost:5173
```

---

## Phase 4 — Integration & Deployment

### Local Development (both running together)

```bash
# Terminal 1 — backend
cd backend && uvicorn main:app --port 8000 --reload

# Terminal 2 — frontend
cd frontend && npm run dev

# Configure CORS in backend/main.py
origins = ["http://localhost:5173"]
```

### Environment Variables

```
# backend/.env
MODEL_PATH=../data/model_artifacts/best_model.pth
SCALER_PATH=../data/model_artifacts/scaler_X.pkl
EOL_THRESHOLD=0.80
SOH_ALERT_THRESHOLD=0.82

# frontend/.env
VITE_API_BASE_URL=http://localhost:8000
```

---

## Build Order (Recommended Sequence)

```
Step 1  →  NB01: Load + serialise all 8 Toyota batches
Step 2  →  NB02: Clean, engineer features, save clean_summary.pkl
Step 3  →  NB03: EDA, insurance indicators, survival analysis
Step 4  →  NB04: Train BiLSTM, save model artifacts
Step 5  →  NB05: Smoke-test inference pipeline
Step 6  →  Backend: Build FastAPI, connect to model artifacts
Step 7  →  Frontend: Build React app, connect to backend
Step 8  →  Integration test: NB05 full round-trip + UI smoke test
```

---

## Key Dependencies

### Backend (`backend/requirements.txt`)

```
fastapi==0.110.0
uvicorn[standard]==0.29.0
pydantic==2.6.4
torch==2.2.1
numpy==1.26.4
pandas==2.2.1
scipy==1.13.0
h5py==3.11.0
joblib==1.4.0
python-multipart==0.0.9
python-dotenv==1.0.1
```

### Notebooks

```
scipy h5py numpy pandas matplotlib seaborn
tqdm torch scikit-learn lifelines
```

### Frontend (`frontend/package.json` key deps)

```
react react-dom react-router-dom
axios recharts leaflet react-leaflet
tailwindcss @headlessui/react
vite @vitejs/plugin-react
```

---

## Insurance Policy Implementation Reference

The following outputs from NB03 feed directly into policy pricing:

| NB03 Output | Insurance Application |
|-------------|----------------------|
| Early Fade Risk Score (0–100) | Underwriting tier: Low / Medium / High / Reject |
| Thermal Abuse Index (%) | Warranty void clause trigger |
| Survival probability at cycle 300 | Fleet-level actuarial table |
| P10/P50/P90 RUL bands | Payout window definition |
| IR Growth Rate | Early failure excess premium |
| High-Risk Cell Rate per batch | Pool pricing adjustment |

---

*Last updated: generated from Toyota 8-batch MATLAB dataset project*
