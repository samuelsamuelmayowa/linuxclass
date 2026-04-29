// Small safe diff (no extra libs)
function diffObjects(before = {}, after = {}) {
  const changes = {};

  const keys = new Set([
    ...Object.keys(before || {}),
    ...Object.keys(after || {}),
  ]);

  for (const k of keys) {
    const b = before?.[k];
    const a = after?.[k];

    // Simple deep compare for JSON-y values
    const same = JSON.stringify(b) === JSON.stringify(a);

    if (!same) {
      changes[k] = { before: b, after: a };
    }
  }

  return changes;
}

module.exports = { diffObjects };
