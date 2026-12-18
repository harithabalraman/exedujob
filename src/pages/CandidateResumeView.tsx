import { useState } from "react";
import { Link } from "react-router-dom";
import { resolveAssetUrl } from "../api/client";

export interface ResumeEducationItem {
  degree: string;
  field_of_study: string;
  institution: string;
  graduation_year: string | number | null;
  grade: string;
}

export interface CandidateResumeViewData {
  candidate_id?: string;
  full_name: string;
  email: string;
  phone_number?: string;
  father_name?: string;
  mother_name?: string;
  date_of_birth?: string | null;
  gender?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  company?: string;
  job_title?: string;
  experience_years?: string | number | null;
  experience_summary?: string;
  linkedin_url?: string | null;
  github_url?: string | null;
  resume_url?: string | null;
  resume_uploaded_at?: string | null;
  photo_url?: string | null;
  educations: ResumeEducationItem[];
}

interface CandidateResumeViewProps {
  profile: CandidateResumeViewData;
  isOwner?: boolean;
  isPublic?: boolean;
  togglingVisibility?: boolean;
  shareUrl?: string;
  onToggleVisibility?: (nextPublic: boolean) => void;
  onEdit?: () => void;
  onChangePhotoClick?: () => void;
}

function formatGender(value?: string): string {
  if (!value) return "Not provided";
  const map: Record<string, string> = {
    female: "Female",
    male: "Male",
    prefer_not_to_say: "Prefer not to say",
  };
  return map[value] || value;
}

function formatDisplayDate(value?: string | null): string {
  if (!value) return "";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function getFileNameFromUrl(url?: string | null): string {
  if (!url) return "Candidate_CV.pdf";
  try {
    const cleanPath = url.split("?")[0];
    const segment = cleanPath.substring(cleanPath.lastIndexOf("/") + 1);
    return decodeURIComponent(segment) || "Candidate_CV.pdf";
  } catch {
    return "Candidate_CV.pdf";
  }
}

function normalizeExternalUrl(rawUrl?: string | null): string {
  const trimmed = rawUrl?.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export default function CandidateResumeView({
  profile,
  isOwner = false,
  isPublic = true,
  togglingVisibility = false,
  shareUrl = "",
  onToggleVisibility,
  onEdit,
  onChangePhotoClick,
}: CandidateResumeViewProps) {
  const [visibilityMenuOpen, setVisibilityMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const initials = (profile.full_name || "C")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  const locationLine = [profile.city, profile.state, profile.country]
    .filter(Boolean)
    .join(", ");

  const fullAddress = [
    profile.address,
    profile.city,
    profile.state,
    profile.country,
  ]
    .filter(Boolean)
    .join(", ");

  const contactLine = [profile.phone_number, profile.email]
    .filter(Boolean)
    .join("  •  ");

  const resumeFileName = getFileNameFromUrl(profile.resume_url);
  const linkedinHref = normalizeExternalUrl(profile.linkedin_url);
  const githubHref = normalizeExternalUrl(profile.github_url);

  async function handleCopyShareLink() {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt("Copy this profile link:", shareUrl);
    }
  }

  const sharePath =
    shareUrl && shareUrl.startsWith(window.location.origin)
      ? shareUrl.slice(window.location.origin.length) || "/"
      : shareUrl;

  return (
    <div className="cv-review-shell">
      {/* Top Centered Identity Header */}
      <header className="cv-review-header">
        <div className="cv-avatar-wrapper">
          <div className="cv-avatar-ring">
            {profile.photo_url ? (
              <img
                src={resolveAssetUrl(profile.photo_url)}
                alt={profile.full_name || "Candidate"}
                className="cv-avatar-img"
              />
            ) : (
              <div className="cv-avatar-initials">{initials}</div>
            )}
          </div>
          {isOwner && onChangePhotoClick && (
            <button
              type="button"
              className="cv-camera-badge"
              onClick={onChangePhotoClick}
              title="Update profile photo"
              aria-label="Update profile photo"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                <path d="M9 3L7.17 5H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2h-3.17L15 3H9zm3 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.65 0-3 1.35-3 3s1.35 3 3 3 3-1.35 3-3-1.35-3-3-3z" />
              </svg>
            </button>
          )}
        </div>

        <div className="cv-header-main">
          <div className="cv-name-row">
            <h1 id="profile-title">{profile.full_name || "Candidate Name"}</h1>
            {isOwner && profile.candidate_id && (
              <span className="cv-candidate-id-badge">{profile.candidate_id}</span>
            )}
            {isOwner && onEdit && (
              <button
                type="button"
                className="cv-edit-pencil"
                onClick={onEdit}
                title="Edit profile"
                aria-label="Edit profile"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1.003 1.003 0 0 0 0-1.42l-2.34-2.34a1.003 1.003 0 0 0-1.42 0l-1.83 1.83 3.75 3.75 1.84-1.82z" />
                </svg>
              </button>
            )}
          </div>

          {locationLine && <p className="cv-location-line">{locationLine}</p>}
          {contactLine && <p className="cv-contact-line">{contactLine}</p>}

          {(linkedinHref || githubHref) && (
            <div className="cv-social-links" aria-label="Social links">
              {linkedinHref && (
                <a
                  href={linkedinHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cv-social-icon-btn"
                  title="LinkedIn profile"
                  aria-label="LinkedIn profile"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19ZM8.34 17.34V10.67H6.12V17.34H8.34ZM7.23 9.75A1.29 1.29 0 1 0 7.23 7.17A1.29 1.29 0 0 0 7.23 9.75ZM17.88 17.34V13.68C17.88 11.72 16.83 10.52 15.14 10.52C13.94 10.52 13.31 11.18 12.99 11.66V10.67H10.85C10.88 11.27 10.85 17.34 10.85 17.34H12.99V13.62C12.99 13.42 13.01 13.22 13.06 13.08C13.21 12.71 13.55 12.33 14.12 12.33C14.86 12.33 15.66 12.89 15.66 13.86V17.34H17.88Z" />
                  </svg>
                </a>
              )}
              {githubHref && (
                <a
                  href={githubHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cv-social-icon-btn"
                  title="GitHub profile"
                  aria-label="GitHub profile"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 2C6.475 2 2 6.475 2 12C2 16.425 4.8625 20.1625 8.8375 21.4875C9.3375 21.575 9.525 21.275 9.525 21.0125C9.525 20.775 9.5125 19.9875 9.5125 19.15C7 19.6125 6.35 18.5375 6.15 17.975C6.0375 17.6875 5.55 16.8 5.125 16.5625C4.775 16.375 4.275 15.9125 5.1125 15.9C5.9 15.8875 6.4625 16.625 6.65 16.925C7.55 18.4375 8.9875 18.0125 9.5625 17.75C9.65 17.1 9.9125 16.6625 10.2 16.4125C7.975 16.1625 5.65 15.3 5.65 11.475C5.65 10.3875 6.0375 9.4875 6.675 8.7875C6.575 8.5375 6.225 7.5125 6.775 6.1375C6.775 6.1375 7.6125 5.875 9.525 7.1625C10.325 6.9375 11.175 6.825 12.025 6.825C12.875 6.825 13.725 6.9375 14.525 7.1625C16.4375 5.8625 17.275 6.1375 17.275 6.1375C17.825 7.5125 17.475 8.5375 17.375 8.7875C18.0125 9.4875 18.4 10.375 18.4 11.475C18.4 15.3125 16.0625 16.1625 13.8375 16.4125C14.2 16.725 14.5125 17.325 14.5125 18.2625C14.5125 19.6 14.5 20.675 14.5 21.0125C14.5 21.275 14.6875 21.5875 15.1875 21.4875C19.1375 20.1625 22 16.4125 22 12C22 6.475 17.525 2 12 2Z" />
                  </svg>
                </a>
              )}
            </div>
          )}

          {/* Visibility Pill (Owner Only) */}
          {isOwner && (
            <div className="cv-action-pills">
              <div className="cv-visibility-dropdown">
                <button
                  type="button"
                  className={
                    isPublic
                      ? "cv-visibility-pill public"
                      : "cv-visibility-pill private"
                  }
                  disabled={togglingVisibility}
                  onClick={() => setVisibilityMenuOpen((open) => !open)}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" />
                  </svg>
                  <span>{isPublic ? "Public" : "Private"}</span>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z" />
                  </svg>
                </button>

                {visibilityMenuOpen && (
                  <div className="cv-dropdown-menu">
                    <button
                      type="button"
                      onClick={() => {
                        setVisibilityMenuOpen(false);
                        onToggleVisibility?.(true);
                      }}
                    >
                      <strong>Public</strong>
                      <small>Anyone with your profile link can view this CV</small>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setVisibilityMenuOpen(false);
                        onToggleVisibility?.(false);
                      }}
                    >
                      <strong>Private</strong>
                      <small>Restrict public access to your profile link</small>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {shareUrl && (
            <div className="cv-share-link-bar">
              {sharePath.startsWith("/") ? (
                <Link to={sharePath} className="cv-share-url">
                  {shareUrl}
                </Link>
              ) : (
                <a
                  href={shareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cv-share-url"
                >
                  {shareUrl}
                </a>
              )}
              <button type="button" onClick={handleCopyShareLink}>
                {copied ? "Copied" : "Copy link"}
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="cv-tab-content">
        <section className="cv-detail-card">
          <div className="cv-detail-card-head">
            <div>
              <h2>Resume</h2>
              <p className="cv-detail-sub">
                {profile.resume_url
                  ? `${resumeFileName}${
                      profile.resume_uploaded_at
                        ? ` • Uploaded ${formatDisplayDate(profile.resume_uploaded_at)}`
                        : ""
                    }`
                  : "No resume file uploaded yet"}
              </p>
            </div>
            {profile.resume_url && (
              <div className="cv-tag-group">
                <a
                  href={resolveAssetUrl(profile.resume_url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cv-link-btn"
                >
                  View Resume
                </a>
                <a
                  href={resolveAssetUrl(profile.resume_url)}
                  download={resumeFileName}
                  className="cv-link-btn"
                >
                  Download Resume
                </a>
              </div>
            )}
          </div>
        </section>

        {/* Candidate Summary & Contact Details */}
        <section className="cv-detail-card">
          <div className="cv-detail-card-head">
            <h2>Candidate details</h2>
            {isOwner && onEdit && (
              <button type="button" className="cv-link-btn" onClick={onEdit}>
                Edit
              </button>
            )}
          </div>
          <div className="cv-pref-grid">
            {isOwner && profile.candidate_id && (
              <div className="cv-pref-item">
                <span>Candidate ID</span>
                <strong>{profile.candidate_id}</strong>
              </div>
            )}
            <div className="cv-pref-item">
              <span>Full Name</span>
              <strong>{profile.full_name || "Not provided"}</strong>
            </div>
            <div className="cv-pref-item">
              <span>Email</span>
              <strong>{profile.email || "Not provided"}</strong>
            </div>
            <div className="cv-pref-item">
              <span>Phone Number</span>
              <strong>{profile.phone_number || "Not provided"}</strong>
            </div>
            <div className="cv-pref-item">
              <span>Location</span>
              <strong>{locationLine || "Not provided"}</strong>
            </div>
            <div className="cv-pref-item">
              <span>Father&apos;s Name</span>
              <strong>{profile.father_name || "Not provided"}</strong>
            </div>
            <div className="cv-pref-item">
              <span>Mother&apos;s Name</span>
              <strong>{profile.mother_name || "Not provided"}</strong>
            </div>
            <div className="cv-pref-item">
              <span>Date of Birth</span>
              <strong>
                {profile.date_of_birth
                  ? formatDisplayDate(profile.date_of_birth)
                  : "Not provided"}
              </strong>
            </div>
            <div className="cv-pref-item">
              <span>Gender</span>
              <strong>{formatGender(profile.gender)}</strong>
            </div>
            <div className="cv-pref-item full">
              <span>Address</span>
              <strong>{fullAddress || "Not provided"}</strong>
            </div>
          </div>
        </section>

        {/* Work Experience Section */}
        <section className="cv-detail-card">
          <div className="cv-detail-card-head">
            <h2>Work experience</h2>
            {isOwner && onEdit && (
              <button type="button" className="cv-link-btn" onClick={onEdit}>
                Edit
              </button>
            )}
          </div>
          <div className="cv-detail-item">
            <div className="cv-detail-row">
              <div>
                <h3>{profile.job_title || "Role not specified"}</h3>
                <p className="cv-detail-sub">
                  {profile.company || "Company not specified"}
                </p>
              </div>
              {profile.experience_years !== undefined &&
                profile.experience_years !== null &&
                profile.experience_years !== "" && (
                  <span className="cv-tag">
                    {profile.experience_years}{" "}
                    {Number(profile.experience_years) === 1 ? "year" : "years"}
                  </span>
                )}
            </div>
            {profile.experience_summary && (
              <p className="cv-detail-body">{profile.experience_summary}</p>
            )}
          </div>
        </section>

        {/* Education Section */}
        <section className="cv-detail-card">
          <div className="cv-detail-card-head">
            <h2>Education</h2>
            {isOwner && onEdit && (
              <button type="button" className="cv-link-btn" onClick={onEdit}>
                Edit
              </button>
            )}
          </div>
          <div className="cv-detail-stack">
            {profile.educations.length > 0 ? (
              profile.educations.map((edu, idx) => (
                <div className="cv-detail-item" key={idx}>
                  <div className="cv-detail-row">
                    <div>
                      <h3>
                        {edu.degree || "Degree not specified"}
                        {edu.field_of_study ? ` — ${edu.field_of_study}` : ""}
                      </h3>
                      <p className="cv-detail-sub">
                        {edu.institution || "Institution not specified"}
                      </p>
                    </div>
                    <div className="cv-tag-group">
                      {edu.graduation_year && (
                        <span className="cv-tag">{edu.graduation_year}</span>
                      )}
                      {edu.grade && (
                        <span className="cv-tag accent">{edu.grade}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="cv-detail-sub">No education details added.</p>
            )}
          </div>
        </section>
      </div>

      {/* Bottom Edit Button (Owner Only) */}
      {isOwner && onEdit && (
        <div className="cv-bottom-actions">
          <button type="button" className="cv-primary-edit-btn" onClick={onEdit}>
            Edit Profile
          </button>
        </div>
      )}
    </div>
  );
}