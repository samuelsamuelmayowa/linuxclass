const { User } = require("../models");
const { ActivityLog } = require("../models/ActivityLog");
// const ActivityLog = require("../logs/ActivityLog");


async function logActivity({
  req,
  action,
  entity_type,
  entity_id = null,
  description = "",
  status = "success",
  before = null,
  after = null,
  request_id = null,
}) {
  try {
    let user_id = null;
    let user_role = null;
    let user_name = null;
    let user_email = null;

    if (req.user?.id) {
      user_id = req.user.id;
      user_role = req.user.role;

      // 🔥 ALWAYS hydrate identity from DB
      const u = await User.findByPk(req.user.id, {
        attributes: ["name", "email"],
      });

      user_name = u?.name || null;
      user_email = u?.email || null;
    }

    await ActivityLog.create({
      user_id,
      user_role,
      user_name,
      user_email,
      action,
      entity_type,
      entity_id,
      description,
      status,
      ip_address: req.ip,
      user_agent: req.headers["user-agent"],
      entity_snapshot_before: before,
      entity_snapshot_after: after,
      request_id: request_id || req.id || null,
    });
  } catch (err) {
    console.error("❌ Activity log failed:", err.message);
  }
}

module.exports = { logActivity };

// const { ActivityLog } = require("../models/ActivityLog");
// const { diffObjects } = require("./diff");
// async function logActivity({
//   req,
//   action,
//   entity_type,
//   entity_id = null,
//   description = "",
//   status = "success",
//   before = null,
//   after = null,
//   request_id = null,
// }) {
//   try {
//     const entity_diff =
//       before && after ? diffObjects(before, after) : null;

//     await ActivityLog.create({
//       user_id: req.user?.id || null,
//       user_role: req.user?.role || "guest",

      
//   // 🔥 ADD THESE
//   user_name: req.user?.name || null,
//   user_email: req.user?.email || null,


//       action,
//       entity_type,
//       entity_id,
//       description,
//       ip_address: req.ip,
//       user_agent: req.headers["user-agent"],
//       status,
//       entity_snapshot_before: before,
//       entity_snapshot_after: after,
//       entity_diff,
//       request_id: request_id || req.id || null,
//     });
//   } catch (err) {
//     console.error("❌ Activity log failed:", err.message);
//   }
// }
// module.exports = { logActivity };





















// // const ActivityLog = require("./ActivityLog.js");
// // module.exports.logActivity = async ({
// //   req,
// //   action,
// //   entity_type,
// //   entity_id = null,
// //   description,
// //   status = "success",
// // }) => {
// //   try {
// //     await ActivityLog.create({
// //       user_id: req.user?.id || null,
// //       user_role: req.user?.role || "guest",
// //       action,
// //       entity_type,
// //       entity_id,
// //       description,
// //       ip_address: req.ip,
// //       user_agent: req.headers["user-agent"],
// //       status,
// //     });
// //   } catch (err) {
// //     console.error("❌ Activity log failed:", err.message);
// //   }
// // };
