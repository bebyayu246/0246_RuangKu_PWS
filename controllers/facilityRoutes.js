
const express = require("express");
const router = express.Router();

const {
    getAllFacilities,
    getFacilityById,
    createFacility,
    updateFacility,
    deleteFacility
} = require("../controllers/facilityController");

router.get("/", getAllFacilities);
router.get("/:id", getFacilityById);
router.post("/", createFacility);
router.put("/:id", updateFacility);
router.delete("/:id", deleteFacility);

module.exports = router;
