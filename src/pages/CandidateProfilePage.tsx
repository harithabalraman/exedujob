import { useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import { useForm } from "react-hook-form";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/Auth.css";
import AppButton from "../components/AppButton";
import Navbar from "../components/Navbar";
import CandidateResumeView from "./CandidateResumeView";
import { apiClient, resolveAssetUrl } from "../api/client";
import { getCandidateProfileUrl } from "../utils/candidateProfileUrl";

const steps = ["Personal", "Education", "Experience", "Resume"];

interface EducationEntry {
  degree: string;
  field_of_study: string;
  institution: string;
  graduation_year: string;
  grade: string;
}

const emptyEducation: EducationEntry = {
  degree: "",
  field_of_study: "",
  institution: "",
  graduation_year: "",
  grade: "",
};

const initialData = {
  full_name: "",
  father_name: "",
  mother_name: "",
  date_of_birth: "",
  gender: "",
  address: "",
  city: "",
  state: "",
  country: "",
  company: "",
  job_title: "",
  experience_years: "",
  experience_summary: "",
  linkedin_url: "",
  github_url: "",
};

function getStoredUser(): {
  full_name?: string;
  email?: string;
  phone_number?: string;
} {
  try {
    const raw = localStorage.getItem("registeredUser");
    if (!raw) return {};
    return JSON.parse(raw) as {
      full_name?: string;
      email?: string;
      phone_number?: string;
    };
  } catch {
    return {};
  }
}

function getStoredEducationDraft(): EducationEntry[] {
  try {
    const parsed = JSON.parse(
      localStorage.getItem("candidateProfileDraft") || "null"
    ) as { educations?: EducationEntry[] } | null;
    return Array.isArray(parsed?.educations) && parsed.educations.length > 0
      ? parsed.educations
      : [{ ...emptyEducation }];
  } catch {
    return [{ ...emptyEducation }];
  }
}

function extractApiErrorMessage(err: unknown): string {
  if (!axios.isAxiosError(err)) {
    return "Could not save your profile.";
  }

  const responseData = err.response?.data as
    | Record<string, unknown>
    | string
    | undefined;

  if (typeof responseData === "string" && responseData.trim()) {
    return responseData.startsWith("<!DOCTYPE") ||
      responseData.startsWith("<html")
      ? `Server error (${err.response?.status ?? 500}). Check Django terminal logs.`
      : responseData;
  }

  if (responseData && typeof responseData === "object") {
    if (typeof responseData.detail === "string") {
      return responseData.detail;
    }

    const messages = Object.entries(responseData).map(([field, msg]) => {
      const text = Array.isArray(msg)
        ? msg
            .map((item) =>
              typeof item === "object" && item !== null
                ? JSON.stringify(item)
                : String(item)
            )
            .join(", ")
        : typeof msg === "object" && msg !== null
        ? JSON.stringify(msg)
        : String(msg);
      return `${field}: ${text}`;
    });

    if (messages.length > 0) {
      return messages.join(" | ");
    }
  }

  return err.message || "Could not save your profile.";
}

export default function CandidateProfilePage() {
  const navigate = useNavigate();
  const storedUser = getStoredUser();
  const token = localStorage.getItem("accessToken");
  const profileQuery = useQuery({
    queryKey: ["auth-profile", token],
    enabled: Boolean(token && token !== "undefined" && token !== "null"),
    queryFn: async () => {
      const { data } = await apiClient.get("/auth/profile/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      return data;
    },
  });

  const [step, setStep] = useState(0);
  const [isEditing, setIsEditing] = useState(true);
  const initialLoading = profileQuery.isPending && profileQuery.isFetching;
  const [approvalPopupOpen, setApprovalPopupOpen] = useState(false);
  const [approvalDialogTitle, setApprovalDialogTitle] = useState(
    "Admin approval required"
  );
  const [approvalMessage, setApprovalMessage] = useState("");
  const [email, setEmail] = useState(storedUser.email ?? "");
  const [phoneNumber, setPhoneNumber] = useState(storedUser.phone_number ?? "");
  const [candidateId, setCandidateId] = useState("");
  const [shareToken, setShareToken] = useState("");
  const [isPublic, setIsPublic] = useState(true);

  const [data, setData] = useState(() => ({
    ...initialData,
    full_name: storedUser.full_name ?? "",
  }));
  const {
    register,
    handleSubmit: handleRHFSubmit,
    reset,
  } = useForm<typeof initialData>({
    defaultValues: {
      ...initialData,
      full_name: storedUser.full_name ?? "",
    },
  });
  const [educations, setEducations] = useState<EducationEntry[]>(
    getStoredEducationDraft
  );
  const [resume, setResume] = useState<File | null>(null);
  const [existingResumeUrl, setExistingResumeUrl] = useState<string | null>(
    null
  );
  const [resumeUploadedAt, setResumeUploadedAt] = useState<string | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const queryClient = useQueryClient();
  const profileMutation = useMutation({
    mutationFn: async ({ token, formData }: { token: string; formData: FormData }) =>
      apiClient.patch("/auth/profile/", formData, {
        headers: { Authorization: `Bearer ${token}` },
      }),
  });
  const visibilityMutation = useMutation({
    mutationFn: async ({ token, isPublic }: { token: string; isPublic: boolean }) =>
      apiClient.patch(
        "/auth/profile/",
        { is_public: isPublic },
        { headers: { Authorization: `Bearer ${token}` } }
      ),
  });

  // Hydrate form and display state from the cached server profile.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const savedDraft = localStorage.getItem("candidateProfileDraft");
    if (savedDraft) {
      try {
        const parsed = JSON.parse(savedDraft);
        if (parsed.data) {
          reset({ ...initialData, ...parsed.data });
        } else {
          reset({ ...initialData, ...parsed });
        }
      } catch {
        // Ignore malformed draft
      }
    }
  }, [reset]);

  useEffect(() => {
    if (!profileQuery.data) return;
    const response = { data: profileQuery.data };
        const fetchedData = Object.fromEntries(
          Object.keys(initialData).map((key) => [
            key,
            response.data[key] !== null && response.data[key] !== undefined
              ? String(response.data[key])
              : "",
          ])
        ) as typeof initialData;

        setData((current) => ({
          ...current,
          ...Object.fromEntries(
            Object.entries(fetchedData).map(([key, value]) => [
              key,
              value || current[key as keyof typeof initialData] || "",
            ])
          ),
        }));
        reset(fetchedData);

        if (typeof response.data?.email === "string" && response.data.email) {
          setEmail(response.data.email);
        }
        if (
          typeof response.data?.phone_number === "string" &&
          response.data.phone_number
        ) {
          setPhoneNumber(response.data.phone_number);
        }
        if (typeof response.data?.candidate_id === "string") {
          setCandidateId(response.data.candidate_id);
        }
        if (typeof response.data?.share_token === "string") {
          setShareToken(response.data.share_token);
        }
        if (typeof response.data?.is_public === "boolean") {
          setIsPublic(response.data.is_public);
        }
        const approvalStatus = response.data?.approval_status;
        if (
          response.data?.role === "candidate" &&
          typeof approvalStatus === "string"
        ) {
          const approvalStatusKey = `candidateApprovalStatus:${
            response.data?.candidate_id || response.data?.email || storedUser.email || "current"
          }`;
          const previousApprovalStatus = localStorage.getItem(
            approvalStatusKey
          );
          if (approvalStatus === "rejected") {
            setApprovalDialogTitle("Candidate request rejected");
            setApprovalMessage(
              response.data.approval_message ||
                "Your candidate profile request was rejected. Please update your details and submit them again for review."
            );
            setApprovalPopupOpen(true);
          } else if (
            approvalStatus === "approved" &&
            (previousApprovalStatus === "requested" ||
              previousApprovalStatus === "rejected")
          ) {
            setApprovalDialogTitle("Candidate request approved");
            setApprovalMessage(
              "Your candidate profile request has been approved. You can now view your profile."
            );
            setApprovalPopupOpen(true);
          }
          localStorage.setItem(approvalStatusKey, approvalStatus);
        }

        const rawEduList = Array.isArray(response.data?.education_details)
          ? response.data.education_details
          : Array.isArray(response.data?.educations)
          ? response.data.educations
          : null;

        if (rawEduList && rawEduList.length > 0) {
          setEducations(
            rawEduList.map((item: Partial<EducationEntry>) => ({
              degree: item.degree ?? "",
              field_of_study: item.field_of_study ?? "",
              institution: item.institution ?? "",
              graduation_year: item.graduation_year
                ? String(item.graduation_year)
                : "",
              grade: item.grade ?? "",
            }))
          );
        } else if (
          response.data?.degree ||
          response.data?.institution ||
          response.data?.field_of_study ||
          response.data?.graduation_year
        ) {
          setEducations([
            {
              degree: response.data.degree ?? "",
              field_of_study: response.data.field_of_study ?? "",
              institution: response.data.institution ?? "",
              graduation_year: response.data.graduation_year
                ? String(response.data.graduation_year)
                : "",
              grade: response.data.grade ?? "",
            },
          ]);
        }

        if (typeof response.data?.resume === "string" && response.data.resume) {
          setExistingResumeUrl(response.data.resume);
        }
        if (typeof response.data?.resume_uploaded_at === "string") {
          setResumeUploadedAt(response.data.resume_uploaded_at);
        }
        if (typeof response.data?.photo === "string" && response.data.photo) {
          setPhotoPreviewUrl((current) => current ?? response.data.photo);
        }

        const hasSavedProfile = Boolean(
          fetchedData.father_name ||
            fetchedData.date_of_birth ||
            fetchedData.city ||
            (rawEduList && rawEduList.length > 0) ||
            response.data?.resume
        );

        if (hasSavedProfile) {
          localStorage.removeItem("candidateProfileDraft");
          if (
            response.data?.role !== "candidate" ||
            response.data?.is_approved !== false
          ) {
            setIsEditing(false);
          }
        }
  }, [profileQuery.data, reset, storedUser.email]);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (axios.isAxiosError(profileQuery.error) && profileQuery.error.response?.status === 401) {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("registeredUser");
      window.dispatchEvent(new Event("auth-change"));
      navigate("/login", { replace: true });
    }
  }, [navigate, profileQuery.error]);

  useEffect(() => {
    if (!isEditing) return;
    localStorage.setItem(
      "candidateProfileDraft",
      JSON.stringify({ data, educations })
    );
  }, [data, educations, isEditing]);

  function updateEducationField(
    index: number,
    field: keyof EducationEntry,
    value: string
  ) {
    setError("");
    setEducations((current) =>
      current.map((entry, idx) =>
        idx === index ? { ...entry, [field]: value } : entry
      )
    );
  }

  function addEducation() {
    setError("");
    setEducations((current) => [...current, { ...emptyEducation }]);
  }

  function removeEducation(index: number) {
    setError("");
    setEducations((current) =>
      current.length > 1 ? current.filter((_, idx) => idx !== index) : current
    );
  }

  function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    setError("");
    const selectedFile = event.target.files?.[0] ?? null;
    setPhoto(selectedFile);
    if (selectedFile) {
      setPhotoPreviewUrl(URL.createObjectURL(selectedFile));
    }
  }

  function handleStartEdit() {
    setError("");
    setSuccess("");
    setStep(0);
    setIsEditing(true);
  }

  async function handleToggleVisibility(nextPublic: boolean) {
    const token = localStorage.getItem("accessToken");
    if (!token) return;

    try {
      const response = await visibilityMutation.mutateAsync({
        token,
        isPublic: nextPublic,
      });
      queryClient.invalidateQueries({ queryKey: ["auth-profile"] });
      setIsPublic(
        typeof response.data?.is_public === "boolean"
          ? response.data.is_public
          : nextPublic
      );
    } catch {
      setError("Could not update profile visibility.");
    }
  }

  function validateCurrentStep(): string | null {
    if (step === 0) {
      const requiredPersonal: Array<[keyof typeof initialData, string]> = [
        ["full_name", "Candidate full name"],
        ["father_name", "Father's name"],
        ["mother_name", "Mother's name"],
        ["date_of_birth", "Date of birth"],
        ["gender", "Gender"],
        ["address", "Address"],
        ["city", "City"],
        ["state", "State"],
        ["country", "Country"],
      ];

      for (const [field, label] of requiredPersonal) {
        if (!data[field].trim()) {
          return `${label} is required before continuing.`;
        }
      }
    }

    if (step === 1) {
      for (let i = 0; i < educations.length; i++) {
        const edu = educations[i];
        const prefix =
          educations.length > 1 ? `Qualification ${i + 1}: ` : "";

        if (!edu.degree.trim()) {
          return `${prefix}Degree / Qualification is required.`;
        }
        if (!edu.field_of_study.trim()) {
          return `${prefix}Field of study is required.`;
        }
        if (!edu.institution.trim()) {
          return `${prefix}Institution / Board is required.`;
        }
        if (!edu.graduation_year.trim()) {
          return `${prefix}Graduation year is required.`;
        }
        if (!edu.grade.trim()) {
          return `${prefix}CGPA / Percentage is required.`;
        }
      }
    }

    if (step === 2) {
      // company is optional
      const requiredExperience: Array<[keyof typeof initialData, string]> = [
        ["job_title", "Most recent job title"],
        ["experience_years", "Years of experience"],
        ["experience_summary", "Experience summary"],
      ];

      for (const [field, label] of requiredExperience) {
        if (!data[field].trim()) {
          return `${label} is required before continuing.`;
        }
      }
    }

    if (step === 3) {
      if (!resume && !existingResumeUrl) {
        return "Please upload your resume before saving your profile.";
      }
      if (!photo && !photoPreviewUrl) {
        return "Please upload a profile photo before saving your profile.";
      }
    }

    return null;
  }

  async function handleSubmit(values: typeof initialData) {
    setError("");
    setSuccess("");

    const validationError = validateCurrentStep();
    if (validationError) {
      setError(validationError);
      return;
    }

    if (step < steps.length - 1) {
      setStep((current) => current + 1);
      return;
    }

    const token = localStorage.getItem("accessToken");
    if (!token || token === "undefined" || token === "null") {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("registeredUser");
      window.dispatchEvent(new Event("auth-change"));
      setError("Your session has expired. Please sign in again.");
      navigate("/login");
      return;
    }

    const formattedEducations = educations.map((item) => ({
      degree: item.degree.trim(),
      field_of_study: item.field_of_study.trim(),
      institution: item.institution.trim(),
      graduation_year: item.graduation_year.trim()
        ? Number(item.graduation_year.trim())
        : null,
      grade: item.grade.trim(),
    }));

    const primaryEducation = formattedEducations[0] ?? emptyEducation;

    const formData = new FormData();
    Object.entries(values).forEach(([key, value]) => {
      if (value !== "") formData.append(key, value.trim());
    });

    if (primaryEducation.degree) {
      formData.append("degree", primaryEducation.degree);
    }
    if (primaryEducation.field_of_study) {
      formData.append("field_of_study", primaryEducation.field_of_study);
    }
    if (primaryEducation.institution) {
      formData.append("institution", primaryEducation.institution);
    }
    if (primaryEducation.graduation_year) {
      formData.append(
        "graduation_year",
        String(primaryEducation.graduation_year)
      );
    }

    formData.append("education_details", JSON.stringify(formattedEducations));
    formData.append("educations", JSON.stringify(formattedEducations));

    if (resume) formData.append("resume", resume);
    if (photo) formData.append("photo", photo);

    try {
      const response = await profileMutation.mutateAsync({ token, formData });
      queryClient.invalidateQueries({ queryKey: ["auth-profile"] });

      if (typeof response.data?.resume === "string" && response.data.resume) {
        setExistingResumeUrl(response.data.resume);
      }
      if (typeof response.data?.resume_uploaded_at === "string") {
        setResumeUploadedAt(response.data.resume_uploaded_at);
      }
      if (typeof response.data?.photo === "string" && response.data.photo) {
        setPhotoPreviewUrl(response.data.photo);
      }
      if (typeof response.data?.candidate_id === "string") {
        setCandidateId(response.data.candidate_id);
      }
      if (typeof response.data?.share_token === "string") {
        setShareToken(response.data.share_token);
      }
      if (typeof response.data?.is_public === "boolean") {
        setIsPublic(response.data.is_public);
      }

      localStorage.removeItem("candidateProfileDraft");
      if (response.data?.approval_status === "requested") {
        const approvalStatusKey = `candidateApprovalStatus:${
          response.data?.candidate_id || candidateId || response.data?.email || email || "current"
        }`;
        localStorage.setItem(approvalStatusKey, "requested");
        setApprovalDialogTitle("Admin approval required");
        setApprovalMessage(
          response.data.approval_message || response.data.detail
        );
        setApprovalPopupOpen(true);
        return;
      }

      setSuccess("Your candidate profile was saved successfully.");
      setIsEditing(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("registeredUser");
        window.dispatchEvent(new Event("auth-change"));
        setError(
          "Your session expired. Please sign in again — your draft is saved."
        );
        navigate("/login");
        return;
      }

      if (
        axios.isAxiosError(err) &&
        err.response?.status === 403 &&
        err.response.data?.approval_status === "requested"
      ) {
        const approvalStatusKey = `candidateApprovalStatus:${
          candidateId || email || storedUser.email || "current"
        }`;
        localStorage.setItem(approvalStatusKey, "requested");
        setApprovalDialogTitle("Admin approval required");
        setApprovalMessage(
          typeof err.response.data.detail === "string"
            ? err.response.data.detail
            : "Your candidate profile needs admin approval. Please contact the admin."
        );
        setApprovalPopupOpen(true);
        return;
      }

      setError(extractApiErrorMessage(err));
    }
  }

  return (
    <div className="home-page">
      <Navbar />
      <main className="profile-page">
        {initialLoading ? (
          <section className="profile-card">
            <p className="candidate-profile-loading">Loading your profile...</p>
          </section>
        ) : !isEditing ? (
          <div style={{ width: "100%", maxWidth: "820px", margin: "0 auto" }}>
            <CandidateResumeView
              isOwner
              isPublic={isPublic}
              togglingVisibility={visibilityMutation.isPending}
              shareUrl={
                isPublic && (candidateId || shareToken)
                  ? getCandidateProfileUrl(candidateId || shareToken)
                  : ""
              }
              onToggleVisibility={handleToggleVisibility}
              onEdit={handleStartEdit}
              onChangePhotoClick={() => {
                setStep(3);
                setIsEditing(true);
              }}
              profile={{
                candidate_id: candidateId,
                full_name: data.full_name,
                email,
                phone_number: phoneNumber,
                father_name: data.father_name,
                mother_name: data.mother_name,
                date_of_birth: data.date_of_birth,
                gender: data.gender,
                address: data.address,
                city: data.city,
                state: data.state,
                country: data.country,
                company: data.company,
                job_title: data.job_title,
                experience_years: data.experience_years,
                experience_summary: data.experience_summary,
                linkedin_url: data.linkedin_url,
                github_url: data.github_url,
                resume_url: existingResumeUrl,
                resume_uploaded_at: resumeUploadedAt,
                photo_url: photoPreviewUrl,
                educations,
              }}
            />
          </div>
        ) : (
          <section className="profile-card" aria-labelledby="profile-title">
            <div
              className="profile-heading"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "12px",
              }}
            >
              <div>
                <p className="auth-eyebrow">Candidate profile</p>
                <h1 id="profile-title">Tell us about yourself</h1>
                <p>Complete each step to proceed.</p>
              </div>

              {photoPreviewUrl && (
                <img
                  src={resolveAssetUrl(photoPreviewUrl)}
                  alt="Candidate profile preview"
                  style={{
                    width: "44px",
                    height: "44px",
                    borderRadius: "50%",
                    objectFit: "cover",
                    flexShrink: 0,
                    border: "1px solid rgba(255, 255, 255, 0.2)",
                  }}
                />
              )}
            </div>

            <div
              className="profile-progress"
              aria-label={`Step ${step + 1} of ${steps.length}`}
            >
              {steps.map((label, index) => (
                <div
                  className={
                    index <= step ? "progress-step active" : "progress-step"
                  }
                  key={label}
                >
                  <span>{index + 1}</span>
                  <small>{label}</small>
                </div>
              ))}
            </div>

            <form className="profile-form" onSubmit={handleRHFSubmit(handleSubmit)}>
              {profileQuery.isError &&
                !(
                  axios.isAxiosError(profileQuery.error) &&
                  profileQuery.error.response?.status === 401
                ) && (
                  <p className="auth-error" role="alert">
                    Unable to load your profile. Please try again.
                  </p>
                )}
              {error && (
                <p className="auth-error" role="alert">
                  {error}
                </p>
              )}

              {step === 0 && (
                <div className="profile-grid">
                  <div className="auth-field profile-full">
                    <label htmlFor="full_name">Candidate full name *</label>
                    <input
                      id="full_name"
                      {...register("full_name", { required: true })}
                      placeholder="Enter your full name"
                    />
                  </div>
                  <div className="auth-field">
                    <label htmlFor="father_name">Father&apos;s name *</label>
                    <input
                      id="father_name"
                      {...register("father_name", { required: true })}
                      placeholder="Enter father's name"
                    />
                  </div>
                  <div className="auth-field">
                    <label htmlFor="mother_name">Mother&apos;s name *</label>
                    <input
                      id="mother_name"
                      {...register("mother_name", { required: true })}
                      placeholder="Enter mother's name"
                    />
                  </div>
                  <div className="auth-field">
                    <label htmlFor="date_of_birth">Date of birth *</label>
                    <input
                      id="date_of_birth"
                      type="date"
                      {...register("date_of_birth", { required: true })}
                    />
                  </div>
                  <div className="auth-field">
                    <label htmlFor="gender">Gender *</label>
                    <select
                      id="gender"
                      {...register("gender", { required: true })}
                    >
                      <option value="">Select gender</option>
                      <option value="female">Female</option>
                      <option value="male">Male</option>
                      <option value="prefer_not_to_say">
                        Prefer not to say
                      </option>
                    </select>
                  </div>
                  <div className="auth-field profile-full">
                    <label htmlFor="address">Address *</label>
                    <input
                      id="address"
                      {...register("address", { required: true })}
                      placeholder="Street address"
                    />
                  </div>
                  <div className="auth-field">
                    <label htmlFor="city">City *</label>
                    <input
                      id="city"
                      {...register("city", { required: true })}
                      placeholder="City"
                    />
                  </div>
                  <div className="auth-field">
                    <label htmlFor="state">State *</label>
                    <input
                      id="state"
                      {...register("state", { required: true })}
                      placeholder="State"
                    />
                  </div>
                  <div className="auth-field profile-full">
                    <label htmlFor="country">Country *</label>
                    <input
                      id="country"
                      {...register("country", { required: true })}
                      placeholder="Country"
                    />
                  </div>
                </div>
              )}

              {step === 1 && (
                <div style={{ display: "grid", gap: "20px" }}>
                  {educations.map((edu, index) => (
                    <div
                      key={index}
                      style={{
                        padding: "20px",
                        border: "1px solid #292929",
                        borderRadius: "14px",
                        background: "#121212",
                        display: "grid",
                        gap: "16px",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "12px",
                        }}
                      >
                        <strong style={{ color: "#ffffff", fontSize: "14px" }}>
                          Qualification {index + 1}
                        </strong>
                        {educations.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeEducation(index)}
                            className="app-button app-button-secondary app-button-small"
                          >
                            Remove
                          </button>
                        )}
                      </div>

                      <div className="profile-grid">
                        <div className="auth-field">
                          <label htmlFor={`degree-${index}`}>
                            Degree / Qualification *
                          </label>
                          <input
                            id={`degree-${index}`}
                            required
                            value={edu.degree}
                            onChange={(e) =>
                              updateEducationField(
                                index,
                                "degree",
                                e.target.value
                              )
                            }
                            placeholder="Bachelor's, Master's, Plus Two..."
                          />
                        </div>
                        <div className="auth-field">
                          <label htmlFor={`field-${index}`}>
                            Field of study *
                          </label>
                          <input
                            id={`field-${index}`}
                            required
                            value={edu.field_of_study}
                            onChange={(e) =>
                              updateEducationField(
                                index,
                                "field_of_study",
                                e.target.value
                              )
                            }
                            placeholder="Computer Science"
                          />
                        </div>
                        <div className="auth-field">
                          <label htmlFor={`institution-${index}`}>
                            Institution / Board *
                          </label>
                          <input
                            id={`institution-${index}`}
                            required
                            value={edu.institution}
                            onChange={(e) =>
                              updateEducationField(
                                index,
                                "institution",
                                e.target.value
                              )
                            }
                            placeholder="University, college or school"
                          />
                        </div>
                        <div className="auth-field">
                          <label htmlFor={`year-${index}`}>
                            Graduation year *
                          </label>
                          <input
                            id={`year-${index}`}
                            type="number"
                            min="1950"
                            max="2100"
                            required
                            value={edu.graduation_year}
                            onChange={(e) =>
                              updateEducationField(
                                index,
                                "graduation_year",
                                e.target.value
                              )
                            }
                            placeholder="2026"
                          />
                        </div>
                        <div className="auth-field profile-full">
                          <label htmlFor={`grade-${index}`}>
                            CGPA / Percentage *
                          </label>
                          <input
                            id={`grade-${index}`}
                            required
                            value={edu.grade}
                            onChange={(e) =>
                              updateEducationField(
                                index,
                                "grade",
                                e.target.value
                              )
                            }
                            placeholder="e.g., 8.5 CGPA or 85%"
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  <div>
                    <AppButton
                      type="button"
                      variant="secondary"
                      onClick={addEducation}
                    >
                      + Add another education
                    </AppButton>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="profile-grid">
                  <div className="auth-field">
                    <label htmlFor="job_title">Most recent job title *</label>
                    <input
                      id="job_title"
                      {...register("job_title", { required: true })}
                      placeholder="Software Engineer"
                    />
                  </div>
                  <div className="auth-field">
                    <label htmlFor="company">Company (optional)</label>
                    <input
                      id="company"
                      {...register("company")}
                      placeholder="Company name"
                    />
                  </div>
                  <div className="auth-field">
                    <label htmlFor="experience_years">
                      Years of experience *
                    </label>
                    <input
                      id="experience_years"
                      type="number"
                      min="0"
                      max="50"
                      {...register("experience_years", { required: true })}
                      placeholder="0"
                    />
                  </div>
                  <div className="auth-field profile-full">
                    <label htmlFor="experience_summary">
                      Experience summary *
                    </label>
                    <textarea
                      id="experience_summary"
                      {...register("experience_summary", { required: true })}
                      placeholder="Describe your responsibilities and achievements"
                    />
                  </div>
                </div>
              )}

              {step === 3 && (
                <>
                  <div className="profile-grid" style={{ marginBottom: "16px" }}>
                    <div className="auth-field">
                      <label htmlFor="linkedin_url">LinkedIn URL (optional)</label>
                      <input
                        id="linkedin_url"
                        type="url"
                        {...register("linkedin_url")}
                        placeholder="https://linkedin.com/in/your-profile"
                      />
                    </div>
                    <div className="auth-field">
                      <label htmlFor="github_url">GitHub URL (optional)</label>
                      <input
                        id="github_url"
                        type="url"
                        {...register("github_url")}
                        placeholder="https://github.com/your-username"
                      />
                    </div>
                  </div>
                  <div className="resume-upload">
                    <span className="resume-icon" aria-hidden="true">
                      PDF
                    </span>
                    <div>
                      <strong>Upload your resume *</strong>
                      <p>
                        {existingResumeUrl
                          ? "Resume already on file (upload a new file to replace)."
                          : "PDF, DOC or DOCX. Maximum 10 MB."}
                      </p>
                    </div>
                    <input
                      id="resume"
                      type="file"
                      accept=".pdf,.doc,.docx"
                      required={!existingResumeUrl}
                      onChange={(event) => {
                        setError("");
                        setResume(event.target.files?.[0] ?? null);
                      }}
                    />
                  </div>
                  <div className="resume-upload">
                    {photoPreviewUrl ? (
                      <img
                        src={resolveAssetUrl(photoPreviewUrl)}
                        alt="Selected profile photo"
                        style={{
                          width: "40px",
                          height: "40px",
                          borderRadius: "50%",
                          objectFit: "cover",
                          flexShrink: 0,
                        }}
                      />
                    ) : (
                      <span className="resume-icon" aria-hidden="true">
                        Photo
                      </span>
                    )}
                    <div>
                      <strong>Add a profile photo *</strong>
                      <p>JPG or PNG. Maximum 5 MB.</p>
                    </div>
                    <input
                      id="profile-photo"
                      type="file"
                      accept=".jpg,.jpeg,.png"
                      required={!photoPreviewUrl}
                      onChange={handlePhotoChange}
                    />
                  </div>
                </>
              )}

              <div className="profile-actions">
                {step > 0 && (
                  <AppButton
                    variant="secondary"
                    type="button"
                    onClick={() => {
                      setError("");
                      setStep((current) => current - 1);
                    }}
                  >
                    Back
                  </AppButton>
                )}
                <AppButton type="submit" disabled={profileMutation.isPending}>
                  {profileMutation.isPending
                    ? "Saving..."
                    : step === steps.length - 1
                    ? "Save profile"
                    : "Continue"}
                </AppButton>
              </div>
            </form>
          </section>
        )}
        {approvalPopupOpen && !initialLoading && (
          <div className="approval-dialog-backdrop">
            <section
              className="auth-card approval-dialog"
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="approval-dialog-title"
              aria-describedby="approval-dialog-message"
            >
              <p className="auth-eyebrow">Candidate profile request</p>
              <h1 id="approval-dialog-title">{approvalDialogTitle}</h1>
              <p id="approval-dialog-message">{approvalMessage}</p>
              <div className="approval-dialog-actions">
                <AppButton
                  type="button"
                  onClick={() => setApprovalPopupOpen(false)}
                >
                  {approvalDialogTitle === "Candidate request rejected"
                    ? "Update profile"
                    : approvalDialogTitle === "Candidate request approved"
                    ? "View profile"
                    : "Back to home"}
                </AppButton>
              </div>
            </section>
          </div>
        )}
        {success && !initialLoading && (
          <div className="profile-success-backdrop">
            <section
              className="auth-card profile-success-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="profile-success-title"
              aria-describedby="profile-success-message"
            >
              <p className="auth-eyebrow">Profile complete</p>
              <h1 id="profile-success-title">Your profile was saved</h1>
              <p id="profile-success-message">
                {success} You can now view your candidate profile.
              </p>
              <div className="approval-dialog-actions">
                <AppButton
                  type="button"
                  onClick={() => setSuccess("")}
                >
                  Continue to profile
                </AppButton>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}