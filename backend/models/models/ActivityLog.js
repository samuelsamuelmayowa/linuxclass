const { sequelize } = require("../db");
const { DataTypes } = require("sequelize");

const ActivityLog = sequelize.define(
  "ActivityLog",
  {
    user_id: DataTypes.INTEGER,
    user_role: DataTypes.STRING,
    action: DataTypes.STRING,
    entity_type: DataTypes.STRING,
    entity_id: DataTypes.STRING,
    description: DataTypes.TEXT,
    ip_address: DataTypes.STRING,
    user_agent: DataTypes.TEXT,
    status: {
      type: DataTypes.ENUM("success", "failed"),
      defaultValue: "success",
    },
    entity_snapshot_before: DataTypes.JSON,
    entity_snapshot_after: DataTypes.JSON,
    entity_diff: DataTypes.JSON,
    request_id: DataTypes.STRING,
  },
  {
    tableName: "activity_logs",
    timestamps: true,      // ✅ enable Sequelize timestamps
    createdAt: "createdAt",
    updatedAt: "updatedAt",
  }
);

module.exports = { ActivityLog };


// const { sequelize } = require("../db");
// const { DataTypes } = require("sequelize");
// const { User } = require("./user");


// const ActivityLog = sequelize.define(
//   "ActivityLog",
//   {
//     user_id: DataTypes.INTEGER,
    
//     user_role: DataTypes.STRING,
//     action: DataTypes.STRING,
//     entity_type: DataTypes.STRING,
//     entity_id: DataTypes.STRING,
//     description: DataTypes.TEXT,
//     ip_address: DataTypes.STRING,
//     user_agent: DataTypes.TEXT,
//     status: {
//       type: DataTypes.ENUM("success", "failed"),
//       defaultValue: "success",
//     },
//     entity_snapshot_before: DataTypes.JSON,
//     entity_snapshot_after: DataTypes.JSON,
//     entity_diff: DataTypes.JSON,
//     request_id: DataTypes.STRING,
//   },
//   {
//     tableName: "activity_logs",
//     timestamps: false, // 🔥 FIX
//      createdAt: "createdAt",   // 🔥 force mapping
//     updatedAt: "updatedAt",
//   }
// );




// module.exports = ActivityLog;
// // const { sequelize } = require("../db");
// // const { DataTypes } = require("sequelize");
// // const ActivityLog = sequelize.define("ActivityLog", {
// //   user_id: DataTypes.INTEGER,
// //   user_role: DataTypes.STRING,
// //   action: DataTypes.STRING,
// //   entity_type: DataTypes.STRING,
// //   entity_id: DataTypes.INTEGER,
// //   description: DataTypes.TEXT,
// //   ip_address: DataTypes.STRING,
// //   user_agent: DataTypes.TEXT,
// //   status: {
// //     type: DataTypes.ENUM("success", "failed"),
// //     defaultValue: "success",
// //   },
// // });


// // module.exports = {
// //   ActivityLog,
// // };