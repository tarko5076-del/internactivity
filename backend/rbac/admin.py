from django.contrib import admin
from .models import CustomUser, Role, Permission

@admin.register(CustomUser)
class CustomUserAdmin(admin.ModelAdmin):
    list_display = ('id', 'email', 'name', 'status', 'is_staff', 'created_at')
    search_fields = ('email', 'name')
    list_filter = ('status', 'is_staff')

@admin.register(Role)
class RoleAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'status', 'created_at')
    search_fields = ('name',)
    list_filter = ('status',)

@admin.register(Permission)
class PermissionAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'module', 'action', 'created_at')
    search_fields = ('name', 'module', 'action')
    list_filter = ('module', 'action')
