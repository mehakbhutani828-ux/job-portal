const fs = require("node:fs");
const path = require("node:path");
const { randomUUID } = require("node:crypto");
const mongoose = require("mongoose");
const Application = require("../models/Application");
const Job = require("../models/job");

const resumeDirectory = path.join(__dirname, "..", "uploads", "resumes");
const storedResumePattern = /^[0-9a-f-]{36}\.pdf$/i;

const handleControllerError = (res, error, message) => {
    if (error.code === 11000) {
        return res.status(409).json({
            message: "You have already applied for this job"
        });
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
        return res.status(400).json({
            message: "Invalid application data",
            error: error.message
        });
    }

    return res.status(500).json({
        message,
        error: error.message
    });
};

const saveResume = async (file) => {
    if (!file || !Buffer.isBuffer(file.buffer) || file.buffer.subarray(0, 5).toString() !== "%PDF-") {
        return null;
    }

    await fs.promises.mkdir(resumeDirectory, { recursive: true });
    const filename = `${randomUUID()}.pdf`;
    await fs.promises.writeFile(path.join(resumeDirectory, filename), file.buffer, {
        flag: "wx"
    });
    return filename;
};

const submitApplication = async (req, res) => {
    try {
        const {
            jobId,
            name,
            email,
            phone,
            coverLetter,
            resumeUrl
        } = req.body || {};
        const applicantId = req.user && req.user.id;

        if (!applicantId) {
            return res.status(401).json({
                message: "Authentication is required to apply for a job"
            });
        }
        if (req.user.role !== "JobSeeker") {
    return res.status(403).json({
        message: "Only job seekers can apply for jobs"
    });
}

        const requiredFields = [jobId, name, email, phone, coverLetter];
        if (requiredFields.some((field) => typeof field !== "string" || !field.trim())) {
            return res.status(400).json({
                message: "Job ID, name, email, phone and cover letter are required"
            });
        }

        if (resumeUrl !== undefined && resumeUrl !== null && typeof resumeUrl !== "string") {
            return res.status(400).json({
                message: "Resume link must be a valid URL"
            });
        }

        const normalizedResumeUrl = typeof resumeUrl === "string"
            ? resumeUrl.trim()
            : "";

        if (normalizedResumeUrl) {
            try {
                const resumeLink = new URL(normalizedResumeUrl);
                if (!["http:", "https:"].includes(resumeLink.protocol)) {
                    throw new Error("Unsupported resume link protocol");
                }
            } catch {
                return res.status(400).json({
                    message: "Resume link must start with http:// or https://"
                });
            }
        }

        if (!mongoose.Types.ObjectId.isValid(jobId)) {
            return res.status(400).json({
                message: "Invalid job ID"
            });
        }

        const job = await Job.findById(jobId);

        if (!job) {
            return res.status(404).json({
                message: "Job not found"
            });
        }

        if (job.status !== "Active") {
            return res.status(400).json({
                message: "This job is no longer active"
            });
        }

        const existingApplication = await Application.findOne({
            job: jobId,
            applicant: applicantId
        });

        if (existingApplication) {
            return res.status(409).json({
                message: "You have already applied for this job"
            });
        }

        let storedResumeUrl = normalizedResumeUrl;
        if (req.file) {
            storedResumeUrl = await saveResume(req.file);
            if (!storedResumeUrl) {
                return res.status(400).json({
                    message: "Resume must be a valid PDF file"
                });
            }
        }

        const application = await Application.create({
            job: jobId,
            applicant: applicantId,
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            coverLetter: coverLetter.trim(),
            resumeUrl: storedResumeUrl
        });

        return res.status(201).json({
            message: "Application submitted successfully",
            application
        });
    } catch (error) {
        return handleControllerError(res, error, "Failed to submit application");
    }
};

const replaceApplicationResume = async (req, res) => {
    try {
        const applicantId = req.user && req.user.id;

        if (!applicantId) {
            return res.status(401).json({
                message: "Authentication is required to replace a resume"
            });
        }

        if (req.user.role !== "JobSeeker") {
            return res.status(403).json({
                message: "Only job seekers can replace their resumes"
            });
        }

        if (!req.file) {
            return res.status(400).json({
                message: "Please select a PDF resume"
            });
        }

        const application = await Application.findOne({
            _id: req.params.id,
            applicant: applicantId
        });

        if (!application) {
            return res.status(404).json({
                message: "Application not found"
            });
        }

        const storedResumeUrl = await saveResume(req.file);
        if (!storedResumeUrl) {
            return res.status(400).json({
                message: "Resume must be a valid PDF file"
            });
        }

        application.resumeUrl = storedResumeUrl;
        await application.save();

        return res.status(200).json({
            message: "Resume replaced successfully",
            application
        });
    } catch (error) {
        return handleControllerError(res, error, "Failed to replace resume");
    }
};

const getApplicationResume = async (req, res) => {
    try {
        const employerId = req.user && req.user.id;

        if (!employerId) {
            return res.status(401).json({
                message: "Authentication is required to view resumes"
            });
        }

        if (req.user.role !== "Employer") {
            return res.status(403).json({
                message: "Only employers can view applicant resumes"
            });
        }

        const jobIds = await Job.find({ employer: employerId }).distinct("_id");
        const application = await Application.findOne({
            _id: req.params.id,
            job: { $in: jobIds }
        });

        if (!application || !storedResumePattern.test(application.resumeUrl || "")) {
            return res.status(404).json({
                message: "Resume not found"
            });
        }

        const resumePath = path.join(resumeDirectory, application.resumeUrl);
        try {
            await fs.promises.access(resumePath, fs.constants.R_OK);
        } catch (error) {
            if (error.code === "ENOENT") {
                return res.status(404).json({
                    message: "Resume not found"
                });
            }
            throw error;
        }

        res.type("application/pdf");
        res.set(
            "Content-Disposition",
            `${req.query.download === "1" ? "attachment" : "inline"}; filename="resume.pdf"`
        );
        return res.sendFile(resumePath, (error) => {
            if (error && !res.headersSent) {
                res.status(500).json({
                    message: "Failed to send resume"
                });
            }
        });
    } catch (error) {
        return handleControllerError(res, error, "Failed to retrieve resume");
    }
};

const getMyApplications = async (req, res) => {
    try {
        const applicantId = req.user && req.user.id;

        if (!applicantId) {
            return res.status(401).json({
                message: "Authentication is required to view applications"
            });
        }

        if (req.user.role !== "JobSeeker") {
            return res.status(403).json({
                message: "Only job seekers can view their applications"
            });
        }

        const applications = await Application.find({ applicant: applicantId })
            .populate("job", "title company location jobType salary")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            applications
        });
    } catch (error) {
        return handleControllerError(res, error, "Failed to retrieve applications");
    }
};

const getEmployerApplications = async (req, res) => {
    try {
        const employerId = req.user && req.user.id;

        if (!employerId) {
            return res.status(401).json({
                message: "Authentication is required to view employer applications"
            });
        }

        if (req.user.role !== "Employer") {
            return res.status(403).json({
                message: "Only employers can view received applications"
            });
        }

        const jobIds = await Job.find({ employer: employerId }).distinct("_id");
        const applications = await Application.find({ job: { $in: jobIds } })
            .populate("job", "title company")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            count: applications.length,
            applications
        });
    } catch (error) {
        return handleControllerError(res, error, "Failed to retrieve employer applications");
    }
};

const updateApplicationStatus = async (req, res) => {
    try {
        const employerId = req.user && req.user.id;

        if (!employerId) {
            return res.status(401).json({
                message: "Authentication is required to update application status"
            });
        }

        if (req.user.role !== "Employer") {
            return res.status(403).json({
                message: "Only employers can update application status"
            });
        }

        const validStatuses = ["Pending", "Reviewed", "Shortlisted", "Accepted", "Rejected"];
        const { status } = req.body || {};

        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                message: "Status must be Pending, Reviewed, Shortlisted, Accepted, or Rejected"
            });
        }

        const jobIds = await Job.find({ employer: employerId }).distinct("_id");
        const application = await Application.findOne({
            _id: req.params.id,
            job: { $in: jobIds }
        });

        if (!application) {
            return res.status(404).json({
                message: "Application not found"
            });
        }

        application.status = status;
        await application.save();

        return res.status(200).json({
            message: "Application status updated successfully",
            application
        });
    } catch (error) {
        return handleControllerError(res, error, "Failed to update application status");
    }
};

module.exports = {
    submitApplication,
    replaceApplicationResume,
    getApplicationResume,
    getMyApplications,
    getEmployerApplications,
    updateApplicationStatus
};
