import { useState } from 'react'
import AnalysisStep from './AnalysisStep'
import AnalysisResults from './AnalysisResults'
import { analysisSteps } from './analysisConfig'
import './Analyze.css'

const createInitialData = () => ({
  rent: {},
  operations: {},
  sales: {},
  costs: {},
})

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')

const mapFieldErrors = (errors = []) => errors.reduce((result, error) => {
  const separator = error.field?.indexOf('.') ?? -1
  if (separator < 0) return result

  const group = error.field.slice(0, separator)
  const field = error.field.slice(separator + 1)
  return {
    ...result,
    [group]: {
      ...result[group],
      [field]: error.message,
    },
  }
}, {})

function Analyze() {
  const [currentStep, setCurrentStep] = useState(0)
  const [analysisData, setAnalysisData] = useState(createInitialData)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [analysisResult, setAnalysisResult] = useState(null)
  const [submitError, setSubmitError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [focusTarget, setFocusTarget] = useState(null)

  const currentStepConfig = analysisSteps[currentStep]

  const updateField = (field, value) => {
    setSubmitError('')
    setAnalysisData((previous) => ({
      ...previous,
      [currentStepConfig.id]: {
        ...previous[currentStepConfig.id],
        [field]: value,
      },
    }))
    setFieldErrors((previous) => ({
      ...previous,
      [currentStepConfig.id]: {
        ...previous[currentStepConfig.id],
        [field]: undefined,
      },
    }))
  }

  const nextStep = () => {
    setFocusTarget(null)
    if (currentStep < analysisSteps.length - 1) {
      setCurrentStep((previous) => previous + 1)
    }
  }

  const previousStep = () => {
    setFocusTarget(null)
    if (currentStep > 0) {
      setCurrentStep((previous) => previous - 1)
    }
  }

  const handleEnterField = (fieldIndex) => {
    const currentFields = currentStepConfig.fields
    const nextField = currentFields[fieldIndex + 1]

    if (nextField) {
      setFocusTarget({ stepId: currentStepConfig.id, fieldId: nextField.id, shouldFocus: true })
      return
    }

    const nextStepConfig = analysisSteps[currentStep + 1]
    if (nextStepConfig) {
      setCurrentStep((previous) => previous + 1)
      setFocusTarget({ stepId: nextStepConfig.id, fieldId: nextStepConfig.fields[0]?.id, shouldFocus: true })
      return
    }

    void submitAnalysis()
  }

  const submitAnalysis = async () => {
    setIsSubmitting(true)
    setSubmitError('')
    setFieldErrors({})
    setFocusTarget(null)

    try {
      const response = await fetch(`${apiBaseUrl}/api/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(analysisData),
      })
      const result = await response.json()

      if (!response.ok || !result.calculations) {
        const nextFieldErrors = mapFieldErrors(result.errors)
        setFieldErrors(nextFieldErrors)

        const firstInvalidStep = analysisSteps.findIndex((step) => nextFieldErrors[step.id])
        if (firstInvalidStep >= 0) setCurrentStep(firstInvalidStep)

        setSubmitError(result.message || 'Unable to calculate your analysis.')
        return
      }

      setAnalysisResult(result)
    } catch (error) {
      console.error('Analysis request failed:', error)
      setSubmitError('We could not connect to the analysis service. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const resetAnalysis = () => {
    setAnalysisData(createInitialData())
    setCurrentStep(0)
    setAnalysisResult(null)
    setSubmitError('')
    setFieldErrors({})
    setFocusTarget(null)
  }

  if (analysisResult) {
    return (
      <AnalysisResults
        analysis={analysisResult}
        onEditInputs={() => {
          setAnalysisResult(null)
          setCurrentStep(0)
        }}
        onStartOver={resetAnalysis}
      />
    )
  }

  const progress = ((currentStep + 1) / analysisSteps.length) * 100

  return (
    <main className="analyze-page">
      <header className="analyze-header">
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

        <span className="step-counter">
          {String(currentStep + 1).padStart(2, '0')} / {String(analysisSteps.length).padStart(2, '0')}
        </span>
      </header>

      <div className="progress-section">
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <div className="progress-labels">
          {analysisSteps.map((step, index) => (
            <span
              key={step.id}
              className={index === currentStep ? 'active' : index < currentStep ? 'completed' : ''}
            >
              {step.number} {step.title}
            </span>
          ))}
        </div>
      </div>

      <section className="analyze-content">
        <AnalysisStep
          step={currentStepConfig}
          data={analysisData[currentStepConfig.id]}
          onChange={updateField}
          errors={fieldErrors[currentStepConfig.id] || {}}
          autoOpenFieldId={focusTarget?.stepId === currentStepConfig.id ? focusTarget.fieldId : null}
          focusFieldId={focusTarget?.stepId === currentStepConfig.id && focusTarget.shouldFocus ? focusTarget.fieldId : null}
          onFocusHandled={() => setFocusTarget((previous) => previous ? { ...previous, shouldFocus: false } : null)}
          onManualToggle={() => setFocusTarget(null)}
          onEnterField={handleEnterField}
        />
      </section>

      <footer className="analyze-footer">
        {submitError && <p className="analysis-submit-error" role="alert">{submitError}</p>}
        <button
          className="back-button"
          onClick={previousStep}
          disabled={currentStep === 0 || isSubmitting}
        >
          ← Back
        </button>

        {currentStep === analysisSteps.length - 1 ? (
          <button className="continue-button" onClick={submitAnalysis} disabled={isSubmitting}>
            {isSubmitting ? 'Analyzing...' : 'Analyze Café'}
          </button>
        ) : (
          <button className="continue-button" onClick={nextStep} disabled={isSubmitting}>
            Continue →
          </button>
        )}
      </footer>
    </main>
  )
}

export default Analyze
