import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { db } from "../config/firebase";
import { doc, getDoc, updateDoc, increment } from "firebase/firestore";
import { Loader2, Link2Off, Home } from "lucide-react";

export default function Redirect() {
  const { code } = useParams();
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function handleRedirect() {
      try {
        const docRef = doc(db, "links", code);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          const originalUrl = data.originalUrl;

          // Incrementa de forma atômica o contador de cliques
          await updateDoc(docRef, {
            clicks: increment(1)
          });

          // Redireciona o usuário para a URL original
          window.location.replace(originalUrl);
        } else {
          setError(true);
          setLoading(false);
        }
      } catch (err) {
        console.error("Erro ao redirecionar: ", err);
        setError(true);
        setLoading(false);
      }
    }

    if (code) {
      handleRedirect();
    }
  }, [code]);

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loaderWrapper}>
          <Loader2 size={48} className="spin" style={styles.spinner} />
          <h2 style={styles.loadingText}>Redirecionando...</h2>
          <p style={styles.loadingSub}>Aguarde enquanto te levamos ao destino.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.container}>
        <div className="glass-panel animate-fade-in" style={styles.errorCard}>
          <Link2Off size={48} style={styles.errorIcon} />
          <h2 style={styles.errorTitle}>Link não encontrado</h2>
          <p style={styles.errorText}>
            O link que você tentou acessar não existe, foi removido ou expirou.
          </p>
          <Link to="/" style={styles.homeLink}>
            <button style={styles.homeBtn}>
              <Home size={18} />
              Voltar ao Início
            </button>
          </Link>
        </div>
      </div>
    );
  }

  return null;
}

const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
    padding: "2rem",
    minHeight: "100vh",
  },
  loaderWrapper: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "1rem",
    textAlign: "center",
  },
  spinner: {
    color: "var(--accent)",
    animation: "spin 1s linear infinite",
  },
  loadingText: {
    fontSize: "1.5rem",
    fontWeight: "600",
  },
  loadingSub: {
    color: "var(--text-secondary)",
    fontSize: "0.95rem",
  },
  errorCard: {
    maxWidth: "400px",
    width: "100%",
    padding: "2.5rem 2rem",
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "1.25rem",
  },
  errorIcon: {
    color: "var(--accent-danger)",
  },
  errorTitle: {
    fontSize: "1.5rem",
    fontWeight: "600",
  },
  errorText: {
    color: "var(--text-secondary)",
    fontSize: "0.95rem",
    lineHeight: "1.5",
  },
  homeLink: {
    width: "100%",
    textDecoration: "none",
  },
  homeBtn: {
    width: "100%",
  },
};
