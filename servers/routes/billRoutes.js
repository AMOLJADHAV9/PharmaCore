const express = require("express");
const router = express.Router();
const controller = require("../controllers/billController");

router.post("/create", controller.createBill);
router.get("/all", controller.getAllBills);
router.get("/get/:id", controller.getBillDetails);

module.exports = router;
