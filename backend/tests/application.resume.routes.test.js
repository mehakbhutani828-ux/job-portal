const assert = require("node:assert/strict");
const Module = require("node:module");
const path = require("node:path");
const express = require("express");
const jwt = require("jsonwebtoken");
const test = require("node:test");

const jobId = "64b000000000000000000001";
const applicantId = "64b000000000000000000002";
const employerId = "64b000000000000000000003";
const anotherEmployerId = "64b000000000000000000004";
const applicationId = "64b000000000000000000005";
const controllerPath = path.join(__dirname, "..", "controllers", "application.controller.js");
let savedApplication;

const fakeApplication = {
    findOne: async (query) => {
        if (
            query._id === applicationId &&
            (
                query.applicant === applicantId ||
                query.job?.$in?.includes(jobId)
            )
        ) {
            return savedApplication;
        }

        return null;
    },
    create: async (data) => {
        savedApplication = {
            _id: applicationId,
            ...data,
            save: async () => {}
        };
        return savedApplication;
    }
};

const fakeJob = {
    findById: async () => ({ status: "Active" }),
    find: ({ employer }) => ({
        distinct: async () => employer === employerId ? [jobId] : []
    })
};

const originalLoad = Module._load;
Module._load = function loadWithApplicationMocks(request, parent, isMain) {
    if (parent?.filename === controllerPath && request === "../models/Application") {
        return fakeApplication;
    }
    if (parent?.filename === controllerPath && request === "../models/job") {
        return fakeJob;
    }

    return originalLoad.call(this, request, parent, isMain);
};

const applicationRoutes = require("../routes/application.routes");
Module._load = originalLoad;

process.env.JWT_SECRET = "resume-route-test-secret";
const tokenFor = (id, role) =>
    jwt.sign({ id, role }, process.env.JWT_SECRET);

test("resume routes upload, replace, and restrict resume viewing", async (t) => {
    savedApplication = null;
    const storedResumeNames = [];
    const app = express();
    app.use(express.json());
    app.use("/api/applications", applicationRoutes);
    const server = app.listen(0);

    t.after(async () => {
        await new Promise((resolve) => server.close(resolve));
        await Promise.all(storedResumeNames.map((filename) =>
            require("node:fs").promises.unlink(
                path.join(__dirname, "..", "uploads", "resumes", filename)
            )
        ));
    });

    await new Promise((resolve) => server.once("listening", resolve));
    const baseUrl = `http://127.0.0.1:${server.address().port}/api/applications`;
    const applicantToken = tokenFor(applicantId, "JobSeeker");
    const makeForm = (contents, type = "application/pdf", filename = "resume.pdf") => {
        const form = new FormData();
        form.append("jobId", jobId);
        form.append("name", "Jordan Example");
        form.append("email", "jordan@example.com");
        form.append("phone", "555-0100");
        form.append("coverLetter", "I am interested in this role.");
        form.append("resume", new Blob([contents], { type }), filename);
        return form;
    };

    const submitted = await fetch(baseUrl, {
        method: "POST",
        headers: { Authorization: `Bearer ${applicantToken}` },
        body: makeForm("%PDF-1.7\noriginal resume")
    });
    assert.equal(submitted.status, 201);
    storedResumeNames.push(savedApplication.resumeUrl);

    const invalidType = await fetch(baseUrl, {
        method: "POST",
        headers: { Authorization: `Bearer ${applicantToken}` },
        body: makeForm("not a PDF", "text/plain", "resume.txt")
    });
    assert.equal(invalidType.status, 400);

    const oversizedForm = makeForm(
        Buffer.concat([Buffer.from("%PDF-1.7\n"), Buffer.alloc(5 * 1024 * 1024)])
    );
    const oversizedResume = await fetch(baseUrl, {
        method: "POST",
        headers: { Authorization: `Bearer ${applicantToken}` },
        body: oversizedForm
    });
    assert.equal(oversizedResume.status, 413);

    const replaced = await fetch(`${baseUrl}/${applicationId}/resume`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${applicantToken}` },
        body: makeForm("%PDF-1.7\nreplacement resume")
    });
    assert.equal(replaced.status, 200);
    storedResumeNames.push(savedApplication.resumeUrl);

    const unauthorizedEmployer = await fetch(
        `${baseUrl}/${applicationId}/resume`,
        {
            headers: {
                Authorization: `Bearer ${tokenFor(anotherEmployerId, "Employer")}`
            }
        }
    );
    assert.equal(unauthorizedEmployer.status, 404);

    const ownerResume = await fetch(
        `${baseUrl}/${applicationId}/resume?download=1`,
        {
            headers: {
                Authorization: `Bearer ${tokenFor(employerId, "Employer")}`
            }
        }
    );
    assert.equal(ownerResume.status, 200);
    assert.match(ownerResume.headers.get("content-type"), /application\/pdf/);
    assert.equal(
        Buffer.from(await ownerResume.arrayBuffer()).toString(),
        "%PDF-1.7\nreplacement resume"
    );
});
