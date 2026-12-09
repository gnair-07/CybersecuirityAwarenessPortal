'use strict';

const asyncHandler = require('../utils/asyncHandler');
const moduleService = require('../services/moduleService');

const listModules = asyncHandler(async (req, res) => {
  const modules = await moduleService.listModules();
  res.json({
    data: modules,
    meta: { count: modules.length },
  });
});

const getModule = asyncHandler(async (req, res) => {
  const module = await moduleService.getModule(req.validated.moduleIdentifier);
  res.json({ data: module });
});

module.exports = { listModules, getModule };
