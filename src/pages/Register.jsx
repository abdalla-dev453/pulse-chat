import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthForm } from "../components/auth/AuthForm";
import { useAuth } from "../hooks/useAuth";

const Register = () => {
  const navigate = useNavigate();
  const { register, loading, error, clearError } = useAuth();
  const [localError, setLocalError] = useState(null);

  const handleSubmit = async (formData) => {
    setLocalError(null);

    // Validate password length
    if (formData.password.length < 6) {
      setLocalError("Password must be at least 6 characters");
      return;
    }

    try {
      await register(formData.username, formData.email, formData.password);
      navigate("/chat");
    } catch (err) {
      setLocalError(err.message);
    }
  };

  return (
    <div className="min-h-screen overflow-hidden bg-linear-to-br from-slate-950 via-green-900 to-slate-950 flex items-center justify-center px-4 relative">
      {/* === Premium Background Elements === */}
      <div className="absolute inset-0 -z-20">
        <div className="absolute inset-0 bg-linear-to-br from-green-900/20 via-emerald-900/10 to-slate-900/20" />
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-green-500/10 rounded-full blur-3xl animate-float animation-duration-[8s]" />
        <div
          className="absolute top-1/2 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl animate-float animation-duration-[10s]"
          style={{ animationDelay: "-2s" }}
        />
        <div
          className="absolute bottom-0 left-1/3 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-float animation-duration-[12s]"
          style={{ animationDelay: "-4s" }}
        />
      </div>

      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-20 right-20 w-80 h-80 bg-linear-to-br from-green-600 to-emerald-600 rounded-full blur-3xl opacity-20 animate-pulse" />
        <div
          className="absolute bottom-32 left-20 w-96 h-96 bg-linear-to-br from-teal-600 to-cyan-600 rounded-full blur-3xl opacity-15 animate-pulse"
          style={{ animationDelay: "1s" }}
        />
      </div>

      {/* === Main Container === */}
      <div className="w-full max-w-md relative z-10">
        <div className="glass-effect-premium rounded-3xl p-8 md:p-10 shadow-2xl animate-fadeInScale">
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-24 h-1 bg-linear-to-r from-transparent via-green-400 to-transparent rounded-full" />

          <AuthForm
            title="Create Account"
            fields={[
              {
                name: "username",
                type: "text",
                label: "Username",
                placeholder: "john_doe",
              },
              {
                name: "email",
                type: "email",
                label: "Email",
                placeholder: "you@example.com",
              },
              {
                name: "password",
                type: "password",
                label: "Password",
                placeholder: "••••••••",
              },
            ]}
            submitLabel="Register"
            onSubmit={handleSubmit}
            isLoading={loading}
            error={localError || error}
            onErrorDismiss={clearError}
          />

          <div className="mt-8 pt-6 border-t border-slate-700/30">
            <p className="text-center text-slate-400 text-sm">
              Already have an account?{" "}
              <Link
                to="/"
                className="text-green-400 hover:text-green-300 font-semibold transition-smooth duration-300 relative group"
              >
                Login
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-linear-to-r from-green-400 to-emerald-400 group-hover:w-full transition-all duration-300" />
              </Link>
            </p>
          </div>

          <div className="mt-6 pt-4 flex items-center justify-center gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              Secure
            </span>
            <span className="hidden sm:inline">•</span>
            <span className="hidden sm:inline">Privacy Protected</span>
          </div>
        </div>

        <div
          className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4 animate-slideInUp"
          style={{ animationDelay: "0.3s" }}
        >
          {[
            { icon: "🛡️", label: "Private" },
            { icon: "🚀", label: "Fast Setup" },
          ].map((feature) => (
            <div
              key={feature.label}
              className="glass-effect rounded-xl p-4 text-center hover:border-green-400/30 transition-smooth group cursor-pointer"
            >
              <div className="text-2xl mb-2 group-hover:scale-125 transition-transform duration-300">
                {feature.icon}
              </div>
              <p className="text-xs text-slate-400 group-hover:text-slate-300">
                {feature.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="absolute bottom-6 left-0 right-0 text-center text-xs text-slate-600">
        © 2026 Pulse Chat. All rights reserved.
      </div>
    </div>
  );
};

export default Register;
