from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from .models import Role, Permission
from .serializers import CustomUserSerializer, RoleSerializer, PermissionSerializer
from .permissions import HasRBACPermission

User = get_user_model()

class PermissionViewSet(viewsets.ModelViewSet):
    queryset = Permission.objects.all().order_by('id')
    serializer_class = PermissionSerializer
    permission_classes = [HasRBACPermission]
    rbac_module = 'permissions'

class RoleViewSet(viewsets.ModelViewSet):
    queryset = Role.objects.all().order_by('id')
    serializer_class = RoleSerializer
    permission_classes = [HasRBACPermission]
    rbac_module = 'roles'

    @action(detail=True, methods=['get', 'post'], url_path='permissions')
    def manage_permissions(self, request, pk=None):
        role = self.get_object()
        if request.method == 'GET':
            permissions = role.permissions.all()
            serializer = PermissionSerializer(permissions, many=True)
            return Response(serializer.data)
        elif request.method == 'POST':
            # This triggers roles:manage_permissions permission check
            permission_ids = request.data.get('permission_ids', [])
            if not isinstance(permission_ids, list):
                return Response({'error': 'permission_ids must be a list'}, status=status.HTTP_400_BAD_REQUEST)
            role.permissions.set(permission_ids)
            return Response(RoleSerializer(role).data)

    @action(detail=True, methods=['delete'], url_path='permissions/(?P<permission_id>[^/.]+)')
    def remove_permission(self, request, pk=None, permission_id=None):
        # This triggers roles:remove_permission permission check
        role = self.get_object()
        try:
            permission = Permission.objects.get(id=permission_id)
            role.permissions.remove(permission)
            return Response({'status': 'permission removed'}, status=status.HTTP_200_OK)
        except Permission.DoesNotExist:
            return Response({'error': 'permission not found'}, status=status.HTTP_404_NOT_FOUND)

class CustomUserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all().order_by('id')
    serializer_class = CustomUserSerializer
    permission_classes = [HasRBACPermission]
    rbac_module = 'users'

    @action(detail=False, methods=['get'])
    def me(self, request):
        if not request.user.is_authenticated:
            return Response({'detail': 'Not authenticated'}, status=status.HTTP_401_UNAUTHORIZED)
        serializer = self.get_serializer(request.user)
        return Response(serializer.data)

