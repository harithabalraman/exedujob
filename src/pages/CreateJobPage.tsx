// import { useState } from "react";
// import type { FormEvent } from "react";
// import { useNavigate } from "react-router-dom";
// import Navbar from "../components/Navbar";
// import AppButton from "../components/AppButton";
// import { apiClient } from "../api/client";
// import "../styles/Auth.css";

// const initialData = {
//   title: "",
//   company_name: "",
//   location: "",
//   job_type: "full_time",
//   salary_min: "",
//   salary_max: "",
//   openings: "1",
//   apply_deadline: "",
//   description: "",
//   responsibilities: "",
//   qualifications: "",
//   skills_required: "",
// };

// export default function CreateJobPage() {
//   const navigate = useNavigate();
//   const [data, setData] = useState(initialData);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");

//   function updateField(event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
//     setData((current) => ({ ...current, [event.target.name]: event.target.value }));
//   }

//   async function handleSubmit(event: FormEvent<HTMLFormElement>) {
//     event.preventDefault();
//     setError("");
//     setSuccess("");

//     const token = localStorage.getItem("accessToken");
//     if (!token) {
//       navigate("/login");
//       return;
//     }

//     setLoading(true);
//     try {
//       const response = await apiClient.post("/jobs/create/", {
//         ...data,
//         responsibilities: data.responsibilities.split("\n").filter(Boolean),
//         qualifications: data.qualifications.split("\n").filter(Boolean),
//         skills_required: data.skills_required.split(",").map((item) => item.trim()).filter(Boolean),
//       }, {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       setSuccess(`${response.data.title} was created successfully.`);
//       setData(initialData);
//     } catch (err) {
//       setError("Could not create the job vacancy. Please check the details.");
//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <div className="home-page">
//       <Navbar />
//       <main className="vacancy-page">
//         <section className="vacancy-card">
//           <div className="vacancy-heading">
//             <p className="auth-eyebrow">Create vacancy</p>
//             <h1>Post a new job</h1>
//             <p>Add the role details, requirements and application deadline.</p>
//           </div>

//           {error && <p className="auth-error" role="alert">{error}</p>}
//           {success && <p className="profile-success" role="status">{success}</p>}

//           <form className="vacancy-form" onSubmit={handleSubmit}>
//             <section className="vacancy-section">
//               <h2>Job details</h2>
//               <div className="vacancy-grid">
//                 <div className="vacancy-field">
//                   <label htmlFor="title">Job title</label>
//                   <input id="title" name="title" value={data.title} onChange={updateField} placeholder="Enter the job title" required />
//                 </div>
//                 <div className="vacancy-field">
//                   <label htmlFor="company_name">Company name</label>
//                   <input id="company_name" name="company_name" value={data.company_name} onChange={updateField} placeholder="Enter the company name" required />
//                 </div>
//                 <div className="vacancy-field">
//                   <label htmlFor="location">Location</label>
//                   <input id="location" name="location" value={data.location} onChange={updateField} placeholder="Enter the job location" required />
//                 </div>
//                 <div className="vacancy-field">
//                   <label htmlFor="job_type">Job type</label>
//                   <select id="job_type" name="job_type" value={data.job_type} onChange={updateField} required>
//                     <option value="full_time">Full-time</option>
//                     <option value="part_time">Part-time</option>
//                     <option value="internship">Internship</option>
//                     <option value="remote">Remote</option>
//                   </select>
//                 </div>
//               </div>
//             </section>

//             <section className="vacancy-section">
//               <h2>Salary and hiring</h2>
//               <div className="vacancy-grid">
//                 <div className="vacancy-field">
//                   <label htmlFor="salary_min">Minimum salary</label>
//                   <input id="salary_min" name="salary_min" type="number" min="0" value={data.salary_min} onChange={updateField} placeholder="Enter the minimum salary" />
//                 </div>
//                 <div className="vacancy-field">
//                   <label htmlFor="salary_max">Maximum salary</label>
//                   <input id="salary_max" name="salary_max" type="number" min="0" value={data.salary_max} onChange={updateField} placeholder="Enter the maximum salary" />
//                 </div>
//                 <div className="vacancy-field">
//                   <label htmlFor="openings">Number of openings</label>
//                   <input id="openings" name="openings" type="number" min="1" value={data.openings} onChange={updateField} placeholder="Enter the number of openings" required />
//                 </div>
//                 <div className="vacancy-field">
//                   <label htmlFor="apply_deadline">Apply before</label>
//                   <input id="apply_deadline" name="apply_deadline" type="date" value={data.apply_deadline} onChange={updateField} aria-label="Enter the application deadline" />
//                 </div>
//               </div>
//             </section>

//             <section className="vacancy-section">
//               <h2>Role description</h2>
//               <div className="vacancy-grid">
//                 <div className="vacancy-field vacancy-full">
//                   <label htmlFor="description">Job description</label>
//                   <textarea id="description" name="description" value={data.description} onChange={updateField} placeholder="Enter the job description" required />
//                 </div>
//                 <div className="vacancy-field vacancy-full">
//                   <label htmlFor="responsibilities">Responsibilities (one per line)</label>
//                   <textarea id="responsibilities" name="responsibilities" value={data.responsibilities} onChange={updateField} placeholder="Enter each responsibility on a separate line" required />
//                 </div>
//                 <div className="vacancy-field vacancy-full">
//                   <label htmlFor="qualifications">Qualifications (one per line)</label>
//                   <textarea id="qualifications" name="qualifications" value={data.qualifications} onChange={updateField} placeholder="Enter each qualification on a separate line" required />
//                 </div>
//                 <div className="vacancy-field vacancy-full">
//                   <label htmlFor="skills_required">Required skills (comma separated)</label>
//                   <input id="skills_required" name="skills_required" value={data.skills_required} onChange={updateField} placeholder="Enter required skills separated by commas" required />
//                 </div>
//               </div>
//             </section>

//             <div className="vacancy-actions">
//               <AppButton type="button" variant="secondary" onClick={() => navigate("/employer")}>Cancel</AppButton>
//               <AppButton type="submit" disabled={loading}>
//                 {loading ? <><span className="button-spinner" aria-hidden="true" /> Publishing...</> : "Publish vacancy"}
//               </AppButton>
//             </div>
//           </form>
//         </section>
//       </main>
//     </div>
//   );
// }
