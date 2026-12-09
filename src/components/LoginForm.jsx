import { useState } from "react";
import { Button, inputCls } from "./ui.jsx";

export default function LoginForm({ onSubmit }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const ok = await onSubmit(email.trim(), password);
    setBusy(false);
    if (ok) setPassword("");
  };

  return (
    <form
      onSubmit={submit}
      className="rise ml-auto flex w-full max-w-sm flex-col gap-2 rounded-xl border border-accent bg-surface p-3 shadow-lg"
    >
      <input type="email" autoFocus required autoComplete="username" aria-label="email" placeholder="admin email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
      <div className="flex gap-2">
        <input type="password" required autoComplete="current-password" aria-label="password" placeholder="password" value={password} onChange={(e) => setPassword(e.target.value)} className={`${inputCls} flex-1`} />
        <Button type="submit" variant="accent" loading={busy}>login</Button>
      </div>
    </form>
  );
}
