import { ArrowLeft, ArrowRight, Eye, EyeOff, Leaf, LockKeyhole, Mail, UserRound } from "lucide-react";
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import Brand from "../components/Brand";
import useAuth from "../context/useAuth";
import { getApiError } from "../services/api";

export default function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (user) return <Navigate to="/dashboard" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (form.name.trim().length < 2) return setError("Your name must be at least 2 characters.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return setError("Enter a valid email address.");
    if (form.password.length < 8) return setError("Your password must be at least 8 characters.");
    if (form.password.length > 72) return setError("Your password must be 72 characters or fewer.");
    if (form.password !== form.confirmPassword) return setError("Your passwords don't match.");

    setBusy(true);
    try {
      await register({ name: form.name.trim(), email: form.email.trim(), password: form.password });
      toast.success("Your resident account is ready. Sign in to continue.");
      navigate("/login", { replace: true, state: { email: form.email.trim() } });
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page auth-page-register">
      <section className="auth-form-panel">
        <div className="auth-topline">
          <Brand />
          <Link className="auth-back" to="/"><ArrowLeft size={15} /> Back to home</Link>
        </div>
        <div className="auth-form-content">
          <span className="auth-mini-mark"><Leaf size={17} /></span>
          <span className="eyebrow"><span /> START WITH YOUR STREET</span>
          <h1>Be part of<br />the change.</h1>
          <p className="auth-subtitle">Create a resident account to report local waste and follow every update.</p>
          <form onSubmit={handleSubmit} className="form-stack">
            <label className="field-label" htmlFor="name">Your name</label>
            <div className="input-wrap"><UserRound size={17} /><input id="name" autoComplete="name" placeholder="e.g. Aline Mukamana" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required minLength={2} maxLength={100} /></div>
            <label className="field-label" htmlFor="email">Email address</label>
            <div className="input-wrap"><Mail size={17} /><input id="email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required /></div>
            <label className="field-label" htmlFor="password">Create a password</label>
            <div className="input-wrap"><LockKeyhole size={17} /><input id="password" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="At least 8 characters" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required minLength={8} maxLength={72} /><button className="password-toggle" type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>
            <label className="field-label" htmlFor="confirmPassword">Confirm password</label>
            <div className="input-wrap"><LockKeyhole size={17} /><input id="confirmPassword" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="Re-enter your password" value={form.confirmPassword} onChange={(event) => setForm({ ...form, confirmPassword: event.target.value })} required /></div>
            {error && <div className="form-error" role="alert">{error}</div>}
            <button className="button button-dark auth-submit" type="submit" disabled={busy}>
              {busy ? <><span className="spinner spinner-light" /> Creating account…</> : <>Create resident account <ArrowRight size={17} /></>}
            </button>
          </form>
          <p className="auth-bottom">Already have an account? <Link to="/login">Sign in</Link></p>
        </div>
        <div className="auth-footnote"><span><LockKeyhole size={13} /> Your password is securely hashed</span><span>EcoTrack Rwanda</span></div>
      </section>
      <aside className="auth-visual">
        <img src="/images/recycling-sort.jpg" alt="Clearly separated recycling and compost bins" />
        <div className="auth-visual-overlay" />
        <div className="auth-visual-copy">
          <span className="auth-quote-mark">“</span>
          <blockquote>Good things grow<br />when we care for<br /><em>where we live.</em></blockquote>
          <div className="auth-visual-rule" />
          <p>Your local knowledge can help make<br />a cleaner Rwanda possible.</p>
        </div>
        <span className="auth-image-credit">ECOTrack · COMMUNITY FIRST</span>
      </aside>
    </main>
  );
}
