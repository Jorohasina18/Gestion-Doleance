# Application Mobile Flutter - Système de Doléances

Cette application mobile Flutter se connecte au backend Django existant pour reproduire toutes les fonctionnalités de l'application web.

## 🚀 Fonctionnalités

### Authentification
- Connexion et inscription
- Gestion des tokens JWT
- Stockage sécurisé des credentials

### Dashboards par Rôle
- **Citoyen**: Création et suivi des doléances
- **Agent**: Prise en charge et traitement des doléances
- **Admin**: Gestion complète du système

### Gestion des Doléances
- Création avec catégories et fichiers joints
- Suivi du statut en temps réel
- Historique complet

### Messagerie
- Chat en temps réel entre citoyens et agents
- Support des messages texte et fichiers
- Notifications push

### Analytics (Admin)
- Statistiques des utilisateurs
- Métriques des doléances
- Graphiques et visualisations

## 📋 Prérequis

### Système
- Flutter SDK (3.0+)
- Dart SDK (3.0+)
- Android Studio / VS Code
- Git

### Dépendances Système (Linux)
\`\`\`bash
sudo apt-get update
sudo apt-get install build-essential clang cmake pkg-config \
  libgtk-3-dev liblzma-dev libasound2-dev libpulse-dev \
  libgstreamer1.0-dev libgstreamer-plugins-base1.0-dev
\`\`\`

## 🛠️ Installation

### 1. Cloner le projet
\`\`\`bash
git clone <repository-url>
cd flutter-doleance-app
\`\`\`

### 2. Installer les dépendances
\`\`\`bash
flutter pub get
\`\`\`

### 3. Configuration
Modifiez `lib/core/constants/api_constants.dart` avec l'URL de votre backend:
\`\`\`dart
static const String baseUrl = 'http://votre-backend-url:8000';
\`\`\`

### 4. Lancer l'application

#### Sur Android
\`\`\`bash
flutter run -d android
\`\`\`

#### Sur iOS
\`\`\`bash
flutter run -d ios
\`\`\`

#### Sur Linux Desktop
\`\`\`bash
flutter run -d linux
\`\`\`

#### Sur Web
\`\`\`bash
flutter run -d chrome
\`\`\`

## 🔧 Résolution des Problèmes

### Erreurs CMake sur Linux
Si vous rencontrez des erreurs CMake, installez les dépendances manquantes:

\`\`\`bash
# Pour audioplayers
sudo apt-get install libgstreamer1.0-dev libgstreamer-plugins-base1.0-dev

# Pour file_picker
sudo apt-get install libgtk-3-dev

# Dépendances générales
sudo apt-get install build-essential clang cmake pkg-config
\`\`\`

### Problèmes de Permissions
\`\`\`bash
# Android
flutter doctor --android-licenses

# iOS
sudo xcode-select --install
\`\`\`

### Nettoyage du Cache
\`\`\`bash
flutter clean
flutter pub get
flutter run
\`\`\`

## 🏗️ Architecture

\`\`\`
lib/
├── core/
│   ├── constants/          # Constantes et configuration
│   ├── models/            # Modèles de données
│   ├── providers/         # Gestion d'état (Provider)
│   ├── services/          # Services API
│   ├── theme/            # Thème et styles
│   └── router/           # Navigation
├── features/
│   ├── auth/             # Authentification
│   ├── dashboard/        # Dashboards
│   ├── doleances/        # Gestion des doléances
│   ├── chat/            # Messagerie
│   ├── analytics/       # Statistiques
│   └── shared/          # Composants partagés
└── main.dart            # Point d'entrée
\`\`\`

## 🔗 Backend Django

### Prérequis Backend
- Python 3.8+
- Django 4.0+
- Django REST Framework
- PostgreSQL/MySQL

### Lancer le Backend
\`\`\`bash
# Dans le dossier du backend Django
cd backend/
python -m venv venv
source venv/bin/activate  # Linux/Mac
# ou
venv\Scripts\activate     # Windows

pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver 0.0.0.0:8000
\`\`\`

### Configuration CORS
Assurez-vous que CORS est configuré dans `settings.py`:
```python
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    # Ajoutez vos domaines
]

CORS_ALLOW_ALL_ORIGINS = True  # Pour le développement uniquement
