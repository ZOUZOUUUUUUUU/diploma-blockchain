import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getTotalDiplomas, getAccount } from '../utils/web3';
import { CONTRACT_ADDRESS, EXPLORER_URL } from '../config';

function Home() {
  const [totalDiplomas, setTotalDiplomas] = useState(0);
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
    checkWalletConnection();
    
    // Écouter les changements de compte
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', () => window.location.reload());
    }
    
    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
      }
    };
  }, []);

  const handleAccountsChanged = (accounts) => {
    if (accounts.length === 0) {
      setAccount(null);
    } else {
      setAccount(accounts[0]);
    }
  };

  const checkWalletConnection = async () => {
    try {
      if (window.ethereum) {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          setAccount(accounts[0]);
        }
      }
    } catch (error) {
      console.error('Erreur vérification wallet:', error);
    }
  };

  const loadData = async () => {
    try {
      const total = await getTotalDiplomas();
      setTotalDiplomas(total);
    } catch (error) {
      console.error('Erreur chargement données:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      {/* Hero Section */}
      <div style={styles.hero}>
        <h1 style={styles.title}>🎓 DiplomaChain</h1>
        <p style={styles.subtitle}>
          Système de Gestion de Diplômes sur Blockchain Ethereum
        </p>
        <p style={styles.description}>
          Émettez, vérifiez et gérez des diplômes universitaires de manière sécurisée, 
          transparente et immuable grâce à la technologie blockchain.
        </p>
        
        {!account && (
          <div style={styles.alert}>
            ⚠️ Connectez votre wallet MetaMask pour utiliser l'application
          </div>
        )}
      </div>

      {/* Stats */}
      <div style={styles.statsContainer}>
        <div style={styles.statCard}>
          <div style={styles.statNumber}>{totalDiplomas}</div>
          <div style={styles.statLabel}>Diplômes Émis</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statNumber}>100%</div>
          <div style={styles.statLabel}>Sécurisé</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statNumber}>∞</div>
          <div style={styles.statLabel}>Permanent</div>
        </div>
      </div>

      {/* Features */}
      <div style={styles.featuresContainer}>
        <h2 style={styles.sectionTitle}>Fonctionnalités</h2>
        
        <div style={styles.featuresGrid}>
          <div style={styles.featureCard}>
            <div style={styles.featureIcon}>📝</div>
            <h3 style={styles.featureTitle}>Émettre des Diplômes</h3>
            <p style={styles.featureText}>
              Les universités autorisées peuvent émettre des diplômes numériques vérifiables.
            </p>
            <Link to="/issue" style={styles.featureButton}>
              Émettre →
            </Link>
          </div>

          <div style={styles.featureCard}>
            <div style={styles.featureIcon}>🔍</div>
            <h3 style={styles.featureTitle}>Vérifier un Diplôme</h3>
            <p style={styles.featureText}>
              Vérifiez instantanément l'authenticité d'un diplôme avec son ID unique.
            </p>
            <Link to="/verify" style={styles.featureButton}>
              Vérifier →
            </Link>
          </div>

          <div style={styles.featureCard}>
            <div style={styles.featureIcon}>💼</div>
            <h3 style={styles.featureTitle}>Mes Diplômes</h3>
            <p style={styles.featureText}>
              Accédez à tous vos diplômes numériques en un seul endroit.
            </p>
            <Link to="/my-diplomas" style={styles.featureButton}>
              Voir mes diplômes →
            </Link>
          </div>
        </div>
      </div>

      {/* How it works */}
      <div style={styles.howItWorksContainer}>
        <h2 style={styles.sectionTitle}>Comment ça marche ?</h2>
        
        <div style={styles.stepsContainer}>
          <div style={styles.step}>
            <div style={styles.stepNumber}>1</div>
            <h3 style={styles.stepTitle}>Connexion</h3>
            <p style={styles.stepText}>
              Connectez votre wallet MetaMask au réseau Sepolia
            </p>
          </div>
          
          <div style={styles.step}>
            <div style={styles.stepNumber}>2</div>
            <h3 style={styles.stepTitle}>Émission</h3>
            <p style={styles.stepText}>
              L'université émet un diplôme sur la blockchain
            </p>
          </div>
          
          <div style={styles.step}>
            <div style={styles.stepNumber}>3</div>
            <h3 style={styles.stepTitle}>Vérification</h3>
            <p style={styles.stepText}>
              N'importe qui peut vérifier l'authenticité du diplôme
            </p>
          </div>
        </div>
      </div>

      {/* Contract Info */}
      <div style={styles.contractInfo}>
        <h3 style={styles.contractTitle}>Informations du Smart Contract</h3>
        <p style={styles.contractText}>
          <strong>Réseau:</strong> Sepolia Testnet<br/>
          <strong>Adresse:</strong> {CONTRACT_ADDRESS}<br/>
          <a 
            href={`${EXPLORER_URL}/address/${CONTRACT_ADDRESS}`}
            target="_blank"
            rel="noopener noreferrer"
            style={styles.contractLink}
          >
            Voir sur Etherscan →
          </a>
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '2rem',
  },
  hero: {
    textAlign: 'center',
    padding: '4rem 0',
  },
  title: {
    fontSize: '3rem',
    color: '#1a1a2e',
    marginBottom: '1rem',
  },
  subtitle: {
    fontSize: '1.5rem',
    color: '#4ecca3',
    marginBottom: '1rem',
  },
  description: {
    fontSize: '1.1rem',
    color: '#666',
    maxWidth: '800px',
    margin: '0 auto 2rem',
    lineHeight: '1.6',
  },
  alert: {
    backgroundColor: '#fff3cd',
    color: '#856404',
    padding: '1rem',
    borderRadius: '8px',
    maxWidth: '600px',
    margin: '0 auto',
  },
  statsContainer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '2rem',
    margin: '3rem 0',
  },
  statCard: {
    backgroundColor: '#1a1a2e',
    color: '#fff',
    padding: '2rem',
    borderRadius: '12px',
    textAlign: 'center',
  },
  statNumber: {
    fontSize: '3rem',
    fontWeight: 'bold',
    color: '#4ecca3',
  },
  statLabel: {
    fontSize: '1rem',
    marginTop: '0.5rem',
    opacity: 0.9,
  },
  featuresContainer: {
    margin: '4rem 0',
  },
  sectionTitle: {
    fontSize: '2rem',
    textAlign: 'center',
    marginBottom: '3rem',
    color: '#1a1a2e',
  },
  featuresGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '2rem',
  },
  featureCard: {
    backgroundColor: '#fff',
    padding: '2rem',
    borderRadius: '12px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
    transition: 'transform 0.3s',
  },
  featureIcon: {
    fontSize: '3rem',
    marginBottom: '1rem',
  },
  featureTitle: {
    fontSize: '1.5rem',
    marginBottom: '1rem',
    color: '#1a1a2e',
  },
  featureText: {
    color: '#666',
    lineHeight: '1.6',
    marginBottom: '1.5rem',
  },
  featureButton: {
    display: 'inline-block',
    color: '#4ecca3',
    textDecoration: 'none',
    fontWeight: '600',
    transition: 'color 0.3s',
  },
  howItWorksContainer: {
    margin: '4rem 0',
    backgroundColor: '#f8f9fa',
    padding: '3rem',
    borderRadius: '12px',
  },
  stepsContainer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '2rem',
  },
  step: {
    textAlign: 'center',
  },
  stepNumber: {
    width: '60px',
    height: '60px',
    backgroundColor: '#4ecca3',
    color: '#fff',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.5rem',
    fontWeight: 'bold',
    margin: '0 auto 1rem',
  },
  stepTitle: {
    fontSize: '1.3rem',
    marginBottom: '0.5rem',
    color: '#1a1a2e',
  },
  stepText: {
    color: '#666',
  },
  contractInfo: {
    backgroundColor: '#1a1a2e',
    color: '#fff',
    padding: '2rem',
    borderRadius: '12px',
    marginTop: '4rem',
  },
  contractTitle: {
    fontSize: '1.5rem',
    marginBottom: '1rem',
  },
  contractText: {
    lineHeight: '1.8',
    opacity: 0.9,
  },
  contractLink: {
    color: '#4ecca3',
    textDecoration: 'none',
    fontWeight: '600',
  },
};

export default Home;