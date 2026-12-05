import { Component, type ReactNode } from 'react';

interface Props { children: ReactNode; fallback: ReactNode; }
interface State { failed: boolean; }

/** A renderer failure should preserve the surrounding apartment tools instead of leaving a blank page. */
export class SceneErrorBoundary extends Component<Props, State> {
  state: State = { failed:false };
  static getDerivedStateFromError(): State { return { failed:true }; }
  componentDidCatch(error: unknown) { console.warn('3D renderer unavailable; showing the non-WebGL fallback.', error); }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}
