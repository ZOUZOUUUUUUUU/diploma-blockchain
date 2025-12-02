const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("DiplomaRegistry", function () {
  let diplomaRegistry;
  let owner;
  let university;
  let student;
  let otherAccount;

  beforeEach(async function () {
    // Récupérer les signers
    [owner, university, student, otherAccount] = await ethers.getSigners();
    
    // Déployer le contrat
    const DiplomaRegistry = await ethers.getContractFactory("DiplomaRegistry");
    diplomaRegistry = await DiplomaRegistry.deploy();
    await diplomaRegistry.waitForDeployment();
  });

  describe("Déploiement", function () {
    it("Devrait définir le bon propriétaire", async function () {
      expect(await diplomaRegistry.owner()).to.equal(owner.address);
    });

    it("Devrait initialiser le compteur à 0", async function () {
      expect(await diplomaRegistry.getTotalDiplomas()).to.equal(0);
    });
  });

  describe("Autorisation des universités", function () {
    it("Devrait permettre au propriétaire d'autoriser une université", async function () {
      await diplomaRegistry.authorizeUniversity(university.address, "Université de Tunis");
      expect(await diplomaRegistry.isUniversityAuthorized(university.address)).to.be.true;
    });

    it("Ne devrait pas permettre à un non-propriétaire d'autoriser une université", async function () {
      await expect(
        diplomaRegistry.connect(otherAccount).authorizeUniversity(university.address, "MIT")
      ).to.be.revertedWithCustomError(diplomaRegistry, "OwnableUnauthorizedAccount");
    });

    it("Ne devrait pas autoriser une adresse invalide", async function () {
      await expect(
        diplomaRegistry.authorizeUniversity(ethers.ZeroAddress, "MIT")
      ).to.be.revertedWith("Adresse invalide");
    });

    it("Ne devrait pas autoriser deux fois la même université", async function () {
      await diplomaRegistry.authorizeUniversity(university.address, "MIT");
      await expect(
        diplomaRegistry.authorizeUniversity(university.address, "MIT")
      ).to.be.revertedWith("Universite deja autorisee");
    });

    it("Devrait émettre un événement lors de l'autorisation", async function () {
      await expect(diplomaRegistry.authorizeUniversity(university.address, "MIT"))
        .to.emit(diplomaRegistry, "UniversityAuthorized")
        .withArgs(university.address, "MIT");
    });
  });

  describe("Révocation des universités", function () {
    beforeEach(async function () {
      await diplomaRegistry.authorizeUniversity(university.address, "MIT");
    });

    it("Devrait permettre au propriétaire de révoquer une université", async function () {
      await diplomaRegistry.revokeUniversity(university.address);
      expect(await diplomaRegistry.isUniversityAuthorized(university.address)).to.be.false;
    });

    it("Devrait émettre un événement lors de la révocation", async function () {
      await expect(diplomaRegistry.revokeUniversity(university.address))
        .to.emit(diplomaRegistry, "UniversityRevoked")
        .withArgs(university.address);
    });

    it("Ne devrait pas révoquer une université non autorisée", async function () {
      await expect(
        diplomaRegistry.revokeUniversity(otherAccount.address)
      ).to.be.revertedWith("Universite non autorisee");
    });
  });

  describe("Émission de diplômes", function () {
    beforeEach(async function () {
      await diplomaRegistry.authorizeUniversity(university.address, "Université de Tunis");
    });

    it("Devrait permettre à une université autorisée d'émettre un diplôme", async function () {
      await diplomaRegistry.connect(university).issueDiploma(
        student.address,
        "Mohamed Ali",
        "Université de Tunis",
        "Master",
        "Informatique",
        "QmTest123Hash456"
      );

      expect(await diplomaRegistry.getTotalDiplomas()).to.equal(1);
    });

    it("Ne devrait pas permettre à une université non autorisée d'émettre un diplôme", async function () {
      await expect(
        diplomaRegistry.connect(otherAccount).issueDiploma(
          student.address,
          "Mohamed Ali",
          "Fake University",
          "Master",
          "Informatique",
          "QmTest123"
        )
      ).to.be.revertedWith("Pas autorise: vous n'etes pas une universite autorisee");
    });

    it("Ne devrait pas accepter une adresse étudiant invalide", async function () {
      await expect(
        diplomaRegistry.connect(university).issueDiploma(
          ethers.ZeroAddress,
          "Mohamed Ali",
          "MIT",
          "Master",
          "CS",
          "QmTest123"
        )
      ).to.be.revertedWith("Adresse etudiant invalide");
    });

    it("Ne devrait pas accepter un nom vide", async function () {
      await expect(
        diplomaRegistry.connect(university).issueDiploma(
          student.address,
          "",
          "MIT",
          "Master",
          "CS",
          "QmTest123"
        )
      ).to.be.revertedWith("Nom etudiant requis");
    });

    it("Ne devrait pas accepter un hash IPFS vide", async function () {
      await expect(
        diplomaRegistry.connect(university).issueDiploma(
          student.address,
          "Mohamed Ali",
          "MIT",
          "Master",
          "CS",
          ""
        )
      ).to.be.revertedWith("Hash IPFS requis");
    });

    it("Devrait émettre un événement lors de l'émission du diplôme", async function () {
      await expect(
        diplomaRegistry.connect(university).issueDiploma(
          student.address,
          "Mohamed Ali",
          "MIT",
          "Master",
          "Informatique",
          "QmTest123"
        )
      ).to.emit(diplomaRegistry, "DiplomaIssued");
    });

    it("Devrait stocker correctement les informations du diplôme", async function () {
      await diplomaRegistry.connect(university).issueDiploma(
        student.address,
        "Mohamed Ali",
        "Université de Tunis",
        "Master",
        "Informatique",
        "QmTest123Hash"
      );

      const diploma = await diplomaRegistry.getDiplomaDetails(1);
      expect(diploma.studentName).to.equal("Mohamed Ali");
      expect(diploma.universityName).to.equal("Université de Tunis");
      expect(diploma.diplomaType).to.equal("Master");
      expect(diploma.fieldOfStudy).to.equal("Informatique");
      expect(diploma.ipfsHash).to.equal("QmTest123Hash");
      expect(diploma.isValid).to.be.true;
      expect(diploma.issuer).to.equal(university.address);
    });
  });

  describe("Vérification de diplômes", function () {
    beforeEach(async function () {
      await diplomaRegistry.authorizeUniversity(university.address, "MIT");
      await diplomaRegistry.connect(university).issueDiploma(
        student.address,
        "Mohamed Ali",
        "MIT",
        "Master",
        "Informatique",
        "QmTest123"
      );
    });

    it("Devrait retourner les informations correctes d'un diplôme", async function () {
      const [studentName, universityName, diplomaType, fieldOfStudy, issueDate, isValid] = 
        await diplomaRegistry.verifyDiploma(1);

      expect(studentName).to.equal("Mohamed Ali");
      expect(universityName).to.equal("MIT");
      expect(diplomaType).to.equal("Master");
      expect(fieldOfStudy).to.equal("Informatique");
      expect(isValid).to.be.true;
    });

    it("Ne devrait pas vérifier un diplôme inexistant", async function () {
      await expect(
        diplomaRegistry.verifyDiploma(999)
      ).to.be.revertedWith("Diplome inexistant");
    });
  });

  describe("Révocation de diplômes", function () {
    beforeEach(async function () {
      await diplomaRegistry.authorizeUniversity(university.address, "MIT");
      await diplomaRegistry.connect(university).issueDiploma(
        student.address,
        "Mohamed Ali",
        "MIT",
        "Master",
        "Informatique",
        "QmTest123"
      );
    });

    it("Devrait permettre à l'émetteur de révoquer un diplôme", async function () {
      await diplomaRegistry.connect(university).revokeDiploma(1);
      const diploma = await diplomaRegistry.getDiplomaDetails(1);
      expect(diploma.isValid).to.be.false;
    });

    it("Devrait émettre un événement lors de la révocation", async function () {
      await expect(diplomaRegistry.connect(university).revokeDiploma(1))
        .to.emit(diplomaRegistry, "DiplomaRevoked")
        .withArgs(1);
    });

    it("Ne devrait pas permettre à une autre université de révoquer", async function () {
      await diplomaRegistry.authorizeUniversity(otherAccount.address, "Other Uni");
      await expect(
        diplomaRegistry.connect(otherAccount).revokeDiploma(1)
      ).to.be.revertedWith("Seul l'emetteur peut revoquer");
    });

    it("Ne devrait pas révoquer un diplôme déjà révoqué", async function () {
      await diplomaRegistry.connect(university).revokeDiploma(1);
      await expect(
        diplomaRegistry.connect(university).revokeDiploma(1)
      ).to.be.revertedWith("Diplome deja revoque");
    });
  });

  describe("Récupération des diplômes d'un étudiant", function () {
    beforeEach(async function () {
      await diplomaRegistry.authorizeUniversity(university.address, "MIT");
    });

    it("Devrait retourner tous les diplômes d'un étudiant", async function () {
      await diplomaRegistry.connect(university).issueDiploma(
        student.address, "Mohamed Ali", "MIT", "Licence", "Informatique", "QmHash1"
      );
      await diplomaRegistry.connect(university).issueDiploma(
        student.address, "Mohamed Ali", "MIT", "Master", "Informatique", "QmHash2"
      );

      const diplomas = await diplomaRegistry.getStudentDiplomas(student.address);
      expect(diplomas.length).to.equal(2);
      expect(diplomas[0]).to.equal(1);
      expect(diplomas[1]).to.equal(2);
    });

    it("Devrait retourner un tableau vide pour un étudiant sans diplôme", async function () {
      const diplomas = await diplomaRegistry.getStudentDiplomas(otherAccount.address);
      expect(diplomas.length).to.equal(0);
    });
  });
});