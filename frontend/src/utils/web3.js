import { ethers } from 'ethers';
import DiplomaRegistryArtifact from '../contracts/DiplomaRegistry.json';
import { CONTRACT_ADDRESS, NETWORK_ID } from '../config';

let provider;
let signer;
let contract;

// Initialiser la connexion Web3
export const initWeb3 = async () => {
  if (typeof window.ethereum === 'undefined') {
    throw new Error('MetaMask n\'est pas installé!');
  }

  try {
    // Demander la connexion à MetaMask
    await window.ethereum.request({ method: 'eth_requestAccounts' });
    
    provider = new ethers.BrowserProvider(window.ethereum);
    signer = await provider.getSigner();
    
    // Vérifier le réseau
    const network = await provider.getNetwork();
    if (Number(network.chainId) !== NETWORK_ID) {
      throw new Error('Veuillez vous connecter au réseau Sepolia');
    }
    
    // Initialiser le contract
    contract = new ethers.Contract(
      CONTRACT_ADDRESS,
      DiplomaRegistryArtifact.abi,
      signer
    );
    
    return { provider, signer, contract };
  } catch (error) {
    console.error('Erreur d\'initialisation Web3:', error);
    throw error;
  }
};

// Obtenir l'adresse du compte connecté
export const getAccount = async () => {
  if (!signer) await initWeb3();
  return await signer.getAddress();
};

// Obtenir le contract
export const getContract = async () => {
  if (!contract) await initWeb3();
  return contract;
};

// Vérifier si l'utilisateur est le propriétaire
export const isOwner = async () => {
  const contract = await getContract();
  const owner = await contract.owner();
  const account = await getAccount();
  return owner.toLowerCase() === account.toLowerCase();
};

// Vérifier si l'utilisateur est une université autorisée
export const isAuthorizedUniversity = async () => {
  const contract = await getContract();
  const account = await getAccount();
  return await contract.isUniversityAuthorized(account);
};

// Autoriser une université
export const authorizeUniversity = async (universityAddress, universityName) => {
  const contract = await getContract();
  const tx = await contract.authorizeUniversity(universityAddress, universityName);
  await tx.wait();
  return tx;
};

// Émettre un diplôme
export const issueDiploma = async (studentAddress, studentName, universityName, diplomaType, fieldOfStudy, ipfsHash) => {
  const contract = await getContract();
  const tx = await contract.issueDiploma(
    studentAddress,
    studentName,
    universityName,
    diplomaType,
    fieldOfStudy,
    ipfsHash
  );
  await tx.wait();
  return tx;
};

// Obtenir les détails d'un diplôme
export const getDiplomaDetails = async (diplomaId) => {
  const contract = await getContract();
  return await contract.getDiplomaDetails(diplomaId);
};

// Obtenir le nombre total de diplômes
export const getTotalDiplomas = async () => {
  const contract = await getContract();
  const total = await contract.getTotalDiplomas();
  return Number(total);
};

// Obtenir les diplômes d'un étudiant
export const getStudentDiplomas = async (studentAddress) => {
  const contract = await getContract();
  return await contract.getStudentDiplomas(studentAddress);
};

// Révoquer un diplôme
export const revokeDiploma = async (diplomaId) => {
  const contract = await getContract();
  const tx = await contract.revokeDiploma(diplomaId);
  await tx.wait();
  return tx;
};

// Vérifier un diplôme (lecture seule)
export const verifyDiploma = async (diplomaId) => {
  const contract = await getContract();
  return await contract.verifyDiploma(diplomaId);
};

// Formater une adresse (raccourci)
export const formatAddress = (address) => {
  if (!address) return '';
  return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
};

// Formater une date depuis un timestamp
export const formatDate = (timestamp) => {
  return new Date(Number(timestamp) * 1000).toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};