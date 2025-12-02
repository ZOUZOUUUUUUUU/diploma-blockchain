import React, { useState, useEffect } from 'react';
import { getStudentDiplomas, getDiplomaDetails, getAccount, formatDate, formatAddress } from '../utils/web3';
import { EXPLORER_URL } from '../config';

function MyDiplomas() {
  const [diplomas, setDiplomas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [account, setAccount] = useState(null);

  useEffect(() => {
    loadDiplomas();
  }, []);

  const loadDiplomas = async () => {
    try {
      const address = await getAccount();
      setAccount(address);
      
      const diplomaIds = await getStudentDiplomas(address);
      
      const diplomasData = await Promise.all(
        diplomaIds.map(async (id) => {
          const details = await getDiplomaDetails(id);
          return details;
        })
      );
      
      setDiplomas(diplomasData);
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loading}>
          <div style={styles.spinner}></div>
          <p>Chargement de vos diplômes...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>💼 Mes Diplômes</h1>
        <p style={styles.subtitle}>
          Votre portfolio académique sur la blockchain
        </p>
        {account && (
          <p style={styles.accountInfo}>
            Compte: <strong>{formatAddress(account)}</strong>
          </p>
        )}
      </div>

      {diplomas.length === 0 ? (
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>📜</div>
          <h2 style={styles.emptyTitle}>Aucun diplôme trouvé</h2>
          <p style={styles.emptyText}>
            Vous n'avez pas encore de diplômes enregistrés sur la blockchain.
          </p>
          <p style={styles.emptyText}>
            Les diplômes qui vous seront délivrés apparaîtront ici.
          </p>
        </div>
      ) : (
        <>
          <div style={styles.statsBar}>
            <div style={styles.statItem}>
              <span style={styles.statNumber}>{diplomas.length}</span>
              <span style={styles.statLabel}>Diplôme{diplomas.length > 1 ? 's' : ''}</span>
            </div>
            <div style={styles.statItem}>
              <span style={styles.statNumber}>
                {diplomas.filter(d => d.isValid).length}
              </span>
              <span style={styles.statLabel}>Valide{diplomas.filter(d => d.isValid).length > 1 ? 's' : ''}</span>
            </div>
          </div>

          <div style={styles.diplomasGrid}>
            {diplomas.map((diploma) => (
              <div key={diploma.id.toString()} style={styles.diplomaCard}>
                <div style={styles.cardHeader}>
                  <div style={styles.diplomaIcon}>🎓</div>
                  <div style={diploma.isValid ? styles.statusBadgeValid : styles.statusBadgeInvalid}>
                    {diploma.isValid ? 'VALIDE' : 'RÉVOQUÉ'}
                  </div>
                </div>

                <div style={styles.cardBody}>
                  <h3 style={styles.cardTitle}>{diploma.diplomaType}</h3>
                  <p style={styles.cardUniversity}>{diploma.universityName}</p>
                  
                  <div style={styles.cardDivider}></div>
                  
                  <div style={styles.cardInfo}>
                    <div style={styles.cardInfoItem}>
                      <span style={styles.cardLabel}>Nom</span>
                      <span style={styles.cardValue}>{diploma.studentName}</span>
                    </div>
                    
                    <div style={styles.cardInfoItem}>
                      <span style={styles.cardLabel}>Domaine</span>
                      <span style={styles.cardValue}>{diploma.fieldOfStudy}</span>
                    </div>
                    
                    <div style={styles.cardInfoItem}>
                      <span style={styles.cardLabel}>Date d'émission</span>
                      <span style={styles.cardValue}>{formatDate(diploma.issueDate)}</span>
                    </div>
                    
                    <div style={styles.cardInfoItem}>
                      <span style={styles.cardLabel}>ID</span>
                      <span style={styles.cardValue}>#{diploma.id.toString()}</span>
                    </div>
                  </div>
                </div>

                <div style={styles.cardFooter}>
                  <a
                    href={`${EXPLORER_URL}/address/${diploma.issuer}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={styles.cardLink}
                  >
                    Voir sur Etherscan →
                  </a>
                </div>
              </div>
            ))}
          </div>

          <div style={styles.infoCard}>
            <h3 style={styles.infoTitle}>ℹ️ À propos de vos diplômes</h3>
            <ul style={styles.infoList}>
              <li>Vos diplômes sont stockés de manière permanente sur la blockchain</li>
              <li>Vous pouvez partager l'ID de votre diplôme pour permettre sa vérification</li>
              <li>Les diplômes valides restent valides à vie</li>
              <li>Seule l'université émettrice peut révoquer un diplôme</li>
            </ul>
          </div>
        </>
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '2rem',
  },
  header: {
    textAlign: 'center',
    marginBottom: '3rem',
  },
  title: {
    fontSize: '2.5rem',
    color: '#1a1a2e',
    marginBottom: '0.5rem',
  },
  subtitle: {
    fontSize: '1.1rem',
    color: '#666',
    marginBottom: '0.5rem',
  },
  accountInfo: {
    fontSize: '0.95rem',
    color: '#666',
  },
  loading: {
    textAlign: 'center',
    padding: '4rem',
  },
  spinner: {
    width: '50px',
    height: '50px',
    border: '5px solid #e0e0e0',
    borderTop: '5px solid #4ecca3',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    margin: '0 auto 1rem',
  },
  statsBar: {
    display: 'flex',
    gap: '2rem',
    justifyContent: 'center',
    marginBottom: '3rem',
  },
  statItem: {
    backgroundColor: '#fff',
    padding: '1.5rem 3rem',
    borderRadius: '12px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  statNumber: {
    fontSize: '2.5rem',
    fontWeight: 'bold',
    color: '#4ecca3',
  },
  statLabel: {
    fontSize: '1rem',
    color: '#666',
    marginTop: '0.5rem',
  },
  emptyState: {
    textAlign: 'center',
    padding: '4rem 2rem',
    backgroundColor: '#fff',
    borderRadius: '12px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
  },
  emptyIcon: {
    fontSize: '5rem',
    marginBottom: '1rem',
  },
  emptyTitle: {
    fontSize: '1.8rem',
    color: '#1a1a2e',
    marginBottom: '1rem',
  },
  emptyText: {
    fontSize: '1.1rem',
    color: '#666',
    marginBottom: '0.5rem',
  },
  diplomasGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
    gap: '2rem',
    marginBottom: '3rem',
  },
  diplomaCard: {
    backgroundColor: '#fff',
    borderRadius: '12px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
    overflow: 'hidden',
    transition: 'transform 0.3s, box-shadow 0.3s',
  },
  cardHeader: {
    padding: '1.5rem',
    background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  diplomaIcon: {
    fontSize: '2.5rem',
  },
  statusBadgeValid: {
    padding: '0.4rem 1rem',
    backgroundColor: '#4ecca3',
    color: '#1a1a2e',
    borderRadius: '20px',
    fontSize: '0.8rem',
    fontWeight: '600',
  },
  statusBadgeInvalid: {
    padding: '0.4rem 1rem',
    backgroundColor: '#ff6b6b',
    color: '#fff',
    borderRadius: '20px',
    fontSize: '0.8rem',
    fontWeight: '600',
  },
  cardBody: {
    padding: '1.5rem',
  },
  cardTitle: {
    fontSize: '1.5rem',
    color: '#1a1a2e',
    marginBottom: '0.5rem',
  },
  cardUniversity: {
    fontSize: '1.1rem',
    color: '#4ecca3',
    marginBottom: '1rem',
  },
  cardDivider: {
    height: '1px',
    backgroundColor: '#e0e0e0',
    margin: '1rem 0',
  },
  cardInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.8rem',
  },
  cardInfoItem: {
    display: 'flex',
    justifyContent: 'space-between',
  },
  cardLabel: {
    fontSize: '0.9rem',
    color: '#666',
  },
  cardValue: {
    fontSize: '0.9rem',
    color: '#1a1a2e',
    fontWeight: '600',
  },
  cardFooter: {
    padding: '1rem 1.5rem',
    backgroundColor: '#f8f9fa',
    borderTop: '1px solid #e0e0e0',
  },
  cardLink: {
    color: '#4ecca3',
    textDecoration: 'none',
    fontSize: '0.9rem',
    fontWeight: '600',
  },
  infoCard: {
    backgroundColor: '#e7f3ff',
    padding: '2rem',
    borderRadius: '12px',
  },
  infoTitle: {
    color: '#004085',
    marginBottom: '1rem',
  },
  infoList: {
    color: '#004085',
    paddingLeft: '1.5rem',
    lineHeight: '1.8',
  },
};

export default MyDiplomas;