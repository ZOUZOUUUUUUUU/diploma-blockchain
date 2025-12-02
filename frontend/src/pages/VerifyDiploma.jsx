import React, { useState } from 'react';
import { getDiplomaDetails, formatDate, formatAddress } from '../utils/web3';
import { EXPLORER_URL } from '../config';

function VerifyDiploma() {
  const [diplomaId, setDiplomaId] = useState('');
  const [diploma, setDiploma] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setDiploma(null);

    try {
      const result = await getDiplomaDetails(diplomaId);
      setDiploma(result);
    } catch (err) {
      setError('Diplôme introuvable. Vérifiez l\'ID.');
      console.error('Erreur:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>🔍 Vérifier un Diplôme</h1>
        <p style={styles.subtitle}>
          Entrez l'ID du diplôme pour vérifier son authenticité
        </p>
      </div>

      <div style={styles.searchCard}>
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputGroup}>
            <input
              type="number"
              value={diplomaId}
              onChange={(e) => setDiplomaId(e.target.value)}
              placeholder="Entrez l'ID du diplôme (ex: 1)"
              style={styles.input}
              min="1"
              required
            />
            <button 
              type="submit" 
              style={styles.searchButton}
              disabled={loading}
            >
              {loading ? '⏳ Recherche...' : '🔍 Vérifier'}
            </button>
          </div>
        </form>
      </div>

      {error && (
        <div style={styles.errorCard}>
          <p style={styles.errorText}>❌ {error}</p>
        </div>
      )}

      {diploma && (
        <div style={styles.resultCard}>
          <div style={styles.resultHeader}>
            <h2 style={styles.resultTitle}>
              {diploma.isValid ? '✅ Diplôme Valide' : '❌ Diplôme Révoqué'}
            </h2>
            <div style={diploma.isValid ? styles.badgeValid : styles.badgeInvalid}>
              {diploma.isValid ? 'VALIDE' : 'RÉVOQUÉ'}
            </div>
          </div>

          <div style={styles.diplomaCard}>
            <div style={styles.diplomaHeader}>
              <div style={styles.diplomaIcon}>🎓</div>
              <div>
                <h3 style={styles.diplomaTitle}>{diploma.diplomaType}</h3>
                <p style={styles.diplomaUniversity}>{diploma.universityName}</p>
              </div>
            </div>

            <div style={styles.divider}></div>

            <div style={styles.infoGrid}>
              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>ID du Diplôme</span>
                <span style={styles.infoValue}>{diploma.id.toString()}</span>
              </div>

              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>Nom de l'Étudiant</span>
                <span style={styles.infoValue}>{diploma.studentName}</span>
              </div>

              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>Type de Diplôme</span>
                <span style={styles.infoValue}>{diploma.diplomaType}</span>
              </div>

              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>Domaine d'Étude</span>
                <span style={styles.infoValue}>{diploma.fieldOfStudy}</span>
              </div>

              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>Date d'Émission</span>
                <span style={styles.infoValue}>{formatDate(diploma.issueDate)}</span>
              </div>

              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>Université</span>
                <span style={styles.infoValue}>{diploma.universityName}</span>
              </div>

              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>Émetteur</span>
                <span style={styles.infoValue}>
                  <a 
                    href={`${EXPLORER_URL}/address/${diploma.issuer}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={styles.link}
                  >
                    {formatAddress(diploma.issuer)}
                  </a>
                </span>
              </div>

              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>Hash IPFS</span>
                <span style={styles.infoValue}>{diploma.ipfsHash}</span>
              </div>

              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>Statut</span>
                <span style={styles.infoValue}>
                  {diploma.isValid ? '✅ Valide' : '❌ Révoqué'}
                </span>
              </div>
            </div>

            <div style={styles.divider}></div>

            <div style={styles.blockchainInfo}>
              <p style={styles.blockchainText}>
                🔒 Ce diplôme est enregistré de manière permanente et immuable sur la blockchain Ethereum.
              </p>
              <a
                href={`${EXPLORER_URL}/tx/${diploma.issuer}`}
                target="_blank"
                rel="noopener noreferrer"
                style={styles.explorerLink}
              >
                Voir sur Etherscan →
              </a>
            </div>
          </div>
        </div>
      )}

      <div style={styles.helpCard}>
        <h3 style={styles.helpTitle}>💡 Comment vérifier ?</h3>
        <ol style={styles.helpList}>
          <li>Obtenez l'ID du diplôme auprès de l'étudiant ou de l'université</li>
          <li>Entrez l'ID dans le champ ci-dessus</li>
          <li>Cliquez sur "Vérifier"</li>
          <li>Les informations du diplôme s'afficheront instantanément</li>
        </ol>
      </div>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '900px',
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
  },
  searchCard: {
    backgroundColor: '#fff',
    padding: '2rem',
    borderRadius: '12px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
    marginBottom: '2rem',
  },
  form: {
    width: '100%',
  },
  inputGroup: {
    display: 'flex',
    gap: '1rem',
  },
  input: {
    flex: 1,
    padding: '1rem',
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    fontSize: '1rem',
  },
  searchButton: {
    padding: '1rem 2rem',
    backgroundColor: '#4ecca3',
    color: '#1a1a2e',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  },
  errorCard: {
    backgroundColor: '#f8d7da',
    padding: '1.5rem',
    borderRadius: '8px',
    marginBottom: '2rem',
  },
  errorText: {
    color: '#721c24',
    margin: 0,
  },
  resultCard: {
    marginBottom: '2rem',
  },
  resultHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.5rem',
  },
  resultTitle: {
    fontSize: '1.8rem',
    color: '#1a1a2e',
  },
  badgeValid: {
    padding: '0.5rem 1.5rem',
    backgroundColor: '#d4edda',
    color: '#155724',
    borderRadius: '20px',
    fontWeight: '600',
  },
  badgeInvalid: {
    padding: '0.5rem 1.5rem',
    backgroundColor: '#f8d7da',
    color: '#721c24',
    borderRadius: '20px',
    fontWeight: '600',
  },
  diplomaCard: {
    backgroundColor: '#fff',
    padding: '2rem',
    borderRadius: '12px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
  },
  diplomaHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.5rem',
    marginBottom: '2rem',
  },
  diplomaIcon: {
    fontSize: '4rem',
  },
  diplomaTitle: {
    fontSize: '1.8rem',
    color: '#1a1a2e',
    marginBottom: '0.5rem',
  },
  diplomaUniversity: {
    fontSize: '1.2rem',
    color: '#4ecca3',
  },
  divider: {
    height: '1px',
    backgroundColor: '#e0e0e0',
    margin: '2rem 0',
  },
  infoGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '1.5rem',
  },
  infoItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  infoLabel: {
    fontSize: '0.9rem',
    color: '#666',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: '1.1rem',
    color: '#1a1a2e',
    fontWeight: '600',
  },
  link: {
    color: '#4ecca3',
    textDecoration: 'none',
  },
  blockchainInfo: {
    textAlign: 'center',
  },
  blockchainText: {
    color: '#666',
    marginBottom: '1rem',
  },
  explorerLink: {
    color: '#4ecca3',
    textDecoration: 'none',
    fontWeight: '600',
  },
  helpCard: {
    backgroundColor: '#e7f3ff',
    padding: '2rem',
    borderRadius: '12px',
  },
  helpTitle: {
    color: '#004085',
    marginBottom: '1rem',
  },
  helpList: {
    color: '#004085',
    paddingLeft: '1.5rem',
    lineHeight: '1.8',
  },
};

export default VerifyDiploma;