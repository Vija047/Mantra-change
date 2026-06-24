const dataService = require('../services/dataService');

const getDistricts = (req, res) => {
  try {
    const districts = dataService.getUniqueDistricts();
    res.json({ success: true, data: districts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getBlocks = (req, res) => {
  try {
    const blocks = dataService.getUniqueBlocks();
    res.json({ success: true, data: blocks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getGrants = (req, res) => {
  try {
    const grants = dataService.getGrantsList();
    res.json({ success: true, data: grants });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getKpis = (req, res) => {
  try {
    const { month, district, block, grade, subject } = req.query;
    const kpis = dataService.getKpis({ month, district, block, grade, subject });
    res.json({ success: true, data: kpis });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getGeographies = (req, res) => {
  try {
    const { month, district, block, grade, subject } = req.query;
    const geographies = dataService.getGeographies({ month, district, block, grade, subject });
    res.json({ success: true, data: geographies });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getGrantDetails = async (req, res) => {
  try {
    const { grantId, month, useAi } = req.query;
    if (!grantId || !month) {
      return res.status(400).json({ success: false, message: "Missing grantId or month query parameters" });
    }
    const details = await dataService.getGrantDetails(grantId, month, useAi);
    res.json({ success: true, data: details });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getActions = (req, res) => {
  try {
    const { month, district, block, grade, subject } = req.query;
    const actions = dataService.getActions({ month, district, block, grade, subject });
    res.json({ success: true, data: actions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getDistricts,
  getBlocks,
  getGrants,
  getKpis,
  getGeographies,
  getGrantDetails,
  getActions
};