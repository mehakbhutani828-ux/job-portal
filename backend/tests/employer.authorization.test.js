const assert = require("node:assert/strict");
const Module = require("node:module");
const path = require("node:path");
const test = require("node:test");

const jobId = "64b000000000000000000001";
const ownerId = "64b000000000000000000002";
let deletedJobs = 0;

const fakeJob = {
    create: async () => {
        throw new Error("Non-employer must not create jobs");
    },
    find: () => ({
        sort: async () => {
            throw new Error("Non-employer must not list employer jobs");
        }
    }),
    findById: async () => ({ employer: ownerId }),
    findByIdAndDelete: async () => {
        deletedJobs += 1;
    }
};

const controllerPath = path.join(__dirname, "..", "controllers", "job.controller.js");
const originalLoad = Module._load;

Module._load = function loadWithJobMock(request, parent, isMain) {
    if (parent?.filename === controllerPath && request === "../models/job") {
        return fakeJob;
    }

    return originalLoad.call(this, request, parent, isMain);
};

const {
    createJob,
    getEmployerJobs,
    deleteJob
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
        }
    };

    await handler(request, response);
    return response;
};

test("non-employers cannot create or list employer jobs", async () => {
    const request = { user: { id: ownerId, role: "JobSeeker" }, body: {} };

    const createResponse = await invoke(createJob, request);
    const listResponse = await invoke(getEmployerJobs, request);

    assert.equal(createResponse.statusCode, 403);
    assert.equal(listResponse.statusCode, 403);
});

test("employers cannot delete another employer's job", async () => {
    deletedJobs = 0;
    const response = await invoke(deleteJob, {
        user: { id: jobId, role: "Employer" },
        params: { id: jobId }
    });

    assert.equal(response.statusCode, 403);
    assert.equal(deletedJobs, 0);
});
