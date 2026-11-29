const express = require("express");
const multer = require("multer");
const router = express.Router();

const {
    submitApplication,
    replaceApplicationResume,
    getApplicationResume,
    getMyApplications,
    getEmployerApplications,
    updateApplicationStatus
} = require("../controllers/application.controller");
const verifyToken = require("../middleware/auth.middleware");

const uploadResume = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1
    },
    fileFilter: (req, file, callback) => {
        if (
            file.mimetype !== "application/pdf" ||
            !/\.pdf$/i.test(file.originalname)
        ) {
            return callback(new Error("Resume must be a PDF file"));
        }

        return callback(null, true);
    }
});

const parseResume = (req, res, next) => {
    uploadResume.single("resume")(req, res, (error) => {
        if (error) {
            const statusCode = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
            return res.status(statusCode).json({
                message: error.code === "LIMIT_FILE_SIZE"
                    ? "Resume must be 5 MB or smaller"
                    : error.message
            });
        }

        return next();
    });
};

router.post("/", verifyToken, parseResume, submitApplication);
router.get("/my-applications", verifyToken, getMyApplications);
router.get("/employer", verifyToken, getEmployerApplications);
router.patch("/:id/resume", verifyToken, parseResume, replaceApplicationResume);
router.get("/:id/resume", verifyToken, getApplicationResume);
router.patch("/:id/status", verifyToken, updateApplicationStatus);

module.exports = router;
