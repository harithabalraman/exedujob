import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

interface StoredUser {
  full_name?: string;
  email?: string;
  role?: string;
}

function getStoredUser(): StoredUser | null {
  try {
    const raw = localStorage.getItem("registeredUser");
    if (!raw) return null;
    return JSON.parse(raw) as StoredUser;
  } catch {
    return null;
  }
}

function getInitial(user: StoredUser | null): string {
  const source = user?.full_name?.trim() || user?.email?.trim() || "";
  return source ? source.charAt(0).toUpperCase() : "U";
}

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();

  const [user, setUser] = useState<StoredUser | null>(() => getStoredUser());

  const isLoggedIn = Boolean(localStorage.getItem("accessToken") || user);
  const isEmployer = user?.role === "employer";

  useEffect(() => {
    function syncUser() {
      setUser(getStoredUser());
    }

    syncUser();
    window.addEventListener("storage", syncUser);
    window.addEventListener("auth-change", syncUser);
    return () => {
      window.removeEventListener("storage", syncUser);
      window.removeEventListener("auth-change", syncUser);
    };
  }, [location.pathname]);

  function handleLogout() {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("registeredUser");
    window.dispatchEvent(new Event("auth-change"));
    setUser(null);
    navigate("/login", { replace: true });
  }

  if (location.pathname.startsWith("/candidate/")) {
    return null;
  }

  return (
    <header className="home-header">
      <nav className="home-nav" aria-label="Main navigation">
        <Link className="jobseeker-logo" to="/" aria-label="Exedu home">
          <span className="brand-wordmark">exedu</span>
        </Link>

        <div className="nav-actions">
          {isLoggedIn ? (
            <>
              {isEmployer && (
                <Link
                  to="/employer/applications"
                  aria-label="Employer applications"
                  className="nav-avatar-btn"
                >
                  {getInitial(user)}
                </Link>
              )}

              {!isEmployer && (
                <>
                  {user?.role === "candidate" && (
                    <Link
                      to="/candidate-profile"
                      className="app-button app-button-secondary app-button-small"
                    >
                      <span className="nav-action-label">Profile</span>
                    </Link>
                  )}
                  <Link
                    to="/jobs"
                    className="app-button app-button-secondary app-button-small"
                  >
                    <span className="nav-action-label">Jobs</span>
                  </Link>
                </>
              )}

              <button
                type="button"
                onClick={handleLogout}
                className="app-button app-button-secondary app-button-small nav-logout"
              >
                <span className="nav-logout-label">Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link
                className="app-button app-button-secondary app-button-small"
                to="/login"
              >
                Sign in
              </Link>
              <Link
                className="app-button app-button-primary app-button-small"
                to="/register"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}