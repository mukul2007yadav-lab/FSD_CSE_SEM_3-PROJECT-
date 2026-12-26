import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, BookOpen, Eye, EyeOff } from "lucide-react";
import { apiRequest, useAuth } from "../context/AuthContext";

export default function AuthPage({ mode = "login" }) {
  const isRegister = mode === "register";
  const navigate = useNavigate();
  const { saveSession } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = isRegister ? "/auth/register" : "/auth/login";
      const result = await apiRequest(endpoint, {
        method: "POST",
        body: JSON.stringify(form)
      });
      saveSession(result);
      navigate("/dashboard");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <Link to="/" className="auth-back"><ArrowLeft size={16} /> Back to home</Link>
      <section className="auth-card">
        <div className="auth-brand"><span className="brand-mark"><BookOpen size={21} /></span><span>studyflow</span></div>
        <p className="eyebrow">{isRegister ? "GET STARTED" : "WELCOME BACK"}</p>
        <h1>{isRegister ? "Create your account." : "Good to see you."}</h1>
        <p className="auth-subtitle">{isRegister ? "Build a study routine that works for you." : "Sign in and pick up where you left off."}</p>

        <form onSubmit={handleSubmit} className="auth-form">
          {isRegister && (
            <label>
              Full name
              <input name="name" value={form.name} onChange={updateField} placeholder="Your name" minLength="2" maxLength="60" required autoComplete="name" />
            </label>
          )}
          <label>
            Email address
            <input name="email" type="email" value={form.email} onChange={updateField} placeholder="you@example.com" required autoComplete="email" />
          </label>
          <label>
            Password
            <span className="password-field">
              <input name="password" type={showPassword ? "text" : "password"} value={form.password} onChange={updateField} placeholder="At least 8 characters" minLength="8" maxLength="72" required autoComplete={isRegister ? "new-password" : "current-password"} />
              <button type="button" className="password-toggle" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </span>
          </label>
          {error && <div className="form-error" role="alert">{error}</div>}
          <button className="button button-primary auth-submit" type="submit" disabled={loading}>
            {loading ? "Please wait..." : isRegister ? "Create account" : "Sign in"}
          </button>
        </form>
        <p className="auth-switch">
          {isRegister ? "Already have an account?" : "New to StudyFlow?"}{" "}
          <Link to={isRegister ? "/login" : "/register"}>{isRegister ? "Sign in" : "Create an account"}</Link>
        </p>
      </section>
    </main>
  );
}
