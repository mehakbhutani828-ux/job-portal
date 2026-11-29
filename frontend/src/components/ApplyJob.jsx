import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

function ApplyJob() {

    const { id } = useParams();
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [coverLetter, setCoverLetter] = useState("");
    const [resumeFile, setResumeFile] = useState(null);

    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!localStorage.getItem("token")) {
            navigate("/login", { replace: true });
        }
    }, [navigate]);

    async function handleApply(e) {
        e.preventDefault();

        const token = localStorage.getItem("token");
        if (!token) {
            navigate("/login", { replace: true });
            return;
        }

        if (!resumeFile) {
            setError("Please select a PDF resume (5 MB maximum).");
            return;
        }

        const applicationData = {
            jobId: id,
            name,
            email,
            phone,
            coverLetter
        };
        const formData = new FormData();
        Object.entries(applicationData).forEach(([key, value]) => {
            formData.append(key, value);
        });
        formData.append("resume", resumeFile);

        setError("");
        setLoading(true);

        try {
            const response = await fetch("http://https://job-portal-backend-g8u9.onrender.com/api/applications", {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`
                },
                body: formData
            });

            const data = await response.json();

            if (response.status === 401) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                window.dispatchEvent(new Event("authChanged"));
                navigate("/login", { replace: true });
                return;
            }

            if (response.status === 409) {
                throw new Error(data.message || "You have already applied for this job.");
            }

            if (!response.ok) {
                throw new Error(data.message || "Failed to submit your application.");
            }

            setSubmitted(true);
        } catch (submitError) {
            setError(submitError.message || "Failed to submit your application.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="auth-section">

            <div className="auth-card apply-card">

                {submitted ? (

                    <div className="text-center">

                        <i className="bi bi-check-circle-fill text-success fs-1"></i>

                        <h2 className="mt-3">Application Submitted!</h2>

                        <p>Your application has been submitted successfully.</p>

                        <p>Job ID: {id}</p>

                    </div>

                ) : (

                    <>

                        <div className="text-center mb-4">

                            <i className="bi bi-file-earmark-person auth-icon"></i>

                            <h2>Apply for Job</h2>

                            <p>Job ID: {id}</p>

                        </div>

                        {error && (
                            <div className="alert alert-danger" role="alert">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleApply}>

                            <div className="mb-3">
                                <label className="form-label">Full Name</label>

                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Enter your full name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label">Email Address</label>

                                <input
                                    type="email"
                                    className="form-control"
                                    placeholder="Enter your email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label">Phone Number</label>

                                <input
                                    type="tel"
                                    className="form-control"
                                    placeholder="Enter your phone number"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label">Cover Letter</label>

                                <textarea
                                    className="form-control"
                                    rows="4"
                                    placeholder="Tell us why you are suitable for this job..."
                                    value={coverLetter}
                                    onChange={(e) => setCoverLetter(e.target.value)}
                                    required
                                ></textarea>
                            </div>

                            <div className="mb-3">
                                <label htmlFor="resumeFile" className="form-label">
                                    Resume (PDF, max 5 MB)
                                </label>
                                <input
                                    id="resumeFile"
                                    type="file"
                                    className="form-control"
                                    accept="application/pdf,.pdf"
                                    required
                                    onChange={(event) => {
                                        const file = event.target.files?.[0] || null;
                                        if (
                                            file &&
                                            (
                                                file.type !== "application/pdf" ||
                                                !/\.pdf$/i.test(file.name) ||
                                                file.size > 5 * 1024 * 1024
                                            )
                                        ) {
                                            setResumeFile(null);
                                            event.target.value = "";
                                            setError("Choose a PDF file that is 5 MB or smaller.");
                                            return;
                                        }
                                        setResumeFile(file);
                                        setError("");
                                    }}
                                />
                            </div>

                            <button
                                type="submit"
                                className="auth-btn"
                                disabled={loading}
                            >
                                {loading ? "Submitting..." : "Submit Application"}
                                {!loading && <i className="bi bi-send ms-2"></i>}
                            </button>

                        </form>

                    </>

                )}

            </div>

        </section>
    );
}

export default ApplyJob;