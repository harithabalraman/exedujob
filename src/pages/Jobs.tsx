import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useNavigate, useSearchParams } from "react-router-dom";
import "../styles/Auth.css";
import Navbar from "../components/Navbar";
import AppButton from "../components/AppButton";
import { apiClient } from "../api/client";
import { MOCK_JOB_DETAILS } from "../data/mockJobs";
import { getCandidateProfileUrl } from "../utils/candidateProfileUrl";

interface JobItem {
  id: number;
  title: string;
  company_name: string;
  location: string;
  job_type: string;
  description: string;
  skills_required: string[];
  salary_min: number | null;
  salary_max: number | null;
  salary?: string;
  openings?: number;
  responsibilities?: string[];
  qualifications?: string[];
  created_at?: string;
  apply_deadline?: string;
}

export interface EmployerApplicationRecord {
  id: string;
  jobId: number;
  jobTitle: string;
  companyName: string;
  location: string;
  candidateName: string;
  candidateEmail: string;
  candidateProfileUrl: string;
  resumeUrl?: string | null;
  appliedAt: string;
  status: "Submitted";
}

interface CandidateProfileResponse {
  candidate_id?: string;
  share_token?: string;
  full_name?: string;
  email?: string;
  is_public?: boolean;
  is_approved?: boolean;
}

function fetchCandidateProfile(token: string) {
  return apiClient
    .get<CandidateProfileResponse>("/auth/profile/", {
      headers: { Authorization: `Bearer ${token}` },
    })
    .then(({ data }) => data);
}

const APPLICATIONS_STORAGE_KEY = "employerJobApplications";

const DUMMY_EXTRA_JOBS = [
  {
    id: 7,
    title: "B2B Sales Executive",
    company: "Malabar Trade & Tech",
    location: "Kozhikode, Kerala",
    job_type: "Full-time",
    description:
      "Drive enterprise client acquisition, manage sales pipelines, and close regional SaaS and service deals.",
    skills: ["B2B Sales", "Lead Generation", "CRM", "Negotiation"],
    salary: "₹3.5L – ₹6L",
  },
  {
    id: 8,
    title: "Digital Marketing Specialist",
    company: "SpiceCoast Media Labs",
    location: "Kochi, Kerala",
    job_type: "Full-time",
    description:
      "Plan and optimize SEO, paid search, and social media campaigns to grow brand reach and qualified leads.",
    skills: ["SEO", "Google Ads", "Meta Ads", "Google Analytics"],
    salary: "₹3.2L – ₹5.5L",
  },
  {
    id: 9,
    title: "Creative Advertising & Brand Strategist",
    company: "Verve AdWorks",
    location: "Bengaluru, Karnataka",
    job_type: "Full-time",
    description:
      "Concept multi-channel ad campaigns, write high-converting copy, and coordinate visual storytelling for consumer brands.",
    skills: [
      "Copywriting",
      "Brand Strategy",
      "Campaign Management",
      "Creative Direction",
    ],
    salary: "₹4.5L – ₹7.5L",
  },
  {
    id: 10,
    title: "Talent Acquisition & HR Coordinator",
    company: "Kochi Cloud Systems",
    location: "Kochi, Kerala",
    job_type: "Full-time",
    description:
      "Manage end-to-end recruitment, screen candidates, coordinate interviews, and support employee onboarding.",
    skills: ["Recruitment", "Interviewing", "HR Operations", "Communication"],
    salary: "₹3L – ₹4.8L",
  },
  {
    id: 11,
    title: "Financial & Business Analyst",
    company: "SouthStar Capital Advisory",
    location: "Thiruvananthapuram, Kerala",
    job_type: "Full-time",
    description:
      "Prepare financial forecasts, track revenue KPIs, and deliver actionable insights for client expansion.",
    skills: ["Financial Modeling", "Excel", "Data Analysis", "Reporting"],
    salary: "₹4.8L – ₹7.8L",
  },
  {
    id: 12,
    title: "Customer Success & Account Manager",
    company: "Zoho Partner Hub",
    location: "Chennai, Tamil Nadu",
    job_type: "Full-time",
    description:
      "Onboard new business clients, ensure product adoption, and manage renewals and upsell opportunities.",
    skills: ["Account Management", "Client Relations", "SaaS Support", "CRM"],
    salary: "₹4L – ₹6.5L",
  },
];

function normalizeJobType(jobType: string): string {
  return jobType.trim().toLowerCase().replace(/[\s-]+/g, "_");
}

const normalizedDummyJobs: JobItem[] = DUMMY_EXTRA_JOBS.map((item) => ({
  id: item.id,
  title: item.title,
  company_name: item.company,
  location: item.location,
  job_type: normalizeJobType(item.job_type),
  description: item.description,
  skills_required: item.skills,
  salary_min: null,
  salary_max: null,
  salary: item.salary,
  openings: 1,
  responsibilities: [],
  qualifications: [],
}));

const jobs: JobItem[] = [
  ...(Object.values(MOCK_JOB_DETAILS) as JobItem[]),
  ...normalizedDummyJobs,
];

const jobTypeLabels: Record<string, string> = {
  full_time: "Full-time",
  part_time: "Part-time",
  internship: "Internship",
  remote: "Remote",
};

function formatSalary(
  min: number | null,
  max: number | null,
  fallbackSalary?: string
) {
  if (fallbackSalary) return fallbackSalary;
  if (min === null && max === null) return "Salary not disclosed";
  const format = (value: number) => {
    if (value >= 100000) {
      return `₹${(value / 100000).toFixed(value % 100000 === 0 ? 0 : 1)}L`;
    }
    return `₹${value.toLocaleString("en-IN")}`;
  };
  if (min !== null && max !== null) return `${format(min)} – ${format(max)}`;
  if (min !== null) return `From ${format(min)}`;
  return `Up to ${format(max as number)}`;
}

function formatPostedDate(date?: string) {
  if (!date) return "Recently posted";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "Recently posted";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
  }).format(parsed);
}

function readStoredApplications(): EmployerApplicationRecord[] {
  try {
    const raw = localStorage.getItem(APPLICATIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getCandidateInfoFromStorage() {
  let candidateName = "Candidate";
  let candidateEmail = "";
  let resumeUrl: string | null = null;

  try {
    const rawUser =
      localStorage.getItem("registeredUser") ||
      localStorage.getItem("user") ||
      localStorage.getItem("candidateProfile");
    if (rawUser) {
      const parsed = JSON.parse(rawUser);
      candidateName =
        parsed.full_name || parsed.name || parsed.fullName || candidateName;
      candidateEmail = parsed.email || "";
      resumeUrl = parsed.resume_url || parsed.resumeUrl || null;
    }
  } catch {
    // ignore malformed local storage
  }

  return {
    candidateName,
    candidateEmail,
    resumeUrl,
  };
}

export function Jobs() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { register, handleSubmit } = useForm<{ keyword: string; location: string }>({
    defaultValues: {
      keyword: searchParams.get("q") ?? "",
      location: searchParams.get("location") ?? "",
    },
  });
  const [keyword, setKeyword] = useState(searchParams.get("q") ?? "");
  const [location, setLocation] = useState(searchParams.get("location") ?? "");
  const [savedJobs, setSavedJobs] = useState<number[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<number>(jobs[0]?.id ?? 0);
  const [applications, setApplications] = useState<EmployerApplicationRecord[]>(
    () => readStoredApplications()
  );
  const [applyFeedback, setApplyFeedback] = useState<string>("");
  const [submittingJobId, setSubmittingJobId] = useState<number | null>(null);
  const queryClient = useQueryClient();
  const accessToken = localStorage.getItem("accessToken");
  const profileQuery = useQuery({
    queryKey: ["auth-profile", accessToken],
    enabled: Boolean(accessToken),
    queryFn: () => {
      if (!accessToken) throw new Error("Authentication required.");
      return fetchCandidateProfile(accessToken);
    },
  });
  const applyMutation = useMutation({
    mutationFn: async ({
      token,
      job,
      candidateProfileUrl,
    }: {
      token: string;
      job: JobItem;
      candidateProfileUrl: string;
    }) =>
      apiClient.post(
        "/applications/",
        {
          job_title: job.title,
          candidate_link: candidateProfileUrl,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      ),
  });

  useEffect(() => {
    const profile = profileQuery.data;
    const tokenOrId = profile?.candidate_id || profile?.share_token;
    if (!tokenOrId) return;

    try {
      const existing = JSON.parse(
        localStorage.getItem("registeredUser") || "{}"
      );
      localStorage.setItem(
        "registeredUser",
        JSON.stringify({
          ...existing,
          full_name: profile.full_name ?? existing.full_name,
          email: profile.email ?? existing.email,
          candidate_id: profile.candidate_id ?? existing.candidate_id,
          share_token: profile.share_token ?? existing.share_token,
        })
      );
    } catch {
      // Ignore storage write errors.
    }
  }, [profileQuery.data]);

  const filteredJobs = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLowerCase();
    const normalizedLocation = location.trim().toLowerCase();

    return jobs.filter((job) => {
      const searchableText = [
        job.title,
        job.company_name,
        job.description,
        ...job.skills_required,
      ]
        .join(" ")
        .toLowerCase();
      const matchesKeyword =
        !normalizedKeyword || searchableText.includes(normalizedKeyword);
      const matchesLocation =
        !normalizedLocation ||
        job.location.toLowerCase().includes(normalizedLocation);
      return matchesKeyword && matchesLocation;
    });
  }, [keyword, location]);

  const selectedJob =
    filteredJobs.find((job) => job.id === selectedJobId) ??
    filteredJobs[0] ??
    null;

  const appliedJobIds = useMemo(
    () => new Set(applications.map((item) => item.jobId)),
    [applications]
  );

  function handleSearch(values: { keyword: string; location: string }) {
    const params = new URLSearchParams();
    if (values.keyword.trim()) params.set("q", values.keyword.trim());
    if (values.location.trim()) params.set("location", values.location.trim());
    setSearchParams(params);
  }

  function toggleSavedJob(jobId: number) {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      navigate("/login", { state: { returnTo: "/jobs" } });
      return;
    }

    setSavedJobs((current) =>
      current.includes(jobId)
        ? current.filter((id) => id !== jobId)
        : [...current, jobId]
    );
  }

  async function handleApplyNow(job: JobItem) {
    const accessToken = localStorage.getItem("accessToken");
    if (!accessToken) {
      navigate("/login", { state: { returnTo: "/jobs" } });
      return;
    }

    if (appliedJobIds.has(job.id) || submittingJobId === job.id) {
      return;
    }

    setSubmittingJobId(job.id);
    setApplyFeedback("");

    const candidate = getCandidateInfoFromStorage();

    try {
      const profile = await queryClient.fetchQuery({
        queryKey: ["auth-profile", accessToken],
        queryFn: () => fetchCandidateProfile(accessToken),
        staleTime: 0,
      });
      if (profile.is_approved === false) {
        setApplyFeedback(
          "Your candidate profile is awaiting admin approval. You can apply after approval."
        );
        return;
      }
      if (profile.is_public === false) {
        setApplyFeedback(
          "Make your profile public before applying so employers can view your candidate link."
        );
        return;
      }

      const candidateIdentifier =
        profile.candidate_id || profile.share_token;
      if (typeof candidateIdentifier !== "string" || !candidateIdentifier) {
        setApplyFeedback(
          "Your public profile link is not available yet. Please complete your profile and try again."
        );
        return;
      }
      const candidateProfileUrl = getCandidateProfileUrl(candidateIdentifier);

      const response = await applyMutation.mutateAsync({
        token: accessToken,
        job,
        candidateProfileUrl,
      });
      queryClient.invalidateQueries({ queryKey: ["employer-applications"] });

      const record: EmployerApplicationRecord = {
        id: String(response?.data?.id ?? `${job.id}-${Date.now()}`),
        jobId: job.id,
        jobTitle: response?.data?.job_title ?? job.title,
        companyName: job.company_name,
        location: job.location,
        candidateName: candidate.candidateName,
        candidateEmail: candidate.candidateEmail,
        candidateProfileUrl:
          response?.data?.candidate_link ?? candidateProfileUrl,
        resumeUrl: candidate.resumeUrl,
        appliedAt: response?.data?.applied_at ?? new Date().toISOString(),
        status: "Submitted",
      };

      const updated = [record, ...readStoredApplications()];
      localStorage.setItem(APPLICATIONS_STORAGE_KEY, JSON.stringify(updated));
      setApplications(updated);
      setApplyFeedback(
        `Your application for ${job.title} has been submitted to ${job.company_name}.`
      );
    } catch {
      setApplyFeedback("Unable to submit your application. Please try again.");
    } finally {
      setSubmittingJobId(null);
    }
  }

  return (
    <div className="home-page jobs-home-page">
      <Navbar />
      <main className="jobs-page">
        <section className="jobs-search-section">
          <div>
            <p className="auth-eyebrow">Explore opportunities</p>
            <h1>Find your next job</h1>
          </div>
          <form className="jobs-search" onSubmit={handleSubmit(handleSearch)}>
            <div className="auth-field">
              <label htmlFor="job-search">What</label>
              <input
                id="job-search"
                {...register("keyword", {
                  onChange: (event) => setKeyword(event.target.value),
                })}
                placeholder="Job title or skill"
              />
            </div>
            <div className="auth-field">
              <label htmlFor="job-location">Where</label>
              <input
                id="job-location"
                {...register("location", {
                  onChange: (event) => setLocation(event.target.value),
                })}
                placeholder="City or remote"
              />
            </div>
            <AppButton type="submit">Search</AppButton>
          </form>
        </section>

        {applyFeedback && (
          <div
            className="profile-success"
            role="status"
            style={{ marginBottom: 18 }}
          >
            {applyFeedback}
          </div>
        )}

        <section className="jobs-results">
          <div className="jobs-results-heading">
            <h2>{filteredJobs.length} jobs found</h2>
            <span>
              {applications.length > 0 ? `${applications.length} applied` : ""}
              {applications.length > 0 && savedJobs.length > 0 ? " • " : ""}
              {savedJobs.length > 0 ? `${savedJobs.length} saved` : ""}
            </span>
          </div>

          {filteredJobs.length === 0 ? (
            <div className="jobs-empty">
              <h2>No jobs match your search</h2>
              <p>Try another title, skill or location.</p>
              <AppButton
                type="button"
                variant="secondary"
                onClick={() => {
                  setKeyword("");
                  setLocation("");
                  setSearchParams({});
                }}
              >
                Clear filters
              </AppButton>
            </div>
          ) : (
            <div className="jobs-master-detail">
              <div className="jobs-grid" aria-label="Job results">
                {filteredJobs.map((job) => {
                  const isSaved = savedJobs.includes(job.id);
                  const isSelected = selectedJob?.id === job.id;
                  const isApplied = appliedJobIds.has(job.id);
                  return (
                    <article
                      className={isSelected ? "job-card selected" : "job-card"}
                      key={job.id}
                      role="button"
                      tabIndex={0}
                      aria-pressed={isSelected}
                      onClick={() => setSelectedJobId(job.id)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          setSelectedJobId(job.id);
                        }
                      }}
                    >
                      <div className="job-card-top">
                        <div className="company-avatar" aria-hidden="true">
                          {job.company_name.slice(0, 2).toUpperCase()}
                        </div>
                        <button
                          className={isSaved ? "save-job saved" : "save-job"}
                          type="button"
                          aria-label={isSaved ? "Remove saved job" : "Save job"}
                          onClick={(event) => {
                            event.stopPropagation();
                            toggleSavedJob(job.id);
                          }}
                        >
                          {isSaved ? "Saved" : "Save"}
                        </button>
                      </div>

                      <div className="job-card-heading">
                        <h3>{job.title}</h3>
                        <p>{job.company_name}</p>
                      </div>

                      <div className="job-meta">
                        <span>{job.location}</span>
                        <span>
                          {jobTypeLabels[job.job_type] ?? job.job_type}
                        </span>
                        {isApplied && <span>Applied</span>}
                      </div>

                      <p className="job-description">{job.description}</p>

                      <div className="job-skills" aria-label="Required skills">
                        {job.skills_required.map((skill) => (
                          <span key={skill}>{skill}</span>
                        ))}
                      </div>

                      <div className="job-card-footer">
                        <strong>
                          {formatSalary(
                            job.salary_min,
                            job.salary_max,
                            job.salary
                          )}
                        </strong>
                        <span>{formatPostedDate(job.created_at)}</span>
                      </div>
                    </article>
                  );
                })}
              </div>

              {selectedJob && (
                <aside className="job-detail" aria-live="polite">
                  <div className="job-detail-header">
                    <div className="company-avatar" aria-hidden="true">
                      {selectedJob.company_name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h2>{selectedJob.title}</h2>
                      <p>{selectedJob.company_name}</p>
                    </div>
                  </div>

                  <div className="job-meta">
                    <span>{selectedJob.location}</span>
                    <span>
                      {jobTypeLabels[selectedJob.job_type] ??
                        selectedJob.job_type}
                    </span>
                    <span>
                      {selectedJob.openings ?? 1} opening
                      {(selectedJob.openings ?? 1) === 1 ? "" : "s"}
                    </span>
                  </div>

                  <div className="job-detail-actions">
                    <strong>
                      {formatSalary(
                        selectedJob.salary_min,
                        selectedJob.salary_max,
                        selectedJob.salary
                      )}
                    </strong>
                    <AppButton
                      type="button"
                      disabled={
                        appliedJobIds.has(selectedJob.id) ||
                        submittingJobId === selectedJob.id
                      }
                      onClick={() => handleApplyNow(selectedJob)}
                    >
                      {appliedJobIds.has(selectedJob.id)
                        ? "Sent to employer"
                        : submittingJobId === selectedJob.id
                        ? "Sending..."
                        : "Apply now"}
                    </AppButton>
                  </div>

                  <section className="job-detail-section">
                    <h3>Job description</h3>
                    <p>{selectedJob.description}</p>
                  </section>

                  <section className="job-detail-section">
                    <h3>Responsibilities</h3>
                    <ul>
                      {(selectedJob.responsibilities ?? []).map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </section>

                  <section className="job-detail-section">
                    <h3>Qualifications</h3>
                    <ul>
                      {(selectedJob.qualifications ?? []).map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </section>

                  <section className="job-detail-section">
                    <h3>Required skills</h3>
                    <div className="job-skills">
                      {selectedJob.skills_required.map((skill) => (
                        <span key={skill}>{skill}</span>
                      ))}
                    </div>
                  </section>

                  <div className="job-detail-footer">
                    <span>
                      Posted {formatPostedDate(selectedJob.created_at)}
                    </span>
                    <span>
                      Apply before {formatPostedDate(selectedJob.apply_deadline)}
                    </span>
                  </div>
                </aside>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}