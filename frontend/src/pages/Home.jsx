function Home() {
    return (
        <section className="home-hero">
            <div className="container">
                <div className="row align-items-center">

                    <div className="col-lg-6 hero-content">
                        <span className="hero-badge">
                            <i className="bi bi-stars me-2"></i>
                            Find Your Future
                        </span>

                        <h1>
                            Find Your <span>Dream Job</span>
                            <br />
                            Build Your Career.
                        </h1>

                        <p>
                            Discover thousands of job opportunities.
                            Connect with top companies and find the
                            perfect opportunity to grow your career.
                        </p>

                        <button className="btn hero-btn">
                            Explore Jobs
                            <i className="bi bi-arrow-right ms-2"></i>
                        </button>

                        <div className="hero-info">
                            <div>
                                <h4>10K+</h4>
                                <small>Active Jobs</small>
                            </div>

                            <div>
                                <h4>5K+</h4>
                                <small>Companies</small>
                            </div>

                            <div>
                                <h4>20K+</h4>
                                <small>Job Seekers</small>
                            </div>
                        </div>
                    </div>

                    <div className="col-lg-6 hero-image">
                        <div className="hero-icon-box">
                            <i className="bi bi-briefcase-fill"></i>

                            <div className="floating-card">
                                <i className="bi bi-check-circle-fill"></i>
                                Find Your Opportunity
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
}

export default Home;