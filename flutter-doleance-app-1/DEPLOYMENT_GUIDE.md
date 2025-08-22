# Guide de Déploiement - Application Flutter Doléances

## Prérequis

### Système
- Flutter SDK 3.24.0 ou supérieur
- Dart SDK 3.5.0 ou supérieur
- Android Studio / VS Code avec extensions Flutter
- Git

### Backend Django
- Python 3.8+
- Django 4.0+
- Django REST Framework
- Base de données (PostgreSQL recommandé)

## Installation

### 1. Cloner le projet
\`\`\`bash
git clone <repository-url>
cd flutter-doleance-app
\`\`\`

### 2. Installer les dépendances Flutter
\`\`\`bash
flutter pub get
\`\`\`

### 3. Configuration de l'API
Modifiez `lib/core/constants/api_constants.dart`:
\`\`\`dart
class ApiConstants {
  // Pour développement local
  static const String baseUrl = 'http://127.0.0.1:8000';
  
  // Pour production
  // static const String baseUrl = 'https://your-api-domain.com';
}
\`\`\`

### 4. Lancer le backend Django
\`\`\`bash
cd ../backend
python -m venv venv
source venv/bin/activate  # Linux/Mac
# ou venv\Scripts\activate  # Windows

pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
\`\`\`

### 5. Lancer l'application Flutter

#### Android
\`\`\`bash
flutter run -d android
\`\`\`

#### iOS
\`\`\`bash
flutter run -d ios
\`\`\`

#### Web (pour test)
\`\`\`bash
flutter run -d chrome
\`\`\`

## Build de Production

### Android APK
\`\`\`bash
flutter build apk --release
\`\`\`

### Android App Bundle (recommandé pour Play Store)
\`\`\`bash
flutter build appbundle --release
\`\`\`

### iOS
\`\`\`bash
flutter build ios --release
\`\`\`

## Configuration Backend pour Mobile

### settings.py Django
```python
# CORS pour Flutter
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://10.0.2.2:8000",  # Android Emulator
]

# Pour développement uniquement
CORS_ALLOW_ALL_ORIGINS = True
ALLOWED_HOSTS = ['*']

# Media files
MEDIA_URL = '/media/'
MEDIA_ROOT = os.path.join(BASE_DIR, 'media')
