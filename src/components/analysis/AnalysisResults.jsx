
import './AnalysisResults.css'

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const number = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 1,
})

const asNumber = (value) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

function AnalysisResults({ analysis, onEditInputs, onStartOver }) {
  const { calculations } = analysis

  const monthlyRevenue = asNumber(calculations.monthlyRevenue)
  const monthlyProfit = asNumber(calculations.monthlyProfit)
  const totalMonthlyCost = asNumber(calculations.totalMonthlyCost)
  const viabilityScore = calculations.viabilityScore
  const viabilityLabel = calculations.viabilityLabel
  const recommendations = calculations.recommendations || []

  const resultState = monthlyProfit > 0 ? 'profit' : monthlyProfit < 0 ? 'loss' : 'break-even'

  const metrics = [
    ['Monthly revenue', currency.format(monthlyRevenue)],
    ['Monthly operating costs', currency.format(totalMonthlyCost)],
    ['Initial investment', currency.format(asNumber(calculations.initialInvestment))],
    ['Break-even customers / month', calculations.breakEvenCustomers === null
      ? 'Not available'
      : number.format(calculations.breakEvenCustomers)],
  ]

  const insights = [
    ['Daily revenue', currency.format(calculations.dailyRevenue)],
    ['Daily profit / loss', currency.format(calculations.dailyProfit)],
    ['Break-even customers / day', calculations.breakEvenCustomersPerDay === null
      ? 'Not available'
      : number.format(calculations.breakEvenCustomersPerDay)],
    ['Monthly staff cost', currency.format(calculations.monthlyStaffCost)],
    ['Operating cost ratio', calculations.operatingCostRatio === null
      ? 'Not available'
      : `${number.format(calculations.operatingCostRatio)}%`],
    ['Rent as % of revenue', calculations.rentToRevenueRatio === null
      ? 'Not available'
      : `${number.format(calculations.rentToRevenueRatio)}%`],
  ]

  return (
    <main className="results-page">
      <header className="results-header">
        <button
          className="analyze-logo"
          onClick={() => { window.location.hash = '' }}
        >
          <span className="cup-logo-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none">
              <g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 11h15v9a5 5 0 0 1-5 5h-5a5 5 0 0 1-5-5v-9Z" fill="#f8f4ed" />
                <path d="M22 14h2a3.5 3.5 0 0 1 0 7h-2M5 27h20" />
                <path d="M11 8c-2-2 2-3 0-5M16 8c-2-2 2-3 0-5" stroke="#bd8a5f" />
              </g>
            </svg>
          </span>
          <span>Brewlytics</span>
        </button>

        <span className="results-label">CAFÉ ANALYSIS</span>
      </header>

      <section className="results-content" aria-live="polite">
        <p className="results-eyebrow">YOUR BUSINESS SNAPSHOT</p>

        <h1>Your café at a glance</h1>

        <p className="results-intro">
          These estimates turn your form inputs into a monthly financial outlook.
        </p>

        <article className={`profit-card ${resultState === 'profit' ? 'is-positive' : resultState === 'loss' ? 'is-negative' : ''}`}>
          <p>Estimated monthly {resultState}</p>

          <strong>{currency.format(Math.abs(monthlyProfit))}</strong>

          <span>
            {resultState === 'profit'
              ? 'Your projected sales cover the estimated costs.'
              : resultState === 'loss'
                ? 'Your projected costs exceed the estimated sales.'
                : 'Your projected sales and costs are approximately equal.'}
          </span>
        </article>

        <div className="results-grid">
          {metrics.map(([label, value]) => (
            <article className="result-metric" key={label}>
              <span>{label}</span>
              <strong>{value}</strong>
            </article>
          ))}
        </div>

        <section className="results-summary">
          <div>
            <span>Profit margin</span>
            <strong>
              {calculations.profitMargin === null
                ? 'Not available'
                : `${number.format(calculations.profitMargin)}%`}
            </strong>
          </div>

          <div>
            <span>Investment payback</span>
            <strong>
              {calculations.paybackStatus === 'no-investment'
                ? 'No setup investment entered'
                : calculations.paybackStatus === 'not-profitable'
                  ? 'Not currently possible'
                  : `${number.format(calculations.breakEvenMonths)} months`}
            </strong>
          </div>
        </section>

        <section className="results-insights" aria-labelledby="insights-title">
          <div className="results-section-heading">
            <p className="results-eyebrow">OPERATING INSIGHTS</p>
            <h2 id="insights-title">The numbers behind the outlook</h2>
          </div>

          <div className="insights-grid">
            {insights.map(([label, value]) => (
              <article className="insight-metric" key={label}>
                <span>{label}</span>
                <strong>{value}</strong>
              </article>
            ))}
          </div>
        </section>

        <section className="planning-section" aria-labelledby="planning-title">
          <div className="results-section-heading">
            <p className="results-eyebrow">PLAN VALIDATION</p>
            <h2 id="planning-title">Capacity, delivery, and budget checks</h2>
          </div>

          <div className="planning-grid">
            <article className="planning-card">
              <span>Seating capacity / day</span>
              <strong>
                {calculations.dailyCustomerCapacity !== null
                  ? number.format(calculations.dailyCustomerCapacity)
                  : 'Capacity not estimated'}
              </strong>
              <p>
                {calculations.dailyCustomerCapacity !== null
                  ? `${number.format(calculations.capacityUtilization)}% of estimated capacity used`
                  : 'Add seating, opening hours, and customer turns per seat per hour to estimate capacity.'}
              </p>
            </article>

            <article className="planning-card">
              <span>Ingredient budget variance</span>
              <strong>
                {calculations.rawMaterialBudget !== null
                  ? currency.format(calculations.rawMaterialBudgetVariance)
                  : 'Add a budget'}
              </strong>
              <p>
                {calculations.rawMaterialBudget !== null
                  ? 'Compared with the food-cost estimate; it does not change profit twice.'
                  : 'Enter raw-material spend to compare it with your food-cost percentage.'}
              </p>
            </article>

            <article className="planning-card">
              <span>Estimated delivery sales</span>
              <strong>
                {calculations.estimatedDeliverySales > 0
                  ? currency.format(calculations.estimatedDeliverySales)
                  : 'No delivery sales'}
              </strong>
              <p>
                {calculations.deliveryFeeRatio !== null
                  ? `Delivery fees are ${number.format(calculations.deliveryFeeRatio)}% of estimated delivery sales.`
                  : `Expected delivery sales share is ${number.format(asNumber(calculations.deliverySalesShare))}%.`}
              </p>
            </article>
          </div>
        </section>

        <section className="viability-card" aria-labelledby="viability-title">
          <div>
            <p className="results-eyebrow">INDICATIVE SCORE</p>
            <h2 id="viability-title">{viabilityLabel}</h2>
            <p>{viabilityScore === null ? 'Score unavailable' : `${number.format(viabilityScore)} / 100`}</p>
          </div>

          <p className="viability-note">
            Indicative estimate based on profit margin, rent ratio, and capacity when capacity inputs are provided; it is not a research-validated prediction.
          </p>

          {calculations.scoreComponents?.length > 0 && (
            <ul className="score-components">
              {calculations.scoreComponents.map((component) => (
                <li key={component.name}>
                  {component.name}: {component.isDeduction ? '−' : ''}{number.format(component.points)} / {number.format(component.maximumPoints)}
                </li>
              ))}
            </ul>
          )}

          <ul>
            {(recommendations.length > 0
              ? recommendations
              : ['No recommendations available.']
            ).map((recommendation) => (
              <li key={recommendation}>{recommendation}</li>
            ))}
          </ul>
        </section>

        <div className="results-actions">
          <button className="edit-analysis-button" onClick={onEditInputs}>
            Edit analysis inputs
          </button>
          <button className="start-over-button" onClick={onStartOver}>
            Start a new analysis
          </button>
        </div>
      </section>
    </main>
  )
}

export default AnalysisResults
