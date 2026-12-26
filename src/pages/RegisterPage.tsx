import {useState} from "react";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import type {UserRole} from "../types/auth";
import {apiClient} from "../api/client";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/Auth.css";
import AppButton from "../components/AppButton";


export default function RegisterPage() {
    const navigate = useNavigate();
    const[error,setError]=useState("");
    const registerMutation = useMutation({
        mutationFn: async (values: {
            fullName: string;
            phoneNumber: string;
            email: string;
            password: string;
            role: UserRole;
        }) => {
            const cleanedPhone = values.phoneNumber.replace(/\s+/g, "");
            const response = await apiClient.post("/auth/register/", {
                full_name: values.fullName.trim(),
                email_id: values.email.trim(),
                phone_number: cleanedPhone,
                password: values.password,
                role: values.role,
            });
            return response.data;
        },
    });
    const { register, handleSubmit } = useForm<{
        fullName: string;
        phoneNumber: string;
        email: string;
        password: string;
        role: UserRole;
    }>({
        defaultValues: { role: "candidate" },
    });
    

    async function onSubmit(values: {
        fullName: string;
        phoneNumber: string;
        email: string;
        password: string;
        role: UserRole;
    }) {
        setError("");

        const cleanedPhone = values.phoneNumber.replace(/\s+/g, "");
        if (!/^(\+91)?[6-9]\d{9}$/.test(cleanedPhone)){
            setError("Invalid phone number. Please enter a valid 10-digit Indian phone number.");
            return;
        }

        if (values.password.length < 8) {
            setError("Password must be at least 8 characters long.");
            return;
        }
        registerMutation.mutate(values, {
            onSuccess: (data) => {
                localStorage.setItem("accessToken", data.access);
                localStorage.setItem("registeredUser", JSON.stringify(data.user));
                navigate("/login");
            },
            onError: (err) => {
                if (axios.isAxiosError(err)) {
                    const data = err.response?.data as
                        | Record<string, string | string[] | undefined>
                        | undefined;
                    const firstError = data
                        ? Object.values(data).flat().find((value) => typeof value === "string")
                        : undefined;
                    setError(firstError ?? err.message);
                } else {
                    setError("Registration failed. Please try again.");
                }
            },
        });
    }

    return (
        <main className="auth-page">
            <div className="auth-card auth-card-wide auth-card-register">
                <div className="auth-brand" aria-label="Exedu">
                    <span className="brand-wordmark">exedu</span>
                </div>

                <div className="auth-heading">
                    <p className="auth-eyebrow">Get started</p>
                    <h1>Create your account</h1>
                    <p>Join Exedu and take the next step in your career.</p>
                </div>

                <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>
                {error && (
                    <p className="auth-error" role="alert">
                        {error}
                    </p>
                )}
                <div className="auth-field">
                    <label htmlFor="fullName">Full name</label>
                    <input
                        id="fullName"
                        {...register("fullName", { required: true })}
                        placeholder="Full name"
                        autoComplete="name"
                        required
                    />
                </div>
                <div className="auth-field">
                    <label htmlFor="phoneNumber">Phone number</label>
                    <input
                        id="phoneNumber"
                        {...register("phoneNumber", { required: true })}
                        placeholder="0123456789"
                        autoComplete="tel"
                        required
                    />
                </div>
                <div className="auth-field">
                    <label htmlFor="email">Email</label>
                    <input
                        id="email"
                        type="email"
                        {...register("email", { required: true })}
                        placeholder="Email"
                        autoComplete="email"
                        required
                    />
                </div>
                <div className="auth-field">
                    <label htmlFor="password">Password</label>
                    <input
                        id="password"
                        type="password"
                        {...register("password", { required: true, minLength: 8 })}
                        placeholder="Password"
                        autoComplete="new-password"
                        minLength={8}
                        required
                    />
                </div>
                <div className="auth-field">
                    <label htmlFor="role">Role</label>
                    <select
                        id="role"
                        {...register("role")}
                    >
                        <option value="candidate">Candidate</option>
                        <option value="employer">Employer</option>
                    </select>
                </div>
                <AppButton className="auth-submit" type="submit" disabled={registerMutation.isPending}>
                    {registerMutation.isPending ? "Registering..." : "Register"}
                </AppButton>
                </form>

                <p className="auth-switch">
                    Already have an account? <Link to="/login">Sign in</Link>
                </p>
            </div>
        </main>
    );
}
