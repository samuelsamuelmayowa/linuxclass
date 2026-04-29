const { logActivity } = require("./activityLogger");

async function softDeleteWithAudit({
  req,
  Model,
  id,
  entity_type,
  action = "SOFT_DELETE",
  description = "",
}) {
  if (!req.user?.id) throw new Error("Missing user for audit logging");

  const record = await Model.findByPk(id);
  if (!record) throw new Error(`${entity_type} not found`);

  const before = record.toJSON();

  // ✅ soft delete
  await record.destroy();

  await logActivity({
    req,
    action,
    entity_type,
    entity_id: id,
    description: description || `${entity_type} soft-deleted by ${req.user.name}`,
    before,
    after: { deletedAt: new Date().toISOString() },
  });

  return true;
}

module.exports = { softDeleteWithAudit };
