const express = require('express');
const router = express.Router();
const controller = require('../controller/dataImportController');

router.get('/districts', controller.getDistricts);
router.get('/blocks', controller.getBlocks);
router.get('/grants', controller.getGrants);
router.get('/metrics', controller.getKpis);
router.get('/geographies', controller.getGeographies);
router.get('/grants/details', controller.getGrantDetails);
router.get('/actions', controller.getActions);

module.exports = router;
