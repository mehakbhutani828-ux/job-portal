Sconst assert = require("node:assert/strict");
const mongoose = require("mongoose");
const test = require("node:test");
const Application = require("../models/Application");

test("applications support shortlist status and an optional resume link", async () => {
    const application = new Application({
        job: new mongoose.Types.ObjectId(),
        applicant: new mongoose.Types.ObjectId(),
        name: "Jordan Example",
        email: "jordan@example.com",
        phone: "555-0100",
        coverLetter: "I am interested in this role.",
        resumeUrl: "https://example.com/resume.pdf",
        status: "Shortlisted"
    });

    await assert.doesNotReject(application.validate());
});
