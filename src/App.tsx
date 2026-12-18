
import './App.css'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Jobs } from './pages/Jobs';
// import { EmployerPage } from './pages/EmployerPage';
import RegisterPage from './pages/RegisterPage';
import LoginPages from './pages/LoginPages';
// import HomePage from './pages/HomePage';
import CandidateProfilePage from './pages/CandidateProfilePage';
import PublicCandidateProfilePage from './pages/PublicCandidateProfilePage';
import EmployeeApplicationPage from './pages/EmployeeApplicationPage';
import EmployerProfilePage from './pages/EmployerProfilePage';
import ThemeToggle from './components/ThemeToggle';


  export default function App(){

  return (
    <BrowserRouter>
      <ThemeToggle />
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        {/* <Route path="/" element={<HomePage />} /> */}
        <Route path="/register" element={<RegisterPage />} />
        {/* <Route path="/" element={<LoginPages />} /> */}
        <Route path="/login" element={<LoginPages />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/candidate-profile" element={<CandidateProfilePage />} />
        <Route path="/candidate/:shareToken" element={<PublicCandidateProfilePage />} />
        {/* <Route path="/employer" element={<EmployerPage />} /> */}
        <Route path="/employer/profile" element={<EmployerProfilePage />} />
        <Route path="/employer/applications" element={<EmployeeApplicationPage />}/>
      </Routes>
    </BrowserRouter>
  )
}

