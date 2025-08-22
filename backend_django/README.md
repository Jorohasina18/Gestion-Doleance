# Backend Django - Gestion de Doléances

## Fonctionnalités incluses

- Authentification JWT (admin, agent, citoyen)
- Création de doléances par les citoyens
- Réponse par les agents
- Admin ajoute/supprime des agents
- Demandes pour devenir agent
- API REST avec DRF
- Documentation Swagger

## Endpoints utiles

- `/api/token/` — Obtenir un token JWT
- `/api/token/refresh/` — Rafraîchir le token
- `/swagger/` — Documentation Swagger

## Setup

```bash
python3 -m venv env
source env/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```
