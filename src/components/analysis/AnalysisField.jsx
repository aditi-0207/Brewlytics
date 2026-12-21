import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import './AnalysisField.css'

function AnalysisField({ field, value, onChange, error, autoOpen, focusOnOpen, onFocusHandled, onManualToggle, onEnter }) {
  const [isManuallyOpen, setIsManuallyOpen] = useState(false)
  const [isHelpOpen, setIsHelpOpen] = useState(false)
  const inputRef = useRef(null)
  const isOpen = Boolean(error) || isManuallyOpen || autoOpen

  useEffect(() => {
    if (!focusOnOpen || !inputRef.current) return
    inputRef.current.focus()
    onFocusHandled()
  }, [focusOnOpen, onFocusHandled])

  const toggleField = () => {
    onManualToggle()
    setIsManuallyOpen((current) => autoOpen ? false : !current)
  }

  return (
    <motion.div
      layout
      className={`analysis-field ${isOpen ? 'is-open' : ''}`}
      transition={{ layout: { duration: 0.35, ease: 'easeInOut' } }}
    >
      <div className="analysis-field-header" onClick={toggleField}>
        <div className="analysis-field-title">
          <span className="analysis-field-number">{field.number}</span>
          <h2>{field.label}</h2>
        </div>

        {field.helpText && (
          <button
            type="button"
            className="analysis-field-help"
            aria-label={`What is included in ${field.label}?`}
            aria-expanded={isHelpOpen}
            onClick={(event) => {
              event.stopPropagation()
              setIsHelpOpen((current) => !current)
            }}
          >
            ?
          </button>
        )}

        <button
          type="button"
          className="analysis-field-toggle"
          aria-label={`${isOpen ? 'Collapse' : 'Expand'} ${field.label}`}
          aria-expanded={isOpen}
          onClick={(event) => {
            event.stopPropagation()
            toggleField()
          }}
        >
          {isOpen ? '−' : '+'}
        </button>
      </div>

      {isHelpOpen && (
        <div className="analysis-field-help-popover" role="status">
          {field.helpText}
        </div>
      )}

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="analysis-field-content"
          >
            <p className="analysis-field-description">{field.description}</p>
            <FieldInput
              field={field}
              value={value}
              onChange={onChange}
              error={error}
              inputRef={inputRef}
              onEnter={onEnter}
            />
            {error && (
              <p id={`analysis-error-${field.id}`} className="analysis-field-error" role="alert">
                {error}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

function FieldInput({ field, value, onChange, error, inputRef, onEnter }) {
  const commonProps = {
    'aria-label': field.label,
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? `analysis-error-${field.id}` : undefined,
    min: field.min,
    max: field.max,
    step: field.step,
  }

  if (field.type === 'time-range') {
    return (
      <div className="analysis-time-range">
        <div>
          <label htmlFor={`analysis-${field.id}-open`}>Opens</label>
          <input
            {...commonProps}
            id={`analysis-${field.id}-open`}
            ref={inputRef}
            className="analysis-field-input"
            type="time"
            value={value?.open ?? ''}
            onChange={(event) => onChange({ ...value, open: event.target.value })}
            onKeyDown={(event) => {
              if (event.key !== 'Enter') return
              event.preventDefault()
              event.currentTarget.parentElement.nextElementSibling?.querySelector('input')?.focus()
            }}
          />
        </div>
        <div>
          <label htmlFor={`analysis-${field.id}-close`}>Closes</label>
          <input
            {...commonProps}
            id={`analysis-${field.id}-close`}
            className="analysis-field-input"
            type="time"
            value={value?.close ?? ''}
            onChange={(event) => onChange({ ...value, close: event.target.value })}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                onEnter()
              }
            }}
          />
        </div>
      </div>
    )
  }

  if (field.type === 'currency') {
    return (
      <div className="analysis-field-input-wrapper">
        <span className="analysis-field-prefix" aria-hidden="true">₹</span>
        <input
          {...commonProps}
          className="analysis-field-input has-prefix"
          type="number"
          ref={inputRef}
          min={field.min ?? 0}
          step={field.step ?? 'any'}
          placeholder={field.placeholder}
          value={value ?? ''}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              onEnter()
            }
          }}
        />
      </div>
    )
  }

  return (
    <div className={field.unit ? 'analysis-field-input-wrapper' : undefined}>
      <input
        {...commonProps}
        className={`analysis-field-input ${field.unit ? 'has-unit' : ''}`}
        type={field.type}
        ref={inputRef}
        placeholder={field.placeholder}
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            onEnter()
          }
        }}
      />
      {field.unit && <span className="analysis-field-unit">{field.unit}</span>}
    </div>
  )
}

export default AnalysisField
