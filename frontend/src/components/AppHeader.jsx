import { Link, useNavigate } from "react-router-dom";
import { Fingerprint, LogOut, LayoutDashboard, Settings } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function AppHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-paper/80 border-b border-black/10">
      <div className="mx-auto max-w-7xl px-6 lg:px-10 h-20 flex items-center justify-between">
        <Link to="/" data-testid="app-logo-link" className="flex items-center gap-2">
          <Fingerprint className="h-6 w-6 text-electric" strokeWidth={1.5} />
          <span className="font-display text-xl font-semibold tracking-tight">Continuum</span>
        </Link>
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link
                to="/dashboard"
                data-testid="header-dashboard-link"
                className="font-display text-sm text-slate2 hover:text-ink flex items-center gap-1.5"
              >
                <LayoutDashboard className="h-4 w-4" strokeWidth={1.5} /> Dashboard
              </Link>
              {user.role === "admin" && (
                <Link
                  to="/admin"
                  data-testid="header-admin-link"
                  className="font-display text-sm text-slate2 hover:text-ink flex items-center gap-1.5"
                >
                  <Settings className="h-4 w-4" strokeWidth={1.5} /> Admin
                </Link>
              )}
              <button
                onClick={handleLogout}
                data-testid="header-logout-button"
                className="font-display text-sm font-medium bg-ink text-paper px-4 py-2 rounded-sm hover:bg-electric transition-colors flex items-center gap-1.5"
              >
                <LogOut className="h-4 w-4" strokeWidth={1.5} /> Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" data-testid="header-login-link" className="font-display text-sm text-slate2 hover:text-ink">
                Log in
              </Link>
              <Link
                to="/signup"
                data-testid="header-signup-link"
                className="font-display text-sm font-medium bg-ink text-paper px-4 py-2 rounded-sm hover:bg-electric transition-colors"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
