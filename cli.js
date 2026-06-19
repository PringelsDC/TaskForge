#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const { executeTaskFile } = require("./src/engine");
const { Logger } = require("./src/logger");
const { validateTaskFile, ValidationError } = require("./src/validator");
const { startServer } = require("./src/server");
const { extractExamples } = require("./src/embedded");

const commands = {};

function resolveTaskPath(fileArg) {
  // If file exists as given, use it
  if (fs.existsSync(fileArg)) return fileArg;
  // Try with examples/ prefix
  const inExamples = path.join("examples", fileArg);
  if (fs.existsSync(inExamples)) return inExamples;
  // Try with examples/ prefix and .json extension
  if (!fileArg.endsWith(".json")) {
    const withExt = path.join("examples", fileArg + ".json");
    if (fs.existsSync(withExt)) return withExt;
  }
  return fileArg; // return original so error message is correct
}

commands.run = async function run(args, log) {
  const file = resolveTaskPath(args.taskFile);
  const result = await executeTaskFile(file, log);
  if (!result.success) process.exit(1);
};

commands.validate = function validate(args, log) {
  const file = resolveTaskPath(args.taskFile);
  const data = validateTaskFile(file);
  log.info(`Task '${data.name}' (id=${data.id}) is valid`);
  log.info(`  Steps: ${data.steps.length}`);
  data.steps.forEach((s, i) => {
    const desc = s.description || s.type;
    log.info(`    ${i}: ${desc}`);
  });
};

commands.list = function list(args, log) {
  const dir = path.resolve(args.dir || "examples");
  let files;
  try {
    files = fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
  } catch {
    log.error(`Directory not found: ${args.dir}`);
    process.exit(1);
  }

  if (files.length === 0) {
    log.info(`No JSON files found in ${dir}`);
    return;
  }

  log.info(`Task files in ${dir}:`);
  for (const f of files) {
    const label = describeTaskFile(path.join(dir, f));
    log.info(`  ${f}  ${label}`);
  }
};

commands.web = function web(args, log) {
  const port = parseInt(args.port, 10) || 3000;
  log.info(`Starting web server on port ${port}...`);
  startServer(port);
};

function describeTaskFile(filePath) {
  try {
    const raw = fs.readFileSync(filePath, "utf-8");
    const data = JSON.parse(raw);
    const name = data.name || "?";
    const steps = (data.steps || []).length;
    return `\u2192 ${name} (${steps} steps)`;
  } catch {
    return "(invalid or unreadable)";
  }
}

function printHelp() {
  console.log(`
Usage: taskforge <command> [options]

Commands:
  run <file>         Run a task file
  validate <file>    Validate a task file
  list [--dir <d>]   List available task files
  web [--port <n>]   Start the web UI server (default port: 3000)

Options:
  --verbose, -v      Enable verbose logging
  --help, -h         Show this help
`);
}

function main() {
  // Extract bundled examples to disk (if not already present)
  extractExamples("examples");

  const args = process.argv.slice(2);
  const verbose = args.includes("--verbose") || args.includes("-v");
  const help = args.includes("--help") || args.includes("-h");
  const log = new Logger(verbose);

  args.forEach((a, i) => {
    if (a === "--verbose" || a === "-v" || a === "--help" || a === "-h") {
      args.splice(i, 1);
    }
  });

  const command = args[0];
  const commandArgs = args.slice(1);

  if (help || !command) {
    printHelp();
    process.exit(command ? 0 : 1);
  }

  if (!commands[command]) {
    log.error(`Unknown command: ${command}`);
    printHelp();
    process.exit(1);
  }

  // Extract --port from args (for web command)
  let port = "3000";
  const portIdx = commandArgs.indexOf("--port");
  if (portIdx !== -1 && portIdx + 1 < commandArgs.length) {
    port = commandArgs[portIdx + 1];
    commandArgs.splice(portIdx, 2);
  }

  try {
    const result = commands[command](
      { taskFile: commandArgs[0], dir: commandArgs[1], port },
      log
    );
    if (result && typeof result.then === "function") {
      result.catch((err) => {
        if (err instanceof ValidationError || err.message) {
          log.error(err.message || String(err));
        } else {
          log.error(String(err));
        }
        process.exit(1);
      });
    }
  } catch (err) {
    log.error(err.message || String(err));
    process.exit(1);
  }
}

main();
