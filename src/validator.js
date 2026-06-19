const fs = require("fs");
const { REGISTRY } = require("./steps");

class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ValidationError";
  }
}

function validateTaskFile(path) {
  let raw;
  try {
    raw = fs.readFileSync(path, "utf-8");
  } catch (err) {
    if (err.code === "ENOENT") throw new ValidationError(`Task file not found: ${path}`);
    throw new ValidationError(`Failed to read task file: ${err.message}`);
  }

  let data;
  try {
    data = JSON.parse(raw);
  } catch (err) {
    throw new ValidationError(`Invalid JSON in task file: ${err.message}`);
  }

  return validateTaskDict(data, path);
}

function validateTaskDict(data) {
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    throw new ValidationError("Task must be a JSON object");
  }

  if (!data.id || typeof data.id !== "string") {
    throw new ValidationError("Task must have a string 'id' field");
  }
  if (!data.name || typeof data.name !== "string") {
    throw new ValidationError("Task must have a string 'name' field");
  }

  const steps = data.steps;
  if (!Array.isArray(steps)) {
    throw new ValidationError("Task must have a 'steps' array");
  }
  if (steps.length === 0) {
    throw new ValidationError("Task must have at least one step");
  }

  steps.forEach((step, i) => validateStep(step, i));

  return data;
}

function validateStep(step, index) {
  if (typeof step !== "object" || step === null) {
    throw new ValidationError(`Step ${index} must be a JSON object`);
  }

  const stepType = step.type;
  if (!stepType || typeof stepType !== "string") {
    throw new ValidationError(`Step ${index} must have a string 'type' field`);
  }

  if (!REGISTRY[stepType]) {
    const registered = Object.keys(REGISTRY).sort().join(", ");
    throw new ValidationError(
      `Step ${index}: unknown type '${stepType}'. Registered types: ${registered}`
    );
  }

  const payload = step.payload;
  if (payload !== undefined && payload !== null && typeof payload !== "object") {
    throw new ValidationError(`Step ${index}: 'payload' must be a JSON object`);
  }

  // Validate optional 'if' field
  if (step.if !== undefined && step.if !== null && typeof step.if !== "string") {
    throw new ValidationError(`Step ${index}: 'if' must be a string`);
  }

  // validate set_variable payload
  if (stepType === "set_variable") {
    if (!payload || typeof payload.name !== "string" || !payload.name) {
      throw new ValidationError(`Step ${index}: set_variable requires payload.name (string)`);
    }
  }
}

module.exports = { validateTaskFile, ValidationError };
