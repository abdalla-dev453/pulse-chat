import React from "react";

const PremiumLayout = ({ children }) => {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-surface-950 mesh-gradient flex items-center justify-center p-4 md:p-8">
      {/* Background Decorative Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-brand-primary/20 rounded-full blur-[120px] animate-pulse-slow" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-brand-secondary/20 rounded-full blur-[120px] animate-pulse-slow" />

      {/* Main Application Container */}
      <main className="relative z-10 w-full max-w-7xl h-[90vh] glass-panel rounded-[2rem] flex overflow-hidden shadow-[0_0_50px_-12px_rgba(0,0,0,0.5)]">
        {children}
      </main>

      {/* Mobile Backdrop Overlay (Conditional) */}
      <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-0 pointer-events-none md:hidden" />
    </div>
  );
};

export default PremiumLayout;
