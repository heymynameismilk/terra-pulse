import { Component, type ReactNode } from "react";

interface Props {
  fallback: (retry: () => void) => ReactNode;
  onReset?: () => void;
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  private readonly retry = () => {
    this.props.onReset?.();
    this.setState({ hasError: false });
  };

  render(): ReactNode {
    return this.state.hasError ? this.props.fallback(this.retry) : this.props.children;
  }
}
