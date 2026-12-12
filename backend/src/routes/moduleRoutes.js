'use strict';

const express = require('express');
const moduleController = require('../controllers/moduleController');
const { validateModuleIdentifier } = require('../middleware/validate');

const router = express.Router();

router.get('/', moduleController.listModules);
router.get('/:id', validateModuleIdentifier, moduleController.getModule);

module.exports = router;
