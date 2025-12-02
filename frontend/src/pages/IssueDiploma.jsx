import React, { useState, useEffect } from 'react';
import { issueDiploma, isAuthorizedUniversity, getAccount } from '../utils/web3';
import { EXPLORER_URL } from '../config';

function IssueDiploma() {
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [txHash, setTxHash] = useState(null);
  
  const [formData, setFormData] = useState({
    studentAddress: '',
    studentName: '',
    universityName: '',
    diplomaType: '',
    fieldOfStudy: '',
    ipfsHash: ''
  });

  useEffect(() => {
    checkAuthorization();
  }, []);

  const checkAuthorization = async () => {
    try {
      const authorized = await isAuthorizedUniversity();
      setIsAuthorized(authorized);
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setTxHash(null);

    try {
      const tx = await issueDiploma(
        formData.studentAddress,
        formData.studentName,
        formData.universityName,
        formData.diplomaType,
        formData.fieldOfStudy,
        formData.ipfsHash || 'QmDefaultHash123456789'
      );
      
      setTxHash(tx.hash);
      
      // Réinitialiser le formulaire
      setFormData({
        studentAddress: '',
        studentName: '',
        universityName: '',
        diplomaType: '',
        fieldOfStudy: '',
        ipfsHash: ''
      });
      
      alert('✅ Diplôme émis avec succès!');
    } catch (error) {
      console.error('Erreur:', error);
      alert('❌ Erreur: ' + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loading}>Chargement...</div>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div style={styles.container}>
        <div style={styles.errorCard}>
          <h2 style={styles.errorTitle}>❌ Accès Non Autorisé</h2>
          <p style={styles.errorText}>
            Vous devez être une université autorisée pour émettre des diplômes.
          </p>
          <p style={styles.errorText}>
            Contactez l'administrateur du système pour obtenir l'autorisation.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>📝 Émettre un Diplôme</h1>
        <p style={styles.subtitle}>
          Remplissez les informations du diplôme à émettre
        </p>
      </div>

      <div style={styles.formCard}>
        <form onSubmit={handleSubmit}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Adresse Ethereum de l'Étudiant *</label>
            <input
              type="text"
              name="studentAddress"
              value={formData.studentAddress}
              onChange={handleChange}
              placeholder="0x..."
              style={styles.input}
              required
            />
            <small style={styles.helpText}>
              L'adresse du wallet MetaMask de l'étudiant
            </small>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Nom Complet de l'Étudiant *</label>
            <input
              type="text"
              name="studentName"
              value={formData.studentName}
              onChange={handleChange}
              placeholder="Ahmed Ben Ali"
              style={styles.input}
              required
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Nom de l'Université *</label>
            <input
              type="text"
              name="universityName"
              value={formData.universityName}
              onChange={handleChange}
              placeholder="Université de Tunis El Manar"
              style={styles.input}
              required
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Type de Diplôme *</label>
            <select
              name="diplomaType"
              value={formData.diplomaType}
              onChange={handleChange}
              style={styles.input}
              required
            >
              <option value="">Sélectionnez un type</option>
              <option value="Licence">Licence</option>
              <option value="Master">Master</option>
              <option value="Doctorat">Doctorat</option>
              <option value="Ingénieur">Ingénieur</option>
            </select>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Domaine d'Étude *</label>
            <input
              type="text"
              name="fieldOfStudy"
              value={formData.fieldOfStudy}
              onChange={handleChange}
              placeholder="Informatique, Blockchain"
              style={styles.input}
              required
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Hash IPFS du Document (Optionnel)</label>
            <input
              type="text"
              name="ipfsHash"
              value={formData.ipfsHash}
              onChange={handleChange}
              placeholder="QmExampleHash..."
              style={styles.input}
            />
            <small style={styles.helpText}>
              Hash IPFS du document PDF du diplôme (optionnel)
            </small>
          </div>

          <button 
            type="submit" 
            style={styles.submitButton}
            disabled={submitting}
          >
            {submitting ? '⏳ Émission en cours...' : '✅ Émettre le Diplôme'}
          </button>
        </form>

        {txHash && (
          <div style={styles.successCard}>
            <h3 style={styles.successTitle}>✅ Diplôme Émis avec Succès!</h3>
            <p style={styles.successText}>
              <strong>Transaction Hash:</strong><br/>
              {txHash}
            </p>
            <a
              href={`${EXPLORER_URL}/tx/${txHash}`}
              target="_blank"
              rel="noopener noreferrer"
              style={styles.explorerLink}
            >
              Voir sur Etherscan →
            </a>
          </div>
        )}
      </div>

      <div style={styles.infoCard}>
        <h3 style={styles.infoTitle}>ℹ️ Informations</h3>
        <ul style={styles.infoList}>
          <li>Assurez-vous que l'adresse de l'étudiant est correcte</li>
          <li>Le diplôme sera enregistré de manière permanente sur la blockchain</li>
          <li>L'opération nécessite une petite quantité d'ETH pour les frais de gas</li>
          <li>Une fois émis, le diplôme peut être vérifié par n'importe qui</li>
        </ul>
      </div>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '800px',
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
  formCard: {
    backgroundColor: '#fff',
    padding: '2rem',
    borderRadius: '12px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
    marginBottom: '2rem',
  },
  formGroup: {
    marginBottom: '1.5rem',
  },
  label: {
    display: 'block',
    marginBottom: '0.5rem',
    fontWeight: '600',
    color: '#1a1a2e',
  },
  input: {
    width: '100%',
    padding: '0.75rem',
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    fontSize: '1rem',
    transition: 'border-color 0.3s',
    boxSizing: 'border-box',
  },
  helpText: {
    display: 'block',
    marginTop: '0.25rem',
    fontSize: '0.85rem',
    color: '#666',
  },
  submitButton: {
    width: '100%',
    padding: '1rem',
    backgroundColor: '#4ecca3',
    color: '#1a1a2e',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1.1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s',
  },
  successCard: {
    marginTop: '2rem',
    padding: '1.5rem',
    backgroundColor: '#d4edda',
    borderRadius: '8px',
  },
  successTitle: {
    color: '#155724',
    marginBottom: '1rem',
  },
  successText: {
    color: '#155724',
    marginBottom: '1rem',
    wordBreak: 'break-all',
  },
  explorerLink: {
    color: '#4ecca3',
    textDecoration: 'none',
    fontWeight: '600',
  },
  errorCard: {
    backgroundColor: '#f8d7da',
    padding: '2rem',
    borderRadius: '12px',
    textAlign: 'center',
  },
  errorTitle: {
    color: '#721c24',
    marginBottom: '1rem',
  },
  errorText: {
    color: '#721c24',
    marginBottom: '0.5rem',
  },
  infoCard: {
    backgroundColor: '#e7f3ff',
    padding: '1.5rem',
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
  loading: {
    textAlign: 'center',
    padding: '4rem',
    fontSize: '1.5rem',
    color: '#666',
  },
};

export default IssueDiploma;