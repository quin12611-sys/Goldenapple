import React from 'react';
import { GoldenAppleEmblem } from './RoyalIcons';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    console.error('Application ErrorBoundary caught:', error.message);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0B090A] text-[#F6F1E7] flex items-center justify-center px-6">
          <div className="max-w-md text-center p-10 border border-[#D4AF37]/30 bg-[#120D10]">
            <GoldenAppleEmblem className="w-12 h-12 mx-auto mb-4" />
            <h1 className="font-display text-3xl text-[#F6F1E7] mb-3">
              Đã xảy ra gián đoạn
            </h1>
            <p className="text-sm text-[#C6B9AB] leading-relaxed mb-6">
              Cung điện tạm thời gặp sự cố khi tải dữ liệu. Vui lòng tải lại trang để tiếp tục hành trình.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[44px] px-6 py-2.5 bg-[#640E1D] border border-[#D4AF37]/60 text-sm text-[#F6F1E7] hover:bg-[#821528] transition-colors cursor-pointer"
            >
              Tải lại trang
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
