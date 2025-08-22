from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.db import models

# --- Custom Manager pour User ---
class CustomUserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('The Email field must be set')
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser must have is_staff=True.')
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('Superuser must have is_superuser=True.')
        return self.create_user(email, password, **extra_fields)

# --- Modèle Categorie ---
class Categorie(models.Model):
    name = models.CharField(max_length=100, unique=True)
    
    def __str__(self):
        return self.name
    
    @property
    def agent_specialise(self):
        """Retourne l'agent spécialisé dans cette catégorie"""
        return self.agents_specialises.first()
    
    @property
    def has_specialist(self):
        """Vérifie si cette catégorie a un agent spécialisé"""
        return self.agents_specialises.exists()

# --- Modèle Utilisateur ---
class User(AbstractUser):
    username = None  # Supprime le champ username
    email = models.EmailField(unique=True)
    ROLE_CHOICES = [
        ('citoyen', 'Citoyen'),
        ('agent', 'Agent'),
        ('admin', 'Admin'),
    ]
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='citoyen')
    
    # ✅ Champ pour la spécialité d'un agent (une seule catégorie par agent)
    specialite_categorie = models.ForeignKey(
        Categorie, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True, 
        related_name='agents_specialises',
        help_text="Catégorie de spécialisation pour les agents"
    )
    
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = []
    objects = CustomUserManager()

    def __str__(self):
        return f"{self.email} ({self.role})"
    
    @property
    def is_specialized_agent(self):
        """Vérifie si c'est un agent spécialisé"""
        return self.role == 'agent' and self.specialite_categorie is not None

# --- Modèle Doleance ---
class Doleance(models.Model):
    STATUS_CHOICES = [
        ('en_attente', 'En attente'),
        ('en_cours', 'En cours'),
        ('traite', 'Résolue'),
    ]
    titre = models.CharField(max_length=255)
    contenu = models.TextField()
    date = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='en_attente')
    citoyen = models.ForeignKey(User, on_delete=models.CASCADE, related_name='doleances_citoyen')
    traite_par = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='doleances_agent')
    reponse = models.TextField(blank=True, null=True)
    document = models.FileField(upload_to='doleance_documents/', blank=True, null=True)
    categorie = models.ForeignKey(Categorie, on_delete=models.SET_NULL, null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.titre
    
    @property
    def can_be_assigned_to_specialist(self):
        """Vérifie si cette doléance peut être assignée à un spécialiste"""
        return self.categorie and self.categorie.has_specialist

# --- Modèle Message avec support audio ---
class Message(models.Model):
    sender = models.ForeignKey(User, on_delete=models.CASCADE, related_name='sent_messages')
    receiver = models.ForeignKey(User, on_delete=models.CASCADE, related_name='received_messages')
    doleance = models.ForeignKey(Doleance, on_delete=models.CASCADE, related_name='messages')
    content = models.TextField(blank=True, null=True)
    timestamp = models.DateTimeField(auto_now_add=True)
    image = models.ImageField(upload_to='message_images/', blank=True, null=True)
    document = models.FileField(upload_to='message_documents/', blank=True, null=True)
    # ✅ Nouveau champ pour les messages vocaux
    audio = models.FileField(upload_to='message_audio/', blank=True, null=True)

    class Meta:
        ordering = ['timestamp']

    def __str__(self):
        return f"Message from {self.sender.email} to {self.receiver.email} on {self.doleance.titre}"

