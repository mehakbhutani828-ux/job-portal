import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import JobSearch from "./components/JobSearch";
import Categories from "./components/Categories";
import FeaturedJobs from "./components/FeaturedJobs";
import HowItWorks from "./components/HowItWorks";
import Home from "./pages/Home";
import Testimonials from "./components/Testimonials";
import CTA from "./components/CTA";
import Jobs from "./pages/Jobs";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import JobDetails from "./components/JobDetails";
import ApplyJob from "./components/ApplyJob";
import JobSeekerDashboard from "./pages/JobSeekerDashboard";
import EmployerDashboard from "./pages/EmployerDashboard";
import PostJob from "./pages/PostJob";
import ProtectedRoute from "./components/ProtectedRoute";
import Footer from "./components/Footer";

function App() {
  return (
    <BrowserRouter>

      <Navbar />

      <Routes>
        <Route
          path="/"
          element={
            <>
              <Home />
              <JobSearch />
              <Categories />
              <FeaturedJobs />
              <HowItWorks />
              <Testimonials />
              <CTA />
              <Footer />
            </>
          }
        />

        <Route path="/jobs" element={<Jobs />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/jobs/:id" element={<JobDetails />} />
        <Route path="/apply-job/:id" element={<ApplyJob />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute
              allowedRoles={["JobSeeker", "Employer"]}
            >
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/jobseeker-dashboard"
          element={
            <ProtectedRoute allowedRoles={["JobSeeker"]}>
              <JobSeekerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/employer-dashboard"
          element={
            <ProtectedRoute allowedRoles={["Employer"]}>
              <EmployerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/post-job"
          element={
            <ProtectedRoute allowedRoles={["Employer"]}>
              <PostJob />
            </ProtectedRoute>
          }
        />
      </Routes>

    </BrowserRouter>
  );
}

export default App;