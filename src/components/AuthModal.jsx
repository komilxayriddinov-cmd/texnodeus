import { useState } from "react";
import { X, Lock, User, LogIn, ShieldCheck } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function AuthModal({ isOpen, onClose, t, onLoginSuccess }) {
  const [mode, setMode] = useState("login"); // 'login' | 'register'
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    const cleanUser = username.trim();
    const cleanPass = password.trim();

    if (mode === "login") {
      if (cleanUser === "texnodeus" && cleanPass === "texno123") {
        onLoginSuccess({ username: "texnodeus", name: "Admin", role: "admin" });
        setUsername("");
        setPassword("");
        onClose();
        return;
      }

      const savedUsers = JSON.parse(localStorage.getItem("texnodeus_users") || "[]");
      const found = savedUsers.find(
        (u) => u.username === cleanUser && u.password === cleanPass
      );
      if (found) {
        onLoginSuccess({ username: found.username, name: found.name, role: "user" });
        setUsername("");
        setPassword("");
        onClose();
      } else {
        setError(t.auth.invalidCreds);
      }
    } else {
      if (!cleanUser || !cleanPass || !fullName.trim()) {
        setError(t.auth.fillAll);
        return;
      }
      if (cleanUser === "texnodeus") {
        setError(t.auth.reservedLogin);
        return;
      }
      const savedUsers = JSON.parse(localStorage.getItem("texnodeus_users") || "[]");
      if (savedUsers.some((u) => u.username === cleanUser)) {
        setError(t.auth.userExists);
        return;
      }
      const newUser = { username: cleanUser, password: cleanPass, name: fullName.trim() };
      localStorage.setItem("texnodeus_users", JSON.stringify([...savedUsers, newUser]));
      onLoginSuccess({ username: newUser.username, name: newUser.name, role: "user" });
      setUsername("");
      setPassword("");
      setFullName("");
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="modal-card"
            style={{ maxWidth: "430px", padding: "28px" }}
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
          >
        <button className="modal-close" onClick={onClose} aria-label={t.close}>
          <X size={18} />
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "18px" }}>
          <div className="brand-mark" style={{ width: "38px", height: "38px", fontSize: "17px" }}>
            <ShieldCheck size={20} />
          </div>
          <div>
            <h3 style={{ fontSize: "20px", fontWeight: 800 }}>
              {mode === "login" ? t.auth.loginTitle : t.auth.registerTitle}
            </h3>
            <p style={{ fontSize: "12.5px", color: "var(--text-muted)" }}>
              {t.auth.subtitle}
            </p>
          </div>
        </div>

        <div className="installment-tabs" style={{ marginBottom: "18px" }}>
          <button
            type="button"
            className={`installment-tab ${mode === "login" ? "active" : ""}`}
            onClick={() => {
              setMode("login");
              setError("");
            }}
          >
            {t.auth.loginTab}
          </button>
          <button
            type="button"
            className={`installment-tab ${mode === "register" ? "active" : ""}`}
            onClick={() => {
              setMode("register");
              setError("");
            }}
          >
            {t.auth.registerTab}
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {mode === "register" && (
            <div className="auth-input-group">
              <User size={16} className="auth-input-icon" />
              <input
                type="text"
                className="form-field auth-field"
                placeholder={t.fullName}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="auth-input-group">
            <User size={16} className="auth-input-icon" />
            <input
              type="text"
              className="form-field auth-field"
              placeholder={t.auth.loginPlaceholder}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="auth-input-group">
            <Lock size={16} className="auth-input-icon" />
            <input
              type="password"
              className="form-field auth-field"
              placeholder={t.auth.passwordPlaceholder}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && (
            <div style={{ color: "var(--danger)", fontSize: "13px", fontWeight: 600, marginBottom: "12px" }}>
              {error}
            </div>
          )}

          <button type="submit" className="primary-full-btn" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
            <LogIn size={17} />
            <span>{mode === "login" ? t.auth.loginBtn : t.auth.registerBtn}</span>
          </button>
        </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
