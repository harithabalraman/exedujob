// import { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import Navbar from "../components/Navbar";
// import { apiClient } from "../api/client";
// import "../styles/Auth.css";
// import "../styles/employee.css";

// interface EmployerApplication {
//   application_id: number;
//   status: string;
//   applied_at: string;
//   job: {
//     id: number;
//     title: string;
//     company_name: string;
//   };
//   candidate: {
//     full_name: string;
//     email: string;
//     phone_number: string;
//     city: string;
//   };
// }

// export const EmployerPage = () => {
//   const navigate = useNavigate();
//   const [applications, setApplications] = useState<EmployerApplication[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [registeredUser] = useState<{ full_name?: string } | null>(() => {
//     try {
//       return JSON.parse(localStorage.getItem("registeredUser") ?? "null");
//     } catch {
//       return null;
//     }
//   });

//   useEffect(() => {
//     const token = localStorage.getItem("accessToken");
//     if (!token) {
//       navigate("/login");
//       setLoading(false);
//       return;
//     }

//     try {
//       const registeredUser = JSON.parse(localStorage.getItem("registeredUser") ?? "null");
//       if (registeredUser?.role !== "employer") {
//         navigate(registeredUser?.role === "admin" ? "/admin" : "/");
//         return;
//       }
//     } catch {
//       navigate("/login");
//       return;
//     }

//     apiClient.get<EmployerApplication[]>("/employer/applications/", {
//       headers: { Authorization: `Bearer ${token}` },
//     }).then((response) => setApplications(response.data))
//       .catch(() => setApplications([]))
//       .finally(() => setLoading(false));
//   }, []);

//   return (
//     <div className="home-page">
//       <Navbar />
//       <main className="employer-page">
//         <section className="employer-hero">
//           <div>
//             <p className="auth-eyebrow">Employer workspace</p>
//             <h1>Build your team. Shape the future.</h1>
//             <p>
//               Great companies are created by great people. Review candidates,
//               recognize potential and take the next step with confidence.
//             </p>
//           </div>
//           <div className="employer-welcome">
//             <span>Welcome back</span>
//             <strong>{registeredUser?.full_name || "Employer"}</strong>
//           </div>
//         </section>

//         <section className="applicant-section" aria-labelledby="applicant-heading">
//           <div className="applicant-heading">
//             <div>
//               <p className="auth-eyebrow">Applications</p>
//               <h2 id="applicant-heading">Candidates who applied</h2>
//             </div>
//             <span className="applicant-count">{applications.length} applicants</span>
//           </div>

//           {loading ? (
//             <div className="applicant-grid">
//               {Array.from({ length: 6 }, (_, index) => (
//                 <div className="applicant-card applicant-skeleton" key={index} aria-hidden="true">
//                   <span className="skeleton-logo" />
//                   <span className="skeleton-name" />
//                   <span className="skeleton-line" />
//                 </div>
//               ))}
//             </div>
//           ) : applications.length === 0 ? (
//             <div className="applicant-empty">
//               <h3>No applications yet</h3>
//               <p>New candidates will appear here when they apply to your company jobs.</p>
//             </div>
//           ) : (
//             <div className="applicant-grid">
//               {applications.map((application) => (
//                 <article className="applicant-card" key={application.application_id}>
//                   <div className="applicant-avatar" aria-hidden="true">
//                     {application.candidate.full_name.slice(0, 2).toUpperCase()}
//                   </div>
//                   <div className="applicant-info">
//                     <h3>{application.candidate.full_name}</h3>
//                     <p>{application.job.title}</p>
//                     <span>{application.candidate.city || "Location not provided"}</span>
//                   </div>
//                   <div className="applicant-contact">
//                     <span>{application.candidate.email}</span>
//                     {application.candidate.phone_number && <span>{application.candidate.phone_number}</span>}
//                   </div>
//                   <div className="applicant-footer">
//                     <span className={`application-status ${application.status}`}>{application.status}</span>
//                     <time>{new Date(application.applied_at).toLocaleDateString("en-IN")}</time>
//                   </div>
//                 </article>
//               ))}
//             </div>
//           )}
//         </section>
//       </main>
//     </div>
//   );
// };
