const { nowISO, taskFromDict } = require("./models");
const { resolvePayload } = require("./resolver");
const { REGISTRY } = require("./steps");
const { validateTaskFile } = require("./validator");
const { evaluateIf } = require("./expr");

async function executeTaskFile(path, log) {
  const data = validateTaskFile(path);
  const task = taskFromDict(data);
  return executeTask(task, log);
}

async function executeTask(task, log) {
  const startedAt = nowISO();
  log.info(`Starting task: ${task.name} (id=${task.id})`);
  log.debug(`Task has ${task.steps.length} step(s)`);

  const stepResults = [];
  const variables = {};
  let overallSuccess = true;

  for (let i = 0; i < task.steps.length; i++) {
    const step = task.steps[i];
    const label = step.description || `${step.type}#${i}`;
    log.info(`  Step ${i}: ${label}`);

    // Evaluate condition (if present)
    if (step.if) {
      const resolvedIf = resolvePayload({ _: step.if }, stepResults, variables);
      const cond = resolvedIf._;
      log.debug(`  if "${step.if}" → resolved "${cond}"`);
      if (!evaluateIf(cond)) {
        log.info(`  → skipped (condition not met)`);
        stepResults.push({
          stepId: step.id || `${step.type}#${i}`,
          stepType: step.type,
          success: true,
          skipped: true,
          output: null,
          durationMs: 0,
        });
        continue;
      }
    }

    try {
      const resolved = resolvePayload(step.payload, stepResults, variables);
      log.debug(`  Resolved payload: ${JSON.stringify(resolved)}`);

      const entry = REGISTRY[step.type];
      const start = Date.now();

      let output;
      if (entry.sync) {
        output = entry.handler(resolved);
      } else {
        output = await entry.handler(resolved);
      }

      const elapsed = Date.now() - start;

      // Update variables if this is a set_variable step
      if (step.type === "set_variable") {
        variables[resolved.name] = output;
        log.debug(`  Variable set: ${resolved.name} = "${output}"`);
      }

      stepResults.push({
        stepId: step.id || `${step.type}#${i}`,
        stepType: step.type,
        success: true,
        output,
        durationMs: elapsed,
      });
      log.info(`  \u2713 ${label} (${elapsed}ms)`);
    } catch (err) {
      log.error(`  \u2717 ${label}: ${err.message}`);
      stepResults.push({
        stepId: step.id || `${step.type}#${i}`,
        stepType: step.type,
        success: false,
        error: err.message,
        durationMs: 0,
      });
      overallSuccess = false;
      break;
    }
  }

  const finishedAt = nowISO();
  const totalMs =
    new Date(finishedAt).getTime() - new Date(startedAt).getTime();

  const result = {
    taskId: task.id,
    success: overallSuccess,
    steps: stepResults,
    startedAt,
    finishedAt,
    totalDurationMs: totalMs,
  };

  if (overallSuccess) {
    log.info(`Task completed successfully in ${totalMs}ms`);
  } else {
    log.info(
      `Task failed after ${stepResults.length} step(s) (${totalMs}ms)`
    );
  }

  return result;
}

module.exports = { executeTaskFile, executeTask };
