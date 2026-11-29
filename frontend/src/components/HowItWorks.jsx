function HowItWorks() {
    const steps = [
        {
            number: "01",
            title: "Create an Account",
            description: "Register yourself and create your job seeker profile.",
            icon: "bi-person-plus"
        },
        {
            number: "02",
            title: "Find Your Job",
            description: "Explore job opportunities that match your skills.",
            icon: "bi-search"
        },
        {
            number: "03",
            title: "Apply for Jobs",
            description: "Submit your application and connect with employers.",
            icon: "bi-send-check"
        }
    ];

    return (
        <section className="how-it-works">
            <div className="container">

                <div className="section-heading text-center">
                    <span>Simple Process</span>
                    <h2>How It Works</h2>
                    <p>Get your dream job in three simple steps.</p>
                </div>

                <div className="row g-4">
                    {steps.map((step, index) => (
                        <div className="col-md-4" key={index}>
                            <div className="step-card">

                                <span className="step-number">
                                    {step.number}
                                </span>

                                <div className="step-icon">
                                    <i className={`bi ${step.icon}`}></i>
                                </div>

                                <h4>{step.title}</h4>

                                <p>{step.description}</p>

                            </div>
                        </div>
                    ))}
                </div>

            </div>
        </section>
    );
}

export default HowItWorks;