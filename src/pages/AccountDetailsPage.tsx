// Account details page — displays a single account and its transactions
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AppTitle from '../components/AppTitle';

interface Account {
  id: string;
  name: string;
  type: string;
  balance: string;
  currency: string;
}

export default function AccountDetailsPage() {
  const { accountId } = useParams<{ accountId: string }>();
  const navigate = useNavigate();
  const { token } = useAuth();
  const [account, setAccount] = useState<Account | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAccount();
  }, [accountId]);

  async function fetchAccount() {
    try {
      const res = await fetch(`http://localhost:5000/api/accounts/${accountId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        throw new Error('Failed to fetch account');
      }

      const data = await res.json();
      setAccount(data);
    } catch (err) {
      setError('Could not load account details');
      console.error(err);
    } finally {
      setLoading(false);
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
        <p style={{ color: 'var(--pink)' }}>{error || 'Account not found'}</p>
        <button onClick={() => navigate('/accounts')} style={styles.backButton}>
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
        <button onClick={() => navigate('/accounts')} style={styles.backButton}>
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

        {/* Transactions placeholder */}
        <div style={styles.transactionsSection}>
          <h3 style={styles.heading}>Transactions</h3>
          <p style={styles.placeholder}>No transactions yet.</p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: 'var(--bg)',
    padding: '20px',
    fontFamily: 'var(--font)',
    color: 'var(--text)',
  } as React.CSSProperties,

  content: {
    maxWidth: '600px',
    margin: '0 auto',
  } as React.CSSProperties,

  backButton: {
    background: 'transparent',
    border: '2px solid var(--pink)',
    color: 'var(--pink)',
    padding: '10px 20px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontFamily: 'var(--font)',
    fontSize: '16px',
    marginBottom: '20px',
    transition: 'all 0.2s',
  } as React.CSSProperties,

  accountCard: {
    background: 'var(--card-bg)',
    border: '3px solid var(--border)',
    borderRadius: '12px',
    padding: '30px',
    marginBottom: '40px',
  } as React.CSSProperties,

  accountName: {
    fontSize: '28px',
    fontWeight: 'bold',
    margin: '0 0 5px 0',
    color: 'var(--text)',
  } as React.CSSProperties,

  accountType: {
    fontSize: '14px',
    color: 'var(--muted)',
    margin: '0 0 20px 0',
    textTransform: 'capitalize',
  } as React.CSSProperties,

  balanceSection: {
    marginTop: '20px',
  } as React.CSSProperties,

  balanceLabel: {
    fontSize: '12px',
    color: 'var(--muted)',
    margin: '0 0 5px 0',
  } as React.CSSProperties,

  balanceAmount: {
    fontSize: '32px',
    fontWeight: 'bold',
    color: 'var(--green)',
    margin: 0,
  } as React.CSSProperties,

  transactionsSection: {
    background: 'var(--card-bg)',
    border: '3px solid var(--border)',
    borderRadius: '12px',
    padding: '20px',
  } as React.CSSProperties,

  heading: {
    fontSize: '18px',
    fontWeight: 'bold',
    margin: '0 0 15px 0',
    color: 'var(--text)',
  } as React.CSSProperties,

  placeholder: {
    color: 'var(--muted)',
    fontSize: '14px',
    margin: 0,
  } as React.CSSProperties,
};