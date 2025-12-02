import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import IssueDiploma from './pages/IssueDiploma';
import VerifyDiploma from './pages/VerifyDiploma';
import MyDiplomas from './pages/MyDiplomas';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Navbar />
        <main style={styles.main}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/issue" element={<IssueDiploma />} />
            <Route path="/verify" element={<VerifyDiploma />} />
            <Route path="/my-diplomas" element={<MyDiplomas />} />
          </Routes>
        </main>
        <footer style={styles.footer}>
          <p>© 2024 DiplomaChain - Système de Gestion de Diplômes sur Blockchain</p>
          <p style={styles.footerLinks}>
            <a href="https://github.com" style={styles.link}>GitHub</a> • 
            <a href="https://sepolia.etherscan.io" style={styles.link}>Etherscan</a> • 
            <a href="https://ethereum.org" style={styles.link}>Ethereum</a>
          </p>
        </footer>
      </div>
    </Router>
  );
}

const styles = {
  main: {
    minHeight: 'calc(100vh - 200px)',
    paddingTop: '2rem',
    paddingBottom: '2rem',
  },
  footer: {
    backgroundColor: '#1a1a2e',
    color: '#fff',
    padding: '2rem',
    textAlign: 'center',
    marginTop: 'auto',
  },
  footerLinks: {
    marginTop: '1rem',
    fontSize: '0.9rem',
  },
  link: {
    color: '#4ecca3',
    textDecoration: 'none',
    margin: '0 0.5rem',
  },
};

export default App;