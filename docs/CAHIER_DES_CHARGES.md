# Cahier des Charges - RencontresCouples

## 1. Présentation du projet

**RencontresCouples** est une plateforme de rencontre pour couples ouverts de tous types de relations. La plateforme permet aux filles de vendre des photos sexy et à chacun de rencontrer des personnes de tous les pays. La plateforme se distingue par son algorithme de matching basé sur l'intelligence artificielle, une messagerie temps réel, et un système d'abonnement progressif offrant des fonctionnalités croissantes.

La solution est développée selon une architecture microservices avec Spring Boot 3.2.0 et Java 17 pour le backend, Angular pour le frontend, MySQL et MongoDB pour les bases de données, et Docker pour la conteneurisation.

## 2. Modèle économique

RencontresCouples propose **5 niveaux d'abonnement** :

| Abonnement | Prix mensuel | Fonctionnalités principales |
|------------|-------------|----------------------------|
| **Gratuit** | 0 € | Inscription, profil de base, 5 likes/jour, messagerie limitée |
| **Bronze** | 9,99 € | 20 likes/jour, messagerie illimitée, photos visibles |
| **Argent** | 19,99 € | Likes illimités, voir qui a liké, recherche avancée |
| **Or** | 39,99 € | Super likes, mise en avant du profil, priorité matching IA |
| **VIP** | 89,99 € | Accès à tous les profils, conseiller dédié, vérification prioritaire, badge VIP |

Les paiements sont traités via **Stripe** avec des sessions de paiement sécurisées. Chaque abonnement est renouvelé mensuellement automatiquement.

## 3. Architecture technique

### Stack technologique

- **Backend** : Spring Boot 3.2.0, Java 17, Spring Cloud 2023.0.0
- **Frontend** : Angular 17, TypeScript, Tailwind CSS
- **Base de données relationnelle** : MySQL 8.0
- **Base de données NoSQL** : MongoDB 7.0 (messagerie)
- **Message Broker** : RabbitMQ (notifications asynchrones)
- **Conteneurisation** : Docker, Docker Compose
- **Authentification** : JWT (JSON Web Tokens)
- **Paiement** : Stripe API
- **Déploiement** : Render (backend), Vercel (frontend)

### Diagramme d'architecture

```
                   [Frontend Angular]
                         |
                   [API Gateway :8080]
                    /    |    |    \
                   /     |    |     \
        [Auth :8081] [User :8082] [Match :8083] [Notif :8084] [Chat :8085]
              |          |          |              |              |
           [MySQL]    [MySQL]    [MySQL]       [MySQL]       [MongoDB]
              |          |          |              |              |
         marriage_  marriage_  marriage_    marriage_      messages_db
           auth      users     matches    notifications
              |_____________________________|              |
                         |                              [RabbitMQ]
                   [Config :8888]
                   [Discovery :8761]
```

## 4. Services

### 4.1 Discovery Service (Port 8761)

Service d'enregistrement et de découverte basé sur **Eureka Server**. Chaque microservice s'enregistre auprès de ce service au démarrage, permettant la communication dynamique entre les services sans configuration d'adresses IP statiques.

### 4.2 Config Service (Port 8888)

**Spring Cloud Config Server** centralisant la configuration de tous les microservices. Les fichiers de configuration sont versionnés et accessibles via des endpoints REST. Permet le rechargement à chaud de la configuration sans redémarrage.

### 4.3 API Gateway (Port 8080)

**Spring Cloud Gateway** servant de point d'entrée unique pour le frontend. Assure le routage des requêtes vers les microservices appropriés, la validation des tokens JWT, la limitation de débit (rate limiting), et la gestion CORS.

### 4.4 Auth Service (Port 8081)

Service d'authentification et de gestion des comptes :
- Inscription avec vérification d'email
- Connexion avec génération de JWT (access + refresh tokens)
- Gestion des rôles (USER, MODERATOR, ADMIN)
- Gestion des abonnements (CRUD, Stripe)
- Interface administrateur (CRM utilisateurs, statistiques)
- Géolocalisation des connexions suspectes

### 4.5 User Service (Port 8082)

Service de gestion des profils utilisateurs :
- CRUD complet des profils
- Gestion des photos avec approbation modérateur
- Recherche avancée avec 15+ filtres (âge, religion, pays, éducation, etc.)
- Préférences de recherche et alertes
- Système de vérification d'identité (documents)
- Journalisation des activités utilisateur
- Notes modérateur

### 4.6 Match Service (Port 8083)

Service de matching et d'interactions :
- Algorithme de matching IA (compatibilité)
- Système de Like / Super Like / Pass
- Gestion des matchs mutuels
- Calcul du score de compatibilité
- Suggestions quotidiennes personnalisées

### 4.7 Notification Service (Port 8084)

Service de notifications :
- Notifications push (email via Mailjet/SendGrid)
- Notifications en temps réel via RabbitMQ
- Templates d'emails (bienvenue, match, message, rappel)
- Préférences de notification par utilisateur

### 4.8 Chat Service (Port 8085)

Service de messagerie instantanée :
- WebSocket avec STOMP pour la communication temps réel
- Stockage des conversations dans MongoDB
- Historique des messages avec pagination
- Indicateurs de saisie et de lecture
- Pièces jointes (photos)

## 5. Fonctionnalités

### 5.1 Inscription et profils
- **Inscription par statut matrimonial** : Célibataire jamais marié, Divorcé, Veuf/Veuve, Séparé, Mariage annulé
- **Profil détaillé** : Informations personnelles, photos, hobbies, préférences
- **Vérification** : Email + documents d'identité optionnels

### 5.2 Matching intelligent
- **Algorithme de matching IA** : Calcul de compatibilité basé sur 6 critères pondérés
- **Suggestions quotidiennes** : Profils recommandés chaque jour
- **Recherche avancée** : 15+ filtres de recherche

### 5.3 Interaction
- **Like / Super Like / Pass** : Interactions de base
- **Match mutuel** : Les deux utilisateurs doivent se liker
- **Messagerie temps réel** : Chat WebSocket instantané

### 5.4 Paiement
- **Stripe** : Paiement sécurisé par carte bancaire
- **Abonnements** : 5 niveaux avec fonctionnalités progressives
- **Historique** : Suivi des paiements et abonnements

### 5.5 Administration
- **CRM** : Gestion des utilisateurs, modérateurs
- **Statistiques** : Tableau de bord avec métriques clés
- **Modération** : Validation des profils et photos, notes internes

## 6. Algorithme de matching IA

### 6.1 Pondération des critères

| Critère | Poids | Description |
|---------|-------|-------------|
| Âge | 20% | Correspondance d'âge selon les préférences |
| Statut matrimonial | 25% | Compatibilité des statuts (ex: divorcés ensemble) |
| Religion | 15% | Même religion ou religion compatible |
| Éducation | 15% | Niveau d'éducation similaire |
| Localisation | 10% | Distance géographique (max configurable) |
| Enfants | 15% | Désir d'enfants et situation familiale |

### 6.2 Filtrage collaboratif

L'algorithme analyse les comportements des utilisateurs similaires pour recommander des profils :
- Historique des likes et super likes
- Profils visités fréquemment
- Durée de consultation des profils
- Taux de réponse aux messages

### 6.3 Scoring comportemental

Chaque interaction est pondérée et contribue au score de compatibilité :
- Like réciproque : +30 points
- Message envoyé : +10 points
- Profil complété : +15 points
- Réponse rapide : +5 points
- Super Like : +50 points

Le score total est normalisé sur 100 et mis à jour en temps réel.

## 7. Sécurité

### 7.1 Authentification et Autorisation
- **JWT** : Tokens signés avec clé RSA-256, expiration configurable
- **Spring Security** : Filtres de sécurité, rôles et permissions
- **Refresh Tokens** : Renouvellement automatique des tokens
- **Rate Limiting** : Limitation du nombre de requêtes par IP

### 7.2 Chiffrement
- **HTTPS** : Chiffrement TLS 1.3 en production
- **BCrypt** : Hachage des mots de passe avec coût 12
- **Chiffrement AES-256** : Données sensibles au repos

### 7.3 Validation
- **Validation des entrées** : Spring Validation avec messages personnalisés
- **Protection CSRF** : Tokens CSRF pour les formulaires
- **CORS** : Configuration restrictive des origines autorisées
- **Spring Security Headers** : Headers de sécurité HTTP (HSTS, X-Frame-Options, etc.)

### 7.4 Bonnes pratiques
- Principe du moindre privilège pour les comptes
- Journalisation des accès et actions sensibles
- Délai de connexion après échecs répétés
- Vérification en deux étapes optionnelle

## 8. Déploiement

### 8.1 Environnement de développement
```bash
# Lancer tous les services avec Docker
docker-compose up -d

# Construire les artefacts Java
mvn clean package -DskipTests

# Lancer le frontend Angular
cd frontend/marriage-app
npm install
ng serve
```

### 8.2 Production
- **Backend** : Déploiement sur Render avec Docker
  - Chaque service est une image Docker indépendante
  - Base de données MySQL et MongoDB gérées via Render Managed DB
  - RabbitMQ via CloudAMQP

- **Frontend** : Déploiement sur Vercel
  - Build automatique à chaque push sur la branche main
  - Variables d'environnement configurées dans le dashboard Vercel

### 8.3 Pipeline CI/CD
- GitHub Actions pour l'intégration continue
- Tests automatisés (JUnit, Jest)
- Build et push des images Docker sur Docker Hub
- Déploiement automatique sur Render et Vercel
