import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import "../styles/Auth.css";
import CandidateResumeView, {
  type CandidateResumeViewData,
} from "./CandidateResumeView";
import { apiClient } from "../api/client";

interface PublicProfileResponse extends CandidateResumeViewData {
  is_public?: boolean;
  resume?: string | null;
  photo?: string | null;
  education_details?: CandidateResumeViewData["educations"];
}

export default function PublicCandidateProfilePage() {
  const { shareToken } = useParams<{ shareToken: string }>();
  const [profile, setProfile] = useState<CandidateResumeViewData | null>(null);
  const [isPublic, setIsPublic] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!shareToken) {
      setError("Invalid candidate profile link.");
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError("");

    apiClient
      .get<PublicProfileResponse>(`/candidate/${shareToken}/`)
      .then((response) => {
        if (cancelled) return;
        const data = response.data;
        const educations = Array.isArray(data.education_details)
          ? data.education_details
          : Array.isArray(data.educations)
          ? data.educations
          : [];

        setIsPublic(data.is_public ?? true);
        setProfile({
          ...data,
          resume_url: data.resume ?? data.resume_url ?? null,
          photo_url: data.photo ?? data.photo_url ?? null,
          educations,
        });
      })
      .catch((err) => {
        if (cancelled) return;
        if (axios.isAxiosError(err) && err.response?.status === 404) {
          setError("This candidate profile is private or could not be found.");
        } else {
          setError("Unable to load candidate profile right now.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [shareToken]);

  return (
    <div className="home-page">
      <main className="profile-page">
        {loading ? (
          <section className="profile-card">
            <p className="candidate-profile-loading">
              Loading candidate profile...
            </p>
          </section>
        ) : error || !profile ? (
          <section className="profile-card">
            <p className="auth-error" role="alert">
              {error || "Candidate profile not found."}
            </p>
          </section>
        ) : (
          <div style={{ width: "100%", maxWidth: "820px", margin: "0 auto" }}>
            <CandidateResumeView profile={profile} isPublic={isPublic} />
          </div>
        )}
      </main>
    </div>
  );
}
