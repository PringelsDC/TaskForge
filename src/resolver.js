const TEMPLATE_RE = /\{\{\s*(steps\.\d+\.(?:output|error|success))\s*\}\}/g;

function resolvePayload(payload, results) {
  const resolved = {};
  for (const [key, value] of Object.entries(payload)) {
    resolved[key] = resolveValue(value, results);
  }
  return resolved;
}

function resolveValue(value, results) {
  if (typeof value === "string") {
    return resolveString(value, results);
  }
  if (value !== null && typeof value === "object" && !Array.isArray(value)) {
    const obj = {};
    for (const [k, v] of Object.entries(value)) obj[k] = resolveValue(v, results);
    return obj;
  }
  if (Array.isArray(value)) {
    return value.map((v) => resolveValue(v, results));
  }
  return value;
}

function resolveString(text, results) {
  return text.replace(TEMPLATE_RE, (match, ref) => {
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
