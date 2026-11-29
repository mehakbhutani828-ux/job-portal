const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");
const Module = require("node:module");
const path = require("node:path");
const test = require("node:test");

process.env.JWT_SECRET = "test-only-jwt-secret";

const users = new Map();
const FakeUser = {
    findOne: async ({ email }) => users.get(email) || null,
    create: async (data) => {
        if (users.has(data.email)) {
            const error = new Error("Duplicate email");
            error.code = 11000;
            throw error;
        }

        const user = { _id: "test-user-id", ...data };
        users.set(user.email, user);
        return user;
    }
};

const controllerPath = path.join(
    __dirname,
    "..",
    "controllers",
    "auth.controller.js"
);
const originalLoad = Module._load;

Module._load = function loadWithUserMock(request, parent, isMain) {
    if (parent?.filename === controllerPath && request === "../models/user") {
        return FakeUser;
    }
    return originalLoad.call(this, request, parent, isMain);
};

const { registerUser, loginUser } = require(controllerPath);
Module._load = originalLoad;

const invoke = async (handler, body) => {
    const response = {
        statusCode: 200,
        body: null,
        status(statusCode) {
            this.statusCode = statusCode;
            return this;
        },
        json(bodyValue) {
            this.body = bodyValue;
            return this;
        }
    };

    await handler({ body }, response);
    return response;
};

test("registration creates a hashed-password account and login succeeds", async () => {
    users.clear();
    const password = "test-password";
    const registration = await invoke(registerUser, {
        name: "Riley Example",
        email: "riley@example.com",
        password,
        role: "Employer"
    });

    assert.equal(registration.statusCode, 201);
    assert.equal(registration.body.user.role, "Employer");
    assert.equal(users.size, 1);
    assert.equal(await bcrypt.compare(password, users.get("riley@example.com").password), true);

    const login = await invoke(loginUser, {
        email: "riley@example.com",
        password
    });
    assert.equal(login.statusCode, 200);
    assert.ok(login.body.token);
    assert.equal(login.body.user.role, "Employer");
});

test("registration rejects invalid roles and duplicate emails", async () => {
    users.clear();
    const invalidRole = await invoke(registerUser, {
        name: "Riley Example",
        email: "riley@example.com",
        password: "test-password",
        role: "Admin"
    });
    assert.equal(invalidRole.statusCode, 400);

    await invoke(registerUser, {
        name: "Riley Example",
        email: "riley@example.com",
        password: "test-password",
        role: "JobSeeker"
    });
    const duplicate = await invoke(registerUser, {
        name: "Another User",
        email: "riley@example.com",
        password: "another-password",
        role: "JobSeeker"
    });
    assert.equal(duplicate.statusCode, 409);
});
