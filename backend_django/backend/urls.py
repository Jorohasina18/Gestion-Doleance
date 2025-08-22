from django.contrib import admin
from django.urls import path, include
from rest_framework import routers
from rest_framework_simplejwt.views import TokenRefreshView
from drf_yasg.views import get_schema_view
from drf_yasg import openapi
from rest_framework.permissions import AllowAny
from django.conf import settings
from django.conf.urls.static import static
from core.views import (
    DoleanceViewSet,
    UserViewSet,
    CustomTokenObtainPairView,
    current_user_view,
    register_citoyen,
    MessageViewSet,
    ConversationView,
    CategorieViewSet,
    analytics_view,
    admin_documents_view,
    serve_document
)

router = routers.DefaultRouter()
router.register(r'users', UserViewSet)
router.register(r'doleances', DoleanceViewSet, basename='doleance')
router.register(r'messages', MessageViewSet, basename='message')
router.register(r'categories', CategorieViewSet, basename='categorie')

schema_view = get_schema_view(
    openapi.Info(
        title="API de Gestion de Doléances",
        default_version='v1',
        description="Documentation de l'API",
    ),
    public=True,
    permission_classes=(AllowAny,),
)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include(router.urls)),
    path('api/token/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/me/', current_user_view, name='current_user'),
    path('api/register/', register_citoyen, name='register_citoyen'),
    path('api/conversation/', ConversationView.as_view(), name='conversation'),
    path('api/analytics/', analytics_view, name='analytics'),
    path('api/admin/documents/', admin_documents_view, name='admin_documents'),  # ✅ Nouveau endpoint
    path('api/documents/<path:file_path>/', serve_document, name='serve_document'),
    path('swagger/', schema_view.with_ui('swagger', cache_timeout=0), name='schema-swagger-ui'),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

