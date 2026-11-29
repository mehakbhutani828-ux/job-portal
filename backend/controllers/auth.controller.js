const User = require("../models/user");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const normalizeEmail = (email) =>
    typeof email === "string" ? email.trim().toLowerCase() : "";

const isValidEmail = (email) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;

const registerUser = async (req, res) => {
    try {
        const body = req.body || {};
        const name = typeof body.name === "string" ? body.name.trim() : "";
        const email = normalizeEmail(body.email);
        const password = typeof body.password === "string" ? body.password : "";

        if (!name || name.length > 100 || !email || !password) {
            return res.status(400).json({
                message: "Please provide a name, valid email, and password."
            });
        }

        if (!isValidEmail(email)) {
            return res.status(400).json({
                message: "Please provide a valid email address."
            });
        }

        const allowedRoles = ["JobSeeker", "Employer"];
        const userRole = body.role || "JobSeeker";

        if (!allowedRoles.includes(userRole)) {
            return res.status(400).json({
                message: "Invalid role."
            });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).json({
                message: "Email already registered."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await User.create({
            name,
            email,
            password: hashedPassword,
            role: userRole
        });

        return res.status(201).json({
            message: "Account created successfully. Please log in.",
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role
            }
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email already registered."
            });
        }

        return res.status(500).json({
            message: "Unable to create your account. Please try again."
        });
    }
};

// LOGIN USER
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }
        // Find user
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }
        // Compare password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({
                message: "Invaild email or password"
            });
        }
        // Generate JWT Token
        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );
        res.status(200).json({
            message: "Login successful!",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        res.status(500).json({
            message: "Login failed",
            error: error.message
        });
    }
};

const getUserSettings = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                message: "Authentication is required to view account settings"
            });
        }

        const user = await User.findById(req.user.id).select("name email settings");

        if (!user) {
            return res.status(404).json({
                message: "User account not found"
            });
        }

        return res.status(200).json({
            user: {
                name: user.name,
                email: user.email
            },
            settings: user.settings || {}
        });
    } catch (error) {
        return res.status(500).json({
            message: "Failed to retrieve account settings",
            error: error.message
        });
    }
};

const updateUserSettings = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                message: "Authentication is required to update account settings"
            });
        }

        const body = req.body;
        const allowedFields = ["name", "settings"];

        if (
            !body ||
            typeof body !== "object" ||
            Array.isArray(body) ||
            Object.keys(body).some((field) => !allowedFields.includes(field))
        ) {
            return res.status(400).json({
                message: "Only name and settings can be updated"
            });
        }

        const hasName = Object.prototype.hasOwnProperty.call(body, "name");
        const hasSettings = Object.prototype.hasOwnProperty.call(body, "settings");

        if (!hasName && !hasSettings) {
            return res.status(400).json({
                message: "Provide a name or settings value to update"
            });
        }

        let updatedName;
        if (hasName) {
            if (typeof body.name !== "string" || !body.name.trim()) {
                return res.status(400).json({
                    message: "Name is required"
                });
            }

            updatedName = body.name.trim();
            if (updatedName.length > 100) {
                return res.status(400).json({
                    message: "Name must be 100 characters or fewer"
                });
            }
        }

        const allowedSettings = [
            "emailNotifications",
            "jobApplicationUpdates",
            "profileVisibility"
        ];
        if (hasSettings) {
            if (
                !body.settings ||
                typeof body.settings !== "object" ||
                Array.isArray(body.settings) ||
                Object.keys(body.settings).length === 0 ||
                Object.keys(body.settings).some((setting) => !allowedSettings.includes(setting))
            ) {
                return res.status(400).json({
                    message: "Provide valid notification and privacy settings"
                });
            }

            if (
                Object.values(body.settings).some(
                    (value) => typeof value !== "boolean"
                )
            ) {
                return res.status(400).json({
                    message: "Each setting must be true or false"
                });
            }
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "User account not found"
            });
        }

        if (hasName) {
            user.name = updatedName;
        }
        if (hasSettings) {
            for (const [setting, value] of Object.entries(body.settings)) {
                user.set(`settings.${setting}`, value);
            }
        }

        await user.save();

        return res.status(200).json({
            message: "Account settings saved successfully",
            user: {
                name: user.name,
                email: user.email
            },
            settings: user.settings
        });
    } catch (error) {
        return res.status(500).json({
            message: "Failed to update account settings",
            error: error.message
        });
    }
};

const changePassword = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                message: "Authentication is required to change your password"
            });
        }

        const { currentPassword, newPassword } = req.body || {};
        if (
            typeof currentPassword !== "string" ||
            typeof newPassword !== "string" ||
            !currentPassword ||
            !newPassword
        ) {
            return res.status(400).json({
                message: "Current password and new password are required"
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                message: "New password must be at least 8 characters long"
            });
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "User account not found"
            });
        }

        const passwordMatches = await bcrypt.compare(currentPassword, user.password);
        if (!passwordMatches) {
            return res.status(400).json({
                message: "Current password is incorrect"
            });
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({
                message: "New password must be different from the current password"
            });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();

        return res.status(200).json({
            message: "Password changed successfully"
        });
    } catch (error) {
        return res.status(500).json({
            message: "Failed to change password",
            error: error.message
        });
    }
};

const getCompanyProfile = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                message: "Authentication is required to view the company profile"
            });
        }

        if (req.user.role !== "Employer") {
            return res.status(403).json({
                message: "Only employers can access a company profile"
            });
        }

        const user = await User.findById(req.user.id).select("companyProfile");

        if (!user) {
            return res.status(404).json({
                message: "Employer account not found"
            });
        }

        return res.status(200).json({
            companyProfile: user.companyProfile || {}
        });
    } catch (error) {
        return res.status(500).json({
            message: "Failed to retrieve company profile",
            error: error.message
        });
    }
};

const updateCompanyProfile = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                message: "Authentication is required to update the company profile"
            });
        }

        if (req.user.role !== "Employer") {
            return res.status(403).json({
                message: "Only employers can update a company profile"
            });
        }

        const body = req.body || {};
        const companyProfile = {
            companyName: typeof body.companyName === "string" ? body.companyName.trim() : "",
            companyEmail: typeof body.companyEmail === "string"
                ? body.companyEmail.trim().toLowerCase()
                : "",
            contactPhone: typeof body.contactPhone === "string"
                ? body.contactPhone.trim()
                : "",
            website: typeof body.website === "string" ? body.website.trim() : "",
            location: typeof body.location === "string" ? body.location.trim() : "",
            industry: typeof body.industry === "string" ? body.industry.trim() : "",
            description: typeof body.description === "string" ? body.description.trim() : ""
        };

        const requiredFields = [
            companyProfile.companyName,
            companyProfile.companyEmail,
            companyProfile.location,
            companyProfile.industry,
            companyProfile.description
        ];

        if (requiredFields.some((field) => !field)) {
            return res.status(400).json({
                message: "Company name, email, location, industry, and description are required"
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(companyProfile.companyEmail)) {
            return res.status(400).json({
                message: "Please provide a valid company email address"
            });
        }

        if (companyProfile.website) {
            try {
                const websiteUrl = new URL(companyProfile.website);

                if (!["http:", "https:"].includes(websiteUrl.protocol)) {
                    throw new Error("Unsupported website protocol");
                }
            } catch {
                return res.status(400).json({
                    message: "Please provide a valid website URL beginning with http:// or https://"
                });
            }
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "Employer account not found"
            });
        }

        user.companyProfile = companyProfile;
        await user.save();

        return res.status(200).json({
            message: "Company profile saved successfully",
            companyProfile: user.companyProfile
        });
    } catch (error) {
        return res.status(500).json({
            message: "Failed to save company profile",
            error: error.message
        });
    }
};

module.exports = {
    registerUser,
    loginUser,
    getUserSettings,
    updateUserSettings,
    changePassword,
    getCompanyProfile,
    updateCompanyProfile
};