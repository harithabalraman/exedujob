export interface MockJobDetail {
  id: number;
  title: string;
  company_name: string;
  location: string;
  job_type: "full_time" | "part_time" | "internship" | "remote";
  salary_min: number | null;
  salary_max: number | null;
  skills_required: string[];
  description: string;
  responsibilities: string[];
  qualifications: string[];
  openings: number;
  apply_deadline: string;
  created_at: string;
}

export const MOCK_JOB_DETAILS: Record<number, MockJobDetail> = {
  1: {
    id: 1,
    title: "Python Full Stack Developer",
    company_name: "Kochi Cloud Systems",
    location: "Kochi, Kerala",
    job_type: "full_time",
    salary_min: 450000,
    salary_max: 700000,
    skills_required: ["Python", "Django", "React", "PostgreSQL"],
    description:
      "Build and maintain REST APIs and responsive React interfaces for internal and client platforms.",
    responsibilities: [
      "Design and implement Django REST Framework endpoints and database models.",
      "Build reusable React TypeScript components with clean state management.",
      "Write unit tests and collaborate on code reviews and deployments.",
    ],
    qualifications: [
      "Bachelor's or Master's degree in Computer Science, IT, or related field.",
      "Hands-on experience with Python, Django/DRF, React, and SQL.",
      "Familiarity with Git workflows and REST API integration.",
    ],
    openings: 3,
    apply_deadline: "2027-01-15",
    created_at: "2026-12-10T10:00:00Z",
  },
  2: {
    id: 2,
    title: "Frontend React & TypeScript Engineer",
    company_name: "Malabar Tech Labs",
    location: "Kozhikode, Kerala",
    job_type: "full_time",
    salary_min: 380000,
    salary_max: 600000,
    skills_required: ["React", "TypeScript", "Tailwind CSS"],
    description:
      "Develop multi-step workflows, dashboards, and reusable UI components with strong TypeScript types.",
    responsibilities: [
      "Implement multi-step forms, tables, and role-based views in React.",
      "Style interfaces with Tailwind CSS and accessible form controls.",
      "Integrate frontend screens with backend REST APIs and handle error states.",
    ],
    qualifications: [
      "Strong grasp of React hooks, TypeScript types, and modern JavaScript.",
      "Experience building responsive layouts with CSS or Tailwind CSS.",
    ],
    openings: 2,
    apply_deadline: "2027-01-20",
    created_at: "2026-12-09T14:30:00Z",
  },
  3: {
    id: 3,
    title: "Junior Backend Intern (Django / DRF)",
    company_name: "Infopark Digital",
    location: "Remote",
    job_type: "internship",
    salary_min: 15000,
    salary_max: 25000,
    skills_required: ["Python", "Django REST Framework", "SQL"],
    description:
      "Assist senior backend engineers with authentication endpoints, serializers, and database models.",
    responsibilities: [
      "Build CRUD endpoints and serializers in Django REST Framework.",
      "Debug query issues and help write migrations.",
    ],
    qualifications: [
      "Good understanding of Python fundamentals and relational databases.",
      "Eagerness to learn API security, JWT auth, and clean code practices.",
    ],
    openings: 4,
    apply_deadline: "2027-01-10",
    created_at: "2026-12-08T09:15:00Z",
  },
  4: {
    id: 4,
    title: "Full Stack Trainee",
    company_name: "Trivandrum Software Co.",
    location: "Bengaluru / Hybrid",
    job_type: "part_time",
    salary_min: 300000,
    salary_max: 450000,
    skills_required: ["JavaScript", "Python", "REST APIs"],
    description:
      "Work alongside senior engineers on feature development, bug fixes, and API testing.",
    responsibilities: [
      "Ship small features across frontend forms and backend views.",
      "Document endpoints and test edge cases during sprint demos.",
    ],
    qualifications: [
      "Foundational knowledge of JavaScript, Python, and HTTP/REST APIs.",
      "Clear communication and willingness to take feedback.",
    ],
    openings: 2,
    apply_deadline: "2027-01-25",
    created_at: "2026-12-07T16:45:00Z",
  },
};
