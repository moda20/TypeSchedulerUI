export interface PrettyJsonResult {
  text: string
  valid: boolean
}

export interface DetectedConfig {
  text: string
  language: string
}

const TOML_SECTION = /^\s*\[\s*[A-Za-z0-9_.-]/m
const TOML_ASSIGNMENT = /^\s*[A-Za-z0-9_.-]+\s*=(?!=)\s*\S/m
const YAML_SEPARATOR = /^---\s*$/m
const YAML_ASSIGNMENT = /^\s*[A-Za-z0-9_.-]+:(\s|$)/m

export function prettyPrintJson(raw: unknown): PrettyJsonResult {
  if (typeof raw !== "string") {
    try {
      const text = JSON.stringify(raw ?? null, null, 2)
      return text === undefined
        ? { text: "", valid: false }
        : { text, valid: true }
    } catch {
      return { text: "", valid: false }
    }
  }
  const trimmed = raw.trim()
  if (!trimmed) {
    return { text: "", valid: false }
  }
  try {
    return { text: JSON.stringify(JSON.parse(trimmed), null, 2), valid: true }
  } catch {
    return { text: trimmed, valid: false }
  }
}

export function detectConfigLanguage(
  raw: unknown,
  preferred?: string,
): DetectedConfig {
  const { text, valid } = prettyPrintJson(raw)
  if (valid) {
    return { text, language: "json" }
  }
  const trimmed = typeof raw === "string" ? raw.trim() : ""
  if (!trimmed) {
    return { text: "", language: "text" }
  }
  if (preferred && preferred !== "text") {
    return { text: trimmed, language: preferred }
  }
  if (TOML_SECTION.test(trimmed) || TOML_ASSIGNMENT.test(trimmed)) {
    return { text: trimmed, language: "toml" }
  }
  if (YAML_SEPARATOR.test(trimmed) || YAML_ASSIGNMENT.test(trimmed)) {
    return { text: trimmed, language: "yaml" }
  }
  return { text: trimmed, language: "text" }
}
