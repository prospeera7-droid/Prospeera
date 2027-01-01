import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

function parseFriendlyError(error: Error): string {
  try {
    const parsed = JSON.parse(error.message) as { error?: string; operationType?: string };
    if (parsed && typeof parsed.error === 'string') {
      if (parsed.error.toLowerCase().includes('permission')) {
        return 'You do not have permission to view or update this record. Please sign in with an authorized account.';
      }
      return parsed.error;
    }
  } catch {
    // Not a structured JSON FirestoreErrorInfo payload.
  }
  return error.message || 'An unexpected error occurred. Please reload and try again.';
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: parseFriendlyError(error),
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Unhandled application error:', error, info.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false, message: '' });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background p-6">
          <Card className="max-w-lg w-full bg-background/90 shadow-xl">
            <CardHeader>
              <div className="flex items-center gap-3 text-primary">
                <AlertTriangle className="h-6 w-6 shrink-0" />
                <CardTitle>Something went wrong</CardTitle>
              </div>
              <CardDescription>{this.state.message}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={this.handleReset} className="w-full rounded-full">
                <RotateCcw className="mr-2 h-4 w-4" />
                Return Home
              </Button>
            </CardContent>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}
