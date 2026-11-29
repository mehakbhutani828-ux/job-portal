const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true
        },

        company: {
            type: String,
            required: true
        },

        location: {
            type: String,
            required: true
        },

        category: {
            type: String,
            required: true
        },

        jobType: {
            type: String,
            required: true
        },

        experience: {
            type: String,
            trim: true,
            default: ""
        },

        lastDateToApply: {
            type: Date,
            default: null
        },

        salary: {
            type: String
        },

        description: {
            type: String,
            required: true
        },

        requirements: {
            type: [String],
            default: []
        },

        employer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },

        status: {
            type: String,
            enum: ["Active", "Closed"],
            default: "Active"
        }
    },
    {
        timestamps: true
    }
);

const Job = mongoose.model("Job", jobSchema);

module.exports = Job;
