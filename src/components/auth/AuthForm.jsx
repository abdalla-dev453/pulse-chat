import { useState } from "react";

// Inline SVG Icons (no external dependencies)
const EyeIcon = ({ visible }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="w-5 h-5"
  >
    {visible ? (
      <>
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ) : (
      <>
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </>
    )}
  </svg>
);

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
    <path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
      fill="#4285F4"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      fill="#EA4335"
    />
  </svg>
);

const GithubIcon = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
  </svg>
);

const MicrosoftIcon = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5">
    <rect x="2" y="2" width="9" height="9" rx="1.5" fill="#F25022" />
    <rect x="13" y="2" width="9" height="9" rx="1.5" fill="#7FBA00" />
    <rect x="2" y="13" width="9" height="9" rx="1.5" fill="#00A4EF" />
    <rect x="13" y="13" width="9" height="9" rx="1.5" fill="#FFB900" />
  </svg>
);

const socialIcons = {
  Google: <GoogleIcon />,
  GitHub: <GithubIcon />,
  Microsoft: <MicrosoftIcon />,
};

export const AuthForm = ({
  title,
  fields,
  submitLabel,
  onSubmit,
  isLoading,
  error,
  onErrorDismiss,
}) => {
  const [formData, setFormData] = useState(
    fields.reduce((acc, field) => ({ ...acc, [field.name]: "" }), {}),
  );
  const [focusedField, setFocusedField] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const hasValue = (name) => formData[name]?.length > 0;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await onSubmit(formData);
    } catch (err) {
      // Error is handled by parent
    }
  };

  const passwordField = fields.find((f) => f.type === "password");
  const nonPasswordFields = fields.filter((f) => f.type !== "password");

  return (
    <form onSubmit={handleSubmit} className="space-y-5 animate-slide-in-up">
      {/* === Premium Brand Title === */}
      <div className="text-center mb-4">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-400/20 backdrop-blur-xl mb-4 animate-fade-in-scale">
          <svg
            viewBox="0 0 24 24"
            className="w-7 h-7"
            fill="none"
            stroke="url(#brandGradient)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <defs>
              <linearGradient
                id="brandGradient"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#60A5FA" />
                <stop offset="100%" stopColor="#22D3EE" />
              </linearGradient>
            </defs>
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
          </svg>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-400 bg-clip-text text-transparent animate-gradient-shift">
          {title}
        </h1>
        <p className="mt-2 text-sm text-slate-500 font-medium tracking-wide">
          Sign in to your account to continue
        </p>
      </div>

      {/* === Error Alert === */}
      {error && (
        <div
          className="relative overflow-hidden rounded-xl bg-red-500/10 border border-red-500/25 px-4 py-3.5 animate-slide-in-up"
          role="alert"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              {/* Error icon */}
              <svg
                viewBox="0 0 24 24"
                className="w-5 h-5 mt-0.5 flex-shrink-0 text-red-400"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
              <span className="text-sm text-red-300 font-medium">{error}</span>
            </div>
            <button
              type="button"
              onClick={onErrorDismiss}
              className="flex-shrink-0 text-red-400/70 hover:text-red-300 transition-colors"
              aria-label="Dismiss error"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* === Form Fields === */}
      <div className="space-y-4">
        {/* Non-password fields (e.g., email) */}
        {nonPasswordFields.map((field, index) => (
          <div
            key={field.name}
            className="animate-slide-in-up"
            style={{ animationDelay: `${index * 0.08}s` }}
          >
            <div className="relative group">
              <input
                type={field.type}
                name={field.name}
                placeholder=" "
                autoComplete={field.name === "email" ? "email" : field.name}
                value={formData[field.name]}
                onChange={handleChange}
                onFocus={() => setFocusedField(field.name)}
                onBlur={() => setFocusedField(null)}
                disabled={isLoading}
                className={`
                  w-full px-4 pt-6 pb-2 rounded-xl 
                  bg-white/[0.04] border 
                  text-white placeholder-transparent
                  focus:outline-none transition-all duration-300
                  ${
                    focusedField === field.name
                      ? "border-blue-400/60 bg-blue-500/8 shadow-[0_0_25px_-5px_rgba(59,130,246,0.3)]"
                      : hasValue(field.name)
                        ? "border-slate-600/50 bg-white/[0.06]"
                        : "border-slate-700/40 bg-white/[0.03] hover:bg-white/[0.06]"
                  }
                  disabled:opacity-40 disabled:cursor-not-allowed
                  peer
                `}
                required
              />
              {/* Floating Label */}
              <label
                className={`
                  absolute left-4 transition-all duration-300 pointer-events-none
                  ${
                    focusedField === field.name || hasValue(field.name)
                      ? "text-[11px] font-semibold text-blue-400/80 top-2.5 tracking-wide uppercase"
                      : "text-sm text-slate-500 top-4 group-hover:text-slate-400"
                  }
                `}
              >
                {field.label}
              </label>
              {/* Animated focus ring */}
              <div
                className={`
                  absolute inset-0 rounded-xl pointer-events-none
                  transition-opacity duration-300
                  ${focusedField === field.name ? "opacity-100" : "opacity-0"}
                `}
              >
                <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-500/0 via-blue-500/8 to-cyan-500/0 animate-pulse" />
              </div>
            </div>
          </div>
        ))}

        {/* Password field with visibility toggle */}
        {passwordField && (
          <div
            key={passwordField.name}
            className="animate-slide-in-up"
            style={{ animationDelay: `${nonPasswordFields.length * 0.08}s` }}
          >
            <div className="relative group">
              <input
                type={showPassword ? "text" : "password"}
                name={passwordField.name}
                placeholder=" "
                autoComplete="current-password"
                value={formData[passwordField.name]}
                onChange={handleChange}
                onFocus={() => setFocusedField(passwordField.name)}
                onBlur={() => setFocusedField(null)}
                disabled={isLoading}
                className={`
                  w-full px-4 pt-6 pb-2 pr-12 rounded-xl
                  bg-white/[0.04] border
                  text-white placeholder-transparent
                  focus:outline-none transition-all duration-300
                  ${
                    focusedField === passwordField.name
                      ? "border-blue-400/60 bg-blue-500/8 shadow-[0_0_25px_-5px_rgba(59,130,246,0.3)]"
                      : hasValue(passwordField.name)
                        ? "border-slate-600/50 bg-white/[0.06]"
                        : "border-slate-700/40 bg-white/[0.03] hover:bg-white/[0.06]"
                  }
                  disabled:opacity-40 disabled:cursor-not-allowed
                  peer
                `}
                required
              />
              {/* Floating Label */}
              <label
                className={`
                  absolute left-4 transition-all duration-300 pointer-events-none
                  ${
                    focusedField === passwordField.name ||
                    hasValue(passwordField.name)
                      ? "text-[11px] font-semibold text-blue-400/80 top-2.5 tracking-wide uppercase"
                      : "text-sm text-slate-500 top-4 group-hover:text-slate-400"
                  }
                `}
              >
                {passwordField.label}
              </label>

              {/* Password Visibility Toggle */}
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className={`
                  absolute right-3 top-1/2 -translate-y-1/2
                  p-1.5 rounded-lg
                  text-slate-500 hover:text-slate-300
                  transition-all duration-200
                  ${hasValue(passwordField.name) ? "opacity-100" : "opacity-40"}
                  hover:bg-white/5
                `}
                tabIndex={-1}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                <EyeIcon visible={showPassword} />
              </button>

              {/* Animated focus ring */}
              <div
                className={`
                  absolute inset-0 rounded-xl pointer-events-none
                  transition-opacity duration-300
                  ${focusedField === passwordField.name ? "opacity-100" : "opacity-0"}
                `}
              >
                <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-500/0 via-blue-500/8 to-cyan-500/0 animate-pulse" />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* === Remember Me + Forgot Password Row === */}
      <div
        className="flex items-center justify-between animate-slide-in-up"
        style={{ animationDelay: `${fields.length * 0.08}s` }}
      >
        <label className="flex items-center gap-2.5 cursor-pointer group select-none">
          <div className="relative">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="sr-only"
            />
            <div
              className={`
                w-4.5 h-4.5 rounded-md border-2 transition-all duration-200
                ${
                  rememberMe
                    ? "bg-blue-500 border-blue-500 shadow-[0_0_12px_-2px_rgba(59,130,246,0.5)]"
                    : "border-slate-600/60 group-hover:border-slate-500/80 bg-transparent"
                }
              `}
            >
              {rememberMe && (
                <svg
                  viewBox="0 0 24 24"
                  className="w-full h-full text-white"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              )}
            </div>
          </div>
          <span className="text-sm text-slate-400 group-hover:text-slate-300 transition-colors font-medium">
            Remember me
          </span>
        </label>

        <button
          type="button"
          className="text-sm text-blue-400 hover:text-blue-300 font-medium transition-colors relative inline-flex items-center group"
          onClick={() => {}}
        >
          Forgot password?
          <span className="absolute -bottom-0.5 left-0 w-0 h-px bg-gradient-to-r from-blue-400 to-cyan-400 group-hover:w-full transition-all duration-300" />
        </button>
      </div>

      {/* === Submit Button === */}
      <button
        type="submit"
        disabled={isLoading}
        className="
          w-full mt-6 py-3.5 px-4 rounded-xl font-semibold text-white
          bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500
          bg-[length:200%_100%] animate-gradient-shift
          hover:shadow-[0_0_30px_-5px_rgba(59,130,246,0.5)]
          hover:scale-[1.02]
          active:scale-[0.98]
          disabled:from-slate-700 disabled:to-slate-700
          disabled:animate-none
          disabled:cursor-not-allowed
          disabled:scale-100
          disabled:shadow-none
          transition-all duration-300
          flex items-center justify-center gap-2.5
          relative overflow-hidden group
        "
      >
        {/* Shimmer sweep */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-in-out" />

        {isLoading ? (
          <>
            {/* Premium spinner */}
            <svg
              className="w-5 h-5 animate-spin"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="3"
                className="opacity-20"
              />
              <path
                d="M12 2a10 10 0 0 1 10 10"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
            <span>Signing in...</span>
          </>
        ) : (
          <>
            <span>{submitLabel}</span>
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4 group-hover:translate-x-0.5 transition-transform"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </>
        )}
      </button>

      {/* === Divider === */}
      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full h-px bg-gradient-to-r from-transparent via-slate-700/40 to-transparent" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-4 bg-slate-900/80 text-slate-500 font-medium">
            or continue with
          </span>
        </div>
      </div>

      {/* === Social Login Buttons === */}
      <div className="grid grid-cols-3 gap-3">
        {["Google", "GitHub", "Microsoft"].map((provider) => (
          <button
            key={provider}
            type="button"
            disabled={isLoading}
            className="
              relative overflow-hidden
              py-3 rounded-xl
              bg-white/[0.04] border border-slate-700/30
              hover:bg-white/[0.08] hover:border-slate-600/50
              hover:shadow-[0_0_20px_-8px_rgba(59,130,246,0.3)]
              text-slate-400 hover:text-white
              transition-all duration-300
              disabled:opacity-30 disabled:cursor-not-allowed
              flex items-center justify-center gap-2
              group/social
            "
            aria-label={`Sign in with ${provider}`}
          >
            <span className="group-hover/social:scale-110 transition-transform duration-300">
              {socialIcons[provider]}
            </span>
            <span className="text-sm font-medium hidden sm:inline">
              {provider}
            </span>
          </button>
        ))}
      </div>
    </form>
  );
};
