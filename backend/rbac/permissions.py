from rest_framework.permissions import BasePermission
from .models import Permission

class HasRBACPermission(BasePermission):
    """
    Enforces Role-Based Access Control (RBAC) permissions.
    Resolves permissions dynamically using:
    - The `rbac_module` defined on the ViewSet.
    - The action being performed (mapped from DRF action name or HTTP method).
    Permission format in DB is matching module and action fields.
    """
    def has_permission(self, request, view):
        # 1. Django superusers bypass all authorization checks
        if request.user and request.user.is_superuser:
            return True

        # 2. Require authentication
        if not request.user or not request.user.is_authenticated:
            return False

        # 3. Retrieve the module name from the view
        module = getattr(view, 'rbac_module', None)
        if not module:
            # If no module is defined, allow by default (safety fallback)
            return True

        # 4. Map standard DRF actions to generic action permissions
        action_map = {
            'list': 'read',
            'retrieve': 'read',
            'create': 'create',
            'update': 'update',
            'partial_update': 'update',
            'destroy': 'delete',
        }
        
        drf_action = getattr(view, 'action', None)
        if drf_action == 'me':
            return True
        if not drf_action:
            # Fallback to HTTP method if action is not set
            method_map = {
                'GET': 'read',
                'POST': 'create',
                'PUT': 'update',
                'PATCH': 'update',
                'DELETE': 'delete'
            }
            action = method_map.get(request.method, 'read')
        else:
            action = action_map.get(drf_action, drf_action)

        # 5. Check if user possesses this permission via their active role
        if not request.user.role or request.user.role.status != 'active':
            return False

        role_permissions = request.user.role.permissions.filter(module=module)
        if role_permissions.filter(action=action).exists():
            return True

        # Allow role editors to assign access keys without a separate permission
        if action == 'manage_permissions' and role_permissions.filter(action='update').exists():
            return True

        return False

