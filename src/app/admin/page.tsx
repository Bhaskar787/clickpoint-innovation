"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Mail, Key, Eye, EyeOff, Lock, Loader2, ArrowUpRight, ArrowLeft, LayoutTemplate, Inbox, MessageSquare } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

const MAX_ATTEMPTS = 4;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes lock

export default function AdminPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [attempts, setAttempts] = useState<number>(0);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);

  // Load existing attempt & lockout state from localStorage on mount
  useEffect(() => {
    const savedAttempts = parseInt(localStorage.getItem("login_attempts") || "0", 10);
    const savedLockout = parseInt(localStorage.getItem("login_locked_until") || "0", 10);

    if (savedLockout > Date.now()) {
      setLockedUntil(savedLockout);
      setAttempts(MAX_ATTEMPTS);
    } else {
      setAttempts(savedAttempts);
      localStorage.removeItem("login_locked_until");
    }
  }, []);

  // Timer loop for active lockout countdown
  useEffect(() => {
    if (!lockedUntil) {
      setRemainingSeconds(0);
      return;
    }

    const updateTimer = () => {
      const diff = Math.max(0, Math.ceil((lockedUntil - Date.now()) / 1000));
      setRemainingSeconds(diff);

      if (diff <= 0) {
        setLockedUntil(null);
        setAttempts(0);
        localStorage.removeItem("login_attempts");
        localStorage.removeItem("login_locked_until");
        setError(null);
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [lockedUntil]);

  const formatRemainingTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (lockedUntil && lockedUntil > Date.now()) {
      const lockMsg = `Account temporarily locked due to 4 failed attempts. Try again in ${formatRemainingTime(remainingSeconds)}.`;
      setError(lockMsg);
      toast.warning("Account Locked Out", { description: lockMsg });
      return;
    }

    setLoading(true);

    try {
      const { data, error: signInError } = await authClient.signIn.email({
        email,
        password,
      });

      if (signInError) {
        const newAttempts = attempts + 1;
        setAttempts(newAttempts);
        localStorage.setItem("login_attempts", newAttempts.toString());

        let errorMsg = "";
        if (newAttempts >= MAX_ATTEMPTS) {
          const lockTime = Date.now() + LOCKOUT_DURATION_MS;
          setLockedUntil(lockTime);
          localStorage.setItem("login_locked_until", lockTime.toString());
          errorMsg = `Too many failed login attempts (4/4). Form locked out for 15 minutes.`;
          toast.error("Security Lockout", { description: errorMsg });
        } else {
          errorMsg = `${signInError.message || "Invalid email or password"}. Attempt ${newAttempts} of ${MAX_ATTEMPTS} (${MAX_ATTEMPTS - newAttempts} attempt${MAX_ATTEMPTS - newAttempts === 1 ? "" : "s"} remaining).`;
          toast.error("Login Failed", { description: errorMsg });
        }
        setError(errorMsg);
        return;
      }

      // Successful login reset attempt counters
      localStorage.removeItem("login_attempts");
      localStorage.removeItem("login_locked_until");

      // Extract & Store Admin Session Token in Database + LocalStorage
      const token = (data as any)?.token || (data as any)?.session?.token;
      if (token) {
        localStorage.setItem("admin_token", token);
      } else {
        const activeSession = await authClient.getSession();
        if (activeSession?.data?.session?.token) {
          localStorage.setItem("admin_token", activeSession.data.session.token);
        }
      }

      // Store Admin User in LocalStorage
      if (data?.user) {
        localStorage.setItem("admin_user", JSON.stringify(data.user));
      }

      // Single Sonner Toast for Login Success
      toast.success("Login Successful!", {
        description: "Welcome back! Redirecting to admin dashboard...",
      });

      setTimeout(() => {
        router.push("/admin/dashboard");
        router.refresh();
      }, 1000);
    } catch {
      const netError = "Network error. Please check your connection and try again.";
      setError(netError);
      toast.error("Network Error", { description: netError });
    } finally {
      setLoading(false);
    }
  }

  const isLocked = Boolean(lockedUntil && lockedUntil > Date.now());

  const inputClass =
    "h-12 w-full rounded-xl border border-ink/15 bg-white pl-11 text-[15px] text-ink placeholder:text-ink/35 transition-all focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-600/15 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/15 dark:text-white";

  return (
    <main className="grid min-h-screen bg-background lg:grid-cols-[minmax(0,46%)_1fr]">
      {/* ── Brand panel ─────────────────────────────────────────────── */}
      <section className="surface-night grain relative isolate hidden flex-col justify-between overflow-hidden p-10 lg:flex xl:p-14">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -right-24 -top-24 h-[420px] w-[420px] animate-blob rounded-full bg-brand-600/35 blur-[120px]" />
          <div className="absolute -bottom-32 left-10 h-[320px] w-[320px] animate-blob rounded-full bg-accent-500/15 blur-[110px] [animation-delay:-5s]" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_70%_60%_at_60%_40%,#000_20%,transparent_100%)]" />
        </div>

        <Image
          src="https://res.cloudinary.com/dapi1jlc/image/upload/v1785998195/clickpoint_innovation/c9olq47p41iy7wbkmgxf.png"
          alt="Clickpoint Innovation"
          width={1236}
          height={317}
          priority
          className="h-10 w-auto self-start"
        />

        {/* Orbiting mark */}
        <div aria-hidden="true" className="relative mx-auto aspect-square w-full max-w-[360px]">
          <svg viewBox="0 0 600 600" className="absolute inset-0 h-full w-full">
            <g className="animate-spin-slow" style={{ transformBox: "view-box", transformOrigin: "300px 300px" }}>
              <circle cx="300" cy="300" r="290" fill="none" stroke="rgba(146,166,236,0.35)" strokeWidth="1" />
              <circle cx="300" cy="10" r="5" fill="#FF9B00" />
            </g>
            <g className="animate-spin-slower" style={{ transformBox: "view-box", transformOrigin: "300px 300px" }}>
              <circle cx="300" cy="300" r="230" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1" strokeDasharray="2 10" />
              <circle cx="530" cy="300" r="3.5" fill="#fff" fillOpacity="0.8" />
            </g>
          </svg>
          <div className="absolute inset-[22%] animate-float">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/brand/clickpoint-mark.webp" alt="" width={740} height={502} className="h-full w-full object-contain drop-shadow-[0_24px_60px_rgba(34,57,169,0.6)]" />
          </div>
        </div>

        <div>
          <span className="bracket-label text-white/75">Content studio</span>
          <p className="mt-6 max-w-md font-display text-[clamp(2rem,3vw,2.75rem)] font-medium leading-[1.05] tracking-[-0.035em] text-white">
            Run the whole site <span className="text-accent-500">from one place.</span>
          </p>
          <ul className="mt-8 grid gap-3 text-[14px] text-white/65">
            <li className="flex items-center gap-3"><LayoutTemplate className="h-4 w-4 text-accent-400" aria-hidden="true" />Every page, section and menu — live, no deploys</li>
            <li className="flex items-center gap-3"><Inbox className="h-4 w-4 text-accent-400" aria-hidden="true" />Client inquiries and job applications in one inbox</li>
            <li className="flex items-center gap-3"><MessageSquare className="h-4 w-4 text-accent-400" aria-hidden="true" />The Clix chatbot, reviews and FAQs</li>
          </ul>
        </div>
      </section>

      {/* ── Form ────────────────────────────────────────────────────── */}
      <section className="flex flex-col px-5 py-8 sm:px-10 lg:px-16">
        <div className="flex items-center justify-between">
          <Image
            src="https://res.cloudinary.com/dapi1jlc/image/upload/v1785998195/clickpoint_innovation/c9olq47p41iy7wbkmgxf.png"
            alt="Clickpoint Innovation"
            width={1236}
            height={317}
            priority
            className="h-9 w-auto lg:hidden"
          />
          <Link href="/" className="ml-auto inline-flex items-center gap-2 text-[13px] font-medium text-ink/60 transition-colors hover:text-ink dark:text-white/60 dark:hover:text-white">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to website
          </Link>
        </div>

        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-12">
          <p className="eyebrow text-ink/55 dark:text-white/55">
            <span className="h-1.5 w-1.5 bg-accent-500" aria-hidden="true" />
            Admin access
          </p>
          <h1 className="mt-5 font-display text-[40px] font-medium leading-none tracking-[-0.04em] text-ink dark:text-white">Welcome back</h1>
          <p className="mt-3 text-[15px] text-ink/60 dark:text-white/60">Sign in to manage Clickpoint&apos;s website content.</p>

          {/* Lockout Warning Banner */}
          {isLocked && (
            <div role="alert" className="mt-8 flex items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-[13px] font-medium text-red-700 dark:text-red-400">
              <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Too many failed attempts (4/4). Locked for {formatRemainingTime(remainingSeconds)}.</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-10 space-y-5">
            <div>
              <label htmlFor="email" className="mb-2 block text-[13px] font-medium text-ink/75 dark:text-white/75">
                Email address
              </label>
              <div className="relative flex items-center">
                <Mail className="pointer-events-none absolute left-4 h-4 w-4 text-ink/35 dark:text-white/40" aria-hidden="true" />
                <input
                  id="email"
                  type="email"
                  autoComplete="username"
                  required
                  disabled={isLocked}
                  placeholder="name@clickpoint.com.np"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`${inputClass} pr-4`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-[13px] font-medium text-ink/75 dark:text-white/75">
                Password
              </label>
              <div className="relative flex items-center">
                <Key className="pointer-events-none absolute left-4 h-4 w-4 text-ink/35 dark:text-white/40" aria-hidden="true" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  disabled={isLocked}
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${inputClass} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2 flex h-9 w-9 items-center justify-center rounded-lg text-ink/45 transition-colors hover:bg-ink/5 hover:text-ink dark:text-white/50 dark:hover:bg-white/5 dark:hover:text-white"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <label className="flex w-fit cursor-pointer items-center gap-2.5 text-[14px] text-ink/70 dark:text-white/70">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-ink/25 accent-brand-600"
              />
              Keep me signed in
            </label>

            {error && !isLocked && (
              <p role="alert" className="rounded-xl bg-red-500/10 px-4 py-3 text-[13px] font-medium text-red-700 dark:text-red-400">
                {error}
              </p>
            )}

            <button type="submit" disabled={loading || isLocked} className="btn-pill btn-pill-brand mt-2 w-full justify-between disabled:cursor-not-allowed disabled:opacity-50">
              {loading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Signing in…
                </span>
              ) : isLocked ? (
                `Locked (${formatRemainingTime(remainingSeconds)})`
              ) : (
                "Sign in"
              )}
              <span className="btn-pill-icon">
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </button>
          </form>
        </div>

        <p className="text-center text-[12px] text-ink/40 dark:text-white/40">
          Protected area · {MAX_ATTEMPTS} attempts per 15 minutes
        </p>
      </section>
    </main>
  );
}
