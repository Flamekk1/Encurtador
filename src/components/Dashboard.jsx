import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { db } from "../config/firebase";
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  doc, 
  setDoc, 
  deleteDoc,
  serverTimestamp 
} from "firebase/firestore";
import { generateShortCode } from "../utils/generator";
import { 
  LogOut, 
  Link2, 
  ExternalLink, 
  Copy, 
  Check, 
  Trash2, 
  TrendingUp, 
  Calendar,
  Loader2 
} from "lucide-react";

export default function Dashboard() {
  const { currentUser, logout } = useAuth();
  const [longUrl, setLongUrl] = useState("");
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState(null);

  // Carrega links do usuário em tempo real
  useEffect(() => {
    if (!currentUser) return;

    const q = query(
      collection(db, "links"),
      where("userId", "==", currentUser.uid),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const linksData = [];
      snapshot.forEach((doc) => {
        linksData.push({ id: doc.id, ...doc.data() });
      });
      setLinks(linksData);
    }, (err) => {
      console.error("Erro no onSnapshot: ", err);
    });

    return unsubscribe;
  }, [currentUser]);

  // Função para encurtar o link
  async function handleShorten(e) {
    e.preventDefault();
    if (!longUrl) return;

    let targetUrl = longUrl.trim();
    if (!/^https?:\/\//i.test(targetUrl)) {
      targetUrl = `https://${targetUrl}`;
    }

    try {
      setError("");
      setLoading(true);

      const code = generateShortCode();
      const docRef = doc(db, "links", code);

      // Salva no Firestore contendo exatamente os campos solicitados pelo usuário
      await setDoc(docRef, {
        originalUrl: targetUrl,
        shortCode: code,
        userId: currentUser.uid,
        clicks: 0,
        createdAt: serverTimestamp()
      });

      setLongUrl("");
    } catch (err) {
      console.error(err);
      setError("Erro ao encurtar o link. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  // Copia o link encurtado para a área de transferência
  function handleCopy(code) {
    const shortLink = `${window.location.origin}/r/${code}`;
    navigator.clipboard.writeText(shortLink).then(() => {
      setCopiedId(code);
      setTimeout(() => setCopiedId(null), 2000);
    });
  }

  // Deleta o link do Firestore
  async function handleDelete(code) {
    if (confirm("Tem certeza que deseja deletar este link?")) {
      try {
        await deleteDoc(doc(db, "links", code));
      } catch (err) {
        console.error(err);
        alert("Erro ao deletar o link.");
      }
    }
  }

  return (
    <div style={styles.dashboardContainer} className="animate-fade-in">
      {/* Header com o título solicitado "Encurta Link Senai" */}
      <header style={styles.header} className="glass-panel">
        <div className="container" style={styles.headerContent}>
          <h2 style={styles.logo}>Encurta Link Senai</h2>
          <div style={styles.userInfo}>
            <span style={styles.userEmail}>{currentUser?.email}</span>
            <button onClick={logout} className="btn-secondary" style={styles.logoutBtn}>
              <LogOut size={16} />
              Sair
            </button>
          </div>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="container" style={styles.main}>
        {/* Caixa de Entrada de Link */}
        <section className="glass-panel animate-fade-in" style={styles.shortenSection}>
          <h3 style={styles.sectionTitle}>Encurtar nova URL</h3>
          {error && <p style={styles.errorMessage}>{error}</p>}
          <form onSubmit={handleShorten} style={styles.shortenForm}>
            <div style={styles.inputContainer}>
              <Link2 size={20} style={styles.inputIcon} />
              <input
                type="text"
                placeholder="Cole sua URL longa aqui (ex: google.com)"
                value={longUrl}
                onChange={(e) => setLongUrl(e.target.value)}
                style={styles.shortenInput}
                required
              />
            </div>
            <button type="submit" disabled={loading} style={styles.shortenBtn}>
              {loading ? <Loader2 size={18} className="spin" /> : "Encurtar"}
            </button>
          </form>
        </section>

        {/* Lista de Links */}
        <section style={styles.listSection}>
          <h3 style={styles.listTitle}>Seus Links Encurtados</h3>
          {links.length === 0 ? (
            <div className="glass-panel" style={styles.emptyState}>
              <Link2 size={40} style={styles.emptyIcon} />
              <p>Você ainda não encurtou nenhum link. Comece colando uma URL acima!</p>
            </div>
          ) : (
            <div style={styles.linksGrid}>
              {links.map((link) => {
                const shortUrl = `${window.location.origin}/r/${link.shortCode || link.id}`;
                const formattedDate = link.createdAt?.seconds 
                  ? new Date(link.createdAt.seconds * 1000).toLocaleDateString("pt-BR") 
                  : "...";

                return (
                  <div key={link.id} className="glass-panel" style={styles.linkCard}>
                    <div style={styles.cardHeader}>
                      <span style={styles.shortUrlLink}>{shortUrl}</span>
                      <div style={styles.cardActions}>
                        <button 
                          onClick={() => handleCopy(link.id)} 
                          className="btn-secondary" 
                          style={styles.cardBtn}
                          title="Copiar link"
                        >
                          {copiedId === link.id ? <Check size={16} style={{ color: "var(--accent-success)" }} /> : <Copy size={16} />}
                        </button>
                        <a 
                          href={`/r/${link.id}`} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="btn-secondary" 
                          style={{ ...styles.cardBtn, display: "inline-flex", textDecoration: "none" }}
                          title="Visitar link"
                        >
                          <ExternalLink size={16} />
                        </a>
                        <button 
                          onClick={() => handleDelete(link.id)} 
                          className="btn-secondary" 
                          style={{ ...styles.cardBtn, color: "var(--accent-danger)" }}
                          title="Excluir link"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    <div style={styles.originalUrlWrapper}>
                      <span style={styles.originalUrlLabel}>Origem:</span>
                      <p style={styles.originalUrl} title={link.originalUrl}>{link.originalUrl}</p>
                    </div>

                    <div style={styles.cardFooter}>
                      <span style={styles.statItem}>
                        <TrendingUp size={14} style={{ color: "var(--accent)" }} />
                        <strong>{link.clicks}</strong> {link.clicks === 1 ? "clique" : "cliques"}
                      </span>
                      <span style={styles.statItem}>
                        <Calendar size={14} />
                        {formattedDate}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

const styles = {
  dashboardContainer: {
    display: "flex",
    flexDirection: "column",
    flex: 1,
    minHeight: "100vh",
  },
  header: {
    borderRadius: "0",
    borderLeft: "none",
    borderRight: "none",
    borderTop: "none",
    padding: "1rem 0",
    position: "sticky",
    top: 0,
    zIndex: 10,
  },
  headerContent: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  logo: {
    fontSize: "1.5rem",
    fontWeight: "700",
    background: "linear-gradient(135deg, #38bdf8 0%, #818cf8 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },
  userInfo: {
    display: "flex",
    alignItems: "center",
    gap: "1.5rem",
  },
  userEmail: {
    color: "var(--text-secondary)",
    fontSize: "0.9rem",
  },
  logoutBtn: {
    padding: "0.5rem 1rem",
    fontSize: "0.9rem",
  },
  main: {
    paddingTop: "2.5rem",
    paddingBottom: "4rem",
    display: "flex",
    flexDirection: "column",
    gap: "2.5rem",
  },
  shortenSection: {
    padding: "2rem",
    display: "flex",
    flexDirection: "column",
    gap: "1.2rem",
  },
  sectionTitle: {
    fontSize: "1.25rem",
    fontWeight: "600",
  },
  errorMessage: {
    color: "var(--accent-danger)",
    fontSize: "0.9rem",
  },
  shortenForm: {
    display: "flex",
    gap: "1rem",
    flexWrap: "wrap",
  },
  inputContainer: {
    position: "relative",
    display: "flex",
    alignItems: "center",
    flex: 1,
    minWidth: "280px",
  },
  inputIcon: {
    position: "absolute",
    left: "1rem",
    color: "var(--text-muted)",
  },
  shortenInput: {
    paddingLeft: "2.75rem",
  },
  shortenBtn: {
    padding: "0.75rem 2rem",
  },
  listSection: {
    display: "flex",
    flexDirection: "column",
    gap: "1.25rem",
  },
  listTitle: {
    fontSize: "1.25rem",
    fontWeight: "600",
  },
  emptyState: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "4rem 2rem",
    textAlign: "center",
    gap: "1rem",
    color: "var(--text-secondary)",
  },
  emptyIcon: {
    color: "var(--text-muted)",
  },
  linksGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))",
    gap: "1.5rem",
  },
  linkCard: {
    padding: "1.5rem",
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "1rem",
  },
  shortUrlLink: {
    color: "var(--accent)",
    fontWeight: "600",
    fontSize: "1.05rem",
    wordBreak: "break-all",
  },
  cardActions: {
    display: "flex",
    gap: "0.5rem",
  },
  cardBtn: {
    padding: "0.5rem",
    borderRadius: "6px",
  },
  originalUrlWrapper: {
    display: "flex",
    flexDirection: "column",
    gap: "0.25rem",
  },
  originalUrlLabel: {
    fontSize: "0.75rem",
    color: "var(--text-muted)",
    textTransform: "uppercase",
    fontWeight: "600",
  },
  originalUrl: {
    color: "var(--text-secondary)",
    fontSize: "0.9rem",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    width: "100%",
  },
  cardFooter: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderTop: "1px solid var(--border-color)",
    paddingTop: "0.75rem",
    marginTop: "0.25rem",
    fontSize: "0.8rem",
    color: "var(--text-muted)",
  },
  statItem: {
    display: "flex",
    alignItems: "center",
    gap: "0.35rem",
  },
};

if (typeof window !== "undefined") {
  const style = document.createElement("style");
  style.textContent = `
    @media (max-width: 768px) {
      .linksGrid {
        grid-template-columns: 1fr !important;
      }
      header div span {
        display: none !important;
      }
    }
  `;
  document.head.appendChild(style);
}
