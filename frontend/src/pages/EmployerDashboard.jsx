import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import SettingsPanel from "../components/SettingsPanel";

const formatApplicationDate = (date) => {
    const applicationDate = new Date(date);
    return Number.isNaN(applicationDate.getTime())
        ? "Unknown"
        : applicationDate.toLocaleDateString();
};

const fetchEmployerJobs = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
        throw new Error("Please log in to view your jobs.");
    }

    const response = await fetch("http://https://job-portal-backend-g8u9.onrender.com/api/jobs/my-jobs", {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Failed to fetch your jobs.");
    }

    if (!Array.isArray(data.jobs)) {
        throw new Error("The jobs response is invalid.");
    }

    return data.jobs;
};

const emptyCompanyProfile = {
    companyName: "",
    companyEmail: "",
    contactPhone: "",
    website: "",
    location: "",
    industry: "",
    description: ""
};

function EmployerDashboard() {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState("Overview");
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [jobs, setJobs] = useState([]);
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [applicationsLoading, setApplicationsLoading] = useState(true);
    const [applicationsError, setApplicationsError] = useState("");
    const [updatingApplicationId, setUpdatingApplicationId] = useState("");
    const [resumeActionId, setResumeActionId] = useState("");
    const [editingJob, setEditingJob] = useState(null);
    const [jobFormData, setJobFormData] = useState(null);
    const [jobActionError, setJobActionError] = useState("");
    const [jobActionMessage, setJobActionMessage] = useState("");
    const [savingJob, setSavingJob] = useState(false);
    const [processingJobId, setProcessingJobId] = useState("");
    const [companyProfile, setCompanyProfile] = useState(emptyCompanyProfile);
    const [companyProfileLoading, setCompanyProfileLoading] = useState(true);
    const [companyProfileLoadError, setCompanyProfileLoadError] = useState("");
    const [companyProfileError, setCompanyProfileError] = useState("");
    const [companyProfileMessage, setCompanyProfileMessage] = useState("");
    const [savingCompanyProfile, setSavingCompanyProfile] = useState(false);
    const [companyProfileReloadKey, setCompanyProfileReloadKey] = useState(0);

    useEffect(() => {
        let isMounted = true;

        const loadEmployerJobs = async () => {
            try {
                const employerJobs = await fetchEmployerJobs();

                if (isMounted) {
                    setJobs(employerJobs);
                }
            } catch (fetchError) {
                if (isMounted) {
                    setError(fetchError.message || "Failed to fetch your jobs.");
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        loadEmployerJobs();

        return () => {
            isMounted = false;
        };
    }, []);

    useEffect(() => {
        let isMounted = true;

        const fetchEmployerApplications = async () => {
            try {
                const token = localStorage.getItem("token");

                if (!token) {
                    throw new Error("Please log in to view your applications.");
                }

                const response = await fetch(
                    "http://https://job-portal-backend-g8u9.onrender.com/api/applications/employer",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Failed to fetch applications.");
                }

                if (!Array.isArray(data.applications)) {
                    throw new Error("The applications response is invalid.");
                }

                if (isMounted) {
                    setApplications(data.applications);
                }
            } catch (fetchError) {
                if (isMounted) {
                    setApplicationsError(
                        fetchError.message || "Failed to fetch applications."
                    );
                }
            } finally {
                if (isMounted) {
                    setApplicationsLoading(false);
                }
            }
        };

        fetchEmployerApplications();

        return () => {
            isMounted = false;
        };
    }, []);

    useEffect(() => {
        let isMounted = true;

        const loadCompanyProfile = async () => {
            setCompanyProfileLoading(true);
            setCompanyProfileLoadError("");

            try {
                const token = localStorage.getItem("token");

                if (!token) {
                    throw new Error("Please log in to view your company profile.");
                }

                const response = await fetch(
                    "http://https://job-portal-backend-g8u9.onrender.com/api/auth/company-profile",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Failed to fetch your company profile.");
                }

                if (!data.companyProfile || typeof data.companyProfile !== "object") {
                    throw new Error("The company profile response is invalid.");
                }

                if (isMounted) {
                    setCompanyProfile({
                        ...emptyCompanyProfile,
                        ...data.companyProfile
                    });
                }
            } catch (fetchError) {
                if (isMounted) {
                    setCompanyProfileLoadError(
                        fetchError.message || "Failed to fetch your company profile."
                    );
                }
            } finally {
                if (isMounted) {
                    setCompanyProfileLoading(false);
                }
            }
        };

        loadCompanyProfile();

        return () => {
            isMounted = false;
        };
    }, [companyProfileReloadKey]);

    const refreshEmployerJobs = async () => {
        setLoading(true);
        setError("");

        try {
            const employerJobs = await fetchEmployerJobs();
            setJobs(employerJobs);
            return true;
        } catch (fetchError) {
            setError(fetchError.message || "Failed to refresh your jobs.");
            return false;
        } finally {
            setLoading(false);
        }
    };

    const activeJobsCount = jobs.filter((job) => job.status === "Active").length;
    const shortlistedApplicationsCount = applications.filter(
        (application) => application.status === "Shortlisted"
    ).length;
    const applicationCountsByJob = applications.reduce((counts, application) => {
        const jobId = application.job?._id;
        if (jobId) {
            counts[jobId] = (counts[jobId] || 0) + 1;
        }
        return counts;
    }, {});

    const handleApplicationStatusChange = async (applicationId, status) => {
        const token = localStorage.getItem("token");

        if (!token) {
            setApplicationsError("Please log in to update application status.");
            return;
        }

        setApplicationsError("");
        setUpdatingApplicationId(applicationId);

        try {
            const response = await fetch(
                `http://https://job-portal-backend-g8u9.onrender.com/api/applications/${applicationId}/status`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({ status })
                }
            );
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to update application status.");
            }

            setApplications((currentApplications) =>
                currentApplications.map((application) =>
                    application._id === applicationId
                        ? { ...application, status: data.application.status }
                        : application
                )
            );
        } catch (updateError) {
            setApplicationsError(
                updateError.message || "Failed to update application status."
            );
        } finally {
            setUpdatingApplicationId("");
        }
    };

    const handleResumeAction = async (application, download = false) => {
        const token = localStorage.getItem("token");

        if (!token) {
            setApplicationsError("Please log in to view applicant resumes.");
            return;
        }

        const resumeWindow = download ? null : window.open("about:blank", "_blank");
        if (!download && !resumeWindow) {
            setApplicationsError("Allow pop-ups to open the applicant's resume.");
            return;
        }

        setApplicationsError("");
        setResumeActionId(application._id);

        try {
            const response = await fetch(
                `http://https://job-portal-backend-g8u9.onrender.com/api/applications/${application._id}/resume${download ? "?download=1" : ""}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || "Failed to retrieve resume.");
            }

            const resumeUrl = URL.createObjectURL(await response.blob());
            if (download) {
                const link = document.createElement("a");
                link.href = resumeUrl;
                link.download = `${application.name || "applicant"}-resume.pdf`;
                document.body.appendChild(link);
                link.click();
                link.remove();
                window.setTimeout(() => URL.revokeObjectURL(resumeUrl), 1000);
            } else {
                resumeWindow.opener = null;
                resumeWindow.location.href = resumeUrl;
                window.setTimeout(() => URL.revokeObjectURL(resumeUrl), 60000);
            }
        } catch (resumeError) {
            if (resumeWindow) {
                resumeWindow.close();
            }
            setApplicationsError(resumeError.message || "Failed to retrieve resume.");
        } finally {
            setResumeActionId("");
        }
    };

    const startEditingJob = (job) => {
        setEditingJob(job);
        setJobFormData({
            title: job.title || "",
            company: job.company || "",
            location: job.location || "",
            category: job.category || "",
            jobType: job.jobType || "",
            experience: job.experience || "",
            lastDateToApply: job.lastDateToApply
                ? String(job.lastDateToApply).slice(0, 10)
                : "",
            salary: job.salary || "",
            description: job.description || "",
            requirements: Array.isArray(job.requirements)
                ? job.requirements.join("\n")
                : ""
        });
        setJobActionError("");
        setJobActionMessage("");
    };

    const handleJobFormChange = (event) => {
        const { name, value } = event.target;
        setJobFormData((currentData) => ({
            ...currentData,
            [name]: value
        }));
    };

    const handleEditJob = async (event) => {
        event.preventDefault();
        setJobActionError("");
        setJobActionMessage("");

        const requiredFields = [
            "title",
            "company",
            "location",
            "category",
            "jobType",
            "description"
        ];

        if (requiredFields.some((field) => !jobFormData[field].trim())) {
            setJobActionError("Please complete all required job fields.");
            return;
        }

        const token = localStorage.getItem("token");

        if (!token) {
            setJobActionError("Please log in to edit this job.");
            return;
        }

        const updatedJobData = {
            title: jobFormData.title.trim(),
            company: jobFormData.company.trim(),
            location: jobFormData.location.trim(),
            category: jobFormData.category.trim(),
            jobType: jobFormData.jobType.trim(),
            experience: jobFormData.experience.trim(),
            lastDateToApply: jobFormData.lastDateToApply || null,
            salary: jobFormData.salary.trim(),
            description: jobFormData.description.trim(),
            requirements: jobFormData.requirements
                .split(/\r?\n/)
                .map((requirement) => requirement.trim())
                .filter(Boolean)
        };

        setSavingJob(true);

        try {
            const response = await fetch(
                `http://https://job-portal-backend-g8u9.onrender.com/api/jobs/${editingJob._id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(updatedJobData)
                }
            );
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to update this job.");
            }

            setJobs((currentJobs) =>
                currentJobs.map((job) =>
                    job._id === editingJob._id ? data.job : job
                )
            );
            setEditingJob(null);
            setJobFormData(null);
            setJobActionMessage(data.message || "Job updated successfully.");
            await refreshEmployerJobs();
        } catch (updateError) {
            setJobActionError(updateError.message || "Failed to update this job.");
        } finally {
            setSavingJob(false);
        }
    };

    const handleJobStatusChange = async (job, status) => {
        const statusAction = status === "Active" ? "reopen" : "close";
        const token = localStorage.getItem("token");

        if (!token) {
            setJobActionError(`Please log in to ${statusAction} this job.`);
            return;
        }

        setJobActionError("");
        setJobActionMessage("");
        setProcessingJobId(job._id);

        try {
            const response = await fetch(
                `http://https://job-portal-backend-g8u9.onrender.com/api/jobs/${job._id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({ status })
                }
            );
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || `Failed to ${statusAction} this job.`);
            }

            setJobs((currentJobs) =>
                currentJobs.map((currentJob) =>
                    currentJob._id === job._id ? data.job : currentJob
                )
            );
            setJobActionMessage(
                data.message ||
                `Job ${status === "Active" ? "reopened" : "closed"} successfully.`
            );
            await refreshEmployerJobs();
        } catch (statusError) {
            setJobActionError(
                statusError.message || `Failed to ${statusAction} this job.`
            );
        } finally {
            setProcessingJobId("");
        }
    };

    const handleDeleteJob = async (job) => {
        const shouldDelete = window.confirm(
            `Are you sure you want to delete "${job.title}"? This action cannot be undone.`
        );

        if (!shouldDelete) {
            return;
        }

        const token = localStorage.getItem("token");

        if (!token) {
            setJobActionError("Please log in to delete this job.");
            return;
        }

        setJobActionError("");
        setJobActionMessage("");
        setProcessingJobId(job._id);

        try {
            const response = await fetch(
                `http://https://job-portal-backend-g8u9.onrender.com/api/jobs/${job._id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to delete this job.");
            }

            setJobs((currentJobs) =>
                currentJobs.filter((currentJob) => currentJob._id !== job._id)
            );
            setApplications((currentApplications) =>
                currentApplications.filter(
                    (application) => String(application.job?._id) !== String(job._id)
                )
            );
            setJobActionMessage(data.message || "Job deleted successfully.");
            await refreshEmployerJobs();
        } catch (deleteError) {
            setJobActionError(deleteError.message || "Failed to delete this job.");
        } finally {
            setProcessingJobId("");
        }
    };

    const handleCompanyProfileChange = (event) => {
        const { name, value } = event.target;
        setCompanyProfile((currentProfile) => ({
            ...currentProfile,
            [name]: value
        }));
    };

    const handleCompanyProfileSubmit = async (event) => {
        event.preventDefault();
        setCompanyProfileError("");
        setCompanyProfileMessage("");

        const requiredFields = [
            "companyName",
            "companyEmail",
            "location",
            "industry",
            "description"
        ];

        if (requiredFields.some((field) => !companyProfile[field].trim())) {
            setCompanyProfileError(
                "Please complete the company name, email, location, industry, and description."
            );
            return;
        }

        const token = localStorage.getItem("token");

        if (!token) {
            setCompanyProfileError("Please log in to save your company profile.");
            return;
        }

        setSavingCompanyProfile(true);

        try {
            const response = await fetch(
                "http://https://job-portal-backend-g8u9.onrender.com/api/auth/company-profile",
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(companyProfile)
                }
            );
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to save your company profile.");
            }

            if (!data.companyProfile || typeof data.companyProfile !== "object") {
                throw new Error("The company profile response is invalid.");
            }

            setCompanyProfile({
                ...emptyCompanyProfile,
                ...data.companyProfile
            });
            setCompanyProfileMessage(
                data.message || "Company profile saved successfully."
            );
        } catch (saveError) {
            setCompanyProfileError(
                saveError.message || "Failed to save your company profile."
            );
        } finally {
            setSavingCompanyProfile(false);
        }
    };

    return (
        <div className="dashboard-layout">
            <aside
                id="employer-dashboard-sidebar"
                className={`dashboard-sidebar${isSidebarOpen ? " is-open" : ""}`}
                aria-label="Employer navigation"
            >
                <h3>JobPortal</h3>
                {isSidebarOpen && (
                    <button
                        type="button"
                        className="dashboard-sidebar-close"
                        aria-label="Close navigation"
                        aria-expanded="true"
                        aria-controls="employer-dashboard-sidebar"
                        onClick={() => setIsSidebarOpen(false)}
                    >
                        <i className="bi bi-x-lg" aria-hidden="true"></i>
                    </button>
                )}

                <p className="sidebar-label">EMPLOYER MENU</p>

                <button onClick={() => {
                    setActiveTab("Overview");
                    setIsSidebarOpen(false);
                }}>
                    <i className="bi bi-grid"></i>
                    Overview
                </button>

                <button onClick={() => {
                    setIsSidebarOpen(false);
                    navigate("/post-job");
                }}>
                    <i className="bi bi-plus-circle"></i>
                    Post a Job
                </button>

                <button onClick={() => {
                    setActiveTab("Manage Jobs");
                    setIsSidebarOpen(false);
                }}>
                    <i className="bi bi-briefcase"></i>
                    Manage Jobs
                </button>

                <button onClick={() => {
                    setActiveTab("Applications");
                    setIsSidebarOpen(false);
                }}>
                    <i className="bi bi-file-earmark-person"></i>
                    Applications
                </button>

                <button onClick={() => {
                    setActiveTab("Company Profile");
                    setIsSidebarOpen(false);
                }}>
                    <i className="bi bi-building"></i>
                    Company Profile
                </button>

                <button onClick={() => {
                    setActiveTab("Settings");
                    setIsSidebarOpen(false);
                }}>
                    <i className="bi bi-gear"></i>
                    Settings
                </button>
            </aside>

            {isSidebarOpen && (
                <button
                    type="button"
                    className="dashboard-sidebar-backdrop"
                    aria-label="Close employer navigation"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            <main className="dashboard-main">
                <div className="dashboard-topbar">
                    {!isSidebarOpen && (
                        <button
                            type="button"
                            className="dashboard-menu-toggle"
                            aria-label="Open navigation"
                            aria-expanded="false"
                            aria-controls="employer-dashboard-sidebar"
                            onClick={() => setIsSidebarOpen(true)}
                        >
                            <i className="bi bi-list" aria-hidden="true"></i>
                        </button>
                    )}
                    <h4>{activeTab}</h4>
                    <span>Welcome, Employer!</span>
                </div>

                <div className="dashboard-content">
                    {activeTab === "Settings" ? (
                        <SettingsPanel />
                    ) : activeTab === "Company Profile" ? (
                        <section>
                            <div className="mb-4">
                                <h2>Company Profile</h2>
                                <p className="mb-0 text-secondary text-break">
                                    Add your company details so applicants can learn about your organization.
                                </p>
                            </div>

                            {companyProfileLoading ? (
                                <div className="text-center py-4" role="status">
                                    <div className="spinner-border text-primary" aria-hidden="true"></div>
                                    <p className="mt-2">Loading your company profile...</p>
                                </div>
                            ) : companyProfileLoadError ? (
                                <div className="alert alert-danger" role="alert">
                                    {companyProfileLoadError}
                                    <button
                                        type="button"
                                        className="btn btn-sm btn-outline-danger ms-3"
                                        onClick={() =>
                                            setCompanyProfileReloadKey((key) => key + 1)
                                        }
                                    >
                                        Try Again
                                    </button>
                                </div>
                            ) : (
                                <div className="card border-0 shadow-sm">
                                    <div className="card-body p-4 p-md-5">
                                        {companyProfileError && (
                                            <div className="alert alert-danger" role="alert">
                                                {companyProfileError}
                                            </div>
                                        )}
                                        {companyProfileMessage && (
                                            <div className="alert alert-success" role="status">
                                                {companyProfileMessage}
                                            </div>
                                        )}

                                        <form onSubmit={handleCompanyProfileSubmit}>
                                            <div className="row g-3">
                                                <div className="col-md-6">
                                                    <label
                                                        htmlFor="companyName"
                                                        className="form-label fw-semibold"
                                                    >
                                                        Company Name
                                                    </label>
                                                    <input
                                                        id="companyName"
                                                        name="companyName"
                                                        type="text"
                                                        className="form-control"
                                                        value={companyProfile.companyName}
                                                        onChange={handleCompanyProfileChange}
                                                        required
                                                    />
                                                </div>
                                                <div className="col-md-6">
                                                    <label
                                                        htmlFor="companyEmail"
                                                        className="form-label fw-semibold"
                                                    >
                                                        Company Email
                                                    </label>
                                                    <input
                                                        id="companyEmail"
                                                        name="companyEmail"
                                                        type="email"
                                                        className="form-control"
                                                        value={companyProfile.companyEmail}
                                                        onChange={handleCompanyProfileChange}
                                                        required
                                                    />
                                                </div>
                                                <div className="col-md-6">
                                                    <label
                                                        htmlFor="companyWebsite"
                                                        className="form-label fw-semibold"
                                                    >
                                                        Company Website
                                                    </label>
                                                    <input
                                                        id="companyWebsite"
                                                        name="website"
                                                        type="url"
                                                        className="form-control"
                                                        placeholder="https://example.com"
                                                        value={companyProfile.website}
                                                        onChange={handleCompanyProfileChange}
                                                    />
                                                </div>
                                                <div className="col-md-6">
                                                    <label
                                                        htmlFor="companyPhone"
                                                        className="form-label fw-semibold"
                                                    >
                                                        Contact Phone
                                                    </label>
                                                    <input
                                                        id="companyPhone"
                                                        name="contactPhone"
                                                        type="tel"
                                                        className="form-control"
                                                        value={companyProfile.contactPhone}
                                                        onChange={handleCompanyProfileChange}
                                                    />
                                                </div>
                                                <div className="col-md-6">
                                                    <label
                                                        htmlFor="companyLocation"
                                                        className="form-label fw-semibold"
                                                    >
                                                        Company Location
                                                    </label>
                                                    <input
                                                        id="companyLocation"
                                                        name="location"
                                                        type="text"
                                                        className="form-control"
                                                        value={companyProfile.location}
                                                        onChange={handleCompanyProfileChange}
                                                        required
                                                    />
                                                </div>
                                                <div className="col-12">
                                                    <label
                                                        htmlFor="companyIndustry"
                                                        className="form-label fw-semibold"
                                                    >
                                                        Industry
                                                    </label>
                                                    <input
                                                        id="companyIndustry"
                                                        name="industry"
                                                        type="text"
                                                        className="form-control"
                                                        value={companyProfile.industry}
                                                        onChange={handleCompanyProfileChange}
                                                        required
                                                    />
                                                </div>
                                                <div className="col-12">
                                                    <label
                                                        htmlFor="companyDescription"
                                                        className="form-label fw-semibold"
                                                    >
                                                        Company Description
                                                    </label>
                                                    <textarea
                                                        id="companyDescription"
                                                        name="description"
                                                        className="form-control"
                                                        rows="5"
                                                        value={companyProfile.description}
                                                        onChange={handleCompanyProfileChange}
                                                        required
                                                    ></textarea>
                                                </div>
                                            </div>

                                            <div className="d-flex justify-content-end mt-4">
                                                <button
                                                    type="submit"
                                                    className="btn btn-primary px-4"
                                                    disabled={savingCompanyProfile}
                                                >
                                                    {savingCompanyProfile
                                                        ? "Saving..."
                                                        : "Save Company Profile"}
                                                </button>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                            )}
                        </section>
                    ) : activeTab === "Applications" ? (
                        <section>
                            <div className="mb-4">
                                <h2>Applications</h2>
                                <p className="mb-0 text-secondary">
                                    Review applicants for your posted jobs and update their status.
                                </p>
                            </div>

                            {applicationsError && (
                                <div className="alert alert-danger" role="alert">
                                    {applicationsError}
                                </div>
                            )}

                            {applicationsLoading ? (
                                <div className="card border-0 shadow-sm">
                                    <div className="card-body text-center py-4" role="status">
                                        Loading applications...
                                    </div>
                                </div>
                            ) : applicationsError && applications.length === 0 ? (
                                <div className="card border-0 shadow-sm">
                                    <div className="card-body text-center py-4">
                                        Applications could not be loaded.
                                    </div>
                                </div>
                            ) : applications.length === 0 ? (
                                <div className="card border-0 shadow-sm">
                                    <div className="card-body text-center py-4">
                                        You have not received any applications yet.
                                    </div>
                                </div>
                            ) : (
                                <div className="d-flex flex-column gap-3">
                                    {applications.map((application) => {
                                        const statusClass = {
                                            Pending: "warning",
                                            Reviewed: "info",
                                            Shortlisted: "success",
                                            Accepted: "success",
                                            Rejected: "danger"
                                        }[application.status] || "secondary";

                                        return (
                                            <article
                                                key={application._id}
                                                className="card border-0 shadow-sm"
                                            >
                                                <div className="card-body p-3 p-md-4">
                                                    <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-start gap-2 mb-3">
                                                        <div>
                                                            <h3 className="h5 mb-1 text-break">
                                                                {application.name}
                                                            </h3>
                                                            <p className="mb-0 text-secondary">
                                                                {application.job?.title || "Job unavailable"}
                                                            </p>
                                                        </div>
                                                        <span className={`badge text-bg-${statusClass} align-self-start`}>
                                                            {application.status || "Pending"}
                                                        </span>
                                                    </div>

                                                    <div className="row g-3 mb-3">
                                                        <div className="col-12 col-md-6">
                                                            <span className="small text-secondary d-block">
                                                                Email
                                                            </span>
                                                            <span className="text-break">
                                                                {application.email}
                                                            </span>
                                                        </div>
                                                        <div className="col-12 col-md-6">
                                                            <span className="small text-secondary d-block">
                                                                Phone
                                                            </span>
                                                            <span className="text-break">
                                                                {application.phone}
                                                            </span>
                                                        </div>
                                                        <div className="col-12 col-md-6">
                                                            <span className="small text-secondary d-block">
                                                                Applied On
                                                            </span>
                                                            <span>
                                                                {formatApplicationDate(application.createdAt)}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {application.coverLetter && (
                                                        <div className="mb-3">
                                                            <span className="small text-secondary d-block mb-1">
                                                                Cover Letter
                                                            </span>
                                                            <p className="mb-0 text-break">
                                                                {application.coverLetter}
                                                            </p>
                                                        </div>
                                                    )}

                                                    <div className="d-flex flex-column flex-lg-row justify-content-between gap-3 border-top pt-3">
                                                        <div className="d-flex flex-column flex-sm-row flex-wrap gap-2">
                                                            {application.resumeUrl &&
                                                            /^https?:\/\//i.test(application.resumeUrl) ? (
                                                                <>
                                                                    <a
                                                                        className="btn btn-sm btn-outline-primary"
                                                                        href={application.resumeUrl}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                    >
                                                                        View Resume
                                                                    </a>
                                                                    <a
                                                                        className="btn btn-sm btn-outline-secondary"
                                                                        href={application.resumeUrl}
                                                                        download={`${application.name || "applicant"}-resume.pdf`}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                    >
                                                                        Download Resume
                                                                    </a>
                                                                </>
                                                            ) : application.resumeUrl ? (
                                                                <>
                                                                    <button
                                                                        type="button"
                                                                        className="btn btn-sm btn-outline-primary"
                                                                        disabled={resumeActionId === application._id}
                                                                        onClick={() => handleResumeAction(application)}
                                                                    >
                                                                        {resumeActionId === application._id
                                                                            ? "Loading..."
                                                                            : "View Resume"}
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        className="btn btn-sm btn-outline-secondary"
                                                                        disabled={resumeActionId === application._id}
                                                                        onClick={() => handleResumeAction(application, true)}
                                                                    >
                                                                        Download Resume
                                                                    </button>
                                                                </>
                                                            ) : (
                                                                <span className="text-secondary align-self-center">
                                                                    Resume not provided
                                                                </span>
                                                            )}

                                                            <select
                                                                className="form-select form-select-sm w-auto"
                                                                value={application.status}
                                                                aria-label={`Status for ${application.name}`}
                                                                disabled={updatingApplicationId === application._id}
                                                                onChange={(event) =>
                                                                    handleApplicationStatusChange(
                                                                        application._id,
                                                                        event.target.value
                                                                    )
                                                                }
                                                            >
                                                                <option value="Pending">Pending</option>
                                                                <option value="Reviewed">Reviewed</option>
                                                                <option value="Shortlisted">Shortlisted</option>
                                                                <option value="Accepted">Accepted</option>
                                                                <option value="Rejected">Rejected</option>
                                                            </select>
                                                        </div>

                                                        <div className="d-grid d-sm-flex gap-2 ms-lg-auto">
                                                            <button
                                                                type="button"
                                                                className="btn btn-sm btn-outline-success"
                                                                disabled={updatingApplicationId === application._id}
                                                                onClick={() =>
                                                                    handleApplicationStatusChange(
                                                                        application._id,
                                                                        "Shortlisted"
                                                                    )
                                                                }
                                                            >
                                                                Shortlist
                                                            </button>
                                                            <button
                                                                type="button"
                                                                className="btn btn-sm btn-outline-danger"
                                                                disabled={updatingApplicationId === application._id}
                                                                onClick={() =>
                                                                    handleApplicationStatusChange(
                                                                        application._id,
                                                                        "Rejected"
                                                                    )
                                                                }
                                                            >
                                                                Reject
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </article>
                                        );
                                    })}
                                </div>
                            )}
                        </section>
                    ) : (
                    <>
                    <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-4">
                        <div>
                            <h2>Welcome, Employer!</h2>
                            <p className="mb-0 text-secondary">
                                Manage your job postings and review applications.
                            </p>
                        </div>

                        <button
                            type="button"
                            className="hero-btn"
                            onClick={() => navigate("/post-job")}
                        >
                            <i className="bi bi-plus-lg me-2"></i>
                            Post New Job
                        </button>
                    </div>

                    {error && (
                        <div className="alert alert-danger" role="alert">
                            {error}
                        </div>
                    )}

                    <div className="row g-4 dashboard-stat-grid">
                        <div className="col-md-6 col-xl-3">
                            <div className="dashboard-stat-card">
                                <i className="bi bi-briefcase-fill"></i>
                                <h3>{loading || error ? "—" : jobs.length}</h3>
                                <p>Total Jobs Posted</p>
                            </div>
                        </div>

                        <div className="col-md-6 col-xl-3">
                            <div className="dashboard-stat-card">
                                <i className="bi bi-check-circle-fill"></i>
                                <h3>{loading || error ? "—" : activeJobsCount}</h3>
                                <p>Active Jobs</p>
                            </div>
                        </div>

                        <div className="col-md-6 col-xl-3">
                            <div className="dashboard-stat-card">
                                <i className="bi bi-people-fill"></i>
                                <h3>
                                    {applicationsLoading || applicationsError
                                        ? "—"
                                        : applications.length}
                                </h3>
                                <p>Total Applications</p>
                            </div>
                        </div>

                        <div className="col-md-6 col-xl-3">
                            <div className="dashboard-stat-card">
                                <i className="bi bi-person-check-fill"></i>
                                <h3>
                                    {applicationsLoading || applicationsError
                                        ? "—"
                                        : shortlistedApplicationsCount}
                                </h3>
                                <p>Shortlisted Applicants</p>
                            </div>
                        </div>
                    </div>

                    <section className="mt-5">
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <h3 className="mb-0 fs-4">Manage Jobs</h3>
                        </div>

                        {jobActionError && (
                            <div className="alert alert-danger" role="alert">
                                {jobActionError}
                            </div>
                        )}
                        {jobActionMessage && (
                            <div className="alert alert-success" role="status">
                                {jobActionMessage}
                            </div>
                        )}

                        {editingJob && jobFormData && (
                            <div className="card border-0 shadow-sm mb-4">
                                <div className="card-body p-4">
                                    <h4 className="mb-3">Edit Job</h4>
                                    <form onSubmit={handleEditJob}>
                                        <div className="row g-3">
                                            <div className="col-md-6">
                                                <label htmlFor="editJobTitle" className="form-label">
                                                    Job Title
                                                </label>
                                                <input
                                                    id="editJobTitle"
                                                    name="title"
                                                    className="form-control"
                                                    value={jobFormData.title}
                                                    onChange={handleJobFormChange}
                                                    required
                                                />
                                            </div>
                                            <div className="col-md-6">
                                                <label htmlFor="editJobCompany" className="form-label">
                                                    Company
                                                </label>
                                                <input
                                                    id="editJobCompany"
                                                    name="company"
                                                    className="form-control"
                                                    value={jobFormData.company}
                                                    onChange={handleJobFormChange}
                                                    required
                                                />
                                            </div>
                                            <div className="col-md-6">
                                                <label htmlFor="editJobLocation" className="form-label">
                                                    Location
                                                </label>
                                                <input
                                                    id="editJobLocation"
                                                    name="location"
                                                    className="form-control"
                                                    value={jobFormData.location}
                                                    onChange={handleJobFormChange}
                                                    required
                                                />
                                            </div>
                                            <div className="col-md-6">
                                                <label htmlFor="editJobCategory" className="form-label">
                                                    Category
                                                </label>
                                                <input
                                                    id="editJobCategory"
                                                    name="category"
                                                    className="form-control"
                                                    value={jobFormData.category}
                                                    onChange={handleJobFormChange}
                                                    required
                                                />
                                            </div>
                                            <div className="col-md-6">
                                                <label htmlFor="editJobType" className="form-label">
                                                    Job Type
                                                </label>
                                                <input
                                                    id="editJobType"
                                                    name="jobType"
                                                    className="form-control"
                                                    value={jobFormData.jobType}
                                                    onChange={handleJobFormChange}
                                                    required
                                                />
                                            </div>
                                            <div className="col-md-6">
                                                <label htmlFor="editJobSalary" className="form-label">
                                                    Salary
                                                </label>
                                                <input
                                                    id="editJobSalary"
                                                    name="salary"
                                                    className="form-control"
                                                    value={jobFormData.salary}
                                                    onChange={handleJobFormChange}
                                                />
                                            </div>
                                            <div className="col-md-6">
                                                <label htmlFor="editJobExperience" className="form-label">
                                                    Experience
                                                </label>
                                                <input
                                                    id="editJobExperience"
                                                    name="experience"
                                                    className="form-control"
                                                    value={jobFormData.experience}
                                                    onChange={handleJobFormChange}
                                                />
                                            </div>
                                            <div className="col-md-6">
                                                <label htmlFor="editJobLastDateToApply" className="form-label">
                                                    Last Date to Apply
                                                </label>
                                                <input
                                                    id="editJobLastDateToApply"
                                                    name="lastDateToApply"
                                                    type="date"
                                                    className="form-control"
                                                    value={jobFormData.lastDateToApply}
                                                    onChange={handleJobFormChange}
                                                />
                                            </div>
                                            <div className="col-12">
                                                <label htmlFor="editJobDescription" className="form-label">
                                                    Description
                                                </label>
                                                <textarea
                                                    id="editJobDescription"
                                                    name="description"
                                                    className="form-control"
                                                    rows="5"
                                                    value={jobFormData.description}
                                                    onChange={handleJobFormChange}
                                                    required
                                                ></textarea>
                                            </div>
                                            <div className="col-12">
                                                <label htmlFor="editJobRequirements" className="form-label">
                                                    Skills Required
                                                </label>
                                                <textarea
                                                    id="editJobRequirements"
                                                    name="requirements"
                                                    className="form-control"
                                                    rows="4"
                                                    value={jobFormData.requirements}
                                                    onChange={handleJobFormChange}
                                                ></textarea>
                                                <div className="form-text">
                                                    Enter one skill per line.
                                                </div>
                                            </div>
                                        </div>
                                        <div className="d-flex flex-column flex-sm-row justify-content-end gap-2 mt-4">
                                            <button
                                                type="button"
                                                className="btn btn-outline-secondary px-4"
                                                onClick={() => {
                                                    setEditingJob(null);
                                                    setJobFormData(null);
                                                }}
                                                disabled={savingJob}
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                type="submit"
                                                className="btn btn-primary px-4"
                                                disabled={savingJob}
                                            >
                                                {savingJob ? "Saving..." : "Save Changes"}
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        )}

                        <div className="dashboard-stat-card p-0 overflow-hidden">
                            <div className="table-responsive">
                                <table className="table table-hover align-middle mb-0 employer-jobs-table">
                                    <thead className="table-light">
                                        <tr>
                                            <th className="px-4 py-3">Job Title</th>
                                            <th className="py-3">Applications</th>
                                            <th className="py-3">Status</th>
                                            <th className="px-4 py-3 text-end">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {loading ? (
                                            <tr>
                                                <td colSpan="4" className="text-center py-4">
                                                    <span role="status">Loading jobs...</span>
                                                </td>
                                            </tr>
                                        ) : error && jobs.length === 0 ? (
                                            <tr>
                                                <td colSpan="4" className="text-center py-4">
                                                    Jobs could not be loaded.
                                                </td>
                                            </tr>
                                        ) : jobs.length === 0 ? (
                                            <tr>
                                                <td colSpan="4" className="text-center py-4">
                                                    You have not posted any jobs yet.
                                                </td>
                                            </tr>
                                        ) : jobs.map((job) => (
                                            <tr key={job._id || job.id}>
                                                <td className="px-4 py-3 fw-semibold">
                                                    {job.title}
                                                </td>
                                                <td>
                                                    {applicationsLoading ||
                                                    (applicationsError && applications.length === 0)
                                                        ? "—"
                                                        : applicationCountsByJob[job._id] || 0}
                                                </td>
                                                <td>
                                                    <span
                                                        className={
                                                            job.status === "Active"
                                                                ? "badge text-bg-success"
                                                                : "badge text-bg-secondary"
                                                        }
                                                    >
                                                        {job.status}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-end">
                                                    <div className="employer-job-actions">
                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-outline-primary"
                                                            onClick={() => navigate(`/jobs/${job._id}`)}
                                                            disabled={savingJob || processingJobId === job._id}
                                                        >
                                                            View
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-outline-secondary"
                                                            onClick={() => startEditingJob(job)}
                                                            disabled={savingJob || processingJobId === job._id}
                                                        >
                                                            Edit
                                                        </button>
                                                        {job.status === "Active" ? (
                                                            <button
                                                                type="button"
                                                                className="btn btn-sm btn-outline-warning"
                                                                onClick={() =>
                                                                    handleJobStatusChange(job, "Closed")
                                                                }
                                                                disabled={savingJob || processingJobId === job._id}
                                                            >
                                                                {processingJobId === job._id ? "Updating..." : "Close"}
                                                            </button>
                                                        ) : (
                                                            <button
                                                                type="button"
                                                                className="btn btn-sm btn-outline-success"
                                                                onClick={() =>
                                                                    handleJobStatusChange(job, "Active")
                                                                }
                                                                disabled={savingJob || processingJobId === job._id}
                                                            >
                                                                {processingJobId === job._id ? "Updating..." : "Reopen"}
                                                            </button>
                                                        )}
                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-outline-danger"
                                                            onClick={() => handleDeleteJob(job)}
                                                            disabled={savingJob || processingJobId === job._id}
                                                        >
                                                            {processingJobId === job._id ? "Deleting..." : "Delete"}
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </section>
                    </>
                    )}
                </div>
            </main>
        </div>
    );
}

export default EmployerDashboard;
