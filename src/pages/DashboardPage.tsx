// Dashboard page: main landing page showing financial summary, recent transactions, and upcoming recurring.
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import AppTitle from '../components/AppTitle';

interface Transaction {
  id: string;
  amount: string;
  type: string;
  note: string | null;
  date: string;
  account: { name: string };
  category: { name: string } | null;
}

interface RecurringTemplate {
  id: string;
  name: string;
  amount: string;
  frequency: string;
  nextDue: string | null;
}

interface DashboardData {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  recentTransactions: Transaction[];
  upcomingRecurring: RecurringTemplate[];
}

export default function DashboardPage() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const res = await fetch('http://localhost:5000/api/dashboard', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const json = await res.json();
        setData(json);
      } catch {
        console.error('Failed to fetch dashboard data');
      }
    }
    fetchDashboard();
  }, [token]);

  return (
    <div style={styles.container}>
      <AppTitle />

      <div style={styles.welcome}>
        <h2 style={styles.welcomeText}>Welcome back, {user?.name}!</h2>
        <p style={styles.subtitle}>Here's your financial overview.</p>
      </div>

      {/* Summary Cards */}
      <div style={styles.cardsRow}>
        <div style={styles.card}>
          <p style={styles.cardLabel}>Total Balance</p>
          <p style={styles.cardValue}>${data ? data.totalBalance.toFixed(2) : '—'}</p>
          <p style={styles.cardMeta}>Across all accounts</p>
        </div>
        <div style={styles.card}>
          <p style={styles.cardLabel}>Monthly Income</p>
          <p style={{ ...styles.cardValue, color: 'var(--color-neon-green)' }}>
            ${data ? data.monthlyIncome.toFixed(2) : '—'}
          </p>
          <p style={styles.cardMeta}>This month</p>
        </div>
        <div style={styles.card}>
          <p style={styles.cardLabel}>Monthly Expenses</p>
          <p style={{ ...styles.cardValue, color: 'var(--color-neon-pink)' }}>
            ${data ? data.monthlyExpenses.toFixed(2) : '—'}
          </p>
          <p style={styles.cardMeta}>This month</p>
        </div>
      </div>

      {/* Recent Transactions */}
      <div style={styles.section}>
        <div style={styles.sectionHeader}>
          <h3 style={styles.sectionTitle}>Recent Transactions</h3>
          <button style={styles.viewAll} onClick={() => navigate('/transactions')}>View All</button>
        </div>
        <div style={styles.list}>
          {data?.recentTransactions.length === 0 && (
            <p style={styles.empty}>No transactions yet.</p>
          )}
          {data?.recentTransactions.map((t) => (
            <div key={t.id} style={styles.listItem}>
              <div>
                <p style={styles.itemName}>{t.note || t.type}</p>
                <p style={styles.itemMeta}>
                  {t.account.name} · {t.category?.name || 'No category'} · {new Date(t.date).toLocaleDateString()}
                </p>
              </div>
              <p style={{
                ...styles.itemAmount,
                color: t.type === 'expense' ? 'var(--color-neon-pink)' : 'var(--color-neon-green)',
              }}>
                {t.type === 'expense' ? '-' : '+'}${parseFloat(t.amount).toFixed(2)}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Upcoming Recurring */}
      <div style={styles.section}>
        <div style={styles.sectionHeader}>
          <h3 style={styles.sectionTitle}>Upcoming Recurring</h3>
          <button style={styles.viewAll} onClick={() => navigate('/recurring')}>View All</button>
        </div>
        <div style={styles.list}>
          {data?.upcomingRecurring.length === 0 && (
            <p style={styles.empty}>No upcoming recurring templates.</p>
          )}
          {data?.upcomingRecurring.map((r) => (
            <div key={r.id} style={styles.listItem}>
              <div>
                <p style={styles.itemName}>{r.name}</p>
                <p style={styles.itemMeta}>
                  {r.frequency} · {r.nextDue ? `Due ${new Date(r.nextDue).toLocaleDateString()}` : 'No due date'}
                </p>
              </div>
              <p style={{ ...styles.itemAmount, color: 'var(--color-neon-pink)' }}>
                ${parseFloat(r.amount).toFixed(2)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    color: 'var(--color-text-light)',
    width: '100%',
  },
  welcome: {
    marginTop: '24px',
    marginBottom: '8px',
  },
  welcomeText: {
    fontSize: '24px',
    fontWeight: 'bold',
    margin: 0,
    color: 'var(--color-text-light)',
  },
  subtitle: {
    color: 'var(--color-text-muted)',
    fontSize: '14px',
    margin: '4px 0 0 0',
  },
  cardsRow: {
    display: 'flex',
    gap: '16px',
    marginTop: '24px',
    marginBottom: '32px',
    flexWrap: 'wrap',
  },
  card: {
    flex: 1,
    minWidth: '180px',
    backgroundColor: 'var(--color-bg-card)',
    border: 'var(--border-chunky-light)',
    borderRadius: 'var(--radius-md)',
    padding: '20px 24px',
    boxShadow: 'var(--shadow-card)',
  },
  cardLabel: {
    color: 'var(--color-text-muted)',
    fontSize: '13px',
    margin: 0,
    marginBottom: '8px',
  },
  cardValue: {
    color: 'var(--color-text-light)',
    fontSize: '28px',
    fontWeight: 'bold',
    margin: 0,
  },
  cardMeta: {
    color: 'var(--color-text-muted)',
    fontSize: '12px',
    margin: '4px 0 0 0',
  },
  section: {
    marginBottom: '32px',
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px',
  },
  sectionTitle: {
    fontSize: '18px',
    fontWeight: 'bold',
    margin: 0,
    color: 'var(--color-text-light)',
  },
  viewAll: {
    backgroundColor: 'transparent',
    border: 'none',
    color: 'var(--color-neon-yellow)',
    cursor: 'pointer',
    fontSize: '14px',
    fontFamily: 'var(--font-sans)',
    fontWeight: 'bold',
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  listItem: {
    backgroundColor: 'var(--color-bg-card)',
    border: 'var(--border-chunky-light)',
    borderRadius: 'var(--radius-md)',
    padding: '14px 20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    boxShadow: 'var(--shadow-card)',
  },
  itemName: {
    fontWeight: 'bold',
    margin: 0,
    fontSize: '14px',
    textTransform: 'capitalize',
  },
  itemMeta: {
    color: 'var(--color-text-muted)',
    fontSize: '12px',
    margin: '2px 0 0 0',
  },
  itemAmount: {
    fontWeight: 'bold',
    fontSize: '16px',
    margin: 0,
  },
  empty: {
    color: 'var(--color-text-muted)',
    fontSize: '14px',
  },
};