import { useEffect, useState } from "react";
import SettingsPanel from "../components/SettingsPanel";

const formatApplicationDate = (date) => {
    const applicationDate = new Date(date);
    return Number.isNaN(applicationDate.getTime())
        ? "Unknown"
        : applicationDate.toLocaleDateString();
};

function JobSeekerDashboard() {
    const [activeTab, setActiveTab] = useState("Overview");
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [resumeError, setResumeError] = useState("");
    const [updatingResumeId, setUpdatingResumeId] = useState("");

    useEffect(() => {
        let isMounted = true;

        const fetchApplications = async () => {
            try {
                const token = localStorage.getItem("token");

                if (!token) {
                    throw new Error("Please log in to view your applications.");
                }

                const response = await fetch(
                    "http://https://job-portal-backend-g8u9.onrender.com/api/applications/my-applications",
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
                    setError(fetchError.message || "Failed to fetch applications.");
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchApplications();

        return () => {
            isMounted = false;
        };
    }, []);

    const handleResumeReplace = async (event, applicationId) => {
        const input = event.currentTarget;
        const file = input.files?.[0];
        input.value = "";

        if (!file) {
            return;
        }

        if (
            file.type !== "application/pdf" ||
            !/\.pdf$/i.test(file.name) ||
            file.size > 5 * 1024 * 1024
        ) {
            setResumeError("Choose a PDF file that is 5 MB or smaller.");
            return;
        }

        const token = localStorage.getItem("token");
        if (!token) {
            setResumeError("Please log in to replace your resume.");
            return;
        }

        const formData = new FormData();
        formData.append("resume", file);
        setResumeError("");
        setUpdatingResumeId(applicationId);

        try {
            const response = await fetch(
                `http://https://job-portal-backend-g8u9.onrender.com/api/applications/${applicationId}/resume`,
                {
                    method: "PATCH",
                    headers: {
                        Authorization: `Bearer ${token}`
                    },
                    body: formData
                }
            );
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to replace your resume.");
            }

            setApplications((currentApplications) =>
                currentApplications.map((application) =>
                    application._id === applicationId
                        ? { ...application, resumeUrl: data.application.resumeUrl }
                        : application
                )
            );
        } catch (replaceError) {
            setResumeError(replaceError.message || "Failed to replace your resume.");
        } finally {
            setUpdatingResumeId("");
        }
    };

    const shortlistedCount = applications.filter(
        (application) => application.status === "Accepted"
    ).length;

    return (
        <div className="dashboard-layout">
            {/* Sidebar */}
            <aside className="dashboard-sidebar">
                <h3>JobPortal</h3>

                <p className="sidebar-label">MENU</p>

                <button onClick={() => setActiveTab("Overview")}>
                    <i className="bi bi-grid"></i>
                    Overview
                </button>

                <button onClick={() => setActiveTab("My Profile")}>
                    <i className="bi bi-person"></i>
                    My Profile
                </button>

                <button onClick={() => setActiveTab("Applied Jobs")}>
                    <i className="bi bi-briefcase"></i>
                    Applied Jobs
                </button>

                <button onClick={() => setActiveTab("Saved Jobs")}>
                    <i className="bi bi-bookmark"></i>
                    Saved Jobs
                </button>

                <button onClick={() => setActiveTab("Settings")}>
                    <i className="bi bi-gear"></i>
                    Settings
                </button>
            </aside>

            {/* Main Content */}
            <main className="dashboard-main">
                <div className="dashboard-topbar">
                    <h4>{activeTab}</h4>
                    <span>Welcome, Job Seeker!</span>
                </div>

                <div className="dashboard-content">
                    {activeTab === "Settings" ? (
                        <SettingsPanel />
                    ) : loading ? (
                        <div className="text-center py-4" role="status">
                            <div className="spinner-border text-primary" aria-hidden="true"></div>
                            <p className="mt-2">Loading your applications...</p>
                        </div>
                    ) : error ? (
                        <div className="alert alert-danger" role="alert">
                            {error}
                        </div>
                    ) : activeTab === "Applied Jobs" ? (
                        <>
                            <h2>Applied Jobs</h2>
                            <p>Review the jobs you have applied for.</p>
                            {resumeError && (
                                <div className="alert alert-danger" role="alert">
                                    {resumeError}
                                </div>
                            )}

                            {applications.length === 0 ? (
                                <div className="dashboard-stat-card text-center mt-3">
                                    <p className="mb-0">You have not applied to any jobs yet.</p>
                                </div>
                            ) : (
                                <div className="dashboard-stat-card p-0 overflow-hidden mt-3">
                                    <div className="table-responsive">
                                        <table className="table table-hover align-middle mb-0">
                                            <thead className="table-light">
                                                <tr>
                                                    <th className="px-4 py-3">Job Title</th>
                                                    <th className="py-3">Company</th>
                                                    <th className="py-3">Location</th>
                                                    <th className="py-3">Job Type</th>
                                                    <th className="py-3">Application Date</th>
                                                    <th className="py-3">Resume</th>
                                                    <th className="py-3">Status</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {applications.map((application) => {
                                                    const statusClass = {
                                                        Pending: "warning",
                                                        Reviewed: "info",
                                                        Accepted: "success",
                                                        Rejected: "danger"
                                                    }[application.status] || "secondary";

                                                    return (
                                                        <tr key={application._id}>
                                                            <td className="px-4 py-3 fw-semibold">
                                                                {application.job?.title || "Job no longer available"}
                                                            </td>
                                                            <td>{application.job?.company || "—"}</td>
                                                            <td>{application.job?.location || "—"}</td>
                                                            <td>{application.job?.jobType || "—"}</td>
                                                            <td>{formatApplicationDate(application.createdAt)}</td>
                                                            <td>
                                                                <div className="d-flex flex-column gap-2">
                                                                    <span className="small text-secondary">
                                                                        {application.resumeUrl
                                                                            ? "Resume uploaded"
                                                                            : "No resume uploaded"}
                                                                    </span>
                                                                    <input
                                                                        type="file"
                                                                        className="form-control form-control-sm"
                                                                        accept="application/pdf,.pdf"
                                                                        aria-label={`Upload or replace resume for ${application.job?.title || "application"}`}
                                                                        disabled={updatingResumeId === application._id}
                                                                        onChange={(event) =>
                                                                            handleResumeReplace(event, application._id)
                                                                        }
                                                                    />
                                                                    {updatingResumeId === application._id && (
                                                                        <span className="small" role="status">
                                                                            Uploading...
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </td>
                                                            <td>
                                                                <span className={`badge text-bg-${statusClass}`}>
                                                                    {application.status || "Unknown"}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}
                        </>
                    ) : (
                        <>
                            <h2>Dashboard Overview</h2>
                            <p>Track your job search activities here.</p>

                            <div className="row g-4 mt-3">
                                <div className="col-md-6 col-xl-3">
                                    <div className="dashboard-stat-card">
                                        <i className="bi bi-briefcase"></i>
                                        <h3>{applications.length}</h3>
                                        <p>Applied Jobs</p>
                                    </div>
                                </div>

                                <div className="col-md-6 col-xl-3">
                                    <div className="dashboard-stat-card">
                                        <i className="bi bi-check-circle"></i>
                                        <h3>{shortlistedCount}</h3>
                                        <p>Shortlisted</p>
                                    </div>
                                </div>

                                <div className="col-md-6 col-xl-3">
                                    <div className="dashboard-stat-card">
                                        <i className="bi bi-calendar-check"></i>
                                        <h3>N/A</h3>
                                        <p>Interviews</p>
                                    </div>
                                </div>

                                <div className="col-md-6 col-xl-3">
                                    <div className="dashboard-stat-card">
                                        <i className="bi bi-bookmark"></i>
                                        <h3>N/A</h3>
                                        <p>Saved Jobs</p>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </main>
        </div>
    );
}

export default JobSeekerDashboard;
