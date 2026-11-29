import { Navigate } from "react-router-dom";

function Dashboard() {
    const user = JSON.parse(localStorage.getItem("user"));
    const path = user.role === "Employer"
        ? "/employer-dashboard"
        : "/jobseeker-dashboard";

    return <Navigate to={path} replace />;
}

export default Dashboard;