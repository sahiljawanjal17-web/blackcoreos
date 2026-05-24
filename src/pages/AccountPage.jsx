import { motion } from "framer-motion";
import { useState } from "react";
import { HiOutlineArrowLeft, HiOutlineUserCircle } from "react-icons/hi2";
import { GhostButton, ModalInput, PrimaryButton } from "../components/Modal";
import { useAuthStore } from "../stores/useAuthStore";
import { analyzePassword } from "../utils/passwordStrength";

export default function AccountPage({ onBack }) {
  const { user, signUp, login, logout, updateProfile, sessions, securityLogs } =
    useAuthStore();
  const [mode, setMode] = useState(user ? "profile" : "login");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [message, setMessage] = useState("");

  const strength = analyzePassword(password);

  const handleAuth = () => {
    if (mode === "signup") {
      signUp({ email, username, password });
      setMessage("Account created. Verify your email.");
      setMode("profile");
    } else if (mode === "login") {
      login({ email, password, rememberMe });
      setMessage("Welcome back to DevCloud.");
      setMode("profile");
    }
  };

  if (user && mode === "profile") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="pb-16"
      >
        <button
          type="button"
          onClick={onBack}
          className="mb-6 flex items-center gap-2 text-sm text-[#7de3ff]"
        >
          <HiOutlineArrowLeft /> Back
        </button>

        <div className="glass-panel mb-6 flex flex-wrap items-center gap-6 rounded-2xl p-6">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-[rgba(0,191,255,0.35)] bg-[rgba(0,191,255,0.08)]">
            <HiOutlineUserCircle className="text-5xl text-[#00bfff]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">{user.username}</h1>
            <p className="text-[#7de3ff]">{user.email}</p>
            <p className="mt-1 text-sm text-[#39ff14]">
              {user.plan} • {user.status}
            </p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="ml-auto rounded-xl border border-[rgba(255,59,92,0.4)] px-4 py-2 text-sm text-[#ff3b5c]"
          >
            Logout
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="glass-panel rounded-2xl p-5">
            <h2 className="mb-4 text-lg font-semibold text-[#7de3ff]">Profile</h2>
            <label className="mb-3 block text-xs text-[#8ba4b8]">Username</label>
            <input
              className="mb-3 w-full rounded-xl border border-[rgba(0,170,255,0.25)] bg-[rgba(5,10,25,0.9)] px-3 py-2 text-sm"
              defaultValue={user.username}
              onBlur={(e) => updateProfile({ username: e.target.value })}
            />
            <label className="mb-3 block text-xs text-[#8ba4b8]">Email</label>
            <input
              className="w-full rounded-xl border border-[rgba(0,170,255,0.25)] bg-[rgba(5,10,25,0.9)] px-3 py-2 text-sm"
              defaultValue={user.email}
              onBlur={(e) => updateProfile({ email: e.target.value })}
            />
          </section>

          <section className="glass-panel rounded-2xl p-5">
            <h2 className="mb-4 text-lg font-semibold text-[#7de3ff]">Active Sessions</h2>
            {sessions.map((sess) => (
              <div
                key={sess.id}
                className="mb-2 rounded-xl border border-[rgba(0,170,255,0.15)] px-3 py-2 text-sm"
              >
                <p className="text-[#e8f4ff]">{sess.device}</p>
                <p className="text-xs text-[#6d8fa8]">{sess.ip}</p>
              </div>
            ))}
          </section>

          <section className="glass-panel rounded-2xl p-5 lg:col-span-2">
            <h2 className="mb-4 text-lg font-semibold text-[#7de3ff]">Security Logs</h2>
            <div className="max-h-48 overflow-y-auto space-y-2">
              {securityLogs.slice(0, 10).map((log, i) => (
                <div key={i} className="flex justify-between text-sm text-[#8ba4b8]">
                  <span>{log.action}</span>
                  <span>{new Date(log.at).toLocaleString()}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="mx-auto max-w-md pb-16"
    >
      <button type="button" onClick={onBack} className="mb-6 text-sm text-[#7de3ff]">
        ← Back
      </button>
      <div className="glass-panel rounded-2xl p-6">
        <h1 className="mb-2 text-2xl font-bold text-white">
          {mode === "login" ? "Login" : mode === "signup" ? "Sign Up" : "Reset Password"}
        </h1>
        {message && <p className="mb-4 text-sm text-[#39ff14]">{message}</p>}

        {mode === "signup" && (
          <ModalInput
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username"
          />
        )}
        <div className="my-3">
          <ModalInput
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
          />
        </div>
        {mode !== "forgot" && (
          <>
            <ModalInput
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
            />
            {password && (
              <p className="mt-2 text-xs" style={{ color: "#00bfff" }}>
                Strength: {strength.label}
              </p>
            )}
          </>
        )}
        {mode === "login" && (
          <label className="mt-3 flex items-center gap-2 text-sm text-[#8ba4b8]">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            Remember me
          </label>
        )}
        <div className="mt-6 flex flex-wrap gap-2">
          <PrimaryButton onClick={handleAuth}>
            {mode === "login" ? "Login" : mode === "signup" ? "Create Account" : "Send Reset"}
          </PrimaryButton>
          <GhostButton
            onClick={() =>
              setMode(
                mode === "login" ? "signup" : mode === "signup" ? "login" : "login"
              )
            }
          >
            {mode === "login" ? "Sign Up" : "Login"}
          </GhostButton>
        </div>
        {mode === "login" && (
          <button
            type="button"
            className="mt-4 text-xs text-[#7de3ff] underline"
            onClick={() => setMode("forgot")}
          >
            Forgot password?
          </button>
        )}
      </div>
    </motion.div>
  );
}
