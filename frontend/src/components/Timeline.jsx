import { formatDateTime } from '../utils/format'

export default function Timeline({ steps }) {
  return (
    <div className="timeline">
      {steps.map((step, index) => (
        <div className="timeline-step" key={step.title}>
          <div className="timeline-marker-col">
            <div className={`timeline-dot ${step.state}`}>
              {step.state === 'done' ? '✓' : index + 1}
            </div>
            {index < steps.length - 1 && (
              <div className={`timeline-line ${step.state === 'done' ? 'done' : ''}`} />
            )}
          </div>
          <div className="timeline-step-body">
            <p className="timeline-step-title">{step.title}</p>
            <p className="timeline-step-time">
              {step.time ? formatDateTime(step.time) : step.state === 'current' ? 'En cours…' : 'À venir'}
            </p>
          </div>
        </div>
      ))}
    </div>
  )
}
