import { Input } from '../ui/input.js'
import { Textarea } from '../ui/textarea.js'

export type ProjectFields = {
  name: string
  isActive: boolean
  agentName: string
  systemPrompt: string
  model: string
  mcpEndpoint: string
}

type ProjectErrors = Partial<Record<keyof ProjectFields, string>>

export function ProjectForm({
  values,
  errors,
  onChange,
  editing,
}: {
  values: ProjectFields
  errors: ProjectErrors
  onChange: <K extends keyof ProjectFields>(field: K, value: ProjectFields[K]) => void
  editing: boolean
}) {
  return (
    <div className="space-y-4">
      <label className="block space-y-1 text-sm font-medium">
        <span>Project name</span>
        <Input
          required
          id="project-name"
          name="name"
          value={values.name}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? 'project-name-error' : undefined}
          onChange={(event) => onChange('name', event.target.value)}
        />
        {errors.name && (
          <span id="project-name-error" role="alert">
            {errors.name}
          </span>
        )}
      </label>
      {editing && (
        <label className="flex items-center gap-2 text-sm">
          <input
            id="project-is-active"
            name="isActive"
            type="checkbox"
            checked={values.isActive}
            aria-invalid={Boolean(errors.isActive)}
            aria-describedby={errors.isActive ? 'project-is-active-error' : undefined}
            onChange={(event) => onChange('isActive', event.target.checked)}
          />
          Active project
          {errors.isActive && (
            <span id="project-is-active-error" role="alert">
              {errors.isActive}
            </span>
          )}
        </label>
      )}
      <label className="block space-y-1 text-sm font-medium">
        <span>Agent name</span>
        <Input
          required
          id="project-agent-name"
          name="agentName"
          value={values.agentName}
          aria-invalid={Boolean(errors.agentName)}
          aria-describedby={errors.agentName ? 'project-agent-name-error' : undefined}
          onChange={(event) => onChange('agentName', event.target.value)}
        />
        {errors.agentName && (
          <span id="project-agent-name-error" role="alert">
            {errors.agentName}
          </span>
        )}
      </label>
      <label className="block space-y-1 text-sm font-medium">
        <span>Model</span>
        <Input
          required
          id="project-model"
          name="model"
          value={values.model}
          aria-invalid={Boolean(errors.model)}
          aria-describedby={errors.model ? 'project-model-error' : undefined}
          onChange={(event) => onChange('model', event.target.value)}
        />
        {errors.model && (
          <span id="project-model-error" role="alert">
            {errors.model}
          </span>
        )}
      </label>
      <label className="block space-y-1 text-sm font-medium">
        <span>System prompt</span>
        <Textarea
          required
          id="project-system-prompt"
          name="systemPrompt"
          rows={8}
          value={values.systemPrompt}
          aria-invalid={Boolean(errors.systemPrompt)}
          aria-describedby={errors.systemPrompt ? 'project-system-prompt-error' : undefined}
          onChange={(event) => onChange('systemPrompt', event.target.value)}
        />
        {errors.systemPrompt && (
          <span id="project-system-prompt-error" role="alert">
            {errors.systemPrompt}
          </span>
        )}
      </label>
      <label className="block space-y-1 text-sm font-medium">
        <span>MCP endpoint (optional)</span>
        <Input
          id="project-mcp-endpoint"
          name="mcpEndpoint"
          type="url"
          value={values.mcpEndpoint}
          aria-invalid={Boolean(errors.mcpEndpoint)}
          aria-describedby={errors.mcpEndpoint ? 'project-mcp-endpoint-error' : undefined}
          onChange={(event) => onChange('mcpEndpoint', event.target.value)}
        />
        {errors.mcpEndpoint && (
          <span id="project-mcp-endpoint-error" role="alert">
            {errors.mcpEndpoint}
          </span>
        )}
      </label>
    </div>
  )
}
