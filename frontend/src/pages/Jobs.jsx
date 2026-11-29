import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import JobCard from "../components/JobCard";

const getSalaryValue = (salary) => {
    const firstAmount = String(salary || "").match(/\d[\d,]*/);
    return firstAmount ? Number(firstAmount[0].replace(/,/g, "")) : 0;
};

const getUniqueValues = (jobs, field) => [
    ...new Set(jobs.map((job) => job[field]?.trim()).filter(Boolean))
].sort((first, second) => first.localeCompare(second));

function Jobs() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState(searchParams.get("keyword") || "");
    const [selectedLocation, setSelectedLocation] = useState(searchParams.get("location") || "");
    const [selectedType, setSelectedType] = useState("All");
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [selectedExperience, setSelectedExperience] = useState("All");
    const [sortOrder, setSortOrder] = useState("default");

    useEffect(() => {
        let isMounted = true;

        const fetchJobs = async () => {
            try {
                const response = await fetch("http://https://job-portal-backend-g8u9.onrender.com/api/jobs");
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Failed to fetch jobs.");
                }

                if (!Array.isArray(data.jobs)) {
                    throw new Error("The jobs response is invalid.");
                }

                if (isMounted) {
                    setJobs(data.jobs);
                }
            } catch (fetchError) {
                if (isMounted) {
                    setError(fetchError.message || "Failed to fetch jobs.");
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchJobs();

        return () => {
            isMounted = false;
        };
    }, []);

    const jobTypes = getUniqueValues(jobs, "jobType");
    const categories = getUniqueValues(jobs, "category");
    const locations = getUniqueValues(jobs, "location");
    const experiences = [
        ...new Set(jobs.map((job) => job.experience?.trim() || "Not specified"))
    ].sort((first, second) => first.localeCompare(second));

    const searchValue = searchTerm.trim().toLowerCase();
    const locationValue = selectedLocation.trim().toLowerCase();
    const filteredJobs = jobs.filter((job) => {
        const matchesSearch = !searchValue || [
            job.title,
            job.company,
            job.location
        ].some((value) => (value || "").toLowerCase().includes(searchValue));
        const matchesLocation = !locationValue ||
            (job.location || "").toLowerCase().includes(locationValue);
        const matchesType = selectedType === "All" || job.jobType === selectedType;
        const matchesCategory =
            selectedCategory === "All" || job.category === selectedCategory;
        const experience = job.experience?.trim() || "Not specified";
        const matchesExperience =
            selectedExperience === "All" || experience === selectedExperience;

        return (
            matchesSearch &&
            matchesLocation &&
            matchesType &&
            matchesCategory &&
            matchesExperience
        );
    });

    const sortedJobs = [...filteredJobs].sort((first, second) => {
        if (sortOrder === "low-high") {
            return getSalaryValue(first.salary) - getSalaryValue(second.salary);
        }

        if (sortOrder === "high-low") {
            return getSalaryValue(second.salary) - getSalaryValue(first.salary);
        }

        return 0;
    });

    const clearFilters = () => {
        setSearchTerm("");
        setSelectedLocation("");
        setSelectedType("All");
        setSelectedCategory("All");
        setSelectedExperience("All");
        setSortOrder("default");
        setSearchParams({});
    };

    return (
        <section className="jobs-page">
            <div className="container">
                <div className="text-center mb-5">
                    <h1>Explore Job Opportunities</h1>
                    <p>Find the right job for your skills and career.</p>
                </div>

                <div className="card border-0 shadow-sm rounded-4 p-3 p-md-4 mb-4">
                    <div className="row g-3">
                        <div className="col-12">
                            <label htmlFor="job-search" className="form-label fw-semibold">
                                Search jobs
                            </label>
                            <input
                                id="job-search"
                                type="search"
                                className="form-control"
                                placeholder="Search by job title, company, or location"
                                value={searchTerm}
                                onChange={(event) => setSearchTerm(event.target.value)}
                            />
                        </div>

                        <div className="col-12 col-md-6 col-lg-4">
                            <label htmlFor="job-type-filter" className="form-label">
                                Job type
                            </label>
                            <select
                                id="job-type-filter"
                                className="form-select"
                                value={selectedType}
                                onChange={(event) => setSelectedType(event.target.value)}
                            >
                                <option value="All">All job types</option>
                                {jobTypes.map((type) => (
                                    <option value={type} key={type}>{type}</option>
                                ))}
                            </select>
                        </div>

                        <div className="col-12 col-md-6 col-lg-4">
                            <label htmlFor="job-location-filter" className="form-label">
                                Location
                            </label>
                            <input
                                id="job-location-filter"
                                type="search"
                                className="form-control"
                                list="job-location-options"
                                placeholder="Any location"
                                value={selectedLocation}
                                onChange={(event) => setSelectedLocation(event.target.value)}
                            />
                            <datalist id="job-location-options">
                                {locations.map((location) => (
                                    <option value={location} key={location} />
                                ))}
                            </datalist>
                        </div>

                        <div className="col-12 col-md-6 col-lg-4">
                            <label htmlFor="job-experience-filter" className="form-label">
                                Experience
                            </label>
                            <select
                                id="job-experience-filter"
                                className="form-select"
                                value={selectedExperience}
                                onChange={(event) => setSelectedExperience(event.target.value)}
                            >
                                <option value="All">All experience levels</option>
                                {experiences.map((experience) => (
                                    <option value={experience} key={experience}>
                                        {experience}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="col-12 col-md-6 col-lg-4">
                            <label htmlFor="job-category-filter" className="form-label">
                                Category
                            </label>
                            <select
                                id="job-category-filter"
                                className="form-select"
                                value={selectedCategory}
                                onChange={(event) => setSelectedCategory(event.target.value)}
                            >
                                <option value="All">All categories</option>
                                {categories.map((category) => (
                                    <option value={category} key={category}>{category}</option>
                                ))}
                            </select>
                        </div>

                        <div className="col-12 col-md-6 col-lg-4">
                            <label htmlFor="job-salary-sort" className="form-label">
                                Sort by salary
                            </label>
                            <select
                                id="job-salary-sort"
                                className="form-select"
                                value={sortOrder}
                                onChange={(event) => setSortOrder(event.target.value)}
                            >
                                <option value="default">Default order</option>
                                <option value="low-high">Salary: low to high</option>
                                <option value="high-low">Salary: high to low</option>
                            </select>
                        </div>

                        <div className="col-12 d-flex justify-content-end">
                            <button
                                type="button"
                                className="btn btn-outline-secondary"
                                onClick={clearFilters}
                            >
                                Clear Filters
                            </button>
                        </div>
                    </div>
                </div>

                <div className="row g-4">
                    {loading ? (
                        <div className="col-12 text-center" role="status">
                            <div className="spinner-border text-primary" aria-hidden="true"></div>
                            <p className="mt-2">Loading jobs...</p>
                        </div>
                    ) : error ? (
                        <div className="col-12">
                            <div className="alert alert-danger" role="alert">{error}</div>
                        </div>
                    ) : sortedJobs.length > 0 ? (
                        sortedJobs.map((job) => (
                            <JobCard key={job._id || job.id} job={job} />
                        ))
                    ) : (
                        <div className="col-12 text-center">
                            <h4>No Jobs Available</h4>
                            <p>
                                {jobs.length > 0
                                    ? "Try changing or clearing your filters."
                                    : "Please check back later for new opportunities."}
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}

export default Jobs;
