import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthForm } from "../components/auth/AuthForm";
import { useAuth } from "../hooks/useAuth";

const Login = () => {
  const navigate = useNavigate();
  const { login, loading, error, clearError } = useAuth();
  const [localError, setLocalError] = useState(null);

  const handleSubmit = async (formData) => {
    setLocalError(null);
    try {
      await login(formData.email, formData.password);
      navigate("/chat");
    } catch (err) {
      setLocalError(err.message);
    }
  };

  return (
    <div className="min-h-screen w-full overflow-hidden bg-slate-950 flex flex-col items-center justify-center px-4 relative selection:bg-blue-500/30 selection:text-blue-200">
      {/* === Premium Ambient Background === */}
      <div className="absolute inset-0 -z-20 overflow-hidden pointer-events-none">
        {/* Base gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-[#0c1222] to-slate-950" />
        
        {/* Large soft radial glows */}
        <div className="absolute top-[-15%] left-[-10%] w-[600px] h-[600px] bg-blue-600/8 rounded-full blur-[150px]" />
        <div className="absolute bottom-[-15%] right-[-10%] w-[600px] h-[600px] bg-purple-600/8 rounded-full blur-[150px]" />
        <div className="absolute top-[40%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-cyan-500/5 rounded-full blur-[120px]" />
        
        {/* Orbiting accent dots */}
        <div className="absolute top-[20%] left-[15%] w-1.5 h-1.5 bg-blue-400/30 rounded-full animate-pulse" style={{ animationDuration: '4s' }} />
        <div className="absolute top-[60%] right-[20%] w-2 h-2 bg-cyan-400/20 rounded-full animate-pulse" style={{ animationDuration: '6s' }} />
        <div className="absolute bottom-[30%] left-[25%] w-1 h-1 bg-purple-400/25 rounded-full animate-pulse" style={{ animationDuration: '5s' }} />
      </div>

      {/* === High-Fidelity Micro Grid Overlay === */}
      <div 
        className="absolute inset-0 -z-10 opacity-[0.02] pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(148,163,184,0.08) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(148,163,184,0.08) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px'
        }}
      />

      {/* === Subtle vignette === */}
      <div className="absolute inset-0 -z-10 pointer-events-none bg-[radial-gradient(ellipse_at_center,_transparent_0%,_rgba(2,6,23,0.6)_100%)]" />

      {/* === Main Content Area === */}
      <div className="w-full max-w-md relative z-10 my-auto py-8">
        {/* === Main Card === */}
        <div className="relative overflow-hidden backdrop-blur-2xl bg-white/[0.03] border border-white/[0.06] rounded-3xl p-8 md:p-10 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)] transition-all duration-500">
          {/* === Premium Border Accents === */}
          {/* Top laser line */}
          <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-blue-500/60 to-transparent" />
          <div className="absolute top-0 left-1/4 right-1/4 h-[1px] bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent blur-[2px]" />
          
          {/* Bottom subtle glow */}
          <div className="absolute bottom-0 left-[20%] right-[20%] h-[1px] bg-gradient-to-r from-transparent via-blue-500/20 to-transparent" />

          {/* Corner accents */}
          <div className="absolute top-0 left-0 w-8 h-8 border-t-[1.5px] border-l-[1.5px] border-blue-500/20 rounded-tl-3xl" />
          <div className="absolute top-0 right-0 w-8 h-8 border-t-[1.5px] border-r-[1.5px] border-blue-500/20 rounded-tr-3xl" />
          <div className="absolute bottom-0 left-0 w-8 h-8 border-b-[1.5px] border-l-[1.5px] border-blue-500/20 rounded-bl-3xl" />
          <div className="absolute bottom-0 right-0 w-8 h-8 border-b-[1.5px] border-r-[1.5px] border-blue-500/20 rounded-br-3xl" />

          {/* === Form Content === */}
          <div className="relative z-10">
            <AuthForm
              title="Pulse Chat"
              fields={[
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
              submitLabel="Sign In"
              onSubmit={handleSubmit}
              isLoading={loading}
              error={localError || error}
              onErrorDismiss={clearError}
            />
          </div>

          {/* === Registration Link === */}
          <div className="mt-8 pt-6 border-t border-white/[0.06] relative z-10">
            <p className="text-center text-slate-500 text-sm">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="text-blue-400 hover:text-blue-300 font-semibold transition-colors duration-200 relative inline-flex items-center group"
              >
                Create account
                <span className="absolute -bottom-0.5 left-0 w-0 h-[1.5px] bg-gradient-to-r from-blue-400 to-cyan-400 group-hover:w-full transition-all duration-300 ease-out" />
              </Link>
            </p>
          </div>
        </div>

        {/* === Trust & Security Indicators === */}
        <div className="mt-6 flex items-center justify-center gap-5 text-xs font-medium tracking-wide text-slate-600">
          <span className="flex items-center gap-2">
            <span className="relative flex w-2 h-2">
              <span className="absolute inset-0 w-2 h-2 bg-emerald-400/60 rounded-full animate-ping" />
              <span className="relative w-2 h-2 bg-emerald-400 rounded-full" />
            </span>
            Encrypted
          </span>
          <span className="w-1 h-1 rounded-full bg-slate-700" />
          <span className="flex items-center gap-1.5">
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            AES-256
          </span>
          <span className="w-1 h-1 rounded-full bg-slate-700" />
          <span className="flex items-center gap-1.5">
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            SOC 2
          </span>
        </div>

        {/* === Feature Highlights === */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          {[
            { label: "Real-time Messaging", icon: (
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            )},
            { label: "End-to-End Encrypted", icon: (
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            )},
          ].map((feature) => (
            <div
              key={feature.label}
              className="group relative overflow-hidden backdrop-blur-xl bg-white/[0.02] border border-white/[0.05] rounded-2xl p-3.5 hover:bg-white/[0.04] hover:border-white/[0.08] transition-all duration-300"
            >
              <div className="flex items-center gap-2.5">
                <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 group-hover:bg-blue-500/15 group-hover:scale-105 transition-all duration-300">
                  {feature.icon}
                </div>
                <p className="text-xs font-semibold text-slate-400 group-hover:text-slate-300 transition-colors">
                  {feature.label}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* === Footer === */}
      <div className="w-full text-center pb-5 text-xs tracking-wider text-slate-700 font-medium mt-auto relative z-10">
        <span className="inline-flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/50" />
          © 2026 Pulse Chat. All systems operational.
        </span>
      </div>
    </div>
  );
};

export default Login;