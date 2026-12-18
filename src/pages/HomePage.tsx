// import { useState } from "react";
// import type { FormEvent } from "react";
// import { useNavigate } from "react-router-dom";
// import "../styles/Auth.css";
// import Navbar from "../components/Navbar";
// import AppButton from "../components/AppButton";

// interface CompanyItem {
//   id: number;
//   name: string;
//   place: string;
//   domain: string;
//   logo: string;
// }

// const COMPANIES: CompanyItem[] = [
//   {
//     id: 6,
//     name: "Netflix",
//     place: "Los Gatos, USA",
//     domain: "netflix.com",
//     logo: "https://api.companyenrich.com/logo/netflix.com",
//   },
//   {
//     id: 7,
//     name: "Stripe",
//     place: "San Francisco, USA",
//     domain: "stripe.com",
//     logo: "https://api.companyenrich.com/logo/stripe.com",
//   },
//   {
//     id: 8,
//     name: "Airbnb",
//     place: "San Francisco, USA",
//     domain: "airbnb.com",
//     logo: "https://api.companyenrich.com/logo/airbnb.com",
//   },
//   {
//     id: 9,
//     name: "Figma",
//     place: "San Francisco, USA",
//     domain: "figma.com",
//     logo: "https://api.companyenrich.com/logo/figma.com",
//   },
//   {
//     id: 10,
//     name: "Notion",
//     place: "San Francisco, USA",
//     domain: "notion.so",
//     logo: "https://api.companyenrich.com/logo/notion.so",
//   },
//   {
//     id: 11,
//     name: "Slack",
//     place: "San Francisco, USA",
//     domain: "slack.com",
//     logo: "https://api.companyenrich.com/logo/slack.com",
//   },
//   {
//     id: 12,
//     name: "Shopify",
//     place: "Ottawa, Canada",
//     domain: "shopify.com",
//     logo: "https://api.companyenrich.com/logo/shopify.com",
//   },
//   {
//     id: 13,
//     name: "Atlassian",
//     place: "Sydney, Australia",
//     domain: "atlassian.com",
//     logo: "https://api.companyenrich.com/logo/atlassian.com",
//   },
//   {
//     id: 14,
//     name: "Salesforce",
//     place: "San Francisco, USA",
//     domain: "salesforce.com",
//     logo: "https://api.companyenrich.com/logo/salesforce.com",
//   },
//   {
//     id: 15,
//     name: "HubSpot",
//     place: "Cambridge, USA",
//     domain: "hubspot.com",
//     logo: "https://api.companyenrich.com/logo/hubspot.com",
//   },
//   {
//     id: 16,
//     name: "Zoho",
//     place: "Chennai, India",
//     domain: "zoho.com",
//     logo: "https://api.companyenrich.com/logo/zoho.com",
//   },
//   {
//     id: 17,
//     name: "Razorpay",
//     place: "Bengaluru, India",
//     domain: "razorpay.com",
//     logo: "https://api.companyenrich.com/logo/razorpay.com",
//   },
//   {
//     id: 18,
//     name: "Freshworks",
//     place: "Chennai, India",
//     domain: "freshworks.com",
//     logo: "https://api.companyenrich.com/logo/freshworks.com",
//   },
//   {
//     id: 19,
//     name: "Infosys",
//     place: "Bengaluru, India",
//     domain: "infosys.com",
//     logo: "https://api.companyenrich.com/logo/infosys.com",
//   },
//   {
//     id: 20,
//     name: "Wipro",
//     place: "Bengaluru, India",
//     domain: "wipro.com",
//     logo: "https://api.companyenrich.com/logo/wipro.com",
//   },
//   {
//     id: 21,
//     name: "IBM",
//     place: "Armonk, USA",
//     domain: "ibm.com",
//     logo: "https://api.companyenrich.com/logo/ibm.com",
//   },
//   {
//     id: 22,
//     name: "Oracle",
//     place: "Austin, USA",
//     domain: "oracle.com",
//     logo: "https://api.companyenrich.com/logo/oracle.com",
//   },
//   {
//     id: 23,
//     name: "Intel",
//     place: "Santa Clara, USA",
//     domain: "intel.com",
//     logo: "https://api.companyenrich.com/logo/intel.com",
//   },
//   {
//     id: 24,
//     name: "NVIDIA",
//     place: "Santa Clara, USA",
//     domain: "nvidia.com",
//     logo: "https://api.companyenrich.com/logo/nvidia.com",
//   },
//   {
//     id: 25,
//     name: "PayPal",
//     place: "San Jose, USA",
//     domain: "paypal.com",
//     logo: "https://api.companyenrich.com/logo/paypal.com",
//   },
// ];

// const ABOUT_QUOTES = [
//   {
//     quote: "“Choose a job you love, and you will never have to work a day in your life.”",
//     author: "Confucius",
//   },
//   {
//     quote: "“Opportunities don’t happen. You create them.”",
//     author: "Chris Grosser",
//   },
//   {
//     quote: "“The only way to do great work is to love what you do.”",
//     author: "Steve Jobs",
//   },
// ];

// const popularSearches = ["Software Engineer", "Accountant", "Data Analyst", "Marketing", "Designer"];

// function CompanyLogoCard({ company }: { company: CompanyItem }) {
//   const [imgFailed, setImgFailed] = useState(false);
//   const [isHovered, setIsHovered] = useState(false);

//   return (
//     <a
//       href={`https://${company.domain}`}
//       target="_blank"
//       rel="noopener noreferrer"
//       aria-label={`Visit ${company.name} official website`}
//       onMouseEnter={() => setIsHovered(true)}
//       onMouseLeave={() => setIsHovered(false)}
//       style={{
//         display: "flex",
//         flexDirection: "column",
//         alignItems: "center",
//         justifyContent: "center",
//         gap: "10px",
//         padding: "16px 12px",
//         borderRadius: "12px",
//         background: isHovered ? "rgba(255, 255, 255, 0.07)" : "rgba(255, 255, 255, 0.03)",
//         border: isHovered
//           ? "1px solid rgba(255, 255, 255, 0.22)"
//           : "1px solid rgba(255, 255, 255, 0.08)",
//         textDecoration: "none",
//         color: "inherit",
//         transform: isHovered ? "translateY(-6px)" : "translateY(0)",
//         boxShadow: isHovered ? "0 12px 24px rgba(0, 0, 0, 0.28)" : "none",
//         transition: "transform 220ms ease, box-shadow 220ms ease, background-color 220ms ease, border-color 220ms ease",
//       }}
//     >
//       {imgFailed ? (
//         <span
//           aria-hidden="true"
//           style={{
//             width: "44px",
//             height: "44px",
//             borderRadius: "10px",
//             display: "grid",
//             placeItems: "center",
//             fontWeight: 700,
//             background: "rgba(255, 255, 255, 0.12)",
//             transform: isHovered ? "scale(1.08)" : "scale(1)",
//             transition: "transform 220ms ease",
//           }}
//         >
//           {company.name.slice(0, 2).toUpperCase()}
//         </span>
//       ) : (
//         <img
//           src={company.logo}
//           alt={`${company.name} logo`}
//           width={44}
//           height={44}
//           loading="lazy"
//           onError={() => setImgFailed(true)}
//           style={{
//             width: "44px",
//             height: "44px",
//             borderRadius: "10px",
//             objectFit: "contain",
//             background: "#ffffff",
//             padding: "6px",
//             transform: isHovered ? "scale(1.08)" : "scale(1)",
//             transition: "transform 220ms ease",
//           }}
//         />
//       )}
//       <span style={{ fontWeight: 600, fontSize: "0.95rem", textAlign: "center" }}>
//         {company.name}
//       </span>
//       <small style={{ opacity: 0.7, fontSize: "0.78rem", textAlign: "center" }}>
//         {company.place}
//       </small>
//     </a>
//   );
// }

// export default function HomePage() {
//   const navigate = useNavigate();
//   const [keyword, setKeyword] = useState("");
//   const [location, setLocation] = useState("");

//   function handleSearch(event: FormEvent<HTMLFormElement>) {
//     event.preventDefault();
//     const params = new URLSearchParams();
//     if (keyword.trim()) params.set("q", keyword.trim());
//     if (location.trim()) params.set("location", location.trim());
//     navigate(`/jobs${params.size ? `?${params.toString()}` : ""}`);
//   }

//   return (
//     <div className="home-page">
//       <Navbar />

//       <main>
//         <section className="hero-section">
//           <div className="hero-copy">
//             <p className="hero-kicker">The smarter way to find work</p>
//             <h1>Find a job that fits <span>your life.</span></h1>
//             <p className="hero-description">
//               Discover opportunities from trusted companies and take the next step in your career.
//             </p>

//             <form className="job-search" onSubmit={handleSearch}>
//               <label>
//                 <span>What</span>
//                 <input
//                   value={keyword}
//                   onChange={(event) => setKeyword(event.target.value)}
//                   placeholder="Job title or keyword"
//                 />
//               </label>
//               <label>
//                 <span>Where</span>
//                 <input
//                   value={location}
//                   onChange={(event) => setLocation(event.target.value)}
//                   placeholder="City or remote"
//                 />
//               </label>
//               <AppButton type="submit">Search jobs</AppButton>
//             </form>

//             <div className="popular-searches">
//               <span>Popular:</span>
//               {popularSearches.map((item) => (
//                 <button
//                   type="button"
//                   key={item}
//                   onClick={() => {
//                     setKeyword(item);
//                     navigate(`/jobs?q=${encodeURIComponent(item)}`);
//                   }}
//                 >
//                   {item}
//                 </button>
//               ))}
//             </div>
//           </div>

//           <div className="hero-visual" aria-label="Professional looking for a job">
//             <div className="visual-ring ring-one" />
//             <div className="visual-ring ring-two" />
//             <div className="person-card">
//               <div className="person-head" />
//               <div className="person-body" />
//             </div>
//             <div className="floating-card candidate-card">
//               <span className="status-dot" />
//               <div>
//                 <strong>Profile views</strong>
//                 <small>+24 this week</small>
//               </div>
//             </div>
//             <div className="floating-card job-card">
//               <span className="briefcase-icon" aria-hidden="true">✓</span>
//               <div>
//                 <strong>Great match</strong>
//                 <small>12 new jobs</small>
//               </div>
//             </div>
//           </div>
//         </section>

//         <section className="company-strip" id="companies">
//           <p>Trusted by teams at</p>
//           <div
//             className="company-list"
//             aria-label="Featured companies"
//             style={{
//               display: "grid",
//               gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
//               gap: "14px",
//               width: "100%",
//             }}
//           >
//             {COMPANIES.map((company) => (
//               <CompanyLogoCard key={company.id} company={company} />
//             ))}
//           </div>
//         </section>

//         <section className="about-section" id="about">
//           <div>
//             <p className="hero-kicker">About JobSeeker</p>
//             <h2>Opportunities that move you forward</h2>
//             <p>
//               JobSeeker brings job seekers and employers together in one place—build a structured
//               candidate profile, search roles by skill or location, and let hiring teams post
//               openings and review applicants smoothly.
//             </p>
//           </div>

//           <div
//             style={{
//               display: "grid",
//               gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
//               gap: "14px",
//               marginTop: "18px",
//             }}
//           >
//             {ABOUT_QUOTES.map((item) => (
//               <blockquote
//                 key={item.author}
//                 style={{
//                   margin: 0,
//                   padding: "16px",
//                   borderRadius: "12px",
//                   background: "rgba(255, 255, 255, 0.03)",
//                   border: "1px solid rgba(255, 255, 255, 0.08)",
//                 }}
//               >
//                 <p style={{ margin: "0 0 8px", fontStyle: "italic" }}>{item.quote}</p>
//                 <footer style={{ fontSize: "0.85rem", opacity: 0.75 }}>— {item.author}</footer>
//               </blockquote>
//             ))}
//           </div>
//         </section>
//       </main>
//     </div>
//   );
// }