"use client";

import { useActionState } from "react";
import { login } from "./actions";

export function Login() {
  const [error, act, busy] = useActionState(login, null);
  return (
    <form className="login" action={act}>
      <h1 className="head">Your desk</h1>
      <label className="lead" htmlFor="password" style={{ display: "block", marginTop: 12 }}>Password</label>
      <input id="password" name="password" type="password" autoComplete="current-password" required autoFocus style={{ marginTop: 6 }} />
      <button className="btn" disabled={busy}>Open the desk</button>
      <p role="alert" style={{ marginTop: 14 }}>{error}</p>
    </form>
  );
}
