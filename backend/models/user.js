const mongoose = require("mongoose");

const companyProfileSchema = new mongoose.Schema(
    {
        companyName: {
            type: String,
            trim: true,
            default: ""
        },
        companyEmail: {
            type: String,
            trim: true,
            lowercase: true,
            default: ""
        },
        contactPhone: {
            type: String,
            trim: true,
            default: ""
        },
        website: {
            type: String,
            trim: true,
            default: ""
        },
        location: {
            type: String,
            trim: true,
            default: ""
        },
        industry: {
            type: String,
            trim: true,
            default: ""
        },
        description: {
            type: String,
            trim: true,
            default: ""
        }
    },
    { _id: false }
);

const userSettingsSchema = new mongoose.Schema(
    {
        emailNotifications: {
            type: Boolean,
            default: true
        },
        jobApplicationUpdates: {
            type: Boolean,
            default: true
        },
        profileVisibility: {
            type: Boolean,
            default: true
        }
    },
    { _id: false }
);

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true
        },

        password: {
            type: String,
            required: true
        },

        role: {
            type: String,
            enum: ["JobSeeker", "Employer", "Admin"],
            default: "JobSeeker"
        },

        companyProfile: {
            type: companyProfileSchema,
            default: () => ({})
        },

        settings: {
            type: userSettingsSchema,
            default: () => ({})
        }
    },
    {
        timestamps: true
    }
);

const User = mongoose.model("User", userSchema);

module.exports = User;