import { Toaster } from "@/components/ui/sonner";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  useClearCountdown,
  useGetCountdown,
  useSetCountdown,
} from "./hooks/useQueries";

function pad(n: number) {
  return String(Math.max(0, n)).padStart(2, "0");
}

function getTimeLeft(targetMs: number) {
  const diff = targetMs - Date.now();
  if (diff <= 0)
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { days, hours, minutes, seconds, expired: false };
}

function CountdownUnit({
  value,
  label,
  running,
}: {
  value: string;
  label: string;
  running: boolean;
}) {
  const prevRef = useRef(value);
  const [animKey, setAnimKey] = useState(0);

  useEffect(() => {
    if (prevRef.current !== value) {
      prevRef.current = value;
      setAnimKey((k) => k + 1);
    }
  }, [value]);

  return (
    <div className="countdown-unit">
      <div className={`digit-panel${running ? " running" : ""}`}>
        <div className="countdown-digit-wrap">
          <span key={animKey} className="countdown-digit digit-slide">
            {value}
          </span>
        </div>
      </div>
      <span className="countdown-label">{label}</span>
    </div>
  );
}

function Separator({ pulse }: { pulse: boolean }) {
  return (
    <span className={`countdown-separator${pulse ? " pulse" : ""}`}>:</span>
  );
}

export default function App() {
  const { data: countdown, isLoading } = useGetCountdown();
  const { mutate: setCountdown, isPending } = useSetCountdown();
  const { mutate: clearCountdown } = useClearCountdown();

  const [eventName, setEventName] = useState("");
  const [dateValue, setDateValue] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    expired: false,
  });
  const [targetMs, setTargetMs] = useState<number | null>(null);
  const [eventLabel, setEventLabel] = useState("");
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Auto-start when a saved countdown is loaded from the backend
  useEffect(() => {
    if (countdown) {
      const ms = Number(countdown.targetTime / 1_000_000n);
      setTargetMs(ms);
      setEventLabel(countdown.eventLabel);
      if (ms > Date.now()) {
        setIsRunning(true);
      }
    }
  }, [countdown]);

  useEffect(() => {
    if (targetMs === null || !isRunning) {
      if (tickRef.current) {
        clearInterval(tickRef.current);
        tickRef.current = null;
      }
      return;
    }
    const tick = () => setTimeLeft(getTimeLeft(targetMs));
    tick();
    tickRef.current = setInterval(tick, 1000);
    return () => {
      if (tickRef.current) clearInterval(tickRef.current);
    };
  }, [targetMs, isRunning]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dateValue) {
      toast.error("Please select a target date");
      return;
    }
    const ms = new Date(dateValue).getTime();
    if (Number.isNaN(ms)) {
      toast.error("Invalid date");
      return;
    }
    const nanoseconds = BigInt(ms) * 1_000_000n;
    const label = eventName.trim() || "COUNTDOWN";

    setTargetMs(ms);
    setEventLabel(label);
    setIsRunning(true);
    toast.success("Countdown started!");

    setCountdown(
      { targetTime: nanoseconds, eventLabel: label },
      { onError: () => toast.error("Failed to save countdown") },
    );
  };

  const handleReset = () => {
    setIsRunning(false);
    setTargetMs(null);
    setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, expired: false });
    setEventLabel("");
    setEventName("");
    setDateValue("");
    clearCountdown(undefined, {
      onError: () => toast.error("Failed to clear saved countdown"),
    });
  };

  const currentYear = new Date().getFullYear();
  const hostname = encodeURIComponent(window.location.hostname);

  return (
    <div
      className="relative min-h-screen flex flex-col items-center justify-between px-4 py-14 overflow-hidden"
      style={{ backgroundColor: "#ffffff" }}
    >
      {/* Header */}
      <motion.header
        className="relative z-10 w-full max-w-5xl text-center mb-4"
        initial={{ opacity: 0, y: -18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: "easeOut" }}
      >
        <p className="header-eyebrow">— Retro Countdown —</p>
        <h1 className="header-title">Count Every Second</h1>
      </motion.header>

      <main className="relative z-10 w-full max-w-5xl flex flex-col items-center">
        {/* Clock hero */}
        <motion.div
          data-ocid="countdown.panel"
          className="flex flex-col items-center w-full"
          style={{ paddingTop: "48px", paddingBottom: "40px" }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.12 }}
        >
          {/* Event label badge */}
          <div
            style={{
              minHeight: "34px",
              display: "flex",
              alignItems: "center",
              marginBottom: "40px",
            }}
          >
            <AnimatePresence mode="wait">
              {eventLabel ? (
                <motion.div
                  key={eventLabel}
                  className="countdown-badge"
                  initial={{ opacity: 0, scale: 0.88, y: 4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                >
                  {eventLabel}
                </motion.div>
              ) : (
                <motion.p
                  key="no-event"
                  className="badge-placeholder"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  {isLoading ? "Loading\u2026" : "Set a countdown below"}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          {/* Digits or Times Up */}
          <AnimatePresence mode="wait">
            {timeLeft.expired && targetMs !== null ? (
              <motion.div
                key="expired"
                data-ocid="countdown.success_state"
                className="flex flex-col items-center justify-center gap-5"
                style={{ padding: "48px 0" }}
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
              >
                <span className="times-up-text">Time&apos;s Up!</span>
                <p className="times-up-label">
                  {eventLabel || "Countdown complete"}
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="digits"
                className="flex items-end justify-center"
                style={{ gap: "clamp(8px, 2vw, 20px)" }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <CountdownUnit
                  value={pad(timeLeft.days)}
                  label="Days"
                  running={isRunning}
                />
                <Separator pulse={isRunning} />
                <CountdownUnit
                  value={pad(timeLeft.hours)}
                  label="Hours"
                  running={isRunning}
                />
                <Separator pulse={isRunning} />
                <CountdownUnit
                  value={pad(timeLeft.minutes)}
                  label="Minutes"
                  running={isRunning}
                />
                <Separator pulse={isRunning} />
                <CountdownUnit
                  value={pad(timeLeft.seconds)}
                  label="Seconds"
                  running={isRunning}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Divider */}
        <motion.div
          className="section-rule"
          initial={{ opacity: 0, scaleX: 0.4 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ duration: 0.6, delay: 0.35 }}
        />

        {/* Reset Button */}
        <motion.div
          className="flex items-center"
          style={{ padding: "32px 0 48px" }}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.32 }}
        >
          <button
            data-ocid="countdown.delete_button"
            type="button"
            onClick={handleReset}
            className="btn-ghost"
          >
            &#8634; Reset
          </button>
        </motion.div>

        {/* Form */}
        <motion.section
          className="w-full max-w-md"
          style={{ paddingBottom: "16px" }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.42 }}
        >
          <div className="countdown-card">
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <label htmlFor="event-name" className="field-label">
                  Event Name
                </label>
                <input
                  id="event-name"
                  data-ocid="event.input"
                  type="text"
                  value={eventName}
                  onChange={(e) => setEventName(e.target.value)}
                  placeholder="Launch Day, Birthday\u2026"
                  maxLength={64}
                  className="countdown-input"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="target-date" className="field-label">
                  Target Date &amp; Time
                </label>
                <input
                  id="target-date"
                  data-ocid="countdown.input"
                  type="datetime-local"
                  value={dateValue}
                  onChange={(e) => setDateValue(e.target.value)}
                  className="countdown-input"
                  required
                />
              </div>
              <button
                data-ocid="countdown.submit_button"
                type="submit"
                disabled={isPending}
                className="btn-submit"
              >
                {isPending ? "Saving\u2026" : "Set Countdown"}
              </button>
            </form>
          </div>
        </motion.section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 mt-14 text-center">
        <p className="footer-text">
          &copy; {currentYear} Built with &#9829; using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${hostname}`}
            target="_blank"
            rel="noopener noreferrer"
            className="footer-link"
          >
            caffeine.ai
          </a>
        </p>
      </footer>

      <Toaster position="bottom-right" />
    </div>
  );
}
