/**
 * Prefixes every console line of this process with the Korean time, e.g.
 * "[12-02 14:03:05] [price-scheduler run=k3f9 …] …", so the worker's
 * terminal shows when each collection step happened. Imported first by
 * scripts/worker.ts so it is in place before anything else logs.
 *
 * Only for local scripts: Vercel's log viewer already timestamps each line.
 */
const format = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

function stamp(): string {
  const p = Object.fromEntries(format.formatToParts(new Date()).map((x) => [x.type, x.value]));
  return `[${p.month}-${p.day} ${p.hour}:${p.minute}:${p.second}]`;
}

for (const method of ["log", "info", "warn", "error"] as const) {
  const original = console[method].bind(console);
  console[method] = (...args: unknown[]) => {
    // Keep a format string ("%s") working by joining it to the stamp.
    if (typeof args[0] === "string") original(`${stamp()} ${args[0]}`, ...args.slice(1));
    else original(stamp(), ...args);
  };
}

export {};
