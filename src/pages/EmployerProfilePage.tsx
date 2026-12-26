import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { apiClient } from "../api/client";
import "../styles/Auth.css";
import "../styles/employee.css";

interface EmployerApplicationItem {
  id: string;
  jobTitle: string;
  candidateLink: string;
}

function getApplications(): EmployerApplicationItem[] {
  try {
    const raw = localStorage.getItem("employerJobApplications");
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => ({
      id: String(item.id),
      jobTitle: item.jobTitle || "Applied Post",
      candidateLink: item.candidateLink || item.candidateProfileUrl || "",
    }));
  } catch {
    return [];
  }
}

export default function EmployerApplicationsPage() {
  const navigate = useNavigate();
  const token = localStorage.getItem("accessToken");
  const [applications] = useState<EmployerApplicationItem[]>(getApplications);
  const profileQuery = useQuery({
    queryKey: ["auth-profile", token],
    enabled: Boolean(token),
    queryFn: async () => {
      if (!token) throw new Error("Authentication required.");
      const { data } = await apiClient.get<{ role?: string }>(
        "/auth/profile/",
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return data;
    },
  });
  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem("employerSavedApplications");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    if (profileQuery.isError) {
      navigate("/login");
    } else if (
      profileQuery.data &&
      profileQuery.data.role !== "employer"
    ) {
      navigate(profileQuery.data.role === "admin" ? "/admin" : "/login");
    }
  }, [navigate, profileQuery.data, profileQuery.isError, token]);

  function toggleSave(id: string) {
    setSavedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      localStorage.setItem("employerSavedApplications", JSON.stringify(next));
      return next;
    });
  }

  return (
    <div className="home-page">
      <Navbar />
      <main className="employer-profile-page">
        <section className="employer-profile-card">
          <div className="employer-profile-heading">
            <div>
              <p className="auth-eyebrow">Employer portal</p>
              <h1>Applications</h1>
            </div>
          </div>

          {applications.length === 0 ? (
            <div className="jobs-empty">
              <h2>No applications yet</h2>
              <p>Applied posts and candidate links will appear here.</p>
            </div>
          ) : (
            <div className="cv-detail-stack">
              {applications.map((app) => {
                const isSaved = savedIds.includes(app.id);
                return (
                  <article className="cv-detail-card" key={app.id}>
                    <div className="cv-detail-card-head">
                      <h2>{app.jobTitle}</h2>
                      <button
                        type="button"
                        className={isSaved ? "save-job saved" : "save-job"}
                        onClick={() => toggleSave(app.id)}
                      >
                        {isSaved ? "Saved" : "Save"}
                      </button>
                    </div>
                    <div className="cv-pref-item full">
                      <span>Candidate Link</span>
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
        </section>
      </main>
    </div>
  );
}