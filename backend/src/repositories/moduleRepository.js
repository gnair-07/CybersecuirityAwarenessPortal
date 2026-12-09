'use strict';

const { moduleStore } = require('../storage');

async function findAll() {
  const modules = await moduleStore.read();
  return Array.isArray(modules) ? modules : [];
}

async function findByIdOrSlug(identifier) {
  const modules = await findAll();
  const needle = String(identifier).toLowerCase();
  return (
    modules.find(
      (module) =>
        module.id.toLowerCase() === needle ||
        (module.slug && module.slug.toLowerCase() === needle),
    ) || null
  );
}

module.exports = { findAll, findByIdOrSlug };
