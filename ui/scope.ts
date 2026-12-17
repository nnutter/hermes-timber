import { useSyncExternalStore } from "react";
import { gatewayActivationEpoch, host } from "@hermes/plugin-sdk";

// Hermes 1.0 points host.state.profile at the agent the plugin is being used
// for (the focused chat's owner) and scopes ctx.rest / ctx.socket to it, while
// a unified package's desktop half stays app-level. A pane therefore must not
// re-key when chat focus moves to another agent. The gateway identity is the
// socket's own agent, connection, and activation epoch.
function servingAgent(): string {
  return (host.state.gatewayProfile ?? host.state.profile).get();
}

// Include the epoch even if both connections expose the same agent name.
export function scopeKey(): string {
  return JSON.stringify([
    gatewayActivationEpoch(),
    host.state.connectionId.get(),
    servingAgent(),
  ]);
}

// The agent the next ctx.rest call reaches: the focused chat's owner, a
// draft's agent, else the gateway's own agent.
export function requestAgent(): string {
  return host.state.profile.get();
}

function snapshot(): string {
  return JSON.stringify([
    scopeKey(),
    host.state.gateway.get(),
    host.state.cwd.get(),
    requestAgent(),
  ]);
}

function subscribe(changed: () => void): () => void {
  const disposers = [
    host.state.connectionId.listen(changed),
    host.state.profile.listen(changed),
    ...(host.state.gatewayProfile
      ? [host.state.gatewayProfile.listen(changed)]
      : []),
    host.state.gateway.listen(changed),
    host.state.cwd.listen(changed),
    host.onEvent("*", changed),
  ];
  return () => disposers.forEach((dispose) => dispose());
}

export function useScope(): {
  key: string;
  agent: string;
  serving: string;
  online: boolean;
  cwd: string;
} {
  const value = JSON.parse(
    useSyncExternalStore(subscribe, snapshot, snapshot),
  ) as [string, string, string, string];
  return {
    key: value[0],
    online: value[1] === "open",
    cwd: value[2],
    agent: value[3],
    serving: servingAgent(),
  };
}

export function assertScope(key: string, agent: string): void {
  if (
    scopeKey() !== key ||
    requestAgent() !== agent ||
    host.state.gateway.get() !== "open"
  ) {
    throw new Error(
      "The gateway or agent changed, or the gateway is offline. Refresh Timber before continuing.",
    );
  }
}
