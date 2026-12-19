import { Input } from '../ui/input.js'
import { Textarea } from '../ui/textarea.js'

type ConfigurationFields = { agentName: string; model: string; systemPrompt: string }
type ConfigurationErrors = Partial<Record<keyof ConfigurationFields, string>>

export function ProjectForm({
  values,
  errors,
  onChange,
}: {
  values: ConfigurationFields
  errors: ConfigurationErrors
  onChange: (field: keyof ConfigurationFields, value: string) => void
}) {
  return (
    <div className="space-y-4">
      <label className="block space-y-1 text-sm font-medium">
        <span>Agent name</span>
        <Input
          required
          name="agentName"
          value={values.agentName}
          aria-invalid={Boolean(errors.agentName)}
          aria-describedby={errors.agentName ? 'agent-name-error' : undefined}
          onChange={(event) => onChange('agentName', event.target.value)}
        />
        {errors.agentName && (
          <span id="agent-name-error" role="alert">
            {errors.agentName}
          </span>
        )}
      </label>
      <label className="block space-y-1 text-sm font-medium">
        <span>Model</span>
        <Input
          required
          name="model"
          value={values.model}
          aria-invalid={Boolean(errors.model)}
          aria-describedby={errors.model ? 'model-error' : undefined}
          onChange={(event) => onChange('model', event.target.value)}
        />
        {errors.model && (
          <span id="model-error" role="alert">
            {errors.model}
          </span>
        )}
      </label>
      <label className="block space-y-1 text-sm font-medium">
        <span>System prompt</span>
        <Textarea
          required
          name="systemPrompt"
          rows={8}
          value={values.systemPrompt}
          aria-invalid={Boolean(errors.systemPrompt)}
          aria-describedby={errors.systemPrompt ? 'system-prompt-error' : undefined}
          onChange={(event) => onChange('systemPrompt', event.target.value)}
        />
        {errors.systemPrompt && (
          <span id="system-prompt-error" role="alert">
            {errors.systemPrompt}
          </span>
        )}
      </label>
    </div>
  )
}
