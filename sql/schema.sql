-- ============================================================
-- SCHÉMA BASE DE DONNÉES - GESTION SALLE DE SPORT
-- ============================================================

CREATE DATABASE IF NOT EXISTS gym_management
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE gym_management;

-- ============================================================
-- TABLE: roles (admin, coach, membre)
-- ============================================================
CREATE TABLE IF NOT EXISTS roles (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nom VARCHAR(50) NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO roles (nom, description) VALUES
  ('admin', 'Administrateur avec accès complet'),
  ('coach', 'Coach / Instructeur'),
  ('membre', 'Membre de la salle');

-- ============================================================
-- TABLE: utilisateurs
-- ============================================================
CREATE TABLE IF NOT EXISTS utilisateurs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  role_id INT NOT NULL DEFAULT 3,
  nom VARCHAR(100) NOT NULL,
  prenom VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  mot_de_passe VARCHAR(255) NOT NULL,
  telephone VARCHAR(20),
  date_naissance DATE,
  sexe ENUM('homme', 'femme', 'autre'),
  photo_profil VARCHAR(255),
  adresse TEXT,
  actif BOOLEAN DEFAULT TRUE,
  email_verifie BOOLEAN DEFAULT FALSE,
  derniere_connexion TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (role_id) REFERENCES roles(id)
);

-- ============================================================
-- TABLE: coachs (infos supplémentaires)
-- ============================================================
CREATE TABLE IF NOT EXISTS coachs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  utilisateur_id INT NOT NULL UNIQUE,
  specialites TEXT,
  biographie TEXT,
  certifications TEXT,
  experience_annees INT DEFAULT 0,
  tarif_horaire DECIMAL(10,2),
  disponible BOOLEAN DEFAULT TRUE,
  note_moyenne DECIMAL(3,2) DEFAULT 0.00,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE CASCADE
);

-- ============================================================
-- TABLE: plans_abonnement
-- ============================================================
CREATE TABLE IF NOT EXISTS plans_abonnement (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nom VARCHAR(100) NOT NULL,
  description TEXT,
  duree_jours INT NOT NULL,
  prix DECIMAL(10,2) NOT NULL,
  acces_cours BOOLEAN DEFAULT TRUE,
  acces_salle BOOLEAN DEFAULT TRUE,
  nombre_cours_max INT DEFAULT NULL COMMENT 'NULL = illimité',
  actif BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO plans_abonnement (nom, description, duree_jours, prix, nombre_cours_max) VALUES
  ('Mensuel Basic', 'Accès salle uniquement', 30, 25000.00, 0),
  ('Mensuel Standard', 'Accès salle + 8 cours/mois', 30, 40000.00, 8),
  ('Mensuel Premium', 'Accès salle + cours illimités', 30, 60000.00, NULL),
  ('Trimestriel', 'Accès complet 3 mois', 90, 150000.00, NULL),
  ('Annuel', 'Accès complet 1 an', 365, 500000.00, NULL);

-- ============================================================
-- TABLE: abonnements (abonnements des membres)
-- ============================================================
CREATE TABLE IF NOT EXISTS abonnements (
  id INT PRIMARY KEY AUTO_INCREMENT,
  utilisateur_id INT NOT NULL,
  plan_id INT NOT NULL,
  date_debut DATE NOT NULL,
  date_fin DATE NOT NULL,
  statut ENUM('actif', 'expire', 'suspendu', 'annule') DEFAULT 'actif',
  cours_restants INT DEFAULT NULL COMMENT 'NULL = illimité',
  renouvellement_auto BOOLEAN DEFAULT FALSE,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE CASCADE,
  FOREIGN KEY (plan_id) REFERENCES plans_abonnement(id)
);

-- ============================================================
-- TABLE: paiements
-- ============================================================
CREATE TABLE IF NOT EXISTS paiements (
  id INT PRIMARY KEY AUTO_INCREMENT,
  abonnement_id INT NOT NULL,
  utilisateur_id INT NOT NULL,
  montant DECIMAL(10,2) NOT NULL,
  methode_paiement ENUM('especes', 'carte', 'virement', 'mobile_money') NOT NULL,
  statut ENUM('en_attente', 'complete', 'echoue', 'rembourse') DEFAULT 'en_attente',
  reference_transaction VARCHAR(100),
  notes TEXT,
  date_paiement TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (abonnement_id) REFERENCES abonnements(id),
  FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id)
);

-- ============================================================
-- TABLE: categories_cours
-- ============================================================
CREATE TABLE IF NOT EXISTS categories_cours (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nom VARCHAR(100) NOT NULL,
  description TEXT,
  couleur VARCHAR(7) DEFAULT '#3B82F6',
  icone VARCHAR(50)
);

INSERT INTO categories_cours (nom, description, couleur) VALUES
  ('Cardio', 'Exercices cardiovasculaires', '#EF4444'),
  ('Musculation', 'Renforcement musculaire', '#3B82F6'),
  ('Yoga', 'Yoga et relaxation', '#8B5CF6'),
  ('Zumba', 'Danse fitness', '#F59E0B'),
  ('Boxe', 'Boxe et arts martiaux', '#EC4899'),
  ('Pilates', 'Pilates et gainage', '#10B981');

-- ============================================================
-- TABLE: cours
-- ============================================================
CREATE TABLE IF NOT EXISTS cours (
  id INT PRIMARY KEY AUTO_INCREMENT,
  categorie_id INT NOT NULL,
  coach_id INT NOT NULL,
  nom VARCHAR(150) NOT NULL,
  description TEXT,
  capacite_max INT NOT NULL DEFAULT 20,
  duree_minutes INT NOT NULL DEFAULT 60,
  niveau ENUM('debutant', 'intermediaire', 'avance', 'tous') DEFAULT 'tous',
  actif BOOLEAN DEFAULT TRUE,
  image VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (categorie_id) REFERENCES categories_cours(id),
  FOREIGN KEY (coach_id) REFERENCES coachs(id)
);

-- ============================================================
-- TABLE: sessions_cours (planning)
-- ============================================================
CREATE TABLE IF NOT EXISTS sessions_cours (
  id INT PRIMARY KEY AUTO_INCREMENT,
  cours_id INT NOT NULL,
  date_debut DATETIME NOT NULL,
  date_fin DATETIME NOT NULL,
  salle VARCHAR(50),
  places_disponibles INT NOT NULL,
  statut ENUM('planifie', 'en_cours', 'termine', 'annule') DEFAULT 'planifie',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (cours_id) REFERENCES cours(id) ON DELETE CASCADE
);

-- ============================================================
-- TABLE: reservations
-- ============================================================
CREATE TABLE IF NOT EXISTS reservations (
  id INT PRIMARY KEY AUTO_INCREMENT,
  session_id INT NOT NULL,
  utilisateur_id INT NOT NULL,
  statut ENUM('confirmee', 'annulee', 'liste_attente', 'presente', 'absente') DEFAULT 'confirmee',
  date_reservation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_reservation (session_id, utilisateur_id),
  FOREIGN KEY (session_id) REFERENCES sessions_cours(id) ON DELETE CASCADE,
  FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE CASCADE
);

-- ============================================================
-- TABLE: avis_coachs
-- ============================================================
CREATE TABLE IF NOT EXISTS avis_coachs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  coach_id INT NOT NULL,
  membre_id INT NOT NULL,
  note INT NOT NULL CHECK (note BETWEEN 1 AND 5),
  commentaire TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_avis (coach_id, membre_id),
  FOREIGN KEY (coach_id) REFERENCES coachs(id) ON DELETE CASCADE,
  FOREIGN KEY (membre_id) REFERENCES utilisateurs(id) ON DELETE CASCADE
);

-- ============================================================
-- INDEX pour les performances
-- ============================================================
CREATE INDEX idx_abonnements_user ON abonnements(utilisateur_id);
CREATE INDEX idx_abonnements_statut ON abonnements(statut);
CREATE INDEX idx_sessions_date ON sessions_cours(date_debut);
CREATE INDEX idx_reservations_user ON reservations(utilisateur_id);
CREATE INDEX idx_paiements_user ON paiements(utilisateur_id);