// Browser polyfill for libraries (sockjs-client, stompjs) that expect Node's `global`
if (typeof globalThis !== "undefined" && typeof (globalThis as any).global === "undefined") {
  ;(globalThis as any).global = globalThis
}

export {}
