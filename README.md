# Brewlytics – Café Business Viability Analysis Platform

Brewlytics is a data-driven café business viability analysis platform designed to help aspiring entrepreneurs evaluate the feasibility of starting or operating a café.

By analyzing financial, operational, and market-related parameters, Brewlytics generates an overall **Viability Score (0–100)** along with estimated financial projections and business insights.

## Project Preview

### 1. Homepage
[![Brewlytics Homepage](screenshots/homepage-preview.png)](screenshots/homepage-preview.png)

### 2. Café Business Inputs
[![Brewlytics Inputs](screenshots/input-field-preview.png)](screenshots/input-field-preview.png)

### 3. Analysis Results
[![Brewlytics Results](screenshots/results-dashboard.png)](screenshots/results-dashboard.png)

## Key Features

- **Café Viability Score:** Generates an overall business viability score between 0 and 100.
- **Profitability Analysis:** Evaluates estimated business profitability.
- **Break-even Analysis:** Assesses break-even feasibility.
- **Revenue Analysis:** Examines projected business revenue.
- **Demand Assessment:** Evaluates customer demand and market potential.
- **Location Analysis:** Considers location suitability.
- **Competition Analysis:** Evaluates competitive pressure.
- **Investment Risk Assessment:** Identifies potential financial risks.
- **Operational Insights:** Provides insights into café operations and business performance.
- **Input Validation:** Handles missing, invalid, and inconsistent business inputs.

## Viability Assessment Methodology

Brewlytics evaluates café businesses using seven equally weighted parameters:

| Parameter | Description |
|---|---|
| Profitability | Evaluates potential business profitability |
| Break-even | Assesses break-even feasibility |
| Revenue | Examines revenue potential |
| Demand | Evaluates market demand |
| Location | Assesses location suitability |
| Competition | Examines competitive pressure |
| Investment Risk | Evaluates potential financial risks |

The combined assessment generates a score on a scale of **0–100**, providing an aggregated view of café business viability.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | PostgreSQL, SQL |
| Tools | VS Code, Git, GitHub |

## Application Workflow

1. **Input Collection:** Users enter café-related financial, operational, and business information.
2. **Backend Processing:** The frontend communicates with the backend through API requests.
3. **Data Processing:** Business inputs are processed to calculate financial and operational metrics.
4. **Viability Assessment:** Seven business parameters contribute to the overall viability score.
5. **Results Visualization:** Users receive financial projections, operational insights, and a consolidated business assessment.

## Installation & Setup

### Prerequisites

- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/aditi-0207/Brewlytics.git
cd Brewlytics
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Configure your database credentials in the `.env` file.

Start the backend:

```bash
npm start
```

### 3. Frontend Setup

Open a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local development URL displayed in your terminal.

## Project Structure

```text
Brewlytics/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── server.js
│   ├── db.js
│   └── package.json
│
├── screenshots/
│   ├── 01-day-flow-inputs.webp
│   ├── 02-results-dashboard.webp
│   └── 03-homepage-preview.webp
│
└── README.md
```

## Future Enhancements

- Integration of real-world market datasets.
- Advanced financial forecasting.
- Location-based market insights.
- Downloadable business feasibility reports.
- Enhanced predictive analytics and visualizations.



**Brewlytics – Turning café business ideas into data-driven decisions.**