const hre = require("hardhat");

async function main() {
  // Adresse de votre contract déployé
  const contractAddress = "0x3f6ae6CEfc8A87CBD1542eEeE037eB08833b2401";
  
  console.log("📝 Connexion au contract à l'adresse:", contractAddress);
  
  // Se connecter au contract
  const DiplomaRegistry = await hre.ethers.getContractFactory("DiplomaRegistry");
  const diplomaRegistry = await DiplomaRegistry.attach(contractAddress);
  
  // Obtenir votre compte (le seul disponible sur Sepolia)
  const [signer] = await hre.ethers.getSigners();
  
  console.log("\n👤 Compte utilisé:");
  console.log("Adresse:", signer.address);
  
  // Vérifier le solde
  const balance = await hre.ethers.provider.getBalance(signer.address);
  console.log("Balance:", hre.ethers.formatEther(balance), "ETH");
  
  // 1. Vérifier qui est le propriétaire du contract
  console.log("\n📋 Informations du contract:");
  const owner = await diplomaRegistry.owner();
  console.log("Propriétaire du contract:", owner);
  console.log("C'est vous?", owner.toLowerCase() === signer.address.toLowerCase() ? "✅ Oui" : "❌ Non");
  
  // 2. Autoriser votre adresse comme université
  console.log("\n1️⃣ Autorisation de votre adresse comme université...");
  try {
    const authTx = await diplomaRegistry.authorizeUniversity(
      signer.address,
      "Université de Tunis El Manar"
    );
    console.log("Transaction envoyée, attente de confirmation...");
    await authTx.wait();
    console.log("✅ Adresse autorisée comme université!");
  } catch (error) {
    console.log("⚠️ Erreur lors de l'autorisation:", error.message);
  }
  
  // 3. Vérifier l'autorisation
  console.log("\n2️⃣ Vérification de l'autorisation...");
  const isAuth = await diplomaRegistry.isUniversityAuthorized(signer.address);
  console.log("Statut:", isAuth ? "✅ Autorisée" : "❌ Non autorisée");
  
  if (!isAuth) {
    console.log("\n⚠️ Vous devez d'abord être autorisé comme université.");
    console.log("Le script s'arrête ici.");
    return;
  }
  
  // 4. Émettre un diplôme pour vous-même (test)
  console.log("\n3️⃣ Émission d'un diplôme de test...");
  try {
    const issueTx = await diplomaRegistry.issueDiploma(
      signer.address, // Diplôme pour vous-même (test)
      "Ahmed Ben Ali",
      "Université de Tunis El Manar",
      "Master en Informatique",
      "Blockchain et Systèmes Distribués",
      "QmExampleIPFSHash123456789"
    );
    console.log("Transaction envoyée, attente de confirmation...");
    const receipt = await issueTx.wait();
    console.log("✅ Diplôme émis avec succès!");
    console.log("Transaction hash:", receipt.hash);
  } catch (error) {
    console.log("⚠️ Erreur lors de l'émission:", error.message);
  }
  
  // 5. Obtenir les statistiques
  console.log("\n4️⃣ Statistiques du système:");
  const totalDiplomas = await diplomaRegistry.getTotalDiplomas();
  console.log("Total de diplômes émis:", totalDiplomas.toString());
  
  if (totalDiplomas > 0) {
    // 6. Vérifier le premier diplôme
    console.log("\n5️⃣ Détails du diplôme #1:");
    try {
      const diploma = await diplomaRegistry.getDiplomaDetails(1);
      console.log("\n" + "=".repeat(50));
      console.log("📜 DIPLÔME UNIVERSITAIRE");
      console.log("=".repeat(50));
      console.log("ID:", diploma.id.toString());
      console.log("Étudiant:", diploma.studentName);
      console.log("Université:", diploma.universityName);
      console.log("Type de diplôme:", diploma.diplomaType);
      console.log("Domaine d'études:", diploma.fieldOfStudy);
      console.log("Date d'émission:", new Date(Number(diploma.issueDate) * 1000).toLocaleString());
      console.log("Hash IPFS:", diploma.ipfsHash);
      console.log("Statut:", diploma.isValid ? "✅ VALIDE" : "❌ RÉVOQUÉ");
      console.log("Émetteur:", diploma.issuer);
      console.log("=".repeat(50));
    } catch (error) {
      console.log("⚠️ Erreur lors de la lecture du diplôme:", error.message);
    }
  }
  
  // 7. Afficher vos diplômes
  console.log("\n6️⃣ Vos diplômes:");
  const yourDiplomas = await diplomaRegistry.getStudentDiplomas(signer.address);
  console.log("Nombre de diplômes:", yourDiplomas.length);
  if (yourDiplomas.length > 0) {
    console.log("IDs:", yourDiplomas.map(id => id.toString()).join(", "));
  }
  
  console.log("\n✨ Test terminé avec succès!");
  console.log("\n🔗 Voir toutes les transactions sur Etherscan:");
  console.log(`https://sepolia.etherscan.io/address/${contractAddress}`);
  console.log("\n💡 Conseil: Consultez Etherscan pour voir les transactions en temps réel!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ Erreur fatale:", error);
    process.exit(1);
  });