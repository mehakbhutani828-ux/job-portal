import { Link } from "react-router-dom";

function JobCard({ job }) {
    const jobId = job._id || job.id;
    const postedAt = job.createdAt ? new Date(job.createdAt) : null;
    const postedDate = postedAt && !Number.isNaN(postedAt.getTime())
        ? postedAt.toLocaleDateString()
        : "Not available";

    return (
        <div className="col-md-6 col-lg-4">
            <article className="job-card d-flex flex-column">
                <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
                    <span className="job-type">{job.jobType || "Job type not specified"}</span>
                    <small className="text-secondary text-end">
                        Posted{" "}
                        <time dateTime={job.createdAt || undefined}>{postedDate}</time>
                    </small>
                </div>
                <h5>{job.title || "Untitled job"}</h5>
                <p className="mb-2">
                    <i className="bi bi-building me-2" aria-hidden="true"></i>
                    {job.company || "Company not specified"}
                </p>
                <p className="mb-2">
                    <i className="bi bi-geo-alt me-2" aria-hidden="true"></i>
                    {job.location || "Location not specified"}
                </p>
                <div className="d-flex flex-wrap gap-3 mt-2">
                    <span>
                        <i className="bi bi-currency-rupee me-1" aria-hidden="true"></i>
                        Salary: {job.salary || "Not specified"}
                    </span>
                    <span>
                        <i className="bi bi-briefcase me-1" aria-hidden="true"></i>
                        Experience: {job.experience?.trim() || "Not specified"}
                    </span>
                </div>
                <div className="d-flex flex-column flex-sm-row gap-2 mt-auto pt-4">
                    <Link
                        to={`/jobs/${jobId}`}
                        className="btn btn-outline-primary flex-fill"
                    >
                        View Details
                    </Link>
                    <Link
                        to={`/apply-job/${jobId}`}
                        className="btn btn-primary flex-fill"
                    >
                        Apply Now
                    </Link>
                </div>
            </article>
        </div>
    );
}

export default JobCard;