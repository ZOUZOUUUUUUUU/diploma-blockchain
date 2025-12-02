const hre = require("hardhat");

async function main() {
  const contractAddress = "0x3f6ae6CEfc8A87CBD1542eEeE037eB08833b2401";
  
  const DiplomaRegistry = await hre.ethers.getContractFactory("DiplomaRegistry");
  const diplomaRegistry = await DiplomaRegistry.attach(contractAddress);
  
  const [signer] = await hre.ethers.getSigners();
  
  console.log("🔐 Autorisation de votre adresse...");
  console.log("Adresse:", signer.address);
  
  const tx = await diplomaRegistry.authorizeUniversity(
    signer.address,
    "Université de Tunis El Manar"
  );
  
  console.log("⏳ Transaction envoyée, attente de confirmation...");
  await tx.wait();
  
  console.log("✅ Vous êtes maintenant autorisé comme université!");
  console.log("\n🔄 Actualisez la page 'Émettre' dans votre navigateur");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Erreur:", error);
    process.exit(1);
  });