import {useState} from "react";
import type {UserRole} from "../types/auth";
import {apiClient} from "../api/client";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/Auth.css";
import AppButton from "../components/AppButton";


export default function RegisterPage() {
    const navigate = useNavigate();

    const[FullName,setFullName]=useState("");
    const[phoneNumber,setPhoneNumber]=useState("");
    const[email,setEmail]=useState("");
    const[password,setPassword]=useState("");
    const[role,setRole]=useState<UserRole>("candidate");
    const[error,setError]=useState("");
    const[loading,setLoading]=useState(false);
    

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");

        const cleanedPhone = phoneNumber.replace(/\s+/g, "");
        if (!/^(\+91)?[6-9]\d{9}$/.test(cleanedPhone)){
            setError("Invalid phone number. Please enter a valid 10-digit Indian phone number.");
            return;
        }

        if (password.length < 8) {
            setError("Password must be at least 8 characters long.");
            return;
        }
        setLoading(true);

        try {
            const response = await apiClient.post("/auth/register/", {
                full_name: FullName.trim(),
                email_id: email.trim(),
                phone_number: cleanedPhone,
                password: password,
                role: role,
            });
            localStorage.setItem("accessToken", response.data.access);
            localStorage.setItem("registeredUser", JSON.stringify(response.data.user));
            navigate("/login");

        } catch (err) {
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
        } finally {
            setLoading(false);
        }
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

                <form className="auth-form" onSubmit={handleSubmit}>
                {error && (
                    <p className="auth-error" role="alert">
                        {error}
                    </p>
                )}
                <div className="auth-field">
                    <label htmlFor="fullName">Full name</label>
                    <input
                        id="fullName"
                        value={FullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Full name"
                        autoComplete="name"
                        required
                    />
                </div>
                <div className="auth-field">
                    <label htmlFor="phoneNumber">Phone number</label>
                    <input
                        id="phoneNumber"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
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
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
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
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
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
                        value={role}
                        onChange={(e) => setRole(e.target.value as UserRole)}
                    >
                        <option value="candidate">Candidate</option>
                        <option value="employer">Employer</option>
                    </select>
                </div>
                <AppButton className="auth-submit" type="submit" disabled={loading}>
                    {loading ? "Registering..." : "Register"}
                </AppButton>
                </form>

                <p className="auth-switch">
                    Already have an account? <Link to="/login">Sign in</Link>
                </p>
            </div>
        </main>
    );
}
