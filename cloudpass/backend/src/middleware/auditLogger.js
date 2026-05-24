const AuditLog = require('../models/AuditLog');
const logger = require('../utils/logger');

const createAuditLog = async ({ user, action, resource, resourceId, details, req, status = 'success', severity = 'low' }) => {
  try {
    await AuditLog.create({
      user: user?._id || user,
      action,
      resource,
      resourceId: resourceId?.toString(),
      details,
      ipAddress: req?.ip || req?.connection?.remoteAddress,
      userAgent: req?.headers?.['user-agent'],
      status,
      severity,
    });
  } catch (error) {
    logger.error(`Audit log creation failed: ${error.message}`);
  }
};

module.exports = { createAuditLog };
