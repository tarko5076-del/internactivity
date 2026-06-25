import React from 'react';
import { useGetUsersQuery, useGetRolesQuery, useGetPermissionsQuery } from '../store/apiSlice';
import { Shield, Users, Key, RefreshCw } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { data: users, isLoading: usersLoading, refetch: refetchUsers } = useGetUsersQuery({});
  const { data: roles, isLoading: rolesLoading, refetch: refetchRoles } = useGetRolesQuery({});
  const { data: permissions, isLoading: permissionsLoading, refetch: refetchPermissions } = useGetPermissionsQuery({});

  const refetchAll = () => {
    refetchUsers();
    refetchRoles();
    refetchPermissions();
  };

  const isLoading = usersLoading || rolesLoading || permissionsLoading;

  // Stat calculations
  const totalUsers = users?.length || 0;
  const activeUsers = users?.filter((u: any) => u.status === 'active').length || 0;
  const totalRoles = roles?.length || 0;
  const activeRoles = roles?.filter((r: any) => r.status === 'active').length || 0;
  const totalPermissions = permissions?.length || 0;

  const modules = Array.from(new Set(permissions?.map((p: any) => p.module) || []));

  return (
    <div className="space-y-6 flex-1 font-sans text-on-surface">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-headline-lg text-on-surface">Dashboard</h1>
          <p className="text-body-sm text-on-surface-variant mt-1">
            System overview and core access metrics
          </p>
        </div>
        <button
          onClick={refetchAll}
          disabled={isLoading}
          className="flex items-center space-x-2 px-4 py-2 bg-surface-container-lowest border border-outline-variant rounded text-body-sm font-medium text-secondary hover:bg-surface-container-low disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-ambient-diffused"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Users Card */}
        <div className="bg-surface-container-lowest border border-outline-variant rounded p-6 shadow-ambient-diffused relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform duration-300">
            <Users className="h-24 w-24 text-secondary" />
          </div>
          <div className="flex items-center space-x-4">
            <div className="bg-surface-container border border-outline-variant/30 p-3 rounded text-secondary">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-body-sm font-medium text-on-surface-variant">User Accounts</p>
              <h3 className="text-headline-lg text-on-surface mt-1">
                {isLoading ? '...' : totalUsers}
              </h3>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-outline-variant/30 flex justify-between text-body-sm text-on-surface-variant">
            <span>Active accounts:</span>
            <span className="font-semibold text-on-tertiary-container">{isLoading ? '...' : activeUsers}</span>
          </div>
        </div>

        {/* Roles Card */}
        <div className="bg-surface-container-lowest border border-outline-variant rounded p-6 shadow-ambient-diffused relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform duration-300">
            <Shield className="h-24 w-24 text-secondary" />
          </div>
          <div className="flex items-center space-x-4">
            <div className="bg-surface-container border border-outline-variant/30 p-3 rounded text-secondary">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <p className="text-body-sm font-medium text-on-surface-variant">System Roles</p>
              <h3 className="text-headline-lg text-on-surface mt-1">
                {isLoading ? '...' : totalRoles}
              </h3>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-outline-variant/30 flex justify-between text-body-sm text-on-surface-variant">
            <span>Active roles:</span>
            <span className="font-semibold text-on-tertiary-container">{isLoading ? '...' : activeRoles}</span>
          </div>
        </div>

        {/* Permissions Card */}
        <div className="bg-surface-container-lowest border border-outline-variant rounded p-6 shadow-ambient-diffused relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform duration-300">
            <Key className="h-24 w-24 text-secondary" />
          </div>
          <div className="flex items-center space-x-4">
            <div className="bg-surface-container border border-outline-variant/30 p-3 rounded text-secondary">
              <Key className="h-6 w-6" />
            </div>
            <div>
              <p className="text-body-sm font-medium text-on-surface-variant">Total Permissions</p>
              <h3 className="text-headline-lg text-on-surface mt-1">
                {isLoading ? '...' : totalPermissions}
              </h3>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-outline-variant/30 flex justify-between text-body-sm text-on-surface-variant">
            <span>Modules protected:</span>
            <span className="font-semibold text-secondary">{isLoading ? '...' : modules.length}</span>
          </div>
        </div>
      </div>

      {/* Role Snapshot */}
      <div className="bg-surface-container-low border border-outline-variant rounded p-6 space-y-6">
        <h3 className="text-headline-sm text-on-surface flex items-center">
          <Shield className="h-5 w-5 text-secondary mr-2" />
          Active Security Roles
        </h3>
        {isLoading ? (
          <div className="text-body-sm text-on-surface-variant">Loading configurations...</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {roles?.map((role: any) => {
              const isActive = role.status === 'active';
              return (
                <div 
                  key={role.id} 
                  className={`bg-surface-container-lowest border border-outline-variant p-4 rounded space-y-3 shadow-ambient-diffused ${
                    isActive ? 'border-l-2 border-l-primary-container' : 'border-l-2 border-l-outline/25'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
  className={`text-label-sm uppercase font-bold tracking-wider px-2 py-0.5 rounded-lg ${
    isActive
      ? 'bg-green-500 text-white'
      : 'bg-red-500 text-white'
  }`}
>
  {role.status}
</span>
                  </div>
                  <p className="text-body-sm text-on-surface-variant line-clamp-2">{role.description}</p>
                  <div className="text-label-sm text-on-surface-variant flex justify-between border-t border-outline-variant/30 pt-2">
                    <span>Permissions:</span>
                    <span className="font-bold text-secondary">{role.permissions.length} items</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
