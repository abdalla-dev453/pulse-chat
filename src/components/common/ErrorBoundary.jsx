import { Component } from "react";

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Error caught by boundary:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="h-screen flex items-center justify-center bg-linear-to-br from-slate-900 via-slate-800 to-slate-900">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-red-400 mb-4">Oops!</h1>
            <p className="text-slate-400 mb-6">Something went wrong</p>
            <button
              onClick={() => this.setState({ hasError: false })}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
            >
              Try Again
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
