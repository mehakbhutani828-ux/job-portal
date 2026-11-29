import { useState } from "react";
import { Link } from "react-router-dom";

const initialFormData = {
    title: "",
    company: "",
    location: "",
    category: "",
    jobType: "",
    experience: "",
    lastDateToApply: "",
    salary: "",
    description: "",
    requirements: ""
};

function PostJob() {
    const [formData, setFormData] = useState(initialFormData);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    function handleChange(event) {
        const { name, value } = event.target;
        setFormData((currentData) => ({
            ...currentData,
            [name]: value
        }));
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setMessage("");

        const requiredFields = [
            "title",
            "company",
            "location",
            "category",
            "jobType",
            "description"
        ];

        if (requiredFields.some((field) => !formData[field].trim())) {
            setMessageType("danger");
            setMessage("Please complete all required fields.");
            return;
        }

        const token = localStorage.getItem("token");

        if (!token) {
            setMessageType("danger");
            setMessage("You must be logged in as an employer to post a job.");
            return;
        }

        const jobData = {
            ...formData,
            title: formData.title.trim(),
            company: formData.company.trim(),
            location: formData.location.trim(),
            category: formData.category.trim(),
            experience: formData.experience.trim(),
            lastDateToApply: formData.lastDateToApply || null,
            description: formData.description.trim(),
            salary: formData.salary.trim(),
            requirements: formData.requirements
                .split(/\r?\n/)
                .map((requirement) => requirement.trim())
                .filter(Boolean)
        };

        setIsSubmitting(true);

        try {
            const response = await fetch("http://https://job-portal-backend-g8u9.onrender.com/api/jobs", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(jobData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to post the job.");
            }

            setMessageType("success");
            setMessage(data.message || "Job posted successfully.");
            setFormData(initialFormData);
        } catch (error) {
            setMessageType("danger");
            setMessage(error.message || "Something went wrong. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <section className="job-details-page">
            <div className="container">
                <div className="mx-auto" style={{ maxWidth: "900px" }}>
                    <div className="mb-4">
                        <Link
                            to="/employer-dashboard"
                            className="text-decoration-none"
                        >
                            <i className="bi bi-arrow-left me-2"></i>
                            Back to Dashboard
                        </Link>
                        <h1 className="mt-3 mb-2">Post a New Job</h1>
                        <p className="text-secondary mb-0">
                            Share the details of the opportunity with potential candidates.
                        </p>
                    </div>

                    <div className="card border-0 shadow-sm rounded-4">
                        <div className="card-body p-4 p-md-5">
                            {message && (
                                <div
                                    className={`alert alert-${messageType}`}
                                    role="alert"
                                >
                                    {message}
                                </div>
                            )}

                            <form onSubmit={handleSubmit}>
                                <div className="row g-3">
                                    <div className="col-md-6">
                                        <label htmlFor="title" className="form-label fw-semibold">
                                            Job Title <span className="text-danger">*</span>
                                        </label>
                                        <input
                                            id="title"
                                            name="title"
                                            type="text"
                                            className="form-control"
                                            placeholder="e.g. Frontend Developer"
                                            value={formData.title}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <div className="col-md-6">
                                        <label htmlFor="company" className="form-label fw-semibold">
                                            Company <span className="text-danger">*</span>
                                        </label>
                                        <input
                                            id="company"
                                            name="company"
                                            type="text"
                                            className="form-control"
                                            placeholder="Company name"
                                            value={formData.company}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <div className="col-md-6">
                                        <label htmlFor="location" className="form-label fw-semibold">
                                            Location <span className="text-danger">*</span>
                                        </label>
                                        <input
                                            id="location"
                                            name="location"
                                            type="text"
                                            className="form-control"
                                            placeholder="e.g. Mohali, Punjab or Remote"
                                            value={formData.location}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <div className="col-md-6">
                                        <label htmlFor="category" className="form-label fw-semibold">
                                            Category <span className="text-danger">*</span>
                                        </label>
                                        <select
                                            id="category"
                                            name="category"
                                            className="form-select"
                                            value={formData.category}
                                            onChange={handleChange}
                                            required
                                        >
                                            <option value="">Select a category</option>
                                            <option value="Web Development">Web Development</option>
                                            <option value="UI/UX Design">UI/UX Design</option>
                                            <option value="Marketing">Marketing</option>
                                            <option value="Data Science">Data Science</option>
                                            <option value="Finance">Finance</option>
                                            <option value="Human Resources">Human Resources</option>
                                        </select>
                                    </div>

                                    <div className="col-md-6">
                                        <label htmlFor="jobType" className="form-label fw-semibold">
                                            Job Type <span className="text-danger">*</span>
                                        </label>
                                        <select
                                            id="jobType"
                                            name="jobType"
                                            className="form-select"
                                            value={formData.jobType}
                                            onChange={handleChange}
                                            required
                                        >
                                            <option value="">Select a job type</option>
                                            <option value="Full Time">Full Time</option>
                                            <option value="Part Time">Part Time</option>
                                            <option value="Contract">Contract</option>
                                            <option value="Internship">Internship</option>
                                            <option value="Remote">Remote</option>
                                        </select>
                                    </div>

                                    <div className="col-md-6">
                                        <label htmlFor="salary" className="form-label fw-semibold">
                                            Salary
                                        </label>
                                        <input
                                            id="salary"
                                            name="salary"
                                            type="text"
                                            className="form-control"
                                            placeholder="e.g. ₹25,000 - ₹40,000"
                                            value={formData.salary}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div className="col-md-6">
                                        <label htmlFor="experience" className="form-label fw-semibold">
                                            Experience
                                        </label>
                                        <input
                                            id="experience"
                                            name="experience"
                                            type="text"
                                            className="form-control"
                                            placeholder="e.g. 2+ years or Entry level"
                                            value={formData.experience}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div className="col-md-6">
                                        <label htmlFor="lastDateToApply" className="form-label fw-semibold">
                                            Last Date to Apply
                                        </label>
                                        <input
                                            id="lastDateToApply"
                                            name="lastDateToApply"
                                            type="date"
                                            className="form-control"
                                            value={formData.lastDateToApply}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div className="col-12">
                                        <label
                                            htmlFor="description"
                                            className="form-label fw-semibold"
                                        >
                                            Description <span className="text-danger">*</span>
                                        </label>
                                        <textarea
                                            id="description"
                                            name="description"
                                            className="form-control"
                                            rows="5"
                                            placeholder="Describe the role and responsibilities"
                                            value={formData.description}
                                            onChange={handleChange}
                                            required
                                        ></textarea>
                                    </div>

                                    <div className="col-12">
                                        <label
                                            htmlFor="requirements"
                                            className="form-label fw-semibold"
                                        >
                                            Skills Required
                                        </label>
                                        <textarea
                                            id="requirements"
                                            name="requirements"
                                            className="form-control"
                                            rows="4"
                                            placeholder="Enter one skill per line"
                                            value={formData.requirements}
                                            onChange={handleChange}
                                        ></textarea>
                                        <div className="form-text">
                                            Each line will be saved as a separate skill.
                                        </div>
                                    </div>
                                </div>

                                <div className="d-flex flex-column flex-sm-row justify-content-end gap-2 mt-4">
                                    <Link
                                        to="/employer-dashboard"
                                        className="btn btn-outline-secondary px-4"
                                    >
                                        Cancel
                                    </Link>
                                    <button
                                        type="submit"
                                        className="btn btn-primary px-4"
                                        disabled={isSubmitting}
                                    >
                                        {isSubmitting ? "Posting..." : "Post Job"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default PostJob;
