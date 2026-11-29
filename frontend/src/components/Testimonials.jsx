const reviews = [
    {
        id: 1,
        name: "Gaurav Saxena",
        role: "Frontend Developer",
        review: "JobPortal helped me find a great opportunity to start my career.",
        icon: "bi-person-circle"
    },
    {
        id: 2,
        name: "Priya Verma",
        role: "UI/UX Designer",
        review: "The job search experience was simple and I found relevant opportunities.",
        icon: "bi-person-circle"
    },
    {
        id: 3,
        name: "Rahul Mehta",
        role: "Backend Developer",
        review: "A helpful platform for discovering new career opportunities.",
        icon: "bi-person-circle"
    }
];

function Testimonials() {
    return (
        <section className="testimonials-section">
            <div className="container">

                <div className="section-heading text-center">
                    <h2>What Our Users Say</h2>
                    <p>Hear from people who explored opportunities with us.</p>
                </div>

                <div className="row g-4">
                    {reviews.map((review) => (
                        <div className="col-md-4" key={review.id}>
                            <div className="testimonial-card">

                                <div className="testimonial-stars">
                                    ★★★★★
                                </div>

                                <p>"{review.review}"</p>

                                <div className="testimonial-user">
                                    <i className={`bi ${review.icon}`}></i>

                                    <div>
                                        <h6>{review.name}</h6>
                                        <small>{review.role}</small>
                                    </div>
                                </div>

                            </div>
                        </div>
                    ))}
                </div>

            </div>
        </section>
    );
}

export default Testimonials;