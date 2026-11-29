const express = require("express");
const router = express.Router();
const { rateLimit } = require("express-rate-limit");

const {
    registerUser,
    loginUser,
    getUserSettings,
    updateUserSettings,
    changePassword,
    getCompanyProfile,
    updateCompanyProfile
} = require("../controllers/auth.controller");
const verifyToken= require("../middleware/auth.middleware");

const registrationLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many registration requests. Please try again later."
    }
});

router.post("/register", registrationLimiter, registerUser);
// Login
router.post("/login", loginUser);
// Protected Route
router.get("/me", verifyToken, (req, res) => {
    res.status(200).json({
        message: "User authenticated successfully!",
        user: req.user
    });
});
router.get("/company-profile", verifyToken, getCompanyProfile);
router.put("/company-profile", verifyToken, updateCompanyProfile);
router.get("/settings", verifyToken, getUserSettings);
router.patch("/settings", verifyToken, updateUserSettings);
router.patch("/change-password", verifyToken, changePassword);

module.exports = router;