interface LogLevelStyle {
  label: string;
  value: string;
  /** Solid colour, for the row gutter and the filter dots */
  dot: string;
  text: string;
  /** Row tint. Only set for levels that need attention. */
  row: string;
}

export const LOG_LEVELS: LogLevelStyle[] = [
  {
    label: "Fatal",
    value: "fatal",
    dot: "bg-red-800",
    text: "text-red-800",
    row: "bg-red-100/70",
  },
  {
    label: "Error",
    value: "error",
    dot: "bg-red-500",
    text: "text-red-700",
    row: "bg-red-50/70",
  },
  {
    label: "Warn",
    value: "warn",
    dot: "bg-amber-400",
    text: "text-amber-700",
    row: "bg-amber-50/60",
  },
  {
    label: "Info",
    value: "info",
    dot: "bg-sky-500",
    text: "text-sky-700",
    row: "",
  },
  {
    label: "Debug",
    value: "debug",
    dot: "bg-slate-400",
    text: "text-slate-600",
    row: "",
  },
  {
    label: "Trace",
    value: "trace",
    dot: "bg-slate-300",
    text: "text-slate-500",
    row: "",
  },
  {
    label: "Time",
    value: "time",
    dot: "bg-violet-400",
    text: "text-violet-700",
    row: "",
  },
];

const FALLBACK = LOG_LEVELS.find((level) => level.value === "debug")!;

export const getLogLevel = (value: string) =>
  LOG_LEVELS.find((level) => level.value === value) ?? FALLBACK;
