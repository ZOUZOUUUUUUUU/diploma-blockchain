const hre = require("hardhat");

async function main() {
  console.log("🚀 Démarrage du déploiement du DiplomaRegistry...");

  // Obtenir le contract factory
  const DiplomaRegistry = await hre.ethers.getContractFactory("DiplomaRegistry");
  
  // Déployer le contract
  console.log("📝 Déploiement en cours...");
  const diplomaRegistry = await DiplomaRegistry.deploy();
  
  await diplomaRegistry.waitForDeployment();
  
  const address = await diplomaRegistry.getAddress();
  
  console.log("✅ DiplomaRegistry déployé à l'adresse:", address);
  console.log("\n📋 Informations importantes:");
  console.log("- Sauvegardez cette adresse, vous en aurez besoin!");
  console.log("- Réseau:", hre.network.name);
  
  // Si on est sur un testnet, afficher des infos supplémentaires
  if (hre.network.name !== "hardhat" && hre.network.name !== "localhost") {
    console.log("\n🔍 Vérifiez votre contrat sur Etherscan:");
    console.log(`https://${hre.network.name}.etherscan.io/address/${address}`);
  }
  
  // Exemple d'interactions après le déploiement
  console.log("\n🎯 Le contrat est prêt! Vous pouvez maintenant:");
  console.log("1. Autoriser des universités avec authorizeUniversity()");
  console.log("2. Émettre des diplômes avec issueDiploma()");
  console.log("3. Vérifier des diplômes avec verifyDiploma()");
  
  return address;
}

// Pattern recommandé pour gérer les erreurs
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Erreur lors du déploiement:", error);
    process.exit(1);
  });