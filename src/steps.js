const fs = require("fs");
const { execSync } = require("child_process");

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function handlePrint(payload) {
  const msg = String(payload.message ?? "");
  console.log(msg);
  return msg;
}

function handleReadFile(payload) {
  const path = String(payload.path ?? "");
  try {
    return fs.readFileSync(path, "utf-8");
  } catch (err) {
    if (err.code === "ENOENT") throw new Error(`File not found: ${path}`);
    throw new Error(`Failed to read file ${path}: ${err.message}`);
  }
}

function handleWriteFile(payload) {
  const path = String(payload.path ?? "");
  const content = String(payload.content ?? "");
  try {
    fs.writeFileSync(path, content, "utf-8");
    return path;
  } catch (err) {
    throw new Error(`Failed to write file ${path}: ${err.message}`);
  }
}

async function handleDelay(payload) {
  const seconds = Math.max(0, parseFloat(payload.seconds ?? 0));
  await sleep(seconds * 1000);
  return `slept ${seconds}s`;
}

function handleTransformText(payload) {
  const text = String(payload.input ?? "");
  const operation = String(payload.operation ?? "");

  switch (operation) {
    case "uppercase":
      return text.toUpperCase();
    case "lowercase":
      return text.toLowerCase();
    case "trim":
      return text.trim();
    case "reverse":
      return text.split("").reverse().join("");
    case "replace":
      return text.replaceAll(
        String(payload.old ?? ""),
        String(payload.new ?? "")
      );
    case "concat":
      return text + String(payload.with ?? "");
    case "substring": {
      const start = parseInt(payload.start, 10) || 0;
      const end = parseInt(payload.end, 10) || text.length;
      return text.slice(start, end);
    }
    default:
      throw new Error(`Unknown transform operation: ${operation}`);
  }
}

function handleShell(payload) {
  const command = String(payload.command ?? "");
  if (!command) throw new Error("shell: 'command' payload is required");
  const cwd = payload.cwd ? String(payload.cwd) : undefined;
  const opts = { cwd, encoding: "utf-8", maxBuffer: 10 * 1024 * 1024 };
  try {
    return execSync(command, opts).trimEnd();
  } catch (err) {
    throw new Error(`shell command failed: ${err.stderr?.trim() || err.message}`);
  }
}

function handleSetVariable(payload) {
  return String(payload.value ?? "");
}

const REGISTRY = {
  print: { handler: handlePrint, sync: true },
  read_file: { handler: handleReadFile, sync: true },
  write_file: { handler: handleWriteFile, sync: true },
  delay: { handler: handleDelay, sync: false },
  transform_text: { handler: handleTransformText, sync: true },
  shell: { handler: handleShell, sync: true },
  set_variable: { handler: handleSetVariable, sync: true },
};

module.exports = { REGISTRY };
