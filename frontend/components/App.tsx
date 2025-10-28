"use client";

import { useFhevm } from "../fhevm/useFhevm";
import { useInMemoryStorage } from "../fhevm/hooks/useInMemoryStorage";
import { useMetaMaskEthersSigner } from "../fhevm/hooks/metamask/useMetaMaskEthersSigner";
import { usePrivateInterest } from "../hooks/usePrivateInterest";
import { useState } from "react";

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #ffffff 0%, #fdfdf8 100%)',
    padding: '40px 20px',
  },
  header: {
    textAlign: 'center' as const,
    marginBottom: '40px',
  },
  title: {
    fontSize: '48px',
    fontWeight: '700',
    background: 'linear-gradient(135deg, #f6d327 0%, #7cb342 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    marginBottom: '10px',
  },
  subtitle: {
    fontSize: '18px',
    color: '#666',
    fontWeight: '400',
  },
  connectContainer: {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '60vh',
    gap: '30px',
  },
  connectCard: {
    background: '#ffffff',
    borderRadius: '20px',
    padding: '60px 80px',
    boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
    textAlign: 'center' as const,
  },
  connectTitle: {
    fontSize: '28px',
    fontWeight: '600',
    color: '#333',
    marginBottom: '20px',
  },
  connectButton: {
    padding: '16px 40px',
    fontSize: '18px',
    fontWeight: '600',
    color: '#fff',
    background: 'linear-gradient(135deg, #f6d327 0%, #7cb342 100%)',
    border: 'none',
    borderRadius: '12px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 15px rgba(246,211,39,0.3)',
  },
  mainContent: {
    maxWidth: '1200px',
    margin: '0 auto',
  },
  infoCard: {
    background: '#ffffff',
    borderRadius: '16px',
    padding: '24px',
    marginBottom: '24px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
  },
  infoGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '16px',
  },
  infoItem: {
    padding: '12px 16px',
    background: 'linear-gradient(135deg, #fffef5 0%, #f5fff0 100%)',
    borderRadius: '10px',
    borderLeft: '4px solid #f6d327',
  },
  infoLabel: {
    fontSize: '12px',
    color: '#888',
    fontWeight: '600',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.5px',
    marginBottom: '6px',
  },
  infoValue: {
    fontSize: '14px',
    color: '#333',
    fontWeight: '500',
    wordBreak: 'break-all' as const,
  },
  computeCard: {
    background: '#ffffff',
    borderRadius: '16px',
    padding: '32px',
    marginBottom: '24px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
  },
  cardTitle: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#333',
    marginBottom: '24px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  inputGroup: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px',
    marginBottom: '24px',
  },
  inputWrapper: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '8px',
  },
  label: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#555',
  },
  input: {
    padding: '12px 16px',
    fontSize: '16px',
    border: '2px solid #e8e8e8',
    borderRadius: '10px',
    outline: 'none',
    transition: 'all 0.3s ease',
    fontFamily: "'Inter', sans-serif",
  },
  buttonGroup: {
    display: 'flex',
    gap: '12px',
    flexWrap: 'wrap' as const,
    marginBottom: '20px',
  },
  primaryButton: {
    padding: '12px 24px',
    fontSize: '15px',
    fontWeight: '600',
    color: '#fff',
    background: 'linear-gradient(135deg, #f6d327 0%, #7cb342 100%)',
    border: 'none',
    borderRadius: '10px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 3px 12px rgba(246,211,39,0.25)',
    flex: '1',
    minWidth: '140px',
  },
  secondaryButton: {
    padding: '12px 24px',
    fontSize: '15px',
    fontWeight: '600',
    color: '#666',
    background: '#fff',
    border: '2px solid #e8e8e8',
    borderRadius: '10px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    flex: '1',
    minWidth: '140px',
  },
  disabledButton: {
    opacity: 0.5,
    cursor: 'not-allowed',
  },
  rateSection: {
    background: 'linear-gradient(135deg, #fffef5 0%, #f5fff0 100%)',
    borderRadius: '12px',
    padding: '20px',
    marginBottom: '20px',
  },
  rateDisplay: {
    fontSize: '16px',
    color: '#333',
    marginBottom: '16px',
    fontWeight: '500',
  },
  rateBadge: {
    display: 'inline-block',
    padding: '4px 12px',
    background: 'linear-gradient(135deg, #f6d327 0%, #7cb342 100%)',
    color: '#fff',
    borderRadius: '20px',
    fontSize: '14px',
    fontWeight: '600',
    marginLeft: '8px',
  },
  resultsCard: {
    background: '#ffffff',
    borderRadius: '16px',
    padding: '32px',
    marginBottom: '24px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
  },
  resultGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '20px',
  },
  resultItem: {
    padding: '20px',
    background: 'linear-gradient(135deg, #fffef5 0%, #f5fff0 100%)',
    borderRadius: '12px',
    border: '2px solid #f6d327',
  },
  resultLabel: {
    fontSize: '13px',
    color: '#888',
    fontWeight: '600',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.5px',
    marginBottom: '10px',
  },
  resultValue: {
    fontSize: '20px',
    color: '#333',
    fontWeight: '700',
    wordBreak: 'break-all' as const,
  },
  messageBox: {
    background: 'linear-gradient(135deg, #fffef5 0%, #f5fff0 100%)',
    borderRadius: '12px',
    padding: '16px 20px',
    borderLeft: '4px solid #7cb342',
    fontSize: '14px',
    color: '#555',
    fontWeight: '500',
  },
  statusBadge: {
    display: 'inline-block',
    padding: '4px 10px',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: '600',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.5px',
  },
  statusSuccess: {
    background: '#7cb342',
    color: '#fff',
  },
  statusError: {
    background: '#f44336',
    color: '#fff',
  },
  statusWarning: {
    background: '#f6d327',
    color: '#333',
  },
};

export function App() {
  const { storage: fhevmDecryptionSignatureStorage } = useInMemoryStorage();
  const {
    provider,
    chainId,
    accounts,
    isConnected,
    connect,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
    initialMockChains,
  } = useMetaMaskEthersSigner();

  const { instance: fhevmInstance, status: fhevmStatus, error: fhevmError } = useFhevm({
    provider,
    chainId,
    initialMockChains,
    enabled: true,
  });

  const dapp = usePrivateInterest({
    instance: fhevmInstance,
    fhevmDecryptionSignatureStorage,
    eip1193Provider: provider,
    chainId,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
  });

  const [principal, setPrincipal] = useState<string>("");
  const [time, setTime] = useState<string>("");

  if (!isConnected) {
    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <h1 style={styles.title}>Private Interest Calculator</h1>
          <p style={styles.subtitle}>Secure Encrypted Computation with FHEVM</p>
        </div>
        <div style={styles.connectContainer}>
          <div style={styles.connectCard}>
            <h2 style={styles.connectTitle}>Welcome! 👋</h2>
            <p style={{ color: '#666', marginBottom: '30px', fontSize: '15px', lineHeight: '1.6' }}>
              To get started, please connect your MetaMask wallet.<br />
              Your financial data will remain private and fully encrypted.
            </p>
            <button 
              onClick={connect} 
              style={styles.connectButton}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 6px 20px rgba(246,211,39,0.4)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 15px rgba(246,211,39,0.3)';
              }}
            >
              🔗 Connect Wallet
            </button>
          </div>
        </div>
      </div>
    );
  }

  const getStatusBadge = (status: string, hasError: boolean) => {
    if (hasError) {
      return <span style={{...styles.statusBadge, ...styles.statusError}}>Error</span>;
    }
    if (status === 'ready') {
      return <span style={{...styles.statusBadge, ...styles.statusSuccess}}>✓ Ready</span>;
    }
    if (status === 'loading') {
      return <span style={{...styles.statusBadge, ...styles.statusWarning}}>Loading...</span>;
    }
    if (status === 'initializing') {
      return <span style={{...styles.statusBadge, ...styles.statusWarning}}>Starting...</span>;
    }
    return <span style={{...styles.statusBadge, ...styles.statusWarning}}>{status}</span>;
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>Private Interest Calculator</h1>
        <p style={styles.subtitle}>Secure Encrypted Computation with FHEVM</p>
      </div>

      <div style={styles.mainContent}>
        {/* Connection Info */}
        <div style={styles.infoCard}>
          <h3 style={styles.cardTitle}>
            <span>📊</span> Your Connection Details
          </h3>
          <div style={styles.infoGrid}>
            <div style={styles.infoItem}>
              <div style={styles.infoLabel}>Network</div>
              <div style={styles.infoValue}>{chainId ? `Chain ${chainId}` : 'Not connected'}</div>
            </div>
            <div style={styles.infoItem}>
              <div style={styles.infoLabel}>Your Wallet</div>
              <div style={styles.infoValue}>{accounts?.[0] ? `${accounts[0].slice(0, 6)}...${accounts[0].slice(-4)}` : 'Not connected'}</div>
            </div>
            <div style={styles.infoItem}>
              <div style={styles.infoLabel}>Encryption System</div>
              <div style={styles.infoValue}>
                {getStatusBadge(fhevmStatus, !!fhevmError)}
                {fhevmError && <div style={{ marginTop: '6px', fontSize: '12px', color: '#f44336' }}>⚠️ {String(fhevmError)}</div>}
              </div>
            </div>
            <div style={styles.infoItem}>
              <div style={styles.infoLabel}>Smart Contract</div>
              <div style={styles.infoValue}>
                {dapp.contractAddress ? `${dapp.contractAddress.slice(0, 6)}...${dapp.contractAddress.slice(-4)}` : '⚠️ Not available'}
              </div>
            </div>
          </div>
        </div>

        {/* Interest Rate Configuration */}
        <div style={styles.computeCard}>
          <h3 style={styles.cardTitle}>
            <span>⚙️</span> Your Interest Rate Settings
          </h3>
          <div style={styles.rateSection}>
            <div style={styles.rateDisplay}>
              Current Interest Rate: 
              <span style={styles.rateBadge}>
                {dapp.myRateBps !== undefined ? `${(dapp.myRateBps / 100).toFixed(2)}%` : 'Loading...'}
              </span>
              <span style={{ marginLeft: '10px', fontSize: '14px', color: '#666' }}>
                {dapp.myRateIsPersonal ? '✨ Custom rate applied' : '🌐 Using system default'}
              </span>
            </div>
            <p style={{ fontSize: '13px', color: '#888', marginBottom: '16px', marginTop: '8px' }}>
              💡 Tip: Set a custom rate to personalize your interest calculations
            </p>
            <div style={styles.buttonGroup}>
              <button 
                style={styles.primaryButton}
                onClick={() => {
                  const currentRate = dapp.myRateBps !== undefined ? (dapp.myRateBps / 100).toFixed(2) : "5.00";
                  const v = prompt("Enter your preferred interest rate (as percentage, e.g., 5.00 for 5%)", currentRate);
                  if (v !== null) {
                    const percent = Number(v);
                    if (!Number.isNaN(percent) && percent >= 0 && Number.isFinite(percent)) {
                      const bps = Math.round(percent * 100);
                      dapp.setMyRate(bps);
                    } else {
                      alert("Please enter a valid number (e.g., 5.00)");
                    }
                  }
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 4px 16px rgba(246,211,39,0.35)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 3px 12px rgba(246,211,39,0.25)';
                }}
              >
                ✏️ Set My Rate
              </button>
              <button 
                style={styles.secondaryButton}
                onClick={() => dapp.clearMyRate()}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#f8f8f8';
                  e.currentTarget.style.borderColor = '#7cb342';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '#fff';
                  e.currentTarget.style.borderColor = '#e8e8e8';
                }}
              >
                🔄 Use Default Rate
              </button>
            </div>
          </div>
        </div>

        {/* Compute Section */}
        <div style={styles.computeCard}>
          <h3 style={styles.cardTitle}>
            <span>🔒</span> Calculate Your Interest
          </h3>
          <p style={{ fontSize: '14px', color: '#666', marginBottom: '20px', lineHeight: '1.6' }}>
            Enter your investment details below. All calculations are performed securely with end-to-end encryption.
          </p>
          <div style={styles.inputGroup}>
            <div style={styles.inputWrapper}>
              <label style={styles.label}>💰 How much would you like to invest?</label>
              <input 
                type="text"
                value={principal} 
                onChange={(e) => setPrincipal(e.target.value)} 
                placeholder="e.g., 100000"
                style={styles.input}
                onFocus={(e) => e.target.style.borderColor = '#f6d327'}
                onBlur={(e) => e.target.style.borderColor = '#e8e8e8'}
              />
            </div>
            <div style={styles.inputWrapper}>
              <label style={styles.label}>📅 For how many months?</label>
              <input 
                type="text"
                value={time} 
                onChange={(e) => setTime(e.target.value)} 
                placeholder="e.g., 12"
                style={styles.input}
                onFocus={(e) => e.target.style.borderColor = '#7cb342'}
                onBlur={(e) => e.target.style.borderColor = '#e8e8e8'}
              />
            </div>
          </div>
          
          <div style={styles.buttonGroup}>
            <button 
              disabled={!dapp.canCompute} 
              onClick={() => {
                if (!principal || !time) {
                  alert("Please enter both investment amount and time period");
                  return;
                }
                dapp.compute({ principal: BigInt(principal || "0"), time: Number(time || 0) });
              }} 
              style={{
                ...styles.primaryButton,
                ...(dapp.canCompute ? {} : styles.disabledButton)
              }}
              onMouseEnter={(e) => {
                if (dapp.canCompute) {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 4px 16px rgba(246,211,39,0.35)';
                }
              }}
              onMouseLeave={(e) => {
                if (dapp.canCompute) {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 3px 12px rgba(246,211,39,0.25)';
                }
              }}
            >
              {dapp.isComputing ? '⏳ Calculating...' : '🧮 Calculate Now'}
            </button>
            <button 
              disabled={!dapp.canRefresh} 
              onClick={() => dapp.refresh()}
              style={{
                ...styles.secondaryButton,
                ...(dapp.canRefresh ? {} : styles.disabledButton)
              }}
              onMouseEnter={(e) => {
                if (dapp.canRefresh) {
                  e.currentTarget.style.background = '#f8f8f8';
                  e.currentTarget.style.borderColor = '#f6d327';
                }
              }}
              onMouseLeave={(e) => {
                if (dapp.canRefresh) {
                  e.currentTarget.style.background = '#fff';
                  e.currentTarget.style.borderColor = '#e8e8e8';
                }
              }}
            >
              {dapp.isRefreshing ? '⏳ Refreshing...' : '🔄 Refresh'}
            </button>
            <button 
              disabled={!dapp.canDecrypt} 
              onClick={() => dapp.decrypt()}
              style={{
                ...styles.secondaryButton,
                ...(dapp.canDecrypt ? {} : styles.disabledButton)
              }}
              onMouseEnter={(e) => {
                if (dapp.canDecrypt) {
                  e.currentTarget.style.background = '#f8f8f8';
                  e.currentTarget.style.borderColor = '#7cb342';
                }
              }}
              onMouseLeave={(e) => {
                if (dapp.canDecrypt) {
                  e.currentTarget.style.background = '#fff';
                  e.currentTarget.style.borderColor = '#e8e8e8';
                }
              }}
            >
              {dapp.isDecrypting ? '⏳ Decrypting...' : '🔓 View Results'}
            </button>
          </div>
        </div>

        {/* Results Section */}
        <div style={styles.resultsCard}>
          <h3 style={styles.cardTitle}>
            <span>📈</span> Your Investment Summary
          </h3>
          <p style={{ fontSize: '13px', color: '#888', marginBottom: '20px' }}>
            🔒 Your data is encrypted. Click "View Results" to decrypt and see the final values.
          </p>
          <div style={styles.resultGrid}>
            <div style={styles.resultItem}>
              <div style={styles.resultLabel}>🔐 Encrypted Interest</div>
              <div style={styles.resultValue}>
                {dapp.interestHandle ? `${dapp.interestHandle.slice(0, 10)}...${dapp.interestHandle.slice(-8)}` : '—'}
              </div>
              <div style={{ fontSize: '12px', color: '#999', marginTop: '8px' }}>
                {dapp.interestHandle ? '✓ Securely stored' : 'Waiting for calculation'}
              </div>
            </div>
            <div style={styles.resultItem}>
              <div style={styles.resultLabel}>🔐 Encrypted Total</div>
              <div style={styles.resultValue}>
                {dapp.totalHandle ? `${dapp.totalHandle.slice(0, 10)}...${dapp.totalHandle.slice(-8)}` : '—'}
              </div>
              <div style={{ fontSize: '12px', color: '#999', marginTop: '8px' }}>
                {dapp.totalHandle ? '✓ Securely stored' : 'Waiting for calculation'}
              </div>
            </div>
            <div style={styles.resultItem}>
              <div style={styles.resultLabel}>💵 Interest Earned</div>
              <div style={styles.resultValue}>
                {dapp.clearInterest !== undefined ? String(dapp.clearInterest) : '🔒 Hidden'}
              </div>
              <div style={{ fontSize: '12px', color: '#999', marginTop: '8px' }}>
                {dapp.clearInterest !== undefined ? '✓ Decrypted' : 'Click "View Results" to reveal'}
              </div>
            </div>
            <div style={styles.resultItem}>
              <div style={styles.resultLabel}>💰 Total Amount</div>
              <div style={styles.resultValue}>
                {dapp.clearTotal !== undefined ? String(dapp.clearTotal) : '🔒 Hidden'}
              </div>
              <div style={{ fontSize: '12px', color: '#999', marginTop: '8px' }}>
                {dapp.clearTotal !== undefined ? '✓ Decrypted' : 'Click "View Results" to reveal'}
              </div>
            </div>
          </div>
        </div>

        {/* Status Message */}
        {dapp.message && (
          <div style={styles.messageBox}>
            <strong>💬 System Message:</strong> {dapp.message}
          </div>
        )}
      </div>
    </div>
  );
}
