const express = require("express");
const router = express.Router();
const controller = require("../controllers/medicineController");

router.post("/add", controller.addMedicine);
router.get("/all", controller.getAllMedicines);
router.put("/update/:id", controller.updateMedicine);
router.delete("/delete/:id", controller.deleteMedicine);

router.get("/near-expiry", controller.getNearExpiryMedicines);
router.get("/low-stock", controller.getLowStockMedicines);

module.exports = router;
