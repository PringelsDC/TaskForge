// Resolves {{ steps.<N>.output }} and {{ var.<name> }} references in payloads.
// Variables are task-scoped named values set via set_variable steps.

const RE = /\{\{\s*(steps\.\d+\.(?:output|error|success)|var\.([\w.]+))\s*\}\}/g;

function resolvePayload(payload, results, variables) {
  const resolved = {};
  const vars = variables || {};
  for (const [key, value] of Object.entries(payload)) {
    resolved[key] = resolveValue(value, results, vars);
  }
  return resolved;
}

function resolveValue(value, results, vars) {
  if (typeof value === "string") {
    return resolveString(value, results, vars);
  }
  if (value !== null && typeof value === "object" && !Array.isArray(value)) {
    const obj = {};
    for (const [k, v] of Object.entries(value)) obj[k] = resolveValue(v, results, vars);
    return obj;
  }
  if (Array.isArray(value)) {
    return value.map((v) => resolveValue(v, results, vars));
  }
  return value;
}

function resolveString(text, results, vars) {
  return text.replace(RE, (match, ref, varName) => {
    if (varName !== undefined) {
      // {{ var.name }}
      const val = vars[varName];
      return val != null ? String(val) : "";
    }

    // {{ steps.N.attr }}
    const parts = ref.split(".");
    const idx = parseInt(parts[1], 10);
    const attr = parts[2];

    if (idx >= results.length) return match;

    const result = results[idx];
    if (attr === "output") return result.output != null ? String(result.output) : "";
    if (attr === "error") return result.error != null ? String(result.error) : "";
    if (attr === "success") return String(result.success);
    return match;
  });
}

module.exports = { resolvePayload };
