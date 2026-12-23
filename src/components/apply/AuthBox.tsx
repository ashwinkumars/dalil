"use client";

import { useState } from "react";
import { fmt } from "@/i18n/format";
import { Btn, Err, inputCls } from "./bits";

type L = Record<string, string>;
type Mode = "up" | "in" | "code" | "forgot" | "reset";

async function call(path: string, body: object) {
  const r = await fetch(`/api/auth/${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, code: String(j?.code ?? j?.error?.code ?? "").toUpperCase() };
}

export function AuthBox({ t, lang, onIn }: { t: L; lang: string; onIn: () => void }) {
  const [mode, setMode] = useState<Mode>("up");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [otp, setOtp] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [note, setNote] = useState("");

  const go = (m: Mode) => {
    setMode(m);
    setErr("");
    setNote("");
    setOtp("");
  };
  const fail = (r: { status: number; code: string }) =>
    setErr(r.status === 429 ? t.x_many : r.status === 503 ? t.off : r.code.includes("EXIST") ? t.x_exists : r.code.includes("OTP") ? t.x_code : r.status >= 500 ? t.x_server : mode === "code" || mode === "reset" ? t.x_code : t.x_creds);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setErr("");
    if ((mode === "up" || mode === "reset") && pw.length < 10) return setErr(t.x_pw);
    setBusy(true);
    const mail = email.trim().toLowerCase();
    try {
      if (mode === "up") {
        const r = await call("sign-up/email", { name: name.trim(), email: mail, password: pw });
        if (r.ok) go("code");
        else fail(r);
      } else if (mode === "in") {
        const r = await call("sign-in/email", { email: mail, password: pw });
        if (r.ok) onIn();
        else if (r.code.includes("NOT_VERIFIED")) go("code");
        else fail(r);
      } else if (mode === "code") {
        const r = await call("email-otp/verify-email", { email: mail, otp: otp.trim() });
        if (!r.ok) fail(r);
        else {
          // Verification usually signs in by itself; signing in again covers the case where it doesn't.
          await call("sign-in/email", { email: mail, password: pw });
          onIn();
        }
      } else if (mode === "forgot") {
        const r = await call("email-otp/send-verification-otp", { email: mail, type: "forget-password" });
        if (r.ok) go("reset");
        else fail(r);
      } else {
        const r = await call("email-otp/reset-password", { email: mail, otp: otp.trim(), password: pw });
        if (!r.ok) fail(r);
        else {
          const s = await call("sign-in/email", { email: mail, password: pw });
          if (s.ok) onIn();
          else go("in");
        }
      }
    } catch {
      setErr(t.x_net);
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    setErr("");
    const r = await call("email-otp/send-verification-otp", { email: email.trim().toLowerCase(), type: mode === "reset" ? "forget-password" : "email-verification" }).catch(() => null);
    if (r?.ok) setNote(t.resent);
    else setErr(r?.status === 429 ? t.x_many : t.x_server);
  }

  const title = { up: t.signUp, in: t.signIn, code: t.confirm, forgot: t.forgot, reset: t.newPw }[mode];
  const action = { up: t.signUp, in: t.signIn, code: t.confirm, forgot: t.sendCode, reset: t.savePw }[mode];
  const link = "min-h-11 text-start text-sm font-bold text-palm underline underline-offset-4";

  return (
    <form onSubmit={submit} className="card grid gap-3 p-5 sm:p-6">
      <h2 className="font-display text-2xl font-extrabold">{title}</h2>
      {mode === "code" || mode === "reset" ? <p className="text-sm text-muted">{fmt(t.codeSent, { email: email.trim() })}</p> : null}
      {mode === "up" ? (
        <label className="grid gap-1 text-sm font-bold">
          {t.name}
          <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} required maxLength={100} autoComplete="name" />
        </label>
      ) : null}
      {mode === "up" || mode === "in" || mode === "forgot" ? (
        <label className="grid gap-1 text-sm font-bold">
          {t.email}
          <input className={inputCls} dir="ltr" type="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
        </label>
      ) : (
        <label className="grid gap-1 text-sm font-bold">
          {t.code}
          <input className={`${inputCls} text-center text-2xl tracking-[0.4em]`} dir="ltr" inputMode="numeric" pattern="[0-9 ]*" maxLength={8} value={otp} onChange={(e) => setOtp(e.target.value)} required autoComplete="one-time-code" />
        </label>
      )}
      {mode === "up" || mode === "in" || mode === "reset" ? (
        <label className="grid gap-1 text-sm font-bold">
          {mode === "reset" ? t.newPw : t.password}
          <input className={inputCls} dir="ltr" type="password" value={pw} onChange={(e) => setPw(e.target.value)} required minLength={mode === "in" ? 1 : 10} maxLength={128} autoComplete={mode === "in" ? "current-password" : "new-password"} />
          {mode !== "in" ? <span className="text-xs font-normal text-muted">{t.pwHint}</span> : null}
        </label>
      ) : null}
      {mode === "up" ? (
        <label className="flex min-h-11 items-center gap-3 text-sm">
          <input type="checkbox" required className="size-5 shrink-0 accent-[var(--color-sun)]" />
          <span>
            {t.agree} (
            <a className="font-bold text-palm underline" href={`/${lang}/privacy`} target="_blank">
              {t.privacy}
            </a>
            )
          </span>
        </label>
      ) : null}
      <Err>{err}</Err>
      {note ? <p role="status" className="text-sm font-semibold text-ok">{note}</p> : null}
      <Btn busy={busy} type="submit">{action}</Btn>
      <div className="flex flex-wrap gap-x-6">
        {mode === "up" ? <button type="button" className={link} onClick={() => go("in")}>{t.haveAcc}</button> : null}
        {mode === "in" ? (
          <>
            <button type="button" className={link} onClick={() => go("up")}>{t.newAcc}</button>
            <button type="button" className={link} onClick={() => go("forgot")}>{t.forgot}</button>
          </>
        ) : null}
        {mode === "code" || mode === "reset" ? <button type="button" className={link} onClick={resend}>{t.resend}</button> : null}
        {mode !== "up" && mode !== "in" ? <button type="button" className={link} onClick={() => go("in")}>{t.back}</button> : null}
      </div>
    </form>
  );
}
