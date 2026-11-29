const mongoose = require("mongoose");
const Job = require("../models/job");

const handleControllerError = (res, error, message) => {
    if (error.name === "ValidationError" || error.name === "CastError") {
        return res.status(400).json({
            message: "Invalid job data",
            error: error.message
        });
    }

    return res.status(500).json({
        message,
        error: error.message
    });
};

const createJob = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                message: "Authentication is required to create a job"
            });
        }

        if (req.user.role !== "Employer") {
            return res.status(403).json({
                message: "Only employers can create jobs"
            });
        }

        const job = await Job.create({
            ...req.body,
            employer: req.user.id
        });

        return res.status(201).json({
            message: "Job created successfully",
            job
        });
    } catch (error) {
        return handleControllerError(res, error, "Failed to create job");
    }
};

const getAllJobs = async (req, res) => {
    try {
        const jobs = await Job.find({ status: "Active" });

        return res.status(200).json({
            message: "Jobs retrieved successfully",
            count: jobs.length,
            jobs
        });
    } catch (error) {
        return handleControllerError(res, error, "Failed to retrieve jobs");
    }
};

const getEmployerJobs = async (req, res) => {
    try {
        const employerId = req.user && req.user.id;

        if (!employerId) {
            return res.status(401).json({
                message: "Authentication is required to view employer jobs"
            });
        }

        if (req.user.role !== "Employer") {
            return res.status(403).json({
                message: "Only employers can view their jobs"
            });
        }

        const jobs = await Job.find({ employer: employerId })
            .sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Employer jobs retrieved successfully",
            count: jobs.length,
            jobs
        });
    } catch (error) {
        return handleControllerError(res, error, "Failed to retrieve employer jobs");
    }
};

const getJobById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid job ID"
            });
        }

        const job = await Job.findById(id);

        if (!job) {
            return res.status(404).json({
                message: "Job not found"
            });
        }

        return res.status(200).json({
            message: "Job retrieved successfully",
            job
        });
    } catch (error) {
        return handleControllerError(res, error, "Failed to retrieve job");
    }
};

const updateJob = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                message: "Authentication is required to update a job"
            });
        }

        if (req.user.role !== "Employer") {
            return res.status(403).json({
                message: "Only employers can update jobs"
            });
        }

        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid job ID"
            });
        }

        const allowedFields = [
            "title",
            "company",
            "location",
            "category",
            "jobType",
            "experience",
            "lastDateToApply",
            "salary",
            "description",
            "requirements",
            "status"
        ];
        const updates = {};

        for (const field of allowedFields) {
            if (Object.prototype.hasOwnProperty.call(req.body, field)) {
                updates[field] = req.body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No valid job fields provided for update"
            });
        }

        const job = await Job.findById(id);

        if (!job) {
            return res.status(404).json({
                message: "Job not found"
            });
        }

        if (String(job.employer) !== String(req.user.id)) {
            return res.status(403).json({
                message: "You are not allowed to update this job"
            });
        }

        const updatedJob = await Job.findOneAndUpdate(
    { _id: id, employer: req.user.id },
    updates,
    { new: true, runValidators: true }
);
        return res.status(200).json({
            message: "Job updated successfully",
            job: updatedJob
        });
    } catch (error) {
        return handleControllerError(res, error, "Failed to update job");
    }
};

const deleteJob = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                message: "Authentication is required to delete a job"
            });
        }

        if (req.user.role !== "Employer") {
            return res.status(403).json({
                message: "Only employers can delete jobs"
            });
        }

        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid job ID"
            });
        }

        const job = await Job.findById(id);

        if (!job) {
            return res.status(404).json({
                message: "Job not found"
            });
        }

        if (String(job.employer) !== String(req.user.id)) {
            return res.status(403).json({
                message: "You are not allowed to delete this job"
            });
        }

        await Job.findByIdAndDelete(id);

        return res.status(200).json({
            message: "Job deleted successfully"
        });
    } catch (error) {
        return handleControllerError(res, error, "Failed to delete job");
    }
};

module.exports = {
    createJob,
    getAllJobs,
    getEmployerJobs,
    getJobById,
    updateJob,
    deleteJob
};
