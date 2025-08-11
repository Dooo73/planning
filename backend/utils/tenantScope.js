function forceTenantWhere(tenantId, where = {}) {
  return { ...(where || {}), tenantId };
}
module.exports = { forceTenantWhere };
