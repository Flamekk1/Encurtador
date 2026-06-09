import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { KeyRound, Mail, AlertTriangle, Eye, EyeOff, Loader2 } from "lucide-react";

export default function Login() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login, signup, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email || !password) {
      return setError("Por favor, preencha todos os campos.");
    }
    try {
      setError("");
      setLoading(true);
      if (isSignUp) {
        await signup(email, password);
      } else {
        await login(email, password);
      }
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      if (err.code === "auth/invalid-credential" || err.code === "auth/user-not-found" || err.code === "auth/wrong-password") {
        setError("E-mail ou senha incorretos.");
      } else if (err.code === "auth/email-already-in-use") {
        setError("Este endereço de e-mail já está em uso.");
      } else if (err.code === "auth/weak-password") {
        setError("A senha deve ter no mínimo 6 caracteres.");
      } else {
        setError("Ocorreu um erro ao processar sua solicitação.");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    try {
      setError("");
      setLoading(true);
      await loginWithGoogle();
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      if (err.code !== "auth/popup-closed-by-user") {
        setError("Falha ao entrar com a conta Google.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.container}>
      <div className="glass-panel animate-fade-in" style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.title}>Encurta Link Senai</h1>
          <p style={styles.subtitle}>
            {isSignUp ? "Crie sua conta para encurtar links" : "Faça login para gerenciar seus links"}
          </p>
        </div>

        {error && (
          <div style={styles.errorAlert}>
            <AlertTriangle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>E-mail</label>
            <div style={styles.inputWrapper}>
              <Mail size={18} style={styles.inputIcon} />
              <input
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={styles.input}
                required
              />
            </div>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Senha</label>
            <div style={styles.inputWrapper}>
              <KeyRound size={18} style={styles.inputIcon} />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Sua senha"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={styles.input}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={styles.eyeButton}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} style={styles.submitBtn}>
            {loading ? (
              <Loader2 size={18} className="spin" style={styles.spinner} />
            ) : isSignUp ? (
              "Criar Conta"
            ) : (
              "Entrar"
            )}
          </button>
        </form>

        <div style={styles.divider}>
          <span style={styles.dividerText}>ou continue com</span>
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading}
          className="btn-google"
          style={styles.googleBtn}
        >
          <svg style={styles.googleIcon} viewBox="0 0 24 24" width="18" height="18">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.927h6.6c-.29 1.5-.14 2.77-.97 3.69v3.067h1.05c6.14-5.65 9.065-14.38 9.065-14.614z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.97-1.08 7.96-2.91l-3.89-3.02c-1.08.72-2.47 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.21v3.13C3.18 21.35 7.31 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.27 14.26a7.2 7.2 0 0 1 0-4.52V6.61H1.21a11.94 11.94 0 0 0 0 10.78l4.06-3.13z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.22 0 12 0 7.31 0 3.18 2.65 1.21 6.61l4.06 3.13c.95-2.85 3.6-4.99 6.73-4.99z"
            />
          </svg>
          Google
        </button>

        <div style={styles.footer}>
          <p style={styles.footerText}>
            {isSignUp ? "Já tem uma conta?" : "Não tem uma conta?"}{" "}
            <button
              type="button"
              onClick={() => setIsSignUp(!isSignUp)}
              style={styles.switchBtn}
            >
              {isSignUp ? "Faça login" : "Cadastre-se"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
    padding: "2rem 1.5rem",
  },
  card: {
    width: "100%",
    maxWidth: "420px",
    padding: "2.5rem 2rem",
    display: "flex",
    flexDirection: "column",
    gap: "1.5rem",
  },
  header: {
    textAlign: "center",
  },
  title: {
    fontSize: "2rem",
    fontWeight: "700",
    background: "linear-gradient(135deg, #38bdf8 0%, #818cf8 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    marginBottom: "0.5rem",
  },
  subtitle: {
    color: "var(--text-secondary)",
    fontSize: "0.95rem",
  },
  errorAlert: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    backgroundColor: "rgba(248, 113, 113, 0.15)",
    border: "1px solid rgba(248, 113, 113, 0.3)",
    borderRadius: "8px",
    padding: "0.75rem 1rem",
    color: "var(--accent-danger)",
    fontSize: "0.9rem",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "1.25rem",
  },
  inputGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
  },
  label: {
    fontSize: "0.875rem",
    fontWeight: "500",
    color: "var(--text-primary)",
    textAlign: "left",
  },
  inputWrapper: {
    position: "relative",
    display: "flex",
    alignItems: "center",
  },
  inputIcon: {
    position: "absolute",
    left: "1rem",
    color: "var(--text-muted)",
    pointerEvents: "none",
  },
  input: {
    paddingLeft: "2.75rem",
  },
  eyeButton: {
    position: "absolute",
    right: "0.25rem",
    background: "transparent",
    border: "none",
    color: "var(--text-muted)",
    padding: "0.5rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "none",
  },
  submitBtn: {
    marginTop: "0.5rem",
    width: "100%",
  },
  spinner: {
    animation: "spin 1s linear infinite",
  },
  divider: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0.5rem 0",
    position: "relative",
  },
  dividerText: {
    background: "var(--bg-secondary)",
    padding: "0 0.75rem",
    fontSize: "0.8rem",
    color: "var(--text-muted)",
    zIndex: 1,
    borderRadius: "4px",
  },
  googleBtn: {
    width: "100%",
    justifyContent: "center",
  },
  googleIcon: {
    marginRight: "0.5rem",
  },
  footer: {
    textAlign: "center",
    marginTop: "0.5rem",
  },
  footerText: {
    fontSize: "0.9rem",
    color: "var(--text-secondary)",
  },
  switchBtn: {
    background: "transparent",
    border: "none",
    color: "var(--accent)",
    fontSize: "0.9rem",
    fontWeight: "600",
    padding: "0 0.25rem",
    cursor: "pointer",
    boxShadow: "none",
    display: "inline",
  },
};
