const express = require("express");
const router = express.Router();

const {
    createJob,
    getAllJobs,
    getEmployerJobs,
    getJobById,
    updateJob,
    deleteJob
} = require("../controllers/job.controller");
const verifyToken = require("../middleware/auth.middleware");

router.post("/", verifyToken, createJob);
router.get("/", getAllJobs);
router.get("/my-jobs", verifyToken, getEmployerJobs);
router.get("/:id", getJobById);
router.put("/:id", verifyToken, updateJob);
router.delete("/:id", verifyToken, deleteJob);

module.exports = router;
