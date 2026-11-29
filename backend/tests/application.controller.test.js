const assert = require("node:assert/strict");
const fs = require("node:fs");
const Module = require("node:module");
const path = require("node:path");
const test = require("node:test");

const jobId = "64b000000000000000000001";
const applicantId = "64b000000000000000000002";
const employerId = "64b000000000000000000003";
const anotherEmployerId = "64b000000000000000000004";
const anotherApplicantId = "64b000000000000000000006";
const applicationId = "64b000000000000000000005";
let savedApplication;
let createdApplication;

const fakeJob = {
    findById: async () => ({ status: "Active" }),
    find: ({ employer }) => ({
        distinct: async () => employer === employerId ? [jobId] : []
    })
};

const fakeApplication = {
    findOne: async (query) => {
        if (
            query._id === applicationId &&
            query.job?.$in?.includes(jobId)
        ) {
            return savedApplication;
        }

        if (
            query._id === applicationId &&
            query.applicant === applicantId
        ) {
            return savedApplication;
        }

        return null;
    },
    create: async (data) => {
        createdApplication = { _id: applicationId, ...data };
        return createdApplication;
    }
};

const controllerPath = path.join(
    __dirname,
    "..",
    "controllers",
    "application.controller.js"
);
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

const {
    submitApplication,
    updateApplicationStatus,
    replaceApplicationResume,
    getApplicationResume
} = require(controllerPath);
Module._load = originalLoad;

const invoke = async (handler, request) => {
    const response = {
        statusCode: 200,
        body: null,
        status(statusCode) {
            this.statusCode = statusCode;
            return this;
        },
        json(body) {
            this.body = body;
            return this;
        },
        type() {
            return this;
        },
        set() {
            return this;
        },
        sendFile(filePath) {
            this.filePath = filePath;
            return this;
        }
    };

    await handler(request, response);
    return response;
};

const applicationRequest = (resumeUrl) => ({
    user: { id: applicantId, role: "JobSeeker" },
    body: {
        jobId,
        name: "Jordan Example",
        email: "jordan@example.com",
        phone: "555-0100",
        coverLetter: "I am interested in this role.",
        resumeUrl
    }
});

test("application submission stores valid resume links and rejects unsafe protocols", async () => {
    createdApplication = null;
    const invalid = await invoke(
        submitApplication,
        applicationRequest("javascript:alert(1)")
    );
    assert.equal(invalid.statusCode, 400);
    assert.equal(createdApplication, null);

    const valid = await invoke(
        submitApplication,
        applicationRequest("https://example.com/resume.pdf")
    );
    assert.equal(valid.statusCode, 201);
    assert.equal(createdApplication.resumeUrl, "https://example.com/resume.pdf");
});

test("application submission stores PDF uploads and rejects non-PDF content", async () => {
    createdApplication = null;
    const invalid = await invoke(submitApplication, {
        ...applicationRequest(""),
        file: { buffer: Buffer.from("not a PDF") }
    });
    assert.equal(invalid.statusCode, 400);
    assert.equal(createdApplication, null);

    const uploaded = await invoke(submitApplication, {
        ...applicationRequest(""),
        file: {
            buffer: Buffer.from("%PDF-1.7\nresume contents")
        }
    });
    assert.equal(uploaded.statusCode, 201);
    assert.match(createdApplication.resumeUrl, /^[0-9a-f-]{36}\.pdf$/i);
    await fs.promises.unlink(
        path.join(__dirname, "..", "uploads", "resumes", createdApplication.resumeUrl)
    );
});

test("resume replacement is limited to the owning applicant", async () => {
    savedApplication = {
        _id: applicationId,
        applicant: applicantId,
        resumeUrl: "",
        save: async () => {}
    };

    const otherApplicantResponse = await invoke(replaceApplicationResume, {
        user: { id: anotherApplicantId, role: "JobSeeker" },
        params: { id: applicationId },
        file: { buffer: Buffer.from("%PDF-1.7\nresume") }
    });
    assert.equal(otherApplicantResponse.statusCode, 404);
    assert.equal(savedApplication.resumeUrl, "");

    const ownerResponse = await invoke(replaceApplicationResume, {
        user: { id: applicantId, role: "JobSeeker" },
        params: { id: applicationId },
        file: { buffer: Buffer.from("%PDF-1.7\nreplacement") }
    });
    assert.equal(ownerResponse.statusCode, 200);
    assert.match(savedApplication.resumeUrl, /^[0-9a-f-]{36}\.pdf$/i);
    await fs.promises.unlink(
        path.join(__dirname, "..", "uploads", "resumes", savedApplication.resumeUrl)
    );
});

test("only the owning employer can retrieve an application resume", async () => {
    savedApplication = {
        _id: applicationId,
        job: jobId,
        resumeUrl: "123e4567-e89b-12d3-a456-426614174000.pdf"
    };
    const resumeDirectory = path.join(__dirname, "..", "uploads", "resumes");
    const resumePath = path.join(resumeDirectory, savedApplication.resumeUrl);
    await fs.promises.mkdir(resumeDirectory, { recursive: true });
    await fs.promises.writeFile(resumePath, "%PDF-1.7\nresume");

    const ownerResponse = await invoke(getApplicationResume, {
        user: { id: employerId, role: "Employer" },
        params: { id: applicationId },
        query: {},
        headersSent: false,
        type() {},
        set() {},
        sendFile(filePath) {
            this.filePath = filePath;
        }
    });
    assert.equal(ownerResponse.statusCode, 200);
    assert.match(ownerResponse.filePath, /123e4567-e89b-12d3-a456-426614174000\.pdf$/);

    const otherEmployerResponse = await invoke(getApplicationResume, {
        user: { id: anotherEmployerId, role: "Employer" },
        params: { id: applicationId },
        query: {}
    });
    assert.equal(otherEmployerResponse.statusCode, 404);
    await fs.promises.unlink(resumePath);
});

test("only the owning employer can shortlist an applicant", async () => {
    savedApplication = {
        _id: applicationId,
        job: jobId,
        status: "Pending",
        save: async () => {}
    };

    const ownerResponse = await invoke(updateApplicationStatus, {
        user: { id: employerId, role: "Employer" },
        params: { id: applicationId },
        body: { status: "Shortlisted" }
    });
    assert.equal(ownerResponse.statusCode, 200);
    assert.equal(savedApplication.status, "Shortlisted");

    const otherEmployerResponse = await invoke(updateApplicationStatus, {
        user: { id: anotherEmployerId, role: "Employer" },
        params: { id: applicationId },
        body: { status: "Rejected" }
    });
    assert.equal(otherEmployerResponse.statusCode, 404);
});
