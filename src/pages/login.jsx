import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import Spinner from "react-bootstrap/Spinner";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";
import logo from "../assets/images/logo.png";
import "../styles/login.css";

const Login = () => {
  const { login, status } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get("next")?.startsWith("/manage/") ? params.get("next") : "/manage/dashboard";

  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "Login · Sarnia Hindu Society";
    return () => {
      document.title = "Sarnia Hindu Society - We are Hindu community in Sarnia";
    };
  }, []);

  if (status === "authenticated") return <Navigate to={next} replace />;

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome${user.name ? `, ${user.name}` : ""}!`);
      navigate(next, { replace: true });
    } catch (err) {
      setError(err.status === 400 ? "Incorrect email or password." : err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <section className="login-art" aria-hidden="true">
        <div className="login-art__inner">
          <img src={logo} alt="" className="login-art__logo" />
          <h2>Sarnia Hindu Society</h2>
          <p>Website management</p>
          <ul>
            <li><i className="fa-solid fa-calendar-days"></i> Events &amp; festival cards</li>
            <li><i className="fa-solid fa-images"></i> Photo albums</li>
            <li><i className="fa-solid fa-user-tie"></i> Board members &amp; schedule</li>
            <li><i className="fa-solid fa-envelope-open-text"></i> Visitor queries</li>
          </ul>
        </div>
      </section>

      <section className="login-panel">
        <form className="login-card" onSubmit={handleSubmit} noValidate>
          <img src={logo} alt="Sarnia Hindu Society" className="login-card__logo" />
          <h1>Sign in</h1>
          <p className="login-card__lead">Use your admin account to manage the website.</p>

          {error && (
            <div className="login-error" role="alert">
              <i className="fa-solid fa-circle-exclamation me-2"></i>
              {error}
            </div>
          )}

          <label htmlFor="login-email">Email</label>
          <div className="login-input">
            <i className="fa-regular fa-envelope" aria-hidden="true"></i>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="username"
              placeholder="you@example.com"
              value={form.email}
              onChange={onChange}
              required
              autoFocus
            />
          </div>

          <label htmlFor="login-password">Password</label>
          <div className="login-input">
            <i className="fa-solid fa-lock" aria-hidden="true"></i>
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Your password"
              value={form.password}
              onChange={onChange}
              required
            />
            <button
              type="button"
              className="login-input__toggle"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              <i className={`fa-regular ${showPassword ? "fa-eye-slash" : "fa-eye"}`}></i>
            </button>
          </div>

          <button type="submit" className="login-submit" disabled={submitting || !form.email || !form.password}>
            {submitting ? <Spinner animation="border" size="sm" /> : "Sign in"}
          </button>

          <Link to="/" className="login-back">
            <i className="fa-solid fa-arrow-left me-2"></i>Back to website
          </Link>
        </form>
      </section>
    </div>
  );
};

export default Login;
