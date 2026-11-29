import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

function Login() {
    const navigate = useNavigate();
    const location = useLocation();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState(location.state?.notice || "");
    const [messageType, setMessageType] = useState(
        location.state?.notice ? "success" : "info"
    );
    const [loading, setLoading] = useState(false);

    async function handleLogin(e) {
        e.preventDefault();

        setMessage("");
        setLoading(true);

        try {
            const response = await fetch(
                "http://https://job-portal-backend-g8u9.onrender.com/api/auth/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ email, password })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Login failed");
            }

            // Store JWT Token
            localStorage.setItem("token", data.token);

            // Store User Details
            localStorage.setItem("user", JSON.stringify(data.user));

            // Notify Navbar about login
            window.dispatchEvent(new Event("authChanged"));

            setMessage("Login successful!");
            setMessageType("success");

            // Redirect to Home page
            navigate("/");

        } catch (error) {
            setMessage(error.message);
            setMessageType("danger");
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="auth-section">
            <div className="auth-card">

                <div className="text-center mb-4">
                    <i className="bi bi-person-circle auth-icon"></i>
                    <h2>Welcome Back!</h2>
                    <p>Login to your JobPortal account</p>
                </div>

                {message && (
                    <div className={`alert alert-${messageType}`} role="status">
                        {message}
                    </div>
                )}

                <form onSubmit={handleLogin}>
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
                        <label className="form-label">Password</label>
                        <input
                            type="password"
                            className="form-control"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="auth-btn"
                        disabled={loading}
                    >
                        {loading ? "Logging in..." : "Login"}
                    </button>
                </form>

                <p className="text-center mt-4">
                    Don't have an account? <Link to="/register">Register</Link>
                </p>

            </div>
        </section>
    );
}

export default Login;