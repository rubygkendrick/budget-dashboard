// Account details page:  displays a single account and its transactions
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AppTitle from "../components/AppTitle";

interface Account {
  id: string;
  name: string;
  type: string;
  balance: string;
  currency: string;
}

interface Transaction {
  id: string;
  accountId: string;
  categoryId: string | null;
  amount: string;
  type: string;
  note: string | null;
  date: string;
}

export default function AccountDetailsPage() {
  const { accountId } = useParams<{ accountId: string }>();
  const navigate = useNavigate();
  const { token } = useAuth();
  const [account, setAccount] = useState<Account | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAccount();
    fetchTransactions();
  }, [accountId]);

  async function fetchAccount() {
    try {
      const res = await fetch(
        `http://localhost:5000/api/accounts/${accountId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (!res.ok) {
        throw new Error("Failed to fetch account");
      }

      const data = await res.json();
      setAccount(data);
    } catch (err) {
      setError("Could not load account details");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function fetchTransactions() {
    try {
      const res = await fetch(
        `http://localhost:5000/api/transactions?accountId=${accountId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (!res.ok) {
        throw new Error("Failed to fetch transactions");
      }

      const data = await res.json();
      setTransactions(data);
    } catch (err) {
      console.error("Failed to fetch transactions:", err);
    }
  }

  if (loading) {
    return (
      <div style={styles.container}>
        <AppTitle />
        <p>Loading...</p>
      </div>
    );
  }

  if (error || !account) {
    return (
      <div style={styles.container}>
        <AppTitle />
        <p style={{ color: "var(--pink)" }}>{error || "Account not found"}</p>
        <button onClick={() => navigate("/accounts")} style={styles.backButton}>
          Back to Accounts
        </button>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <AppTitle />

      <div style={styles.content}>
        {/* Back button */}
        <button onClick={() => navigate("/accounts")} style={styles.backButton}>
          ← Back
        </button>

        {/* Account details card */}
        <div style={styles.accountCard}>
          <h2 style={styles.accountName}>{account.name}</h2>
          <p style={styles.accountType}>{account.type}</p>
          <div style={styles.balanceSection}>
            <p style={styles.balanceLabel}>Balance</p>
            <p style={styles.balanceAmount}>
              ${parseFloat(account.balance).toFixed(2)}
            </p>
          </div>
        </div>

        {/* Transactions section */}
        <div style={styles.transactionsSection}>
          <h3 style={styles.heading}>Transactions</h3>
          {transactions.length === 0 ? (
            <p style={styles.placeholder}>No transactions yet.</p>
          ) : (
            <div style={styles.transactionsList}>
              {transactions.map((tx) => (
                <div key={tx.id} style={styles.transactionCard}>
                  <div>
                    <p
                      style={{
                        ...styles.txAmount,
                        color: getAmountColor(tx.type),
                      }}
                    >
                      {tx.type === "expense" ? "-" : "+"}$
                      {parseFloat(tx.amount).toFixed(2)}
                    </p>
                    <p
                      style={{ ...styles.txType, color: getTypeColor(tx.type) }}
                    >
                      {tx.type}
                    </p>
                    <p style={styles.txDate}>
                      {new Date(tx.date).toLocaleDateString()}
                    </p>
                    {tx.note && <p style={styles.txNote}>{tx.note}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function getAmountColor(type: string) {
  if (type === "expense") return "var(--color-neon-pink)";
  if (type === "income") return "var(--color-neon-green)";
  return "var(--color-neon-yellow)";
}
function getTypeColor(type: string) {
  if (type === "income") return "var(--color-neon-green)";
  if (type === "expense") return "var(--color-neon-pink)";
  return "var(--color-neon-yellow)";
}
const styles = {
  container: {
    minHeight: "100vh",
    backgroundColor: "var(--bg)",
    padding: "20px",
    fontFamily: "var(--font)",
    color: "var(--text)",
  } as React.CSSProperties,

  content: {
    maxWidth: "600px",
    margin: "0 auto",
  } as React.CSSProperties,

  backButton: {
    background: "transparent",
    border: "2px solid var(--pink)",
    color: "var(--pink)",
    padding: "10px 20px",
    borderRadius: "8px",
    cursor: "pointer",
    fontFamily: "var(--font)",
    fontSize: "16px",
    marginBottom: "20px",
    transition: "all 0.2s",
  } as React.CSSProperties,

  accountCard: {
    background: "#1a1a1a",
    border: "3px solid #333",
    borderRadius: "12px",
    padding: "30px",
    marginBottom: "40px",
  } as React.CSSProperties,

  accountName: {
    fontSize: "28px",
    fontWeight: "bold",
    margin: "0 0 5px 0",
    color: "var(--text)",
  } as React.CSSProperties,

  accountType: {
    fontSize: "14px",
    color: "#999",
    margin: "0 0 20px 0",
    textTransform: "capitalize",
  } as React.CSSProperties,

  balanceSection: {
    marginTop: "20px",
  } as React.CSSProperties,

  balanceLabel: {
    fontSize: "12px",
    color: "#999",
    margin: "0 0 5px 0",
  } as React.CSSProperties,

  balanceAmount: {
    fontSize: "32px",
    fontWeight: "bold",
    color: "var(--green)",
    margin: 0,
  } as React.CSSProperties,

  transactionsSection: {
    background: "#1a1a1a",
    border: "3px solid #333",
    borderRadius: "12px",
    padding: "20px",
  } as React.CSSProperties,

  heading: {
    fontSize: "18px",
    fontWeight: "bold",
    margin: "0 0 15px 0",
    color: "var(--text)",
  } as React.CSSProperties,

  placeholder: {
    color: "#999",
    fontSize: "14px",
    margin: 0,
  } as React.CSSProperties,

  transactionsList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  } as React.CSSProperties,

  transactionCard: {
    background: "#111111",
    border: "2px solid #333",
    borderRadius: "8px",
    padding: "16px",
  } as React.CSSProperties,

  txAmount: {
    fontSize: "16px",
    fontWeight: "bold",
    margin: "0 0 5px 0",
  } as React.CSSProperties,

  txType: {
    fontSize: "13px",
    color: "#999",
    margin: "0 0 3px 0",
    textTransform: "capitalize",
  } as React.CSSProperties,

  txDate: {
    fontSize: "12px",
    color: "#666",
    margin: 0,
  } as React.CSSProperties,

  txNote: {
    fontSize: "12px",
    color: "#999",
    margin: "5px 0 0 0",
    fontStyle: "italic",
  } as React.CSSProperties,
};
