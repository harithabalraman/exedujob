import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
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
  const {
    data: publicProfile,
    isPending,
    error,
  } = useQuery({
    queryKey: ["public-candidate-profile", shareToken],
    enabled: Boolean(shareToken),
    queryFn: async () => {
      const { data } = await apiClient.get<PublicProfileResponse>(
        `/candidate/${shareToken}/`,
      );
      const educations = Array.isArray(data.education_details)
        ? data.education_details
        : Array.isArray(data.educations)
          ? data.educations
          : [];

      return {
        isPublic: data.is_public ?? true,
        profile: {
          ...data,
          resume_url: data.resume ?? data.resume_url ?? null,
          photo_url: data.photo ?? data.photo_url ?? null,
          educations,
        } satisfies CandidateResumeViewData,
      };
    },
  });

  const errorMessage = !shareToken
    ? "Invalid candidate profile link."
    : error && axios.isAxiosError(error) && error.response?.status === 404
      ? "This candidate profile is private or could not be found."
      : error
        ? "Unable to load candidate profile right now."
        : "";

  return (
    <div className="home-page">
      <main className="profile-page">
        {!shareToken ? (
          <section className="profile-card">
            <p className="auth-error" role="alert">
              {errorMessage}
            </p>
          </section>
        ) : isPending ? (
          <section className="profile-card">
            <p className="candidate-profile-loading">
              Loading candidate profile...
            </p>
          </section>
        ) : error || !publicProfile ? (
          <section className="profile-card">
            <p className="auth-error" role="alert">
              {errorMessage || "Candidate profile not found."}
            </p>
          </section>
        ) : (
          <div style={{ width: "100%", maxWidth: "820px", margin: "0 auto" }}>
            <CandidateResumeView
              profile={publicProfile.profile}
              isPublic={publicProfile.isPublic}
            />
          </div>
        )}
      </main>
    </div>
  );
}
