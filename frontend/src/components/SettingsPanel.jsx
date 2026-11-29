import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const defaultSettings = {
    emailNotifications: true,
    jobApplicationUpdates: true,
    profileVisibility: true
};

function SettingsPanel() {
    const navigate = useNavigate();
    const [account, setAccount] = useState({ name: "", email: "" });
    const [settings, setSettings] = useState(defaultSettings);
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: "",
        newPassword: "",
        confirmNewPassword: ""
    });
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [reloadKey, setReloadKey] = useState(0);
    const [savingAccount, setSavingAccount] = useState(false);
    const [savingSettings, setSavingSettings] = useState(false);
    const [changingPassword, setChangingPassword] = useState(false);
    const [feedback, setFeedback] = useState({ type: "", message: "" });

    useEffect(() => {
        let isMounted = true;

        const fetchSettings = async () => {
            setLoading(true);
            setLoadError("");

            try {
                const token = localStorage.getItem("token");

                if (!token) {
                    throw new Error("Please log in to view account settings.");
                }

                const response = await fetch("http://https://job-portal-backend-g8u9.onrender.com/api/auth/settings", {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Failed to load account settings.");
                }

                const settingKeys = Object.keys(defaultSettings);
                if (
                    !data.user ||
                    typeof data.user.name !== "string" ||
                    typeof data.user.email !== "string" ||
                    !data.settings ||
                    settingKeys.some((key) => typeof data.settings[key] !== "boolean")
                ) {
                    throw new Error("The account settings response is invalid.");
                }

                if (isMounted) {
                    setAccount(data.user);
                    setSettings(data.settings);
                }
            } catch (error) {
                if (isMounted) {
                    setLoadError(error.message || "Failed to load account settings.");
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchSettings();

        return () => {
            isMounted = false;
        };
    }, [reloadKey]);

    const handleAccountChange = (event) => {
        const { name, value } = event.target;
        setAccount((currentAccount) => ({
            ...currentAccount,
            [name]: value
        }));
    };

    const handleAccountSubmit = async (event) => {
        event.preventDefault();
        setFeedback({ type: "", message: "" });

        const name = account.name.trim();
        if (!name) {
            setFeedback({ type: "danger", message: "Name is required." });
            return;
        }

        const token = localStorage.getItem("token");
        if (!token) {
            setFeedback({ type: "danger", message: "Please log in to update your account." });
            return;
        }

        setSavingAccount(true);
        try {
            const response = await fetch("http://https://job-portal-backend-g8u9.onrender.com/api/auth/settings", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ name })
            });
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to update your account.");
            }
            if (!data.user || typeof data.user.name !== "string") {
                throw new Error("The account update response is invalid.");
            }

            setAccount((currentAccount) => ({
                ...currentAccount,
                ...data.user
            }));
            setFeedback({
                type: "success",
                message: data.message || "Account name updated successfully."
            });
        } catch (error) {
            setFeedback({
                type: "danger",
                message: error.message || "Failed to update your account."
            });
        } finally {
            setSavingAccount(false);
        }
    };

    const handlePasswordChange = (event) => {
        const { name, value } = event.target;
        setPasswordForm((currentForm) => ({
            ...currentForm,
            [name]: value
        }));
    };

    const handlePasswordSubmit = async (event) => {
        event.preventDefault();
        setFeedback({ type: "", message: "" });

        if (passwordForm.newPassword.length < 8) {
            setFeedback({
                type: "danger",
                message: "New password must be at least 8 characters long."
            });
            return;
        }
        if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
            setFeedback({ type: "danger", message: "New passwords do not match." });
            return;
        }

        const token = localStorage.getItem("token");
        if (!token) {
            setFeedback({ type: "danger", message: "Please log in to change your password." });
            return;
        }

        setChangingPassword(true);
        try {
            const response = await fetch("http://https://job-portal-backend-g8u9.onrender.com/api/auth/change-password", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    currentPassword: passwordForm.currentPassword,
                    newPassword: passwordForm.newPassword
                })
            });
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to change your password.");
            }

            setPasswordForm({
                currentPassword: "",
                newPassword: "",
                confirmNewPassword: ""
            });
            setFeedback({
                type: "success",
                message: data.message || "Password changed successfully."
            });
        } catch (error) {
            setFeedback({
                type: "danger",
                message: error.message || "Failed to change your password."
            });
        } finally {
            setChangingPassword(false);
        }
    };

    const handleSettingChange = (event) => {
        const { name, checked } = event.target;
        setSettings((currentSettings) => ({
            ...currentSettings,
            [name]: checked
        }));
    };

    const handleSaveSettings = async () => {
        setFeedback({ type: "", message: "" });

        const token = localStorage.getItem("token");
        if (!token) {
            setFeedback({ type: "danger", message: "Please log in to save preferences." });
            return;
        }

        setSavingSettings(true);
        try {
            const response = await fetch("http://https://job-portal-backend-g8u9.onrender.com/api/auth/settings", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ settings })
            });
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to save preferences.");
            }
            if (
                !data.settings ||
                Object.keys(defaultSettings).some(
                    (key) => typeof data.settings[key] !== "boolean"
                )
            ) {
                throw new Error("The settings update response is invalid.");
            }

            setSettings(data.settings);
            setFeedback({
                type: "success",
                message: data.message || "Preferences saved successfully."
            });
        } catch (error) {
            setFeedback({
                type: "danger",
                message: error.message || "Failed to save preferences."
            });
        } finally {
            setSavingSettings(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.dispatchEvent(new Event("authChanged"));
        navigate("/login", { replace: true });
    };

    return (
        <section>
            <div className="mb-4">
                <h2>Settings</h2>
                <p className="mb-0 text-secondary">
                    Manage your account, notification preferences, and privacy.
                </p>
            </div>

            {feedback.message && !loading && !loadError && (
                <div className={`alert alert-${feedback.type}`} role="alert">
                    {feedback.message}
                </div>
            )}

            {loading ? (
                <div className="text-center py-4" role="status">
                    <div className="spinner-border text-primary" aria-hidden="true"></div>
                    <p className="mt-2">Loading your settings...</p>
                </div>
            ) : loadError ? (
                <div className="alert alert-danger" role="alert">
                    {loadError}
                    <button
                        type="button"
                        className="btn btn-sm btn-outline-danger ms-3"
                        onClick={() => setReloadKey((key) => key + 1)}
                    >
                        Try Again
                    </button>
                </div>
            ) : (
                <div className="row g-4">
                    <div className="col-12">
                        <div className="card border-0 shadow-sm">
                            <div className="card-body p-4">
                                <h3 className="h5 mb-3">
                                    <i className="bi bi-person-gear me-2 text-primary"></i>
                                    Account Settings
                                </h3>
                                <form onSubmit={handleAccountSubmit}>
                                    <div className="row g-3">
                                        <div className="col-md-6">
                                            <label htmlFor="settingsName" className="form-label">
                                                Name
                                            </label>
                                            <input
                                                id="settingsName"
                                                name="name"
                                                type="text"
                                                className="form-control"
                                                value={account.name}
                                                onChange={handleAccountChange}
                                                maxLength="100"
                                                autoComplete="name"
                                                required
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label htmlFor="settingsEmail" className="form-label">
                                                Email
                                            </label>
                                            <input
                                                id="settingsEmail"
                                                type="email"
                                                className="form-control"
                                                value={account.email}
                                                readOnly
                                            />
                                            <div className="form-text">
                                                Email address changes are not currently supported.
                                            </div>
                                        </div>
                                    </div>
                                    <div className="d-flex justify-content-end mt-3">
                                        <button
                                            type="submit"
                                            className="btn btn-primary"
                                            disabled={savingAccount}
                                        >
                                            {savingAccount ? "Saving..." : "Save Name"}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>

                    <div className="col-lg-6">
                        <div className="card border-0 shadow-sm h-100">
                            <div className="card-body p-4">
                                <h3 className="h5 mb-3">
                                    <i className="bi bi-bell me-2 text-primary"></i>
                                    Notification Settings
                                </h3>
                                <div className="form-check form-switch mb-3">
                                    <input
                                        id="emailNotifications"
                                        name="emailNotifications"
                                        className="form-check-input"
                                        type="checkbox"
                                        role="switch"
                                        checked={settings.emailNotifications}
                                        onChange={handleSettingChange}
                                    />
                                    <label className="form-check-label" htmlFor="emailNotifications">
                                        Email notifications
                                    </label>
                                </div>
                                <div className="form-check form-switch mb-3">
                                    <input
                                        id="jobApplicationUpdates"
                                        name="jobApplicationUpdates"
                                        className="form-check-input"
                                        type="checkbox"
                                        role="switch"
                                        checked={settings.jobApplicationUpdates}
                                        onChange={handleSettingChange}
                                    />
                                    <label
                                        className="form-check-label"
                                        htmlFor="jobApplicationUpdates"
                                    >
                                        Job application updates
                                    </label>
                                </div>
                                <p className="small text-secondary">
                                    Preferences are saved to your account. Email delivery and
                                    automatic notification triggers are not currently configured.
                                </p>
                                <button
                                    type="button"
                                    className="btn btn-outline-primary"
                                    onClick={handleSaveSettings}
                                    disabled={savingSettings}
                                >
                                    {savingSettings ? "Saving..." : "Save Preferences"}
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="col-lg-6">
                        <div className="card border-0 shadow-sm h-100">
                            <div className="card-body p-4">
                                <h3 className="h5 mb-3">
                                    <i className="bi bi-shield-lock me-2 text-primary"></i>
                                    Privacy Settings
                                </h3>
                                <div className="form-check form-switch mb-3">
                                    <input
                                        id="profileVisibility"
                                        name="profileVisibility"
                                        className="form-check-input"
                                        type="checkbox"
                                        role="switch"
                                        checked={settings.profileVisibility}
                                        onChange={handleSettingChange}
                                    />
                                    <label className="form-check-label" htmlFor="profileVisibility">
                                        Profile visibility
                                    </label>
                                </div>
                                <p className="small text-secondary">
                                    This preference is saved, but the portal does not currently
                                    expose public user profiles for it to control.
                                </p>
                                <button
                                    type="button"
                                    className="btn btn-outline-primary"
                                    onClick={handleSaveSettings}
                                    disabled={savingSettings}
                                >
                                    {savingSettings ? "Saving..." : "Save Preferences"}
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="col-12">
                        <div className="card border-0 shadow-sm">
                            <div className="card-body p-4">
                                <h3 className="h5 mb-3">
                                    <i className="bi bi-key me-2 text-primary"></i>
                                    Change Password
                                </h3>
                                <form onSubmit={handlePasswordSubmit}>
                                    <div className="row g-3">
                                        <div className="col-md-4">
                                            <label
                                                htmlFor="currentPassword"
                                                className="form-label"
                                            >
                                                Current Password
                                            </label>
                                            <input
                                                id="currentPassword"
                                                name="currentPassword"
                                                type="password"
                                                className="form-control"
                                                value={passwordForm.currentPassword}
                                                onChange={handlePasswordChange}
                                                autoComplete="current-password"
                                                required
                                            />
                                        </div>
                                        <div className="col-md-4">
                                            <label htmlFor="newPassword" className="form-label">
                                                New Password
                                            </label>
                                            <input
                                                id="newPassword"
                                                name="newPassword"
                                                type="password"
                                                className="form-control"
                                                value={passwordForm.newPassword}
                                                onChange={handlePasswordChange}
                                                minLength="8"
                                                autoComplete="new-password"
                                                required
                                            />
                                        </div>
                                        <div className="col-md-4">
                                            <label
                                                htmlFor="confirmNewPassword"
                                                className="form-label"
                                            >
                                                Confirm New Password
                                            </label>
                                            <input
                                                id="confirmNewPassword"
                                                name="confirmNewPassword"
                                                type="password"
                                                className="form-control"
                                                value={passwordForm.confirmNewPassword}
                                                onChange={handlePasswordChange}
                                                minLength="8"
                                                autoComplete="new-password"
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div className="d-flex justify-content-end mt-3">
                                        <button
                                            type="submit"
                                            className="btn btn-primary"
                                            disabled={changingPassword}
                                        >
                                            {changingPassword ? "Updating..." : "Update Password"}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className="card border-danger-subtle mt-4">
                <div className="card-body p-4 d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3">
                    <div>
                        <h3 className="h5 mb-1">Account Actions</h3>
                        <p className="text-secondary mb-0">
                            Sign out of your JobPortal account on this device.
                        </p>
                    </div>
                    <button
                        type="button"
                        className="btn btn-outline-danger"
                        onClick={handleLogout}
                    >
                        <i className="bi bi-box-arrow-right me-2"></i>
                        Logout
                    </button>
                </div>
            </div>
        </section>
    );
}

export default SettingsPanel;
