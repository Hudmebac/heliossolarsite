// The ecosystem simulator now runs on the shared model in lib/energy.ts, the
// same file the roof designer and the calculator use. This module stays as the
// import point for the ecosystem page so that surface does not change.
export * from "./energy";
