import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAccount, initWeb3, formatAddress } from '../utils/web3';

function Navbar() {
  const [account, setAccount] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);

  useEffect(() => {
    checkConnection();
    
    // Écouter les changements de compte
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', handleAccountsChanged);
    }
    
    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
      }
    };
  }, []);

  const checkConnection = async () => {
    try {
      if (window.ethereum) {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          setAccount(accounts[0]);
        }
      }
    } catch (error) {
      console.error('Erreur lors de la vérification de la connexion:', error);
    }
  };

  const handleAccountsChanged = (accounts) => {
    if (accounts.length === 0) {
      setAccount(null);
    } else {
      setAccount(accounts[0]);
    }
  };

  const connectWallet = async () => {
    setIsConnecting(true);
    try {
      await initWeb3();
      const address = await getAccount();
      setAccount(address);
    } catch (error) {
      alert('Erreur de connexion: ' + error.message);
    } finally {
      setIsConnecting(false);
    }
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.container}>
        <Link to="/" style={styles.logo}>
          🎓 DiplomaChain
        </Link>
        
        <div style={styles.menu}>
          <Link to="/" style={styles.link}>Accueil</Link>
          <Link to="/issue" style={styles.link}>Émettre</Link>
          <Link to="/verify" style={styles.link}>Vérifier</Link>
          <Link to="/my-diplomas" style={styles.link}>Mes Diplômes</Link>
          
          {account ? (
            <div style={styles.account}>
              <span style={styles.accountBadge}>
                {formatAddress(account)}
              </span>
            </div>
          ) : (
            <button 
              onClick={connectWallet} 
              style={styles.connectButton}
              disabled={isConnecting}
            >
              {isConnecting ? 'Connexion...' : '🦊 Connecter MetaMask'}
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    backgroundColor: '#1a1a2e',
    padding: '1rem 0',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 2rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    fontSize: '1.5rem',
    fontWeight: 'bold',
    color: '#fff',
    textDecoration: 'none',
  },
  menu: {
    display: 'flex',
    alignItems: 'center',
    gap: '2rem',
  },
  link: {
    color: '#fff',
    textDecoration: 'none',
    fontSize: '1rem',
    transition: 'color 0.3s',
  },
  account: {
    display: 'flex',
    alignItems: 'center',
  },
  accountBadge: {
    backgroundColor: '#16213e',
    color: '#4ecca3',
    padding: '0.5rem 1rem',
    borderRadius: '20px',
    fontSize: '0.9rem',
    fontWeight: '500',
  },
  connectButton: {
    backgroundColor: '#4ecca3',
    color: '#1a1a2e',
    border: 'none',
    padding: '0.7rem 1.5rem',
    borderRadius: '8px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s',
  },
};

export default Navbar;