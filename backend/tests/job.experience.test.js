const assert = require("node:assert/strict");
const test = require("node:test");
const Job = require("../models/job");

const createValidJob = (fields = {}) => new Job({
    title: "Frontend Developer",
    company: "Example Company",
    location: "Remote",
    category: "Web Development",
    jobType: "Full Time",
    description: "Build web interfaces.",
    ...fields
});

test("job experience is saved and remains optional for existing job posts", async () => {
    const experiencedJob = createValidJob({ experience: "2+ years" });
    assert.equal(experiencedJob.experience, "2+ years");
    await assert.doesNotReject(experiencedJob.validate());

    const existingJob = createValidJob();
    assert.equal(existingJob.experience, "");
    await assert.doesNotReject(existingJob.validate());
});

test("application deadline is optional and accepts a valid date", async () => {
    const deadline = new Date("2026-12-31T00:00:00.000Z");
    const jobWithDeadline = createValidJob({ lastDateToApply: deadline });
    assert.equal(jobWithDeadline.lastDateToApply.getTime(), deadline.getTime());
    await assert.doesNotReject(jobWithDeadline.validate());

    const existingJob = createValidJob();
    assert.equal(existingJob.lastDateToApply, null);
    await assert.doesNotReject(existingJob.validate());
});
