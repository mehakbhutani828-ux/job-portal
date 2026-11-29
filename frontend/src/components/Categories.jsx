function Categories() {
    const categories = [
        { name: "Web Development", jobs: "120 Jobs", icon: "bi-code-slash" },
        { name: "UI/UX Design", jobs: "85 Jobs", icon: "bi-palette" },
        { name: "Marketing", jobs: "95 Jobs", icon: "bi-megaphone" },
        { name: "Data Science", jobs: "70 Jobs", icon: "bi-bar-chart" },
        { name: "Finance", jobs: "60 Jobs", icon: "bi-currency-rupee" },
        { name: "Human Resources", jobs: "45 Jobs", icon: "bi-people" }
    ];

    return (
        <section className="categories-section">
            <div className="container">

                <div className="section-heading text-center">
                    <span>Explore Opportunities</span>
                    <h2>Popular Job Categories</h2>
                    <p>Explore jobs in your favourite career field.</p>
                </div>

                <div className="row g-4">
                    {categories.map((category, index) => (
                        <div className="col-md-6 col-lg-4" key={index}>
                            <div className="category-card">

                                <div className="category-icon">
                                    <i className={`bi ${category.icon}`}></i>
                                </div>

                                <div>
                                    <h5>{category.name}</h5>
                                    <p>{category.jobs}</p>
                                </div>

                                <i className="bi bi-arrow-up-right category-arrow"></i>

                            </div>
                        </div>
                    ))}
                </div>

            </div>
        </section>
    );
}

export default Categories;