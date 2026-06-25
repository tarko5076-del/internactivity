import React, { useState } from 'react';
import { 
  useGetRolesQuery, 
  useCreateRoleMutation, 
  useUpdateRoleMutation, 
  useDeleteRoleMutation,
  useGetPermissionsQuery,
  useAssignRolePermissionsMutation
} from '../store/apiSlice';
import { PermissionGuard, checkPermission } from '../components/PermissionGuard';
import { Shield, Plus, Edit2, Trash2, X, AlertCircle, Check } from 'lucide-react';

export const Roles: React.FC = () => {
  const { data: roles, isLoading, refetch } = useGetRolesQuery({});
  const { data: permissions } = useGetPermissionsQuery({});

  const [createRole] = useCreateRoleMutation();
  const [updateRole] = useUpdateRoleMutation();
  const [deleteRole] = useDeleteRoleMutation();
  const [assignRolePermissions] = useAssignRolePermissionsMutation();

  // Modals state
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<any>(null); // null means "Create" mode
  const [isPermissionsModalOpen, setIsPermissionsModalOpen] = useState(false);
  const [roleToAssignPermissions, setRoleToAssignPermissions] = useState<any>(null);

  // Form states
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formStatus, setFormStatus] = useState('active');
  const [formPermissions, setFormPermissions] = useState<number[]>([]);
  const [formError, setFormError] = useState('');

  // Group permissions by module for the checklist view
  const permissionsByModule = React.useMemo(() => {
    if (!permissions) return {};
    const groups: { [key: string]: any[] } = {};
    permissions.forEach((perm: any) => {
      if (!groups[perm.module]) {
        groups[perm.module] = [];
      }
      groups[perm.module].push(perm);
    });
    return groups;
  }, [permissions]);

  const openFormModal = (role: any = null) => {
    setFormError('');
    if (role) {
      setSelectedRole(role);
      setFormName(role.name);
      setFormDescription(role.description);
      setFormStatus(role.status);
      setFormPermissions(role.permissions.map((p: any) => p.id));
    } else {
      setSelectedRole(null);
      setFormName('');
      setFormDescription('');
      setFormStatus('active');
      setFormPermissions([]);
    }
    setIsFormModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formName) {
      setFormError('Role Name is required.');
      return;
    }

    try {
      if (selectedRole) {
        // Update
        await updateRole({
          id: selectedRole.id,
          name: formName,
          description: formDescription,
          status: formStatus,
          permission_ids: formPermissions
        }).unwrap();
      } else {
        // Create
        await createRole({
          name: formName,
          description: formDescription,
          status: formStatus,
          permission_ids: formPermissions
        }).unwrap();
      }
      setIsFormModalOpen(false);
      refetch();
    } catch (err: any) {
      setFormError(err?.data?.detail || err?.data?.name?.[0] || 'Error saving role.');
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this role? This might revoke user accesses.')) {
      try {
        await deleteRole(id).unwrap();
        refetch();
      } catch (err: any) {
        alert(err?.data?.detail || 'Error deleting role.');
      }
    }
  };

  const toggleRoleStatus = async (role: any) => {
    if (!checkPermission('roles', 'update')) return;
    try {
      const newStatus = role.status === 'active' ? 'inactive' : 'active';
      await updateRole({ id: role.id, status: newStatus }).unwrap();
      refetch();
    } catch (err) {
      console.error(err);
    }
  };

  const openPermissionsModal = (role: any) => {
    setRoleToAssignPermissions(role);
    setFormPermissions(role.permissions.map((p: any) => p.id));
    setIsPermissionsModalOpen(true);
  };

  const handlePermissionsSubmit = async () => {
    try {
      await assignRolePermissions({
        roleId: roleToAssignPermissions.id,
        permission_ids: formPermissions
      }).unwrap();
      setIsPermissionsModalOpen(false);
      refetch();
    } catch (err: any) {
      alert(err?.data?.detail || 'Error assigning permissions.');
    }
  };

  return (
    <div className="space-y-6 flex-1 font-sans text-on-surface">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-headline-lg text-on-surface">Roles</h1>
          <p className="text-body-sm text-on-surface-variant mt-1">
            Define system roles, operational status, and dynamic access keys
          </p>
        </div>

        <PermissionGuard module="roles" action="create">
          <button
            onClick={() => openFormModal()}
            className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-primary-container text-on-primary hover:opacity-90 rounded text-body-sm font-semibold shadow-ambient-diffused transition-all duration-200"
          >
            <Plus className="h-4 w-4" />
            <span>Create Role</span>
          </button>
        </PermissionGuard>
      </div>

      {/* Grid List of Roles */}
      {isLoading ? (
        <div className="p-8 text-center text-on-surface-variant text-body-sm">
          Loading system roles...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {roles?.map((role: any) => {
            const isActive = role.status === 'active';
            return (
              <div 
                key={role.id}
                className={`bg-surface-container-lowest border border-outline-variant rounded p-6 shadow-ambient-diffused flex flex-col justify-between space-y-6 ${
                  isActive ? 'border-l-2 border-l-primary-container' : 'border-l-2 border-l-outline/25'
                }`}
              >
                {/* Header Info */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2.5">
                      <div className="bg-surface-container border border-outline-variant/30 p-2 rounded text-secondary">
                        <Shield className="h-5 w-5" />
                      </div>
                      <span className="font-bold text-on-surface text-body-md">{role.name}</span>
                    </div>

                    <button
                      onClick={() => toggleRoleStatus(role)}
                      disabled={!checkPermission('roles', 'update')}
                      className={`text-label-sm uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-lg border transition-all duration-200 ${
                        isActive
                          ? 'bg-[#d1fae5] text-[#065f46] border-[#10b981]/25'
                          : 'bg-[#fee2e2] text-[#991b1b] border-[#ef4444]/25'
                      } ${checkPermission('roles', 'update') ? 'cursor-pointer hover:opacity-85' : 'cursor-default'}`}
                    >
                      {role.status}
                    </button>
                  </div>
                  <p className="text-body-sm text-on-surface-variant leading-relaxed min-h-[32px]">
                    {role.description || 'No description provided.'}
                  </p>
                </div>

                {/* Permissions list preview */}
                <div className="space-y-2.5">
                  <div className="flex justify-between items-center text-body-sm font-semibold text-on-surface-variant border-b border-outline-variant/30 pb-2">
                    <span>Assigned Keys ({role.permissions.length})</span>
                    {(checkPermission('roles', 'manage_permissions') || checkPermission('roles', 'update')) && (
                      <button
                        onClick={() => openPermissionsModal(role)}
                        className="text-label-sm text-secondary hover:text-primary font-semibold"
                      >
                        Configure
                      </button>
                    )}
                  </div>
                  
                  <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
                    {role.permissions.map((perm: any) => (
                      <span
                        key={perm.id}
                        className="text-label-sm font-medium px-2 py-0.5 rounded bg-surface border border-outline-variant/50 text-on-surface-variant"
                        title={perm.description}
                      >
                        {perm.module}:{perm.action}
                      </span>
                    ))}
                    {role.permissions.length === 0 && (
                      <span className="text-label-sm text-on-surface-variant italic">No permissions assigned.</span>
                    )}
                  </div>
                </div>

                {/* Actions Footer */}
                <div className="flex items-center justify-end space-x-2 pt-4 border-t border-outline-variant/30">
                  <PermissionGuard module="roles" action="update">
                    <button
                      onClick={() => openFormModal(role)}
                      className="p-2 rounded border border-outline-variant bg-surface text-secondary hover:bg-surface-container-low transition-all duration-200"
                      title="Edit"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                  </PermissionGuard>
                  <PermissionGuard module="roles" action="delete">
                    <button
                      onClick={() => handleDelete(role.id)}
                      className="p-2 rounded border border-outline-variant bg-surface text-error hover:bg-error/10 transition-all duration-200"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </PermissionGuard>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CREATE/EDIT ROLE FORM MODAL */}
      {isFormModalOpen && (
        <div className="fixed inset-0 bg-inverse-surface/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn font-sans">
          <div className="bg-surface-container-lowest border border-outline-variant rounded w-full max-w-md shadow-ambient-diffused overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-outline-variant flex items-center justify-between shrink-0">
              <h3 className="text-headline-sm text-on-surface">
                {selectedRole ? 'Edit Role Details' : 'Create Security Role'}
              </h3>
              <button 
                onClick={() => setIsFormModalOpen(false)}
                className="text-outline hover:text-on-surface"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="flex flex-col overflow-hidden flex-1">
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {formError && (
                  <div className="bg-error-container border border-error/20 rounded p-4 flex items-start space-x-3">
                    <AlertCircle className="h-5 w-5 text-on-error-container shrink-0" />
                    <span className="text-body-sm text-on-error-container">{formError}</span>
                  </div>
                )}

                <div>
                  <label className="block text-body-sm font-semibold text-on-surface-variant mb-1">
                    Role Name <span className="text-error">*</span>
                  </label>
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="block w-full px-3 py-2 bg-surface-container-low border border-outline-variant rounded text-on-surface focus:outline-none focus:ring-1 focus:ring-primary text-body-sm"
                    placeholder="Manager"
                    required
                  />
                </div>

                <div>
                  <label className="block text-body-sm font-semibold text-on-surface-variant mb-1">
                    Description
                  </label>
                  <textarea
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    className="block w-full px-3 py-2 bg-surface-container-low border border-outline-variant rounded text-on-surface focus:outline-none focus:ring-1 focus:ring-primary text-body-sm h-20 resize-none"
                    placeholder="Summarize the core duties of this role..."
                  />
                </div>

                <div>
                  <label className="block text-body-sm font-semibold text-on-surface-variant mb-1">
                    Status
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value)}
                    className="block w-full px-3 py-2 bg-surface-container-low border border-outline-variant rounded text-on-surface focus:outline-none focus:ring-1 focus:ring-primary text-body-sm"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>

                {/* Permission select checklist */}
                {(checkPermission('roles', 'create') || checkPermission('roles', 'update') || checkPermission('roles', 'manage_permissions')) && (
                  <div>
                    <label className="block text-body-sm font-semibold text-on-surface-variant mb-2">
                      {selectedRole ? 'Assigned Access Keys' : 'Assign Default Keys'}
                    </label>
                    <div className="space-y-2 max-h-56 overflow-y-auto bg-surface-container-low border border-outline-variant rounded p-3">
                      {Object.keys(permissionsByModule).map((module) => (
                        <details key={module} className="group border border-outline-variant/35 rounded overflow-hidden" open>
                          <summary className="flex justify-between items-center px-3 py-2 bg-surface-container hover:bg-surface-container-high cursor-pointer font-semibold text-body-sm select-none">
                            <span className="capitalize">{module} Module</span>
                            <span className="text-label-sm text-on-surface-variant group-open:hidden">+ Expand</span>
                            <span className="text-label-sm text-on-surface-variant hidden group-open:inline">- Collapse</span>
                          </summary>
                          <div className="grid grid-cols-2 gap-2 p-3 bg-surface-container-lowest">
                            {permissionsByModule[module].map((perm) => (
                              <label key={perm.id} className="flex items-center space-x-2 text-body-sm text-on-surface-variant hover:text-on-surface cursor-pointer select-none">
                                <input
                                  type="checkbox"
                                  checked={formPermissions.includes(perm.id)}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setFormPermissions([...formPermissions, perm.id]);
                                    } else {
                                      setFormPermissions(formPermissions.filter(id => id !== perm.id));
                                    }
                                  }}
                                  className="rounded border-outline-variant text-primary focus:ring-0"
                                />
                                <span className="capitalize">{perm.action}</span>
                              </label>
                            ))}
                          </div>
                        </details>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="p-6 bg-surface-container-low/30 border-t border-outline-variant/50 flex items-center justify-end space-x-3 shrink-0 mt-auto">
                <button
                  type="button"
                  onClick={() => setIsFormModalOpen(false)}
                  className="px-4 py-2 bg-transparent border border-outline-variant hover:bg-surface-container-low rounded text-body-sm font-semibold text-secondary transition-all duration-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary-container text-on-primary hover:opacity-90 rounded text-body-sm font-semibold shadow-ambient-diffused transition-all duration-200"
                >
                  Save Role
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PERMISSIONS ASSIGNMENT CHECKLIST DIALOG */}
      {isPermissionsModalOpen && (
        <div className="fixed inset-0 bg-inverse-surface/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn font-sans">
          <div className="bg-surface-container-lowest border border-outline-variant rounded w-full max-w-lg shadow-ambient-diffused overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-outline-variant flex items-center justify-between shrink-0">
              <h3 className="text-headline-sm text-on-surface">
                Configure Keys: {roleToAssignPermissions?.name}
              </h3>
              <button 
                onClick={() => setIsPermissionsModalOpen(false)}
                className="text-outline hover:text-on-surface"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto flex-1">
              <div className="space-y-3 bg-surface-container-low border border-outline-variant rounded p-4">
                {Object.keys(permissionsByModule).map((module) => (
                  <details key={module} className="group border border-outline-variant/35 rounded overflow-hidden mb-2 last:mb-0" open>
                    <summary className="flex justify-between items-center px-4 py-2.5 bg-surface-container hover:bg-surface-container-high cursor-pointer font-semibold text-body-sm select-none">
                      <span className="capitalize">{module} Module</span>
                      <span className="text-label-sm text-on-surface-variant group-open:hidden">+ Expand</span>
                      <span className="text-label-sm text-on-surface-variant hidden group-open:inline">- Collapse</span>
                    </summary>
                    <div className="grid grid-cols-2 gap-3 p-4 bg-surface-container-lowest">
                      {permissionsByModule[module].map((perm) => {
                        const isChecked = formPermissions.includes(perm.id);
                        return (
                          <label 
                            key={perm.id} 
                            className={`flex items-center justify-between p-2.5 rounded border cursor-pointer transition-all duration-150 select-none ${
                              isChecked 
                                ? 'bg-secondary-container/20 border-secondary text-on-surface font-semibold' 
                                : 'border-outline-variant bg-surface text-on-surface-variant hover:text-on-surface'
                            }`}
                          >
                            <div className="flex items-center space-x-2">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setFormPermissions([...formPermissions, perm.id]);
                                  } else {
                                    setFormPermissions(formPermissions.filter(id => id !== perm.id));
                                  }
                                }}
                                className="rounded border-outline-variant text-primary focus:ring-0"
                              />
                              <span className="text-label-sm uppercase tracking-wider">{perm.action}</span>
                            </div>
                            {isChecked && <Check className="h-3.5 w-3.5 text-secondary" />}
                          </label>
                        );
                      })}
                    </div>
                  </details>
                ))}
              </div>
            </div>

            <div className="p-6 bg-surface-container-low/30 border-t border-outline-variant/50 flex items-center justify-end space-x-3 shrink-0 mt-auto">
              <button
                type="button"
                onClick={() => setIsPermissionsModalOpen(false)}
                className="px-4 py-2 bg-transparent border border-outline-variant hover:bg-surface-container-low rounded text-body-sm font-semibold text-secondary transition-all duration-200"
              >
                Cancel
              </button>
              <button
                onClick={handlePermissionsSubmit}
                className="px-4 py-2 bg-primary-container text-on-primary hover:opacity-90 rounded text-body-sm font-semibold shadow-ambient-diffused transition-all duration-200"
              >
                Save Access Keys
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
