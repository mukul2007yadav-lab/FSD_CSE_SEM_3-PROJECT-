import { Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import AuthPage from "./pages/AuthPage";
import DashboardPage from "./pages/DashboardPage";

function Welcome() {
  const { token } = useAuth();
  return (
    <main className="welcome-page">
      <section className="welcome-card">
        <div className="brand-mark">S</div>
        <p className="eyebrow">YOUR STUDY SPACE</p>
        <h1>Make progress<br /><span>one session at a time.</span></h1>
        <p className="welcome-copy">Organize your subjects, keep track of important tasks, and make your study time count.</p>
        <div className="welcome-actions">
          <a className="button button-primary" href={token ? "/dashboard" : "/login"}>{token ? "Open dashboard" : "Sign in"}</a>
          {!token && <a className="button button-secondary" href="/register">Create account</a>}
        </div>
        <div className="welcome-note"><span className="status-dot" /> A calmer way to stay on top of college.</div>
      </section>
      <aside className="welcome-art" aria-label="Study planning preview">
        <div className="preview-topline"><span>THIS WEEK</span><span>STUDY PLAN</span></div>
        <div className="preview-heading">Small steps.<br />Real momentum.</div>
        <div className="preview-progress"><div className="preview-progress-label"><span>Weekly focus</span><strong>72%</strong></div><div className="progress-track"><span /></div></div>
        <div className="preview-task"><span className="task-check">✓</span><div><strong>Review data structures</strong><small>Computer Science · Today</small></div><span className="priority-tag">HIGH</span></div>
        <div className="preview-task"><span className="task-check task-check-empty" /><div><strong>Practice React components</strong><small>Web development · Tomorrow</small></div><span className="priority-tag priority-medium">MED</span></div>
        <div className="preview-task"><span className="task-check task-check-empty" /><div><strong>Revise probability notes</strong><small>Mathematics · Friday</small></div><span className="priority-tag priority-low">LOW</span></div>
        <div className="preview-footer">STAY CONSISTENT. YOU'VE GOT THIS.</div>
      </aside>
    </main>
  );
}

function AppRoutes() {
  const { token } = useAuth();
  return (
    <Routes>
      <Route path="/" element={<Welcome />} />
      <Route path="/login" element={token ? <Navigate to="/dashboard" replace /> : <AuthPage mode="login" />} />
      <Route path="/register" element={token ? <Navigate to="/dashboard" replace /> : <AuthPage mode="register" />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return <AuthProvider><AppRoutes /></AuthProvider>;
}
