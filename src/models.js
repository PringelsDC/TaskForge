function nowISO() {
  return new Date().toISOString();
}

function stepFromDict(d) {
  return {
    type: d.type,
    payload: d.payload || {},
    id: d.id || null,
    description: d.description || null,
    if: d.if || null,
  };
}

function taskFromDict(d) {
  return {
    id: d.id,
    name: d.name,
    steps: (d.steps || []).map(stepFromDict),
    description: d.description || null,
  };
}

module.exports = { nowISO, stepFromDict, taskFromDict };
