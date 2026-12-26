import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import "../styles/Auth.css";
import Navbar from "../components/Navbar";
import AppButton from "../components/AppButton";
import { apiClient } from "../api/client";

export interface MinimalApplicationRecord {
  id: string;
  jobTitle: string;
  candidateLink: string;
  appliedAt: string;
}

interface SentNotificationItem {
  id: string;
  applicationId: string;
  jobTitle: string;
  candidateLink: string;
  sentAt: string;
  read: boolean;
}

interface ApplicationApiRecord {
  id: number | string;
  job_title: string;
  candidate_link: string;
  applied_at: string;
}

const APPLICATIONS_STORAGE_KEY = "employerJobApplications";
const SAVED_APPS_STORAGE_KEY = "employerSavedApplications";
const NOTIFICATIONS_STORAGE_KEY = "employerSentNotifications";

function readApplications(): MinimalApplicationRecord[] {
  try {
    const raw = localStorage.getItem(APPLICATIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => ({
      id: String(item.id),
      jobTitle: item.jobTitle || "Applied Post",
      candidateLink: item.candidateLink || item.candidateProfileUrl || "",
      appliedAt: item.appliedAt || new Date().toISOString(),
    }));
  } catch {
    return [];
  }
}

function readSavedIds(): string[] {
  try {
    const raw = localStorage.getItem(SAVED_APPS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function buildNotificationsFromApps(
  apps: MinimalApplicationRecord[],
  existing: SentNotificationItem[]
): SentNotificationItem[] {
  const existingByAppId = new Map(
    existing.map((item) => [item.applicationId, item])
  );

  return apps.map((app) => {
    const prev = existingByAppId.get(app.id);
    if (prev) return prev;
    return {
      id: `notif-${app.id}`,
      applicationId: app.id,
      jobTitle: app.jobTitle,
      candidateLink: app.candidateLink,
      sentAt: app.appliedAt,
      read: false,
    };
  });
}

function formatDateTime(isoString: string): string {
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) return "Just now";
  return parsed.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function EmployeeApplicationPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"applications" | "notifications">(
    "applications"
  );
  const [filterMode, setFilterMode] = useState<"all" | "saved">("all");
  const [applications, setApplications] = useState<MinimalApplicationRecord[]>(
    () => readApplications()
  );
  const [savedIds, setSavedIds] = useState<string[]>(() => readSavedIds());
  const [notifications, setNotifications] = useState<SentNotificationItem[]>(
    () => {
      const apps = readApplications();
      let existing: SentNotificationItem[] = [];
      try {
        const raw = localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) existing = parsed;
        }
      } catch {
        existing = [];
      }
      return buildNotificationsFromApps(apps, existing);
    }
  );
  const token = localStorage.getItem("accessToken");

  const profileQuery = useQuery({
    queryKey: ["auth-profile", token],
    enabled: Boolean(token),
    queryFn: async () => {
      const { data } = await apiClient.get<{ role?: string }>("/auth/profile/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      return data;
    },
  });

  const applicationsQuery = useQuery({
    queryKey: ["employer-applications"],
    enabled: Boolean(token) && profileQuery.data?.role === "employer",
    queryFn: async () => {
      const { data } = await apiClient.get<ApplicationApiRecord[]>(
        "/applications/",
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return data;
    },
  });
  const accessChecked = profileQuery.isSuccess || profileQuery.isError;
  const loadError = applicationsQuery.isError
    ? "Unable to load applications from the server."
    : "";

  useEffect(() => {
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }
    if (profileQuery.isSuccess && profileQuery.data.role !== "employer") {
      navigate("/jobs", { replace: true });
      return;
    }
    if (profileQuery.isError) navigate("/login", { replace: true });
  }, [navigate, token, profileQuery.isSuccess, profileQuery.isError, profileQuery.data]);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (!applicationsQuery.isSuccess) return;
    const serverApplications = applicationsQuery.data.map((item) => ({
      id: String(item.id),
      jobTitle: item.job_title || "Applied Post",
      candidateLink: item.candidate_link || "",
      appliedAt: item.applied_at || new Date().toISOString(),
    }));
    setApplications(serverApplications);
    setNotifications((current) =>
      buildNotificationsFromApps(serverApplications, current)
    );
  }, [applicationsQuery.isSuccess, applicationsQuery.data]);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    localStorage.setItem(
      APPLICATIONS_STORAGE_KEY,
      JSON.stringify(applications)
    );
  }, [applications]);

  useEffect(() => {
    localStorage.setItem(SAVED_APPS_STORAGE_KEY, JSON.stringify(savedIds));
  }, [savedIds]);

  useEffect(() => {
    localStorage.setItem(
      NOTIFICATIONS_STORAGE_KEY,
      JSON.stringify(notifications)
    );
  }, [notifications]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const visibleApplications = useMemo(() => {
    if (filterMode === "saved") {
      return applications.filter((app) => savedIds.includes(app.id));
    }
    return applications;
  }, [applications, filterMode, savedIds]);

  function toggleSaveApplication(appId: string) {
    setSavedIds((prev) =>
      prev.includes(appId)
        ? prev.filter((id) => id !== appId)
        : [...prev, appId]
    );
  }

  function deleteApplication(appId: string) {
    setApplications((prev) => prev.filter((app) => app.id !== appId));
    setSavedIds((prev) => prev.filter((id) => id !== appId));
    setNotifications((prev) =>
      prev.filter((notif) => notif.applicationId !== appId)
    );
  }

  function deleteNotification(notifId: string) {
    setNotifications((prev) => prev.filter((notif) => notif.id !== notifId));
  }

  function markNotificationRead(notifId: string) {
    setNotifications((prev) =>
      prev.map((item) =>
        item.id === notifId ? { ...item, read: true } : item
      )
    );
  }

  function markAllRead() {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
  }

  if (!accessChecked) {
    return (
      <main className="candidate-profile-page">
        <p className="candidate-profile-loading">Verifying employer access...</p>
      </main>
    );
  }

  return (
    <div className="home-page">
      <Navbar />

      <main className="candidate-profile-page">
        <section className="candidate-profile-card">
          <header className="candidate-profile-heading">
            <div>
              <p className="auth-eyebrow">Employer Workspace</p>
              <h1>Applications &amp; Sent Notifications</h1>
              <p className="candidate-profile-subtitle">
                Each entry contains only the applied post and the link to view
                the candidate&apos;s full details.
              </p>
            </div>
          </header>

          <nav className="cv-tabs-bar" aria-label="Employer sections">
            <button
              type="button"
              className={
                activeTab === "applications" ? "cv-tab active" : "cv-tab"
              }
              onClick={() => setActiveTab("applications")}
            >
              Applications ({applications.length})
            </button>
            <button
              type="button"
              className={
                activeTab === "notifications" ? "cv-tab active" : "cv-tab"
              }
              onClick={() => setActiveTab("notifications")}
            >
              Sent Notifications ({unreadCount} unread)
            </button>
          </nav>

          {loadError && (
            <p className="auth-error" role="alert">
              {loadError}
            </p>
          )}

          {activeTab === "applications" && (
            <div className="cv-tab-content">
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  className={filterMode === "all" ? "save-job saved" : "save-job"}
                  onClick={() => setFilterMode("all")}
                >
                  All ({applications.length})
                </button>
                <button
                  type="button"
                  className={
                    filterMode === "saved" ? "save-job saved" : "save-job"
                  }
                  onClick={() => setFilterMode("saved")}
                >
                  Saved ({savedIds.length})
                </button>
              </div>

              {visibleApplications.length === 0 ? (
                <div className="jobs-empty">
                  <h2>No applications yet</h2>
                  <p>
                    {filterMode === "saved"
                      ? "You haven't saved any applications yet."
                      : "When a candidate applies, the post title and candidate link will appear here."}
                  </p>
                </div>
              ) : (
                <div className="cv-detail-stack">
                  {visibleApplications.map((app) => {
                    const isSaved = savedIds.includes(app.id);
                    return (
                      <article className="cv-detail-card" key={app.id}>
                        <div className="cv-detail-card-head">
                          <div>
                            <h2 style={{ margin: 0 }}>{app.jobTitle}</h2>
                            <p className="cv-detail-sub" style={{ marginTop: 4 }}>
                              Received {formatDateTime(app.appliedAt)}
                            </p>
                          </div>

                          <div style={{ display: "flex", gap: 8 }}>
                            <button
                              type="button"
                              className={isSaved ? "save-job saved" : "save-job"}
                              onClick={() => toggleSaveApplication(app.id)}
                            >
                              {isSaved ? "Saved" : "Save"}
                            </button>
                            <button
                              type="button"
                              className="cv-link-btn"
                              onClick={() => deleteApplication(app.id)}
                            >
                              Delete
                            </button>
                          </div>
                        </div>

                        <div className="cv-pref-item full">
                          <span>Candidate Information Link</span>
                          <a
                            href={app.candidateLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="candidate-resume-link"
                            style={{ marginTop: 6, wordBreak: "break-all" }}
                          >
                            {app.candidateLink}
                          </a>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === "notifications" && (
            <div className="cv-tab-content">
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <AppButton
                  type="button"
                  variant="secondary"
                  onClick={markAllRead}
                  disabled={unreadCount === 0}
                >
                  Mark all as read
                </AppButton>
              </div>

              {notifications.length === 0 ? (
                <div className="jobs-empty">
                  <h2>No notifications</h2>
                  <p>New application links will show up here.</p>
                </div>
              ) : (
                <div className="cv-detail-stack">
                  {notifications.map((notif) => (
                    <article className="cv-detail-card" key={notif.id}>
                      <div className="cv-detail-row">
                        <div>
                          <h3>Applied Post: {notif.jobTitle}</h3>
                          <p className="cv-detail-sub" style={{ marginTop: 6 }}>
                            <a
                              href={notif.candidateLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{
                                color: "#ffffff",
                                textDecoration: "underline",
                                wordBreak: "break-all",
                              }}
                            >
                              {notif.candidateLink}
                            </a>
                          </p>
                        </div>
                        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                          <span
                            className={notif.read ? "cv-tag" : "cv-tag accent"}
                          >
                            {notif.read ? "Read" : "New"}
                          </span>
                          <span className="cv-tag">
                            {formatDateTime(notif.sentAt)}
                          </span>
                          <button
                            type="button"
                            className="cv-link-btn"
                            onClick={() => deleteNotification(notif.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>

                      {!notif.read && (
                        <div style={{ marginTop: 12 }}>
                          <button
                            type="button"
                            className="cv-link-btn"
                            onClick={() => markNotificationRead(notif.id)}
                          >
                            Mark as read
                          </button>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}