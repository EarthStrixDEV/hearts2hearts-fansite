"use client";

import { Component, type ReactNode } from "react";

type Props = {
  /** Rendered instead of the children once anything below throws. */
  fallback: ReactNode;
  /** Called once with the error, e.g. to tell the stage the whole scene is gone. */
  onError?: (error: unknown) => void;
  children: ReactNode;
};

/** Catches a render or load error below it (no WebGL context, a lost chunk, a bad model) so the page stays up. */
export class SceneBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    this.props.onError?.(error);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
