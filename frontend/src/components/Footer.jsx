function Footer() {
    return (
        <footer className="footer-section">
            <div className="container">
                <div className="row">

                    <div className="col-md-4 mb-4">
                        <h4>
                            <i className="bi bi-briefcase-fill me-2"></i>
                            JobPortal
                        </h4>
                        <p>
                            Find the right opportunity and take
                            the next step in your career.
                        </p>
                    </div>

                    <div className="col-md-4 mb-4">
                        <h5>Quick Links</h5>
                        <p>Home</p>
                        <p>Find Jobs</p>
                        <p>About Us</p>
                    </div>

                    <div className="col-md-4 mb-4">
                        <h5>Contact</h5>
                        <p><i className="bi bi-envelope me-2"></i> support@jobportal.com</p>
                        <p><i className="bi bi-geo-alt me-2"></i> Mohali, Punjab</p>
                    </div>

                </div>

                <hr />

                <p className="text-center mb-0">
                    © 2026 JobPortal. All Rights Reserved.
                </p>
            </div>
        </footer>
    );
}

export default Footer;