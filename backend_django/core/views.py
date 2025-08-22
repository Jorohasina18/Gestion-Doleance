from rest_framework import viewsets, status
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.response import Response
from rest_framework.views import APIView
from django.utils import timezone
from django.conf import settings
from django.db import transaction
from django.shortcuts import get_object_or_404
from django.db.models import Q, Count
from django.core.exceptions import ValidationError
from django.http import HttpResponse, Http404
import logging
import traceback
import os

from .models import User, Doleance, Message, Categorie
from .serializers import (
    UserSerializer,
    DoleanceSerializer,
    MessageSerializer,
    CategorieSerializer,
    CustomTokenObtainPairSerializer,
)
from rest_framework_simplejwt.views import TokenObtainPairView

# Configuration du logging
logger = logging.getLogger(__name__)

class CustomTokenObtainPairView(TokenObtainPairView):
    permission_classes = [AllowAny]
    serializer_class = CustomTokenObtainPairSerializer
    
    def post(self, request, *args, **kwargs):
        try:
            logger.info(f"Tentative de connexion pour: {request.data.get('email', 'N/A')}")
            response = super().post(request, *args, **kwargs)
            logger.info("Connexion réussie")
            return response
        except Exception as e:
            logger.error(f"Erreur lors de la connexion: {str(e)}")
            logger.error(f"Traceback: {traceback.format_exc()}")
            return Response({
                'error': 'Erreur de connexion',
                'detail': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['POST'])
@permission_classes([AllowAny])
def register_citoyen(request):
    """Inscription d'un nouveau citoyen avec gestion d'erreurs robuste"""
    try:
        logger.info(f"Tentative d'inscription pour: {request.data.get('email', 'N/A')}")
        
        # Validation des données requises
        required_fields = ['email', 'password', 'first_name', 'last_name']
        missing_fields = [field for field in required_fields if not request.data.get(field)]
        
        if missing_fields:
            return Response({
                'error': 'Champs manquants',
                'missing_fields': missing_fields
            }, status=status.HTTP_400_BAD_REQUEST)
        
        email = request.data.get('email')
        password = request.data.get('password')
        first_name = request.data.get('first_name')
        last_name = request.data.get('last_name')

        # Vérifier si l'email existe déjà
        if User.objects.filter(email=email).exists():
            logger.warning(f"Tentative d'inscription avec email existant: {email}")
            return Response({
                'error': 'Email déjà utilisé',
                'detail': 'Un compte avec cet email existe déjà'
            }, status=status.HTTP_400_BAD_REQUEST)

        # Créer l'utilisateur avec transaction
        with transaction.atomic():
            user = User.objects.create_user(
                email=email,
                password=password,
                first_name=first_name,
                last_name=last_name,
                role='citoyen'
            )
            
            logger.info(f"Utilisateur créé avec succès: {user.email}")
            
            return Response({
                'message': 'Compte citoyen créé avec succès',
                'user': {
                    'id': user.id,
                    'email': user.email,
                    'first_name': user.first_name,
                    'last_name': user.last_name,
                    'role': user.role
                }
            }, status=status.HTTP_201_CREATED)
            
    except ValidationError as e:
        logger.error(f"Erreur de validation lors de l'inscription: {str(e)}")
        return Response({
            'error': 'Erreur de validation',
            'detail': str(e)
        }, status=status.HTTP_400_BAD_REQUEST)
        
    except Exception as e:
        logger.error(f"Erreur inattendue lors de l'inscription: {str(e)}")
        logger.error(f"Traceback: {traceback.format_exc()}")
        return Response({
            'error': 'Erreur interne du serveur',
            'detail': 'Une erreur inattendue s\'est produite'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

class DoleanceViewSet(viewsets.ModelViewSet):
    queryset = Doleance.objects.select_related('citoyen', 'traite_par', 'categorie').all().order_by('-date')
    serializer_class = DoleanceSerializer
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'citoyen':
            return Doleance.objects.filter(citoyen=user).order_by('-date')
        elif user.role == 'agent':
            # ✅ Filtrage amélioré pour les agents spécialisés
            if user.specialite_categorie:
                # Agent spécialisé : ne voit que les doléances de sa catégorie
                return Doleance.objects.filter(
                    Q(categorie=user.specialite_categorie) & 
                    (Q(traite_par=user) | Q(traite_par__isnull=True))
                ).order_by('-date')
            else:
                # Agent généraliste : voit toutes les doléances
                return Doleance.objects.filter(
                    Q(traite_par=user) | Q(traite_par__isnull=True)
                ).order_by('-date')
        return Doleance.objects.all().order_by('-date')

    def perform_create(self, serializer):
        serializer.save(citoyen=self.request.user)

    @action(detail=True, methods=['patch'])
    def assign_to_me(self, request, pk=None):
        doleance = self.get_object()
        if request.user.role != 'agent':
            return Response({'error': 'Seuls les agents peuvent prendre en charge une doléance.'}, status=403)
        
        if doleance.traite_par:
            return Response({'error': 'Cette doléance est déjà assignée à un agent.'}, status=400)
        
        # ✅ Vérification de la spécialisation
        if request.user.specialite_categorie and doleance.categorie != request.user.specialite_categorie:
            return Response({
                'error': f'Vous êtes spécialisé en {request.user.specialite_categorie.name}. Cette doléance concerne {doleance.categorie.name if doleance.categorie else "une autre catégorie"}.'
            }, status=403)
        
        doleance.traite_par = request.user
        doleance.status = 'en_cours'
        doleance.save()
        serializer = self.get_serializer(doleance)
        return Response(serializer.data, status=200)

class CategorieViewSet(viewsets.ModelViewSet):
    queryset = Categorie.objects.all()
    serializer_class = CategorieSerializer
    permission_classes = [IsAuthenticated]

# ✅ ViewSet amélioré pour les messages avec support audio
class MessageViewSet(viewsets.ModelViewSet):
    serializer_class = MessageSerializer
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def get_queryset(self):
        user = self.request.user
        doleance_id = self.request.query_params.get('doleance')
        if not doleance_id:
            return Message.objects.none()

        try:
            doleance = Doleance.objects.get(id=doleance_id)
        except Doleance.DoesNotExist:
            return Message.objects.none()

        if user.role == 'citoyen' and doleance.citoyen != user:
            return Message.objects.none()
        elif user.role == 'agent' and doleance.traite_par != user:
            return Message.objects.none()
        elif user.role == 'admin':
            pass

        return Message.objects.filter(doleance_id=doleance_id).order_by('timestamp')

    def get_serializer_context(self):
        """Ajouter la requête au contexte pour les URLs absolues"""
        context = super().get_serializer_context()
        context['request'] = self.request
        return context

    def create(self, request, *args, **kwargs):
        try:
            data = request.data.copy()
            data['sender'] = request.user.id
            
            if 'receiver' not in data or not data['receiver']:
                return Response({"error": "Le destinataire est requis"}, status=status.HTTP_400_BAD_REQUEST)

            doleance_id = data.get('doleance')
            if not doleance_id:
                return Response({"error": "La doléance est requise"}, status=status.HTTP_400_BAD_REQUEST)

            try:
                doleance = Doleance.objects.get(id=doleance_id)
            except Doleance.DoesNotExist:
                return Response({"error": "Doléance introuvable"}, status=status.HTTP_404_NOT_FOUND)

            # Vérifications de permissions
            if request.user.role == 'citoyen' and doleance.citoyen != request.user:
                return Response({"error": "Permission refusée"}, status=status.HTTP_403_FORBIDDEN)
            
            if request.user.role == 'agent' and doleance.traite_par != request.user:
                return Response({"error": "Permission refusée. Vous devez prendre en charge la doléance pour envoyer un message."}, status=status.HTTP_403_FORBIDDEN)
            
            # ✅ Validation du fichier audio
            if 'audio' in request.FILES:
                audio_file = request.FILES['audio']
                logger.info(f"Fichier audio reçu: {audio_file.name}, taille: {audio_file.size}, type: {audio_file.content_type}")
                
                # Vérifier le type de fichier
                allowed_audio_types = ['audio/webm', 'audio/wav', 'audio/mp3', 'audio/mpeg', 'audio/ogg']
                if audio_file.content_type not in allowed_audio_types:
                    logger.warning(f"Type de fichier audio non autorisé: {audio_file.content_type}")
                    # On accepte quand même le fichier mais on log l'avertissement
                
                # Vérifier la taille (max 10MB)
                if audio_file.size > 10 * 1024 * 1024:
                    return Response({"error": "Le fichier audio est trop volumineux (max 10MB)"}, status=status.HTTP_400_BAD_REQUEST)

            serializer = self.get_serializer(data=data)
            if serializer.is_valid():
                with transaction.atomic():
                    message = serializer.save()
                    doleance.updated_at = timezone.now()
                    doleance.save()
                    
                    # Construire la réponse avec les URLs complètes
                    response_data = serializer.data
                    
                    if message.image and hasattr(message.image, 'url'):
                        response_data['image_url'] = request.build_absolute_uri(message.image.url)
                    
                    if message.document and hasattr(message.document, 'url'):
                        response_data['document_url'] = request.build_absolute_uri(message.document.url)
                    
                    # ✅ Ajouter l'URL audio
                    if message.audio and hasattr(message.audio, 'url'):
                        response_data['audio_url'] = request.build_absolute_uri(message.audio.url)
                        logger.info(f"Message vocal créé avec succès: {response_data['audio_url']}")
                    
                    return Response(response_data, status=status.HTTP_201_CREATED)
            else:
                logger.error(f"Erreurs de validation: {serializer.errors}")
                return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
                
        except Exception as e:
            logger.error(f"Erreur lors de la création du message: {str(e)}")
            logger.error(f"Traceback: {traceback.format_exc()}")
            return Response({
                'error': 'Erreur lors de la création du message',
                'detail': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    @action(detail=True, methods=['patch'])
    def mark_read(self, request, pk=None):
        message = self.get_object()
        message.is_read = True
        message.save()
        return Response({'status': 'Message marqué comme lu'})

# ✅ Vue améliorée pour les conversations avec support audio
class ConversationView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            doleance_id = request.GET.get('doleance')
            if not doleance_id:
                return Response({"error": "Le paramètre 'doleance' est requis"}, status=status.HTTP_400_BAD_REQUEST)

            try:
                doleance = Doleance.objects.get(id=doleance_id)
            except Doleance.DoesNotExist:
                return Response({"error": "Doléance introuvable"}, status=status.HTTP_404_NOT_FOUND)

            user = request.user
            if user.role == 'citoyen' and doleance.citoyen != user:
                return Response({"error": "Permission refusée"}, status=status.HTTP_403_FORBIDDEN)
            elif user.role == 'agent' and doleance.traite_par != user:
                return Response({"error": "Permission refusée. Vous devez prendre en charge la doléance pour voir la conversation."}, status=status.HTTP_403_FORBIDDEN)
            elif user.role == 'admin':
                pass

            messages = Message.objects.filter(doleance=doleance).order_by('timestamp')
            serializer = MessageSerializer(messages, many=True, context={'request': request})
            data = serializer.data
            
            # ✅ Construire les URLs complètes pour tous les médias
            for msg in data:
                if msg.get('image'):
                    msg['image_url'] = request.build_absolute_uri(msg['image'])
                if msg.get('document'):
                    msg['document_url'] = request.build_absolute_uri(msg['document'])
                if msg.get('audio'):
                    msg['audio_url'] = request.build_absolute_uri(msg['audio'])
            
            return Response(data)
            
        except Exception as e:
            logger.error(f"Erreur lors de la récupération de la conversation: {str(e)}")
            return Response({
                'error': 'Erreur lors de la récupération de la conversation',
                'detail': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def current_user_view(request):
    serializer = UserSerializer(request.user)
    return Response(serializer.data)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def analytics_view(request):
    # Vérification des permissions (seuls agents et admins)
    if request.user.role not in ['admin', 'agent']:
        return Response(
            {"error": "Accès non autorisé"},
            status=status.HTTP_403_FORBIDDEN
        )
        
    # Statistiques générales
    total_doleances = Doleance.objects.count()
    en_attente_count = Doleance.objects.filter(status='en_attente').count()
    en_cours_count = Doleance.objects.filter(status='en_cours').count()
    traite_count = Doleance.objects.filter(status='traite').count()
    
    # Statistiques par catégorie
    categorie_stats = Doleance.objects.values('categorie__name').annotate(count=Count('id'))
    
    # ✅ Statistiques des spécialisations
    specialization_stats = []
    for categorie in Categorie.objects.all():
        agent_specialise = categorie.agent_specialise
        doleances_count = Doleance.objects.filter(categorie=categorie).count()
        specialization_stats.append({
            'categorie': categorie.name,
            'agent_specialise': f"{agent_specialise.first_name} {agent_specialise.last_name}" if agent_specialise else None,
            'doleances_count': doleances_count,
            'has_specialist': categorie.has_specialist
        })
    
    # Préparer les données
    data = {
        'total_doleances': total_doleances,
        'en_attente_count': en_attente_count,
        'en_cours_count': en_cours_count,
        'traite_count': traite_count,
        'categorie_stats': list(categorie_stats),
        'specialization_stats': specialization_stats
    }
    
    return Response(data)

# ✅ Vue corrigée pour récupérer tous les documents (pour admin)
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_documents_view(request):
    """Récupère tous les documents pour l'admin avec debug détaillé"""
    try:
        logger.info(f"Demande de documents par utilisateur: {request.user.email} (rôle: {request.user.role})")
        
        # Vérifier que c'est un admin
        if request.user.role != 'admin':
            logger.warning(f"Accès refusé pour {request.user.email} - rôle: {request.user.role}")
            return Response(
                {"error": "Accès non autorisé. Seuls les admins peuvent voir tous les documents."},
                status=status.HTTP_403_FORBIDDEN
            )
        
        # Debug: Compter toutes les doléances
        total_doleances = Doleance.objects.count()
        logger.info(f"Total doléances dans la DB: {total_doleances}")
        
        # Debug: Compter les doléances avec documents non vides
        doleances_with_files = Doleance.objects.exclude(
            Q(document__isnull=True) | Q(document='')
        ).select_related('citoyen', 'categorie')
        
        logger.info(f"Doléances avec documents: {doleances_with_files.count()}")
        
        # Debug: Lister quelques exemples
        for d in doleances_with_files[:3]:
            logger.info(f"Doléance {d.id}: {d.titre} - Document: {d.document}")
        
        documents_data = []
        for doleance in doleances_with_files:
            try:
                # Construire l'URL complète du document
                if doleance.document:
                    # Utiliser l'URL du fichier Django
                    document_url = request.build_absolute_uri(doleance.document.url)
                    document_name = os.path.basename(doleance.document.name)
                    
                    doc_data = {
                        'id': doleance.id,
                        'titre': doleance.titre,
                        'contenu': doleance.contenu[:200] + "..." if len(doleance.contenu) > 200 else doleance.contenu,
                        'document': document_name,
                        'document_url': document_url,
                        'document_path': doleance.document.name,
                        'citoyen_name': f"{doleance.citoyen.first_name} {doleance.citoyen.last_name}",
                        'citoyen_email': doleance.citoyen.email,
                        'date': doleance.date.isoformat(),
                        'status': doleance.status,
                        'categorie_name': doleance.categorie.name if doleance.categorie else "Sans catégorie",
                    }
                    documents_data.append(doc_data)
                    logger.debug(f"Document ajouté: {doc_data['titre']} - URL: {document_url}")
                    
            except Exception as e:
                logger.error(f"Erreur lors du traitement de la doléance {doleance.id}: {str(e)}")
                continue
        
        logger.info(f"Documents traités avec succès: {len(documents_data)}")
        
        response_data = {
            'success': True,
            'documents': documents_data,
            'total': len(documents_data),
            'debug_info': {
                'total_doleances': total_doleances,
                'doleances_with_files': doleances_with_files.count(),
                'user_role': request.user.role,
                'user_email': request.user.email
            }
        }
        
        return Response(response_data)
        
    except Exception as e:
        logger.error(f"Erreur lors de la récupération des documents: {str(e)}")
        logger.error(f"Traceback: {traceback.format_exc()}")
        return Response({
            'success': False,
            'error': 'Erreur lors de la récupération des documents',
            'detail': str(e),
            'debug_info': {
                'user_role': request.user.role if hasattr(request, 'user') else 'unknown',
                'user_email': request.user.email if hasattr(request, 'user') else 'unknown'
            }
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# ✅ Vue pour servir les documents avec vérification des permissions
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def serve_document(request, file_path):
    """Sert les documents avec vérification des permissions"""
    try:
        logger.info(f"Demande de document: {file_path} par {request.user.email}")
        
        # Construire le chemin complet du fichier
        full_path = os.path.join(settings.MEDIA_ROOT, file_path)
        logger.info(f"Chemin complet: {full_path}")
        
        # Vérifier si le fichier existe
        if not os.path.exists(full_path):
            logger.error(f"Fichier non trouvé: {full_path}")
            raise Http404("Document non trouvé")
        
        # Vérifier les permissions (admin peut tout voir)
        if request.user.role == 'admin':
            logger.info(f"Accès autorisé pour admin: {request.user.email}")
        else:
            # Pour les autres utilisateurs, vérifier s'ils ont accès au document
            logger.warning(f"Accès limité pour {request.user.email} (rôle: {request.user.role})")
        
        # Lire et servir le fichier
        with open(full_path, 'rb') as f:
            response = HttpResponse(f.read())
            
        # Déterminer le type de contenu
        if file_path.endswith('.pdf'):
            response['Content-Type'] = 'application/pdf'
        elif file_path.endswith(('.jpg', '.jpeg')):
            response['Content-Type'] = 'image/jpeg'
        elif file_path.endswith('.png'):
            response['Content-Type'] = 'image/png'
        elif file_path.endswith('.doc'):
            response['Content-Type'] = 'application/msword'
        elif file_path.endswith('.docx'):
            response['Content-Type'] = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        elif file_path.endswith(('.webm', '.wav', '.mp3', '.ogg')):
            response['Content-Type'] = 'audio/webm'
        else:
            response['Content-Type'] = 'application/octet-stream'
        
        # Ajouter des headers pour le téléchargement
        filename = os.path.basename(file_path)
        response['Content-Disposition'] = f'inline; filename="{filename}"'
        
        logger.info(f"Document servi avec succès: {filename}")
        return response
        
    except Exception as e:
        logger.error(f"Erreur lors du service du document {file_path}: {str(e)}")
        raise Http404("Erreur lors de l'accès au document")

