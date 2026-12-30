import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'אירעה שגיאה בלתי צפויה באפליקציה.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Uncaught UI error:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen bg-[#111111] text-white flex items-center justify-center p-6"
        >
          <div className="max-w-md w-full bg-[#1A1A1A] border border-white/10 rounded-2xl p-8 text-center">
            <h1 className="text-2xl font-bold text-[#FFD700] mb-3">
              אופס, המיקרופון התנתק לרגע
            </h1>
            <p className="text-sm text-neutral-300 leading-relaxed mb-6">
              משהו השתבש בתצוגה. נסה לטעון מחדש כדי לחזור לבמה.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 bg-[#FFD700] text-[#111111] font-bold px-6 py-3 rounded-xl hover:bg-[#ffe033] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              טען מחדש
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
