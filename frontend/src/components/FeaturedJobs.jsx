import { Link } from "react-router-dom";
function FeaturedJobs() {
    const jobs = [
        {
             id: 1,
            title: "Frontend Developer",
            company: "Tech Solutions",
            location: "Mohali, Punjab",
            salary: "₹25,000 - ₹40,000",
            type: "Full Time",
            icon: "bi-code-slash"
        },
        {
             id: 2,
            title: "Backend Developer",
            company: "Digital World",
            location: "Chandigarh",
            salary: "₹30,000 - ₹50,000",
            type: "Full Time",
            icon: "bi-server"
        },
        {
             id: 3,
            title: "UI/UX Designer",
            company: "Creative Studio",
            location: "Remote",
            salary: "₹20,000 - ₹35,000",
            type: "Remote",
            icon: "bi-palette"
        }
    ];

    return (
        <section className="featured-section">
            <div className="container">

                <div className="featured-heading">
                    <div>
                        <span>Top Opportunities</span>
                        <h2>Featured Jobs</h2>
                        <p>Explore the latest opportunities from top companies.</p>
                    </div>ī

                    <button className="view-jobs-btn">
                        View All Jobs
                        <i className="bi bi-arrow-right ms-2"></i>
                    </button>
                </div>

                <div className="row g-4">
                    {jobs.map((job, index) => (
                        <div className="col-lg-4 col-md-6" key={index}>
                            <div className="job-card">

                                <div className="job-card-top">
                                    <div className="job-company-icon">
                                        <i className={`bi ${job.icon}`}></i>
                                    </div>

                                    <span className="job-type">
                                        {job.type}
                                    </span>
                                </div>

                                <h4>{job.title}</h4>
                                <p className="company-name">{job.company}</p>

                                <div className="job-details">
                                    <span>
                                        <i className="bi bi-geo-alt"></i>ī
                                        {job.location}
                                    </span>

                                    <span>
                                        <i className="bi bi-cash"></i>
                                        {job.salary}
                                    </span>
                                </div>

                                <button className="apply-btn">
                                    Apply Now
                                    <i className="bi bi-arrow-right ms-2"></i>
                                </button>
                                <Link
                                    to={`/jobs/${job.id}`}
                                    className="view-details-btn"
                                >
                                    View Details
                                    <i className="bi bi-arrow-right ms-2"></i>
                                </Link>

                            </div>
                        </div>
                    ))}
                </div>

            </div>
        </section>
    );
}

export default FeaturedJobs;