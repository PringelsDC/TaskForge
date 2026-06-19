// Simple boolean expression evaluator for step "if" conditions.
// Input is a string with all {{ }} template refs already resolved.
// Supports: ==, !=, >, <, >=, <=, &&, ||, !, truthy/falsy checks

function evaluateIf(expr) {
  const s = (expr || "").trim();
  if (!s) return true; // empty = always run (backward compatible)

  // Split on && (lowest precedence)
  if (s.includes("&&")) {
    return s.split("&&").every((e) => evaluateIf(e.trim()));
  }

  // Split on ||
  if (s.includes("||")) {
    return s.split("||").some((e) => evaluateIf(e.trim()));
  }

  // Handle NOT prefix
  if (s.startsWith("!")) {
    return !isTruthy(parseValue(s.slice(1).trim()));
  }

  // Comparison operators
  const ops = [
    { op: "!=", fn: (a, b) => a !== b },
    { op: ">=", fn: (a, b) => toNum(a) >= toNum(b) },
    { op: "<=", fn: (a, b) => toNum(a) <= toNum(b) },
    { op: "==", fn: (a, b) => a === b },
    { op: ">", fn: (a, b) => toNum(a) > toNum(b) },
    { op: "<", fn: (a, b) => toNum(a) < toNum(b) },
  ];

  for (const { op, fn } of ops) {
    const idx = s.indexOf(op);
    if (idx > 0) {
      const left = parseValue(s.slice(0, idx).trim());
      const right = parseValue(s.slice(idx + op.length).trim());
      return fn(left, right);
    }
  }

  // Bare value → truthy check
  return isTruthy(parseValue(s));
}

function parseValue(s) {
  if (s.startsWith("'") && s.endsWith("'") && s.length >= 2) {
    return s.slice(1, -1);
  }
  if (s === "true") return true;
  if (s === "false") return false;
  if (s !== "" && !isNaN(Number(s))) return Number(s);
  return s;
}

function isTruthy(val) {
  if (val === false || val === "false" || val === "0" || val === "" || val == null) return false;
  if (typeof val === "number") return val !== 0;
  return true;
}

function toNum(v) {
  if (typeof v === "number") return v;
  const n = Number(v);
  return isNaN(n) ? 0 : n;
}

module.exports = { evaluateIf };
