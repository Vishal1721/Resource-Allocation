const AuditLog = require("../models/AuditLog");

exports.log = async (action, userId, metadata = {}) => {
  try {
    const log = new AuditLog({ action, user: userId, metadata });
    await log.save();
  } catch (err) {
    console.error("Failed to write audit log", err);
  }
};
