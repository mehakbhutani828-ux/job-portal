const path = require("node:path");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const Job = require("../models/job");

dotenv.config({ path: path.join(__dirname, "..", ".env") });

const sampleJobs = [
    {
        title: "Frontend Developer",
        company: "TCS",
        location: "Gurgaon",
        salary: "₹3-5 LPA",
        jobType: "Full Time",
        experience: "Fresher",
        category: "Web Development"
    },
    {
        title: "Backend Developer",
        company: "Infosys",
        location: "Bangalore",
        salary: "₹4-6 LPA",
        jobType: "Full Time",
        experience: "0-1 Year",
        category: "Web Development"
    },
    {
        title: "Web Developer",
        company: "Wipro",
        location: "Noida",
        salary: "₹3-4 LPA",
        jobType: "Full Time",
        experience: "Fresher",
        category: "Web Development"
    },
    {
        title: "React Developer",
        company: "Accenture",
        location: "Pune",
        salary: "₹4-7 LPA",
        jobType: "Full Time",
        experience: "1-2 Years",
        category: "Web Development"
    },
    {
        title: "Python Developer",
        company: "Tech Mahindra",
        location: "Hyderabad",
        salary: "₹3-5 LPA",
        jobType: "Full Time",
        experience: "Fresher",
        category: "Data Science"
    },
    {
        title: "UI/UX Designer",
        company: "Deloitte",
        location: "Gurgaon",
        salary: "₹4-6 LPA",
        jobType: "Full Time",
        experience: "1-2 Years",
        category: "UI/UX Design"
    },
    {
        title: "PHP Developer",
        company: "HCL",
        location: "Chandigarh",
        salary: "₹3-5 LPA",
        jobType: "Full Time",
        experience: "0-1 Year",
        category: "Web Development"
    },
    {
        title: "Software Tester",
        company: "Capgemini",
        location: "Mumbai",
        salary: "₹3-4 LPA",
        jobType: "Full Time",
        experience: "Fresher",
        category: "Web Development"
    },
    {
        title: "WordPress Developer",
        company: "Digital Solutions",
        location: "Delhi",
        salary: "₹2-4 LPA",
        jobType: "Full Time",
        experience: "Fresher",
        category: "Web Development"
    },
    {
        title: "MERN Stack Developer",
        company: "Startup India",
        location: "Remote",
        salary: "₹5-8 LPA",
        jobType: "Full Time",
        experience: "1-2 Years",
        category: "Web Development"
    }
].map((job) => ({
    ...job,
    description: `${job.title} opportunity at ${job.company}.`,
    status: "Active"
}));

async function seedJobs() {
    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI is missing from backend/.env");
    }

    await mongoose.connect(process.env.MONGO_URI);

    try {
        let addedJobs = 0;

        for (const job of sampleJobs) {
            const result = await Job.updateOne(
                {
                    title: job.title,
                    company: job.company,
                    location: job.location
                },
                { $setOnInsert: job },
                { upsert: true }
            );

            addedJobs += result.upsertedCount;
        }

        console.log(
            `Job seeding complete: ${addedJobs} added, ${sampleJobs.length - addedJobs} already existed.`
        );
    } finally {
        await mongoose.disconnect();
    }
}

seedJobs().catch((error) => {
    console.error("Job seeding failed:", error.message);
    process.exitCode = 1;
});
