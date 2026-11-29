import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const formatApplicationDeadline = (date) => {
    if (!date) {
        return "Not specified";
    }

    const deadline = new Date(date);
    return Number.isNaN(deadline.getTime())
        ? "Not specified"
        : deadline.toLocaleDateString();
};

function JobDetails() {
    const navigate = useNavigate();
    const { id } = useParams();
    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;

        const fetchJob = async () => {
            try {
                const response = await fetch(`http://https://job-portal-backend-g8u9.onrender.com/api/jobs/${id}`);
                const data = await response.json();

                if (response.status === 404) {
                    if (isMounted) {
                        setJob(null);
                    }
                    return;
                }

                if (!response.ok) {
                    throw new Error(data.message || "Failed to fetch job details.");
                }

                if (!data.job) {
                    throw new Error("The job details response is invalid.");
                }

                if (isMounted) {
                    setJob(data.job);
                }
            } catch (fetchError) {
                if (isMounted) {
                    setError(fetchError.message || "Failed to fetch job details.");
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchJob();

        return () => {
            isMounted = false;
        };
    }, [id]);

    return (
        <section className="job-details-page">
            <div className="container">
                <div className="job-details-card">
                    {loading ? (
                        <div className="text-center" role="status">
                            <div className="spinner-border text-primary" aria-hidden="true"></div>
                            <p className="mt-2">Loading job details...</p>
                        </div>
                    ) : error ? (
                        <div className="alert alert-danger" role="alert">
                            {error}
                        </div>
                    ) : !job ? (
                        <div className="text-center">
                            <h4>Job Not Found</h4>
                            <p>This job may have been removed or is no longer available.</p>
                        </div>
                    ) : (
                        <>
                            {/* Job Header */}
                            <div className="details-header">
                                <div>
                                    <h2>{job.title}</h2>
                                    <p className="company-name">
                                        <i className="bi bi-building me-2"></i>
                                        {job.company}
                                    </p>
                                </div>

                                <span className="job-type">{job.jobType}</span>
                            </div>

                            <hr />

                            {/* Job Information */}
                            <div className="row details-info">
                                <div className="col-md-6">
                                    <div className="info-item">
                                        <i className="bi bi-geo-alt"></i>
                                        <div>
                                            <h6>Location</h6>
                                            <p>{job.location}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="col-md-6">
                                    <div className="info-item">
                                        <i className="bi bi-currency-rupee"></i>
                                        <div>
                                            <h6>Salary</h6>
                                            <p>{job.salary || "Not specified"}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-md-6">
                                    <div className="info-item">
                                        <i className="bi bi-calendar-event"></i>
                                        <div>
                                            <h6>Last Date to Apply</h6>
                                            <p>{formatApplicationDeadline(job.lastDateToApply)}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <hr />

                            {/* Description */}
                            <div className="details-content">
                                <h4>Job Description</h4>
                                <p>{job.description}</p>

                                <h4>Required Skills</h4>
                                {job.requirements?.length > 0 ? (
                                    <ul>
                                        {job.requirements.map((requirement, index) => (
                                            <li key={`${requirement}-${index}`}>{requirement}</li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p>No requirements provided.</p>
                                )}
                            </div>

                            <button
                                className="details-apply-btn"
                                onClick={() => navigate(`/apply-job/${id}`)}
                            >
                                Apply Now
                                <i className="bi bi-arrow-right ms-2"></i>
                            </button>
                        </>
                    )}
                </div>
            </div>
        </section>
    );
}

export default JobDetails;
