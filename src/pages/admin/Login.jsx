import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthContext";

export default function Login() {
  const { login, user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-obsidian text-seafoam">
        Loading...
      </div>
    );
  }

  if (user && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await login(email, password);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err.message || "Unable to sign in.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-obsidian px-6 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slateocean/60 bg-midnight p-8 shadow-xl">
        <div className="mb-8 text-center">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.3em] text-steelteal">
            tidepool.log
          </p>

          <h1 className="font-display text-3xl font-bold text-white">
            Welcome back.
          </h1>

          <p className="mt-2 text-sm text-seafoam/60">
            Sign in to manage your little corner of the internet.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label className="text-sm text-seafoam" htmlFor="email">
              Email
            </label>

            <input
              id="email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-lg border border-slateocean bg-obsidian px-4 py-3 text-white outline-none focus:border-steelteal"
              placeholder="you@example.com"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm text-seafoam" htmlFor="password">
              Password
            </label>

            <input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-lg border border-slateocean bg-obsidian px-4 py-3 text-white outline-none focus:border-steelteal"
              placeholder="Your password"
            />
          </div>

          {error && (
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-steelteal px-4 py-3 font-semibold text-obsidian transition hover:opacity-90 disabled:opacity-50"
          >
            {submitting ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center font-mono text-[10px] text-seafoam/40">
          PRIVATE ADMIN ACCESS
        </p>
      </div>
    </main>
  );
}
