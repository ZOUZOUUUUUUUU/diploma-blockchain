// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title DiplomaRegistry
 * @dev Contract pour gérer les diplômes universitaires sur la blockchain
 */
contract DiplomaRegistry is Ownable {
    
    // Structure pour représenter un diplôme
    struct Diploma {
        uint256 id;                    // ID unique du diplôme
        string studentName;            // Nom de l'étudiant
        string universityName;         // Nom de l'université
        string diplomaType;            // Type de diplôme (Licence, Master, etc.)
        string fieldOfStudy;           // Domaine d'étude
        uint256 issueDate;             // Date d'émission (timestamp)
        string ipfsHash;               // Hash IPFS du document PDF
        bool isValid;                  // Statut du diplôme
        address issuer;                // Adresse de l'université émettrice
    }
    
    // Variables d'état
    uint256 private diplomaCounter;                              // Compteur de diplômes
    mapping(uint256 => Diploma) public diplomas;                 // Mapping ID => Diplôme
    mapping(address => bool) public authorizedUniversities;      // Universités autorisées
    mapping(address => uint256[]) public studentDiplomas;        // Diplômes par étudiant
    
    // Événements
    event UniversityAuthorized(address indexed university, string universityName);
    event UniversityRevoked(address indexed university);
    event DiplomaIssued(
        uint256 indexed diplomaId,
        address indexed student,
        address indexed issuer,
        string diplomaType
    );
    event DiplomaRevoked(uint256 indexed diplomaId);
    
    // Modificateurs
    modifier onlyAuthorizedUniversity() {
        require(authorizedUniversities[msg.sender], "Pas autorise: vous n'etes pas une universite autorisee");
        _;
    }
    
    /**
     * @dev Constructeur - initialise le contract avec le propriétaire
     */
    constructor() Ownable(msg.sender) {
        diplomaCounter = 0;
    }
    
    /**
     * @dev Autoriser une université à émettre des diplômes
     * @param _university Adresse de l'université
     * @param _universityName Nom de l'université
     */
    function authorizeUniversity(address _university, string memory _universityName) 
        external 
        onlyOwner 
    {
        require(_university != address(0), "Adresse invalide");
        require(!authorizedUniversities[_university], "Universite deja autorisee");
        
        authorizedUniversities[_university] = true;
        emit UniversityAuthorized(_university, _universityName);
    }
    
    /**
     * @dev Révoquer l'autorisation d'une université
     * @param _university Adresse de l'université
     */
    function revokeUniversity(address _university) 
        external 
        onlyOwner 
    {
        require(authorizedUniversities[_university], "Universite non autorisee");
        
        authorizedUniversities[_university] = false;
        emit UniversityRevoked(_university);
    }
    
    /**
     * @dev Émettre un nouveau diplôme
     * @param _studentAddress Adresse Ethereum de l'étudiant
     * @param _studentName Nom de l'étudiant
     * @param _universityName Nom de l'université
     * @param _diplomaType Type de diplôme
     * @param _fieldOfStudy Domaine d'étude
     * @param _ipfsHash Hash IPFS du document
     * @return diplomaId ID du diplôme créé
     */
    function issueDiploma(
        address _studentAddress,
        string memory _studentName,
        string memory _universityName,
        string memory _diplomaType,
        string memory _fieldOfStudy,
        string memory _ipfsHash
    ) 
        external 
        onlyAuthorizedUniversity 
        returns (uint256 diplomaId) 
    {
        require(_studentAddress != address(0), "Adresse etudiant invalide");
        require(bytes(_studentName).length > 0, "Nom etudiant requis");
        require(bytes(_ipfsHash).length > 0, "Hash IPFS requis");
        
        diplomaCounter++;
        
        diplomas[diplomaCounter] = Diploma({
            id: diplomaCounter,
            studentName: _studentName,
            universityName: _universityName,
            diplomaType: _diplomaType,
            fieldOfStudy: _fieldOfStudy,
            issueDate: block.timestamp,
            ipfsHash: _ipfsHash,
            isValid: true,
            issuer: msg.sender
        });
        
        studentDiplomas[_studentAddress].push(diplomaCounter);
        
        emit DiplomaIssued(diplomaCounter, _studentAddress, msg.sender, _diplomaType);
        
        return diplomaCounter;
    }
    
    /**
     * @dev Révoquer un diplôme (en cas de fraude)
     * @param _diplomaId ID du diplôme
     */
    function revokeDiploma(uint256 _diplomaId) 
        external 
        onlyAuthorizedUniversity 
    {
        require(_diplomaId > 0 && _diplomaId <= diplomaCounter, "Diplome inexistant");
        require(diplomas[_diplomaId].issuer == msg.sender, "Seul l'emetteur peut revoquer");
        require(diplomas[_diplomaId].isValid, "Diplome deja revoque");
        
        diplomas[_diplomaId].isValid = false;
        emit DiplomaRevoked(_diplomaId);
    }
    
    /**
     * @dev Vérifier un diplôme
     * @param _diplomaId ID du diplôme
     * @return studentName Nom de l'étudiant
     * @return universityName Nom de l'université
     * @return diplomaType Type de diplôme
     * @return fieldOfStudy Domaine d'étude
     * @return issueDate Date d'émission
     * @return isValid Statut de validité
     */
    function verifyDiploma(uint256 _diplomaId) 
        external 
        view 
        returns (
            string memory studentName,
            string memory universityName,
            string memory diplomaType,
            string memory fieldOfStudy,
            uint256 issueDate,
            bool isValid
        ) 
    {
        require(_diplomaId > 0 && _diplomaId <= diplomaCounter, "Diplome inexistant");
        
        Diploma memory diploma = diplomas[_diplomaId];
        
        return (
            diploma.studentName,
            diploma.universityName,
            diploma.diplomaType,
            diploma.fieldOfStudy,
            diploma.issueDate,
            diploma.isValid
        );
    }
    
    /**
     * @dev Obtenir tous les diplômes d'un étudiant
     * @param _studentAddress Adresse de l'étudiant
     * @return diplomaIds Liste des IDs de diplômes
     */
    function getStudentDiplomas(address _studentAddress) 
        external 
        view 
        returns (uint256[] memory diplomaIds) 
    {
        return studentDiplomas[_studentAddress];
    }
    
    /**
     * @dev Obtenir les détails complets d'un diplôme
     * @param _diplomaId ID du diplôme
     * @return diploma Toutes les informations du diplôme
     */
    function getDiplomaDetails(uint256 _diplomaId) 
        external 
        view 
        returns (Diploma memory diploma) 
    {
        require(_diplomaId > 0 && _diplomaId <= diplomaCounter, "Diplome inexistant");
        return diplomas[_diplomaId];
    }
    
    /**
     * @dev Obtenir le nombre total de diplômes émis
     * @return total Nombre total de diplômes
     */
    function getTotalDiplomas() 
        external 
        view 
        returns (uint256 total) 
    {
        return diplomaCounter;
    }
    
    /**
     * @dev Vérifier si une adresse est une université autorisée
     * @param _university Adresse à vérifier
     * @return authorized true si autorisée, false sinon
     */
    function isUniversityAuthorized(address _university) 
        external 
        view 
        returns (bool authorized) 
    {
        return authorizedUniversities[_university];
    }
}