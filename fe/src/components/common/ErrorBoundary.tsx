import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import i18n from '../../i18n';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('BHTT ErrorBoundary caught an unhandled rendering error:', error, errorInfo);
    this.setState({ errorInfo });
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.reload();
  };

  private handleGoHome = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.href = '/';
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      const t = i18n.t.bind(i18n);

      return (
        <div
          role="alert"
          className="min-h-[500px] flex items-center justify-center p-6 bg-heritage-gray font-sans"
        >
          <div className="w-full max-w-lg bg-heritage-surfaceElevated rounded-lg shadow-heritage-modal overflow-hidden">
            {/* Header 56px chuẩn BHTT */}
            <div className="h-14 min-h-[56px] px-6 bg-heritage-indigo text-heritage-paper flex items-center justify-between border-b border-heritage-bronze/40">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-heritage-goldLight">
                  {t('common.popupTitle')}
                </span>
                <span className="text-heritage-paper/40" aria-hidden="true">
                  |
                </span>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-heritage-paper/90">
                  <AlertTriangle className="w-4 h-4 text-heritage-goldLight" />
                  <span>{t('error.systemNotice')}</span>
                </div>
              </div>
            </div>

            {/* Nội dung thông báo lỗi */}
            <div className="p-6 space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-heritage-danger/10 border border-heritage-danger/30 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-6 h-6 text-heritage-danger" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-heritage-inkDark mb-1">
                    {t('error.pageTitle')}
                  </h3>
                  <p className="text-[13px] text-heritage-subtext leading-relaxed">
                    {t('error.pageDesc')}
                  </p>
                </div>
              </div>

              {import.meta.env.DEV && this.state.error && (
                <div className="p-3 bg-heritage-danger/10 border border-heritage-danger/25 rounded-lg text-xs font-mono text-heritage-danger max-h-36 overflow-auto">
                  {this.state.error.toString()}
                </div>
              )}

              {/* Thanh thao tác chuẩn Neo-Heritage */}
              <div className="pt-4 border-t border-heritage-border flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={this.handleGoHome}
                  className="px-5 py-2.5 rounded-lg text-sm font-semibold text-heritage-inkDark bg-heritage-surface hover:bg-heritage-border border border-heritage-border transition-colors flex items-center gap-2 cursor-pointer active:scale-[0.98]"
                >
                  <Home className="w-4 h-4" />
                  <span>{t('error.goHome')}</span>
                </button>
                <button
                  type="button"
                  onClick={this.handleReset}
                  className="px-6 py-2.5 rounded-lg text-sm font-bold text-heritage-paper bg-heritage-red hover:bg-heritage-hoverRed shadow-heritage-card flex items-center gap-2 transition-colors cursor-pointer active:scale-[0.98]"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>{t('error.reload')}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
