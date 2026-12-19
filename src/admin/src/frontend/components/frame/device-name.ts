// "Edge on Windows", from what the browser says about itself. The first match
// wins, and the order matters: Edge also says Chrome, and Chrome says Safari.
const BROWSERS = [
  [/Edg/, "Edge"],
  [/OPR/, "Opera"],
  [/Firefox|FxiOS/, "Firefox"],
  [/Chrome|CriOS/, "Chrome"],
  [/Safari/, "Safari"],
] as const;
const SYSTEMS = [
  [/iPhone/, "iPhone"],
  [/iPad/, "iPad"],
  [/Android/, "Android"],
  [/Windows/, "Windows"],
  [/Mac OS/, "Mac"],
  [/Linux/, "Linux"],
] as const;

const find = (list: typeof BROWSERS | typeof SYSTEMS, agent: string) => list.find(([pattern]) => pattern.test(agent))?.[1];

export function deviceName(userAgent?: string | null) {
  const agent = userAgent ?? "";
  const browser = find(BROWSERS, agent);
  const system = find(SYSTEMS, agent);
  return { name: [browser, system].filter(Boolean).join(" on ") || "Unknown device", phone: /iPhone|Android.*Mobile/.test(agent) };
}
