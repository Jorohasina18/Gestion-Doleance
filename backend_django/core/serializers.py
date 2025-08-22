from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.contrib.auth import get_user_model
from rest_framework import serializers
from .models import Categorie, Doleance, Message
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from django.conf import settings

User = get_user_model()

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    username_field = 'email'
        
    def validate(self, attrs):
        email = attrs.get('email')
        password = attrs.get('password')
        
        if email and password:
            user = authenticate(request=self.context.get('request'), username=email, password=password)
            if not user:
                raise serializers.ValidationError('Email ou mot de passe incorrect', code='authorization')
        else:
            raise serializers.ValidationError('Veuillez fournir un email et un mot de passe', code='authorization')

        data = super().validate({'email': email, 'password': password})
        data['user'] = {
            'id': user.id,
            'email': user.email,
            'role': user.role,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'specialite_categorie': user.specialite_categorie.id if user.specialite_categorie else None,
        }
        return data

class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    specialite_categorie_name = serializers.SerializerMethodField()
    
    class Meta:
        model = User
        fields = ['id', 'email', 'first_name', 'last_name', 'role', 'password', 'specialite_categorie', 'specialite_categorie_name']
        extra_kwargs = {
            'password': {'write_only': True}
        }

    def get_specialite_categorie_name(self, obj):
        return obj.specialite_categorie.name if obj.specialite_categorie else None

    def create(self, validated_data):
        user = User(
            email=validated_data['email'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            role=validated_data.get('role', 'citoyen'),
            specialite_categorie=validated_data.get('specialite_categorie', None)
        )
        user.set_password(validated_data['password'])
        user.save()
        return user

class CategorieSerializer(serializers.ModelSerializer):
    agent_specialise = serializers.SerializerMethodField()
    has_specialist = serializers.SerializerMethodField()
    
    class Meta:
        model = Categorie
        fields = '__all__'
    
    def get_agent_specialise(self, obj):
        agent = obj.agent_specialise
        if agent:
            return {
                'id': agent.id,
                'name': f"{agent.first_name} {agent.last_name}",
                'email': agent.email
            }
        return None
    
    def get_has_specialist(self, obj):
        return obj.has_specialist

class DoleanceSerializer(serializers.ModelSerializer):
    citoyen_name = serializers.SerializerMethodField()
    agent_name = serializers.SerializerMethodField()
    categorie_name = serializers.SerializerMethodField()
    can_be_assigned_to_specialist = serializers.SerializerMethodField()
    
    class Meta:
        model = Doleance
        fields = '__all__'

    def get_citoyen_name(self, obj):
        return f"{obj.citoyen.first_name} {obj.citoyen.last_name}" if obj.citoyen else "Inconnu"

    def get_agent_name(self, obj):
        return f"{obj.traite_par.first_name} {obj.traite_par.last_name}" if obj.traite_par else None

    def get_categorie_name(self, obj):
        return obj.categorie.name if obj.categorie else None
    
    def get_can_be_assigned_to_specialist(self, obj):
        return obj.can_be_assigned_to_specialist

# ✅ Serializer amélioré pour les messages avec support audio
class MessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.SerializerMethodField()
    receiver_name = serializers.SerializerMethodField()
    audio_url = serializers.SerializerMethodField()
    
    class Meta:
        model = Message
        fields = '__all__'

    def get_sender_name(self, obj):
        return f"{obj.sender.first_name} {obj.sender.last_name}" if obj.sender else "Inconnu"

    def get_receiver_name(self, obj):
        return f"{obj.receiver.first_name} {obj.receiver.last_name}" if obj.receiver else "Inconnu"
    
    def get_audio_url(self, obj):
        """Retourne l'URL complète du fichier audio"""
        if obj.audio:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.audio.url)
            return obj.audio.url
        return None

