import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { Logo } from './Logo';

interface State {
  failed: boolean;
}

/** Catches render errors anywhere below it so the app never shows a blank page. */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Unhandled UI error:', error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="flex min-h-screen flex-col items-center justify-center gap-5 bg-bg px-6 text-center">
        <Logo variant="mark" size="lg" />
        <h1 className="text-2xl font-bold">حدث خطأ غير متوقع</h1>
        <p className="max-w-md text-muted">تعطّلت هذه الصفحة. أعد تحميلها، وإن تكرر الأمر عُد إلى الصفحة الرئيسية.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button onClick={() => window.location.reload()}>إعادة تحميل الصفحة</Button>
          <Button variant="outline" onClick={() => window.location.assign('/')}>
            الصفحة الرئيسية
          </Button>
        </div>
      </div>
    );
  }
}
