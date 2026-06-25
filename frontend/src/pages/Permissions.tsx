import React, { useState } from 'react';
import { 
  useGetPermissionsQuery, 
  useCreatePermissionMutation, 
  useUpdatePermissionMutation, 
  useDeletePermissionMutation 
} from '../store/apiSlice';
import { PermissionGuard } from '../components/PermissionGuard';
import { Plus, Edit2, Trash2, X, AlertCircle } from 'lucide-react';

export const Permissions: React.FC = () => {
  const { data: permissions, isLoading, refetch } = useGetPermissionsQuery({});

  const [createPermission] = useCreatePermissionMutation();
  const [updatePermission] = useUpdatePermissionMutation();
  const [deletePermission] = useDeletePermissionMutation();

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPermission, setSelectedPermission] = useState<any>(null); // null means "Create"

  // Form states
  const [formName, setFormName] = useState('');
  const [formModule, setFormModule] = useState('users');
  const [formAction, setFormAction] = useState('read');
  const [formDescription, setFormDescription] = useState('');
  const [formError, setFormError] = useState('');

  const openModal = (perm: any = null) => {
    setFormError('');
    if (perm) {
      setSelectedPermission(perm);
      setFormName(perm.name);
      setFormModule(perm.module);
      setFormAction(perm.action);
      setFormDescription(perm.description);
    } else {
      setSelectedPermission(null);
      setFormName('');
      setFormModule('users');
      setFormAction('read');
      setFormDescription('');
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formName || !formModule || !formAction) {
      setFormError('Please fill in all required fields.');
      return;
    }

    try {
      if (selectedPermission) {
        // Update
        await updatePermission({
          id: selectedPermission.id,
          name: formName,
          module: formModule,
          action: formAction,
          description: formDescription
        }).unwrap();
      } else {
        // Create
        await createPermission({
          name: formName,
          module: formModule,
          action: formAction,
          description: formDescription
        }).unwrap();
      }
      setIsModalOpen(false);
      refetch();
    } catch (err: any) {
      setFormError(err?.data?.detail || err?.data?.name?.[0] || 'Error saving permission keys.');
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this permission? This will immediately revoke it from all roles.')) {
      try {
        await deletePermission(id).unwrap();
        refetch();
      } catch (err: any) {
        alert(err?.data?.detail || 'Error deleting permission.');
      }
    }
  };

  return (
    <div className="space-y-6 flex-1 font-sans text-on-surface">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-headline-lg text-on-surface">Permissions</h1>
          <p className="text-body-sm text-on-surface-variant mt-1">
            Register and manage granular access keys across system modules
          </p>
        </div>

        <PermissionGuard module="permissions" action="create">
          <button
            onClick={() => openModal()}
            className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-primary-container text-on-primary hover:opacity-90 rounded text-body-sm font-semibold shadow-ambient-diffused transition-all duration-200"
          >
            <Plus className="h-4 w-4" />
            <span>Create Permission</span>
          </button>
        </PermissionGuard>
      </div>

      {/* Permissions Table Area */}
      <div className="bg-surface-container-lowest border border-outline-variant rounded overflow-hidden shadow-ambient-diffused">
        {isLoading ? (
          <div className="p-8 text-center text-on-surface-variant text-body-sm">
            Loading permissions...
          </div>
        ) : !permissions || permissions.length === 0 ? (
          <div className="p-8 text-center text-on-surface-variant text-body-sm">
            No permissions configured.
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-outline-variant bg-surface-container-low text-label-sm font-semibold text-on-surface-variant uppercase tracking-wider">
                    <th className="px-6 py-4">Key Format</th>
                    <th className="px-6 py-4">Module</th>
                    <th className="px-6 py-4">Action</th>
                    <th className="px-6 py-4">Description</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30 text-body-sm text-on-surface">
                  {permissions.map((perm: any) => (
                    <tr key={perm.id} className="hover:bg-surface-container-low/50 transition-all duration-150">
                      <td className="px-6 py-4">
                        <span className="text-label-md font-semibold text-secondary">
                          {perm.module}:{perm.action}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-on-surface capitalize">{perm.module}</td>
                      <td className="px-6 py-4 text-on-surface capitalize">{perm.action}</td>
                      <td className="px-6 py-4 text-on-surface-variant max-w-xs truncate" title={perm.description}>
                        {perm.description || 'No description provided.'}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <PermissionGuard module="permissions" action="update">
                            <button
                              onClick={() => openModal(perm)}
                              className="p-2 rounded border border-outline-variant bg-surface text-secondary hover:bg-surface-container-low transition-all duration-200"
                              title="Edit"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                          </PermissionGuard>
                          <PermissionGuard module="permissions" action="delete">
                            <button
                              onClick={() => handleDelete(perm.id)}
                              className="p-2 rounded border border-outline-variant bg-surface text-error hover:bg-error/10 transition-all duration-200"
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </PermissionGuard>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Stackable Cards View */}
            <div className="md:hidden grid grid-cols-1 gap-4 p-4 bg-surface-container-low/40">
              {permissions.map((perm: any) => (
                <div key={perm.id} className="bg-surface-container-lowest border border-outline-variant p-4 rounded shadow-ambient-diffused space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-label-md font-semibold text-secondary block mb-1">
                        {perm.module}:{perm.action}
                      </span>
                      <p className="text-body-sm text-on-surface-variant font-medium">
                        Module: <span className="capitalize text-on-surface">{perm.module}</span> | Action: <span className="capitalize text-on-surface">{perm.action}</span>
                      </p>
                    </div>
                  </div>
                  
                  <p className="text-body-sm text-on-surface-variant leading-relaxed">
                    {perm.description || 'No description provided.'}
                  </p>

                  <div className="flex items-center justify-end space-x-2 border-t border-outline-variant/30 pt-3">
                    <PermissionGuard module="permissions" action="update">
                      <button
                        onClick={() => openModal(perm)}
                        className="p-2 rounded border border-outline-variant bg-surface text-secondary hover:bg-surface-container-low transition-all duration-200"
                        title="Edit"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                    </PermissionGuard>
                    <PermissionGuard module="permissions" action="delete">
                      <button
                        onClick={() => handleDelete(perm.id)}
                        className="p-2 rounded border border-outline-variant bg-surface text-error hover:bg-error/10 transition-all duration-200"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </PermissionGuard>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* CREATE/EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-inverse-surface/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn font-sans">
          <div className="bg-surface-container-lowest border border-outline-variant rounded w-full max-w-md shadow-ambient-diffused overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-outline-variant flex items-center justify-between shrink-0">
              <h3 className="text-headline-sm text-on-surface">
                {selectedPermission ? 'Edit Access Key' : 'Register Access Key'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-outline hover:text-on-surface"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col overflow-hidden flex-1">
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {formError && (
                <div className="bg-error-container border border-error/20 rounded p-4 flex items-start space-x-3">
                  <AlertCircle className="h-5 w-5 text-on-error-container shrink-0" />
                  <span className="text-body-sm text-on-error-container">{formError}</span>
                </div>
              )}

              <div>
                <label className="block text-body-sm font-semibold text-on-surface-variant mb-1">
                  Permission Name <span className="text-error">*</span>
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="block w-full px-3 py-2 bg-surface-container-low border border-outline-variant rounded text-on-surface focus:outline-none focus:ring-1 focus:ring-primary text-body-sm"
                  placeholder="Can Create Users"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-body-sm font-semibold text-on-surface-variant mb-1">
                    Module <span className="text-error">*</span>
                  </label>
                  <select
                    value={formModule}
                    onChange={(e) => setFormModule(e.target.value)}
                    className="block w-full px-3 py-2 bg-surface-container-low border border-outline-variant rounded text-on-surface focus:outline-none focus:ring-1 focus:ring-primary text-body-sm"
                  >
                    <option value="users">Users</option>
                    <option value="roles">Roles</option>
                    <option value="permissions">Permissions</option>
                  </select>
                </div>

                <div>
                  <label className="block text-body-sm font-semibold text-on-surface-variant mb-1">
                    Action <span className="text-error">*</span>
                  </label>
                  <select
                    value={formAction}
                    onChange={(e) => setFormAction(e.target.value)}
                    className="block w-full px-3 py-2 bg-surface-container-low border border-outline-variant rounded text-on-surface focus:outline-none focus:ring-1 focus:ring-primary text-body-sm"
                  >
                    <option value="read">Read</option>
                    <option value="create">Create</option>
                    <option value="update">Update</option>
                    <option value="delete">Delete</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-body-sm font-semibold text-on-surface-variant mb-1">
                  Description
                </label>
                <textarea
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="block w-full px-3 py-2 bg-surface-container-low border border-outline-variant rounded text-on-surface focus:outline-none focus:ring-1 focus:ring-primary text-body-sm h-20 resize-none"
                  placeholder="Summarize what action this permission opens up..."
                />
              </div>

              </div>

              <div className="p-6 bg-surface-container-low/30 border-t border-outline-variant/50 flex items-center justify-end space-x-3 shrink-0 mt-auto">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-transparent border border-outline-variant hover:bg-surface-container-low rounded text-body-sm font-semibold text-secondary transition-all duration-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary-container text-on-primary hover:opacity-90 rounded text-body-sm font-semibold shadow-ambient-diffused transition-all duration-200"
                >
                  Save Key
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
