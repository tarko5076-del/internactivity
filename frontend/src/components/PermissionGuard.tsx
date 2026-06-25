import React from 'react';

interface PermissionGuardProps {
  module: string;
  action: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export const checkPermission = (module: string, action: string): boolean => {
  const isSuperuser = localStorage.getItem('is_superuser') === 'true';
  if (isSuperuser) return true;

  const permissionsRaw = localStorage.getItem('permissions');
  if (!permissionsRaw) return false;

  try {
    const permissions = JSON.parse(permissionsRaw) as string[];
    const requiredPermission = `${module}:${action}`;
    if (permissions.includes(requiredPermission)) return true;

    // Role key assignment also requires roles:update
    if (action === 'manage_permissions' && permissions.includes(`${module}:update`)) {
      return true;
    }

    return false;
  } catch {
    return false;
  }
};

export const PermissionGuard: React.FC<PermissionGuardProps> = ({
  module,
  action,
  children,
  fallback = null,
}) => {
  const hasAccess = checkPermission(module, action);

  if (!hasAccess) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};
