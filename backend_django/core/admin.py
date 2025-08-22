from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, Doleance, Message, Categorie
from django.utils.translation import gettext_lazy as _

class UserAdmin(BaseUserAdmin):
    ordering = ['id']
    list_display = ['email', 'first_name', 'last_name', 'role', 'is_active', 'is_staff']
    search_fields = ['email', 'first_name', 'last_name']
    list_filter = ['role', 'is_active', 'is_staff']
    
    fieldsets = (
        (None, {'fields': ('email', 'password')}),
        (_('Personal info'), {'fields': ('first_name', 'last_name', 'role')}),
        (_('Permissions'), {
            'fields': ('is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions'),
        }),
        (_('Important dates'), {'fields': ('last_login', 'date_joined')}),
    )
    
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': (
                'email',
                'password1',
                'password2',
                'first_name',
                'last_name',
                'role',
                'is_active',
                'is_staff'
            ),
        }),
    )
    
    def get_form(self, request, obj=None, **kwargs):
        form = super().get_form(request, obj, **kwargs)
        is_superuser = request.user.is_superuser
        
        if not is_superuser:
            form.base_fields['is_superuser'].disabled = True
            form.base_fields['user_permissions'].disabled = True
            
        return form

@admin.register(Doleance)
class DoleanceAdmin(admin.ModelAdmin):
    list_display = ['titre', 'status', 'citoyen', 'traite_par', 'categorie', 'date']
    list_filter = ['status', 'categorie']
    search_fields = ['titre', 'contenu']
    fields = ['titre', 'contenu', 'status', 'citoyen', 'traite_par', 'categorie', 'document', 'reponse']

admin.site.register(User, UserAdmin)
admin.site.register(Message)
admin.site.register(Categorie)
