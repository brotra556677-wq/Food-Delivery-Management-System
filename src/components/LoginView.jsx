import { useEffect, useState } from "react";

const DEMO_CREDENTIALS = {
  admin: {
    email: "admin@delivery.local",
    password: "123",
  },
  customer: {
    email: "customer@delivery.local",
    password: "321",
  },
};

export default function LoginView({ onLogin, loading = false, error = "" }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formKey, setFormKey] = useState(0);

  useEffect(() => {
    setEmail("");
    setPassword("");
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    onLogin?.({
      email: email.trim(),
      password,
    });
  };

  const handleDemoLogin = (role) => {
    const creds = DEMO_CREDENTIALS[role];
    if (!creds) return;
    setEmail(creds.email);
    setPassword(creds.password);
    onLogin?.(creds);
  };

  const handleClear = () => {
    setEmail("");
    setPassword("");
    setFormKey((k) => k + 1);
  };

  return (
    <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm border border-slate-100">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900 mb-6">
        Sign in to workspace
      </h1>

      <form
        key={formKey}
        onSubmit={handleSubmit}
        autoComplete="off"
        className="space-y-4"
      >
        {/* Dummy inputs to discourage browser autofill */}
        <input
          type="text"
          name="prevent_autofill_user"
          autoComplete="username"
          tabIndex={-1}
          aria-hidden="true"
          className="hidden"
        />
        <input
          type="password"
          name="prevent_autofill_pass"
          autoComplete="current-password"
          tabIndex={-1}
          aria-hidden="true"
          className="hidden"
        />

        <div>
          <input
            type="email"
            name="workspace_email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="off"
            required
            className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
          />
        </div>

        <div>
          <input
            type="password"
            name="workspace_password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            required
            className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
          />
        </div>

        {error ? (
          <p className="text-sm text-red-600" role="alert">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-[#050816] py-3 text-sm font-medium text-white hover:bg-slate-900 disabled:opacity-60 transition"
        >
          {loading ? "Signing In..." : "Sign In"}
        </button>
      </form>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={loading}
          onClick={() => handleDemoLogin("admin")}
          className="rounded-xl border border-amber-200 bg-amber-50/60 px-3 py-2.5 text-sm font-medium text-amber-700 hover:bg-amber-50 disabled:opacity-60 transition"
        >
          Admin Demo (123)
        </button>

        <button
          type="button"
          disabled={loading}
          onClick={() => handleDemoLogin("customer")}
          className="rounded-xl border border-emerald-200 bg-emerald-50/60 px-3 py-2.5 text-sm font-medium text-emerald-700 hover:bg-emerald-50 disabled:opacity-60 transition"
        >
          Customer Demo (321)
        </button>
      </div>

      {(email || password) && (
        <button
          type="button"
          onClick={handleClear}
          className="mt-3 w-full text-xs text-slate-400 hover:text-slate-600"
        >
          Clear fields
        </button>
      )}
    </div>
  );
}
