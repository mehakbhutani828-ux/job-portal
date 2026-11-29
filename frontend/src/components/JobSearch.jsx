import { useState } from "react";
import { useNavigate } from "react-router-dom";

function JobSearch(){
    const navigate = useNavigate();
    const[keyword, setKeyword]=useState("");
    const[location, setLocation]=useState("");

   function handleSearch(e) {
    e.preventDefault();

    navigate(
        `/jobs?keyword=${encodeURIComponent(keyword)}&location=${encodeURIComponent(location)}`
    );
}
    return(
         <section className="job-search-section">
            <div className="container">

                <div className="search-heading text-center">
                    <h2>Find Your Perfect Job</h2>
                    <p>Search for opportunities that match your skills.</p>
                </div>

                <form className="job-search-box" onSubmit={handleSearch}>

                    <div className="search-field">
                        <i className="bi bi-search"></i>
                        <input
                            type="text"
                            placeholder="Job title or keyword"
                            value={keyword}
                            onChange={(e) => setKeyword(e.target.value)}
                        />
                    </div>

                    <div className="search-field">
                        <i className="bi bi-geo-alt"></i>
                        <input
                            type="text"
                            placeholder="City or location"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                        />
                    </div>

                    <button type="submit" className="search-submit-btn">
                        <i className="bi bi-search me-2"></i>
                        Search Jobs
                    </button>

                </form>

            </div>
        </section>
    );
}

export default JobSearch;