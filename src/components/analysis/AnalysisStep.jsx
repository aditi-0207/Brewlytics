import AnalysisField from './AnalysisField'
import './AnalysisStep.css'

function AnalysisStep({
  step,
  data,
  onChange,
  errors = {},
  autoOpenFieldId,
  focusFieldId,
  onFocusHandled,
  onManualToggle,
  onEnterField,
}) {
  return (
    <section className="analysis-step">

      <div className="analysis-step-heading">

        <p className="analysis-step-eyebrow">
          {step.number} / {step.title.toUpperCase()}
        </p>

        <h1>
          {step.heading}
        </h1>

        <p>
          {step.description}
        </p>

      </div>


      {step.fields.length > 0 && (
        <div className="analysis-step-fields">

          {step.fields.map((field, index) => (
            <AnalysisField
              key={field.id}
              field={field}
              value={data[field.id]}
              error={errors[field.id]}
              autoOpen={autoOpenFieldId === field.id}
              focusOnOpen={focusFieldId === field.id}
              onFocusHandled={onFocusHandled}
              onManualToggle={onManualToggle}
              onEnter={() => onEnterField(index)}
              onChange={(value) =>
                onChange(field.id, value)
              }
            />
          ))}

        </div>
      )}

    </section>
  )
}

export default AnalysisStep
