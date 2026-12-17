import { ArrowLeft, ArrowRight, Eye, EyeOff, Leaf, LockKeyhole, Mail } from "lucide-react";
import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import Brand from "../components/Brand";
import useAuth from "../context/useAuth";
import { getApiError } from "../services/api";

function destinationFor(role) {
  if (role === "admin") return "/admin";
  if (role === "collector") return "/collector";
  return "/resident";
}

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: location.state?.email || "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (user) return <Navigate to={destinationFor(user.role)} replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Enter a valid email address.");
      return;
    }
    if (!form.password) {
      setError("Enter your password.");
      return;
    }
    setBusy(true);
    try {
      const signedInUser = await login({ email: form.email.trim(), password: form.password });
      toast.success(`Welcome back, ${signedInUser.name.split(" ")[0]}.`);
      const requestedPath = location.state?.from?.pathname;
      navigate(requestedPath || destinationFor(signedInUser.role), { replace: true });
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-form-panel">
        <div className="auth-topline">
          <Brand />
          <Link className="auth-back" to="/"><ArrowLeft size={15} /> Back to home</Link>
        </div>
        <div className="auth-form-content">
          <span className="auth-mini-mark"><Leaf size={17} /></span>
          <span className="eyebrow"><span /> YOUR COMMUNITY, CONNECTED</span>
          <h1>Welcome<br />back.</h1>
          <p className="auth-subtitle">Sign in to pick up where your community left off.</p>
          <form onSubmit={handleSubmit} className="form-stack">
            <label className="field-label" htmlFor="email">Email address</label>
            <div className="input-wrap"><Mail size={17} /><input id="email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required /></div>
            <div className="field-row"><label className="field-label" htmlFor="password">Password</label><Link to="/register" className="form-aside-link">New to EcoTrack?</Link></div>
            <div className="input-wrap"><LockKeyhole size={17} /><input id="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required /><button className="password-toggle" type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>
            {error && <div className="form-error" role="alert">{error}</div>}
            <button className="button button-dark auth-submit" type="submit" disabled={busy}>
              {busy ? <><span className="spinner spinner-light" /> Signing in…</> : <>Sign in securely <ArrowRight size={17} /></>}
            </button>
          </form>
          <p className="auth-bottom">Don't have an account? <Link to="/register">Create one</Link></p>
        </div>
        <div className="auth-footnote"><span><LockKeyhole size={13} /> Secure, role-based access</span><span>EcoTrack Rwanda</span></div>
      </section>
      <aside className="auth-visual">
        <img src="/images/community-green.jpg" alt="Hands holding a new green seedling" />
        <div className="auth-visual-overlay" />
        <div className="auth-visual-copy">
          <span className="auth-quote-mark">“</span>
          <blockquote>A cleaner neighbourhood<br />is a promise we keep<br /><em>together.</em></blockquote>
          <div className="auth-visual-rule" />
          <p>Every report starts a conversation.<br />Every collection moves us forward.</p>
        </div>
        <span className="auth-image-credit">ECOTrack · COMMUNITY FIRST</span>
      </aside>
    </main>
  );
}
