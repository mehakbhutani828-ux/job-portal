import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Register() {
    const navigate = useNavigate();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("JobSeeker");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleRegister(event) {
        event.preventDefault();
        setMessage("");
        setLoading(true);

        try {
            const response = await fetch(
                "http://https://job-portal-backend-g8u9.onrender.com/api/auth/register",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        name,
                        email,
                        password,
                        role
                    })
                }
            );
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Registration failed.");
            }

            navigate("/login", {
                replace: true,
                state: { notice: "Account created successfully. Please log in." }
            });
        } catch (error) {
            setMessage(error.message || "Registration failed.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="auth-section">
            <div className="auth-card">
                <div className="text-center mb-4">
                    <i className="bi bi-person-plus-fill auth-icon" aria-hidden="true"></i>
                    <h2>Create Account</h2>
                    <p>Join JobPortal and explore opportunities</p>
                </div>

                {message && (
                    <div className="alert alert-danger" role="alert">
                        {message}
                    </div>
                )}

                <form onSubmit={handleRegister}>
                    <div className="mb-3">
                        <label htmlFor="registerName" className="form-label">
                            Full Name
                        </label>
                        <input
                            id="registerName"
                            type="text"
                            className="form-control"
                            placeholder="Enter your name"
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            autoComplete="name"
                            maxLength={100}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label htmlFor="registerEmail" className="form-label">
                            Email Address
                        </label>
                        <input
                            id="registerEmail"
                            type="email"
                            className="form-control"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            autoComplete="email"
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label htmlFor="registerPassword" className="form-label">
                            Password
                        </label>
                        <input
                            id="registerPassword"
                            type="password"
                            className="form-control"
                            placeholder="Create a password"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            autoComplete="new-password"
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label htmlFor="registerRole" className="form-label">
                            Account Type
                        </label>
                        <select
                            id="registerRole"
                            className="form-select"
                            value={role}
                            onChange={(event) => setRole(event.target.value)}
                        >
                            <option value="JobSeeker">Job Seeker</option>
                            <option value="Employer">Employer</option>
                        </select>
                    </div>

                    <button
                        type="submit"
                        className="auth-btn"
                        disabled={loading}
                    >
                        {loading ? "Creating account..." : "Register"}
                    </button>
                </form>

                <p className="text-center mt-4">
                    Already have an account? <Link to="/login">Login</Link>
                </p>
            </div>
        </section>
    );
}

export default Register;
