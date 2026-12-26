const router = require("express").Router();

const activityController = require("./activity.controller");

router.get("/", activityController.list);

module.exports = router;
