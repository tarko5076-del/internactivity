from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from rbac.models import Role, Permission

User = get_user_model()

class Command(BaseCommand):
    help = 'Seeds initial users, roles, and permissions'

    def handle(self, *args, **options):
        self.stdout.write('Seeding database with RBAC configurations...')

        # 1. Define standard actions and modules
        modules = ['users', 'roles', 'permissions']
        actions = ['read', 'create', 'update', 'delete']
        
        # Additional custom actions
        custom_mappings = {
            'users': ['manage_roles', 'remove_role'],
            'roles': ['manage_permissions', 'remove_permission']
        }

        # Create permissions
        all_perms = []
        for module in modules:
            for action in actions:
                name = f"Can {action} {module}"
                perm, created = Permission.objects.get_or_create(
                    module=module,
                    action=action,
                    defaults={'name': name, 'description': f"Allows {action} operations on {module}"}
                )
                all_perms.append(perm)
                if created:
                    self.stdout.write(f"Created permission: {module}:{action}")

            # Create custom actions
            for action in custom_mappings.get(module, []):
                name = f"Can {action.replace('_', ' ')} for {module}"
                perm, created = Permission.objects.get_or_create(
                    module=module,
                    action=action,
                    defaults={'name': name, 'description': f"Allows {action.replace('_', ' ')} on {module}"}
                )
                all_perms.append(perm)
                if created:
                    self.stdout.write(f"Created custom permission: {module}:{action}")

        # 2. Create Roles
        admin_role, _ = Role.objects.get_or_create(
            name='Administrator',
            defaults={'description': 'System Administrator with full access', 'status': 'active'}
        )
        # Admins get all permissions
        admin_role.permissions.set(all_perms)

        manager_role, _ = Role.objects.get_or_create(
            name='Manager',
            defaults={'description': 'Manager who can manage users, but cannot configure roles and permissions', 'status': 'active'}
        )
        # Managers get all user permissions (including custom actions) plus read on roles. They do not get any permission to configure roles or permissions.
        manager_perms = [
            p for p in all_perms 
            if p.module == 'users' or (p.module == 'roles' and p.action == 'read')
        ]
        manager_role.permissions.set(manager_perms)

        staff_role, _ = Role.objects.get_or_create(
            name='Staff',
            defaults={'description': 'Standard employee with read-only access to users and roles', 'status': 'active'}
        )
        # Staff get read-only on users and roles
        staff_perms = [
            p for p in all_perms
            if p.module in ['users', 'roles'] and p.action == 'read'
        ]
        staff_role.permissions.set(staff_perms)

        self.stdout.write('Roles and permissions successfully mapped.')

        # 3. Create default users
        # Admin User (also Django superuser)
        admin_email = 'admin@rbac.com'
        if not User.objects.filter(email=admin_email).exists():
            admin_user = User.objects.create_superuser(
                email=admin_email,
                name='System Administrator',
                password='admin123',
                role=admin_role
            )
            self.stdout.write(f"Created admin user: {admin_email} / admin123 (has Administrator role)")
        else:
            admin_user = User.objects.get(email=admin_email)
            admin_user.role = admin_role
            admin_user.status = 'active'
            admin_user.is_superuser = True
            admin_user.is_staff = True
            admin_user.set_password('admin123')
            admin_user.save()
            self.stdout.write('Reset admin user role, status, and password')

        # Manager User
        manager_email = 'manager@rbac.com'
        if not User.objects.filter(email=manager_email).exists():
            manager_user = User.objects.create_user(
                email=manager_email,
                name='Regional Manager',
                password='manager123',
                role=manager_role
            )
            self.stdout.write(f"Created manager user: {manager_email} / manager123 (has Manager role)")
        else:
            manager_user = User.objects.get(email=manager_email)
            manager_user.role = manager_role
            manager_user.status = 'active'
            manager_user.save()
            self.stdout.write('Updated manager user role and status')

        # Staff User
        staff_email = 'staff@rbac.com'
        if not User.objects.filter(email=staff_email).exists():
            staff_user = User.objects.create_user(
                email=staff_email,
                name='Regular Staff',
                password='staff123',
                role=staff_role
            )
            self.stdout.write(f"Created staff user: {staff_email} / staff123 (has Staff role)")
        else:
            staff_user = User.objects.get(email=staff_email)
            staff_user.role = staff_role
            staff_user.status = 'active'
            staff_user.save()
            self.stdout.write('Updated staff user role and status')

        self.stdout.write(self.style.SUCCESS('Database successfully seeded with default RBAC entries!'))
