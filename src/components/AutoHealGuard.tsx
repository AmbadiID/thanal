import React, { Component, type ReactNode } from "react";

interface Props { children: ReactNode; }
interface State { errMsg: string | null; }

export class AutoHealGuard extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { errMsg: null };
  }
  static getDerivedStateFromError(error: Error): State {
    return { errMsg: error?.message || String(error) };
  }
  render() {
    if (this.state.errMsg) {
      return (
        <div className="flex h-dvh flex-col items-center justify-center bg-white p-6 text-center">
          <p className="text-sm font-bold text-red-600">{this.state.errMsg}</p>
          <button
            onClick={() => {
              this.setState({ errMsg: null });
            }}
            className="mt-4 rounded-full bg-emerald-600 px-5 py-2 text-xs font-bold text-white"
          >
            Back
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export function startAutoUpdateWatcher() {}
