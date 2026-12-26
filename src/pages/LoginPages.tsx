import { useState } from "react";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import "../styles/Auth.css";
import { Link, useNavigate } from "react-router-dom";
import { apiClient } from "../api/client";
import AppButton from "../components/AppButton";

export default function LoginPages() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const { register, handleSubmit } = useForm<{ email: string; password: string }>();
  const loginMutation = useMutation({
    mutationFn: async ({ email, password }: { email: string; password: string }) => {
      const response = await apiClient.post("/auth/login/", {
        email_id: email.trim(),
        password,
      });
      return response.data;
    },
  });

  async function onSubmit({ email, password }: { email: string; password: string }) {
    setError("");
    loginMutation.mutate(
      { email, password },
      {
        onSuccess: (data) => {
          const role = data.user?.role;

          localStorage.setItem("accessToken", data.access);
          if (data.refresh) {
            localStorage.setItem("refreshToken", data.refresh);
          }
          localStorage.setItem("registeredUser", JSON.stringify(data.user));
          window.dispatchEvent(new Event("auth-change"));

          if (role === "employer") {
            navigate("/employer/profile", { replace: true });
          } else {
            navigate("/candidate-profile", { replace: true });
          }
        },
        onError: (err) => {
          if (axios.isAxiosError(err)) {
        if (!err.response) {
          setError("Cannot reach the backend server. Please make sure Django is running on port 8000.");
          return;
        }
        const resData = err.response.data;
        if (typeof resData === "string") {
          const trimmed = resData.trim();
          if (!trimmed || err.response.status >= 502) {
            setError("Backend server is not responding. Please make sure Django is running on port 8000.");
          } else {
            setError(
              trimmed.startsWith("<")
                ? "Server error while signing in. Please try again."
                : trimmed
            );
          }
        } else if (resData && typeof resData === "object") {
          const record = resData as Record<string, unknown>;
          if (typeof record.detail === "string") {
            setError(record.detail);
          } else {
            const firstError = Object.values(record)
              .flat()
              .find((value) => typeof value === "string");
            setError(
              typeof firstError === "string"
                ? firstError
                : "Unable to sign in. Please check your details."
            );
          }
        } else {
          setError("Unable to sign in. Please check your details.");
        }
      } else {
        setError("Unable to sign in. Please try again.");
          }
        },
      }
    );
  }

  return (
    <main className="auth-page">
      <section className="auth-card auth-card-login" aria-labelledby="login-title">
        <div className="auth-brand" aria-label="Exedu">
          <span className="brand-wordmark">exedu</span>
        </div>

        <div className="auth-heading">
          <p className="auth-eyebrow">Welcome back</p>
          <h1 id="login-title">Sign in to your account</h1>
          <p>Continue your job search and discover your next opportunity.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>
          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}

          <div className="auth-field">
            <label htmlFor="login-email">Email address</label>
            <input
              id="login-email"
              type="email"
              {...register("email", { required: true })}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              {...register("password", { required: true })}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />
          </div>

          <AppButton className="auth-submit" type="submit" disabled={loginMutation.isPending}>
            {loginMutation.isPending ? "Signing in..." : "Sign in"}
          </AppButton>
        </form>

        <p className="auth-switch">
          Don&apos;t have an account? <Link to="/register">Create account</Link>
        </p>
      </section>
    </main>
  );
}