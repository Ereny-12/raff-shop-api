const Activity = require("./activity.model");

// writes one row, and never breaks the request if the log fails
const record = async ({ actor, action, entity, entityId, label, changes, req }) => {
  try {
    await Activity.create({
      actor: actor
        ? { id: actor._id, name: actor.name, email: actor.email }
        : { name: "unknown", email: "" },
      action,
      entity,
      entityId: entityId || null,
      label: label || "",
      changes: changes || [],
      ip: req ? (req.ip || "") : "",
      userAgent: req ? (req.headers["user-agent"] || "") : "",
    });
  } catch (error) {
    console.log(`Activity log failed: ${error.message}`);
  }
};

// only the fields that really changed, so the log stays short and readable
const diffFields = (before, after, fields) => {
  const changes = [];

  fields.forEach((field) => {
    const oldValue = field.split(".").reduce((value, key) => (value ? value[key] : undefined), before);
    const newValue = field.split(".").reduce((value, key) => (value ? value[key] : undefined), after);

    if (String(oldValue) !== String(newValue)) {
      changes.push({ field, from: oldValue === undefined ? null : oldValue, to: newValue === undefined ? null : newValue });
    }
  });

  return changes;
};

module.exports = { record, diffFields };
