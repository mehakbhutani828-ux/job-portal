import { Navigate } from "react-router-dom";

function ProtectedRoute({
    children,
    allowedRoles = []
}) {
    const token = localStorage.getItem("token");

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    let user;

    try {
        user = JSON.parse(localStorage.getItem("user"));
    } catch {
        return <Navigate to="/login" replace />;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (!allowedRoles.includes(user.role)) {
        if (user.role === "JobSeeker") {
            return <Navigate to="/jobseeker-dashboard" replace />;
        }

        if (user.role === "Employer") {
            return <Navigate to="/employer-dashboard" replace />;
        }

        return <Navigate to="/login" replace />;
    }

    return children;
}

export default ProtectedRoute;
