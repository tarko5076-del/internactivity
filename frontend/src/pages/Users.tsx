import React, { useState } from 'react';
import { 
  useGetUsersQuery, 
  useCreateUserMutation, 
  useUpdateUserMutation, 
  useDeleteUserMutation,
  useGetRolesQuery
} from '../store/apiSlice';
import { PermissionGuard, checkPermission } from '../components/PermissionGuard';
import { Plus, Edit2, Trash2, X, Shield, Search, AlertCircle } from 'lucide-react';

export const Users: React.FC = () => {
  const { data: users, isLoading, refetch } = useGetUsersQuery({});
  const { data: roles } = useGetRolesQuery({});

  const [createUser] = useCreateUserMutation();
  const [updateUser] = useUpdateUserMutation();
  const [deleteUser] = useDeleteUserMutation();

  // Search & filter
  const [searchQuery, setSearchQuery] = useState('');

  // Modals state
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null); // null means "Create" mode

  // Form states
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formStatus, setFormStatus] = useState('active');
  const [formRole, setFormRole] = useState<number | null>(null);
  const [formError, setFormError] = useState('');

  // Filtered users
  const filteredUsers = users?.filter((user: any) => 
    user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const openFormModal = (user: any = null) => {
    setFormError('');
    if (user) {
      // Edit Mode
      setSelectedUser(user);
      setFormName(user.name);
      setFormEmail(user.email);
      setFormPassword(''); // leave blank if not changing
      setFormStatus(user.status);
      setFormRole(user.role ? user.role.id : null);
    } else {
      // Create Mode
      setSelectedUser(null);
      setFormName('');
      setFormEmail('');
      setFormPassword('');
      setFormStatus('active');
      setFormRole(null);
    }
    setIsFormModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formName || !formEmail || (!selectedUser && !formPassword)) {
      setFormError('Please fill in all required fields.');
      return;
    }

    try {
      if (selectedUser) {
        // Update user
        const payload: any = {
          id: selectedUser.id,
          name: formName,
          email: formEmail,
          status: formStatus,
          role_id: formRole,
        };
        if (formPassword) payload.password = formPassword;
        await updateUser(payload).unwrap();
      } else {
        // Create user
        await createUser({
          name: formName,
          email: formEmail,
          password: formPassword,
          status: formStatus,
          role_id: formRole,
        }).unwrap();
      }
      setIsFormModalOpen(false);
      refetch();
    } catch (err: any) {
      setFormError(err?.data?.detail || err?.data?.email?.[0] || 'Error saving user details.');
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await deleteUser(id).unwrap();
        refetch();
      } catch (err: any) {
        alert(err?.data?.detail || 'Error deleting user.');
      }
    }
  };

  const toggleUserStatus = async (user: any) => {
    if (!checkPermission('users', 'update')) return;
    try {
      const newStatus = user.status === 'active' ? 'inactive' : 'active';
      await updateUser({ id: user.id, status: newStatus }).unwrap();
      refetch();
    } catch (err) {
      console.error(err);
    }
  };


  return (
    <div className="space-y-6 flex-1 font-sans text-on-surface">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-headline-lg text-on-surface">Users</h1>
          <p className="text-body-sm text-on-surface-variant mt-1">
            Manage user directories, status, and role assignments
          </p>
        </div>

        <PermissionGuard module="users" action="create">
          <button
            onClick={() => openFormModal()}
            className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-primary-container text-on-primary hover:opacity-90 rounded text-body-sm font-semibold shadow-ambient-diffused transition-all duration-200"
          >
            <Plus className="h-4 w-4" />
            <span>Add User</span>
          </button>
        </PermissionGuard>
      </div>

      {/* Directory Table Area */}
      <div className="bg-surface-container-lowest border border-outline-variant rounded overflow-hidden shadow-ambient-diffused">
        {/* Table Filters */}
        <div className="p-4 border-b border-outline-variant/50 flex items-center justify-between">
          <div className="relative w-full max-w-sm">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-outline" />
            </div>
            <input
              type="text"
              placeholder="Search users by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-9 pr-8 py-2 bg-surface-container-low border border-outline-variant rounded text-on-surface placeholder-outline focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent text-body-sm transition-all duration-200"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-outline hover:text-on-surface"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Table Contents */}
        {isLoading ? (
          <div className="p-8 text-center text-on-surface-variant text-body-sm">
            Loading user list...
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-8 text-center text-on-surface-variant text-body-sm">
            No users found matching your search.
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-outline-variant bg-surface-container-low text-label-sm font-semibold text-on-surface-variant uppercase tracking-wider">
                    <th className="px-6 py-4">Name</th>
                    <th className="px-6 py-4">Email</th>
                    <th className="px-6 py-4">Role</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30 text-body-sm text-on-surface">
                  {filteredUsers.map((user: any) => (
                    <tr key={user.id} className="hover:bg-surface-container-low/50 transition-all duration-150">
                      <td className="px-6 py-4 font-semibold text-on-surface">{user.name}</td>
                      <td className="px-6 py-4 text-on-surface-variant">{user.email}</td>
                      <td className="px-6 py-4">
                        {user.role ? (
                          <span className="inline-flex items-center text-label-sm font-semibold px-2 py-0.5 rounded bg-secondary-container text-on-secondary-container border border-secondary-container/20">
                            <Shield className="h-3 w-3 mr-1" />
                            {user.role.name}
                          </span>
                        ) : (
                          <span className="text-body-sm text-on-surface-variant italic">No Role</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center min-h-[48px]">
                          <button
                            onClick={() => toggleUserStatus(user)}
                            disabled={!checkPermission('users', 'update')}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                              checkPermission('users', 'update') ? 'cursor-pointer' : 'opacity-70 cursor-default'
                            }`}
                            style={{
                              backgroundColor: user.status === 'active' ? '#10b981' : '#ef4444',
                            }}
                          >
                            <span
                              className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                                user.status === 'active' ? 'translate-x-5' : 'translate-x-0.5'
                              }`}
                            />
                          </button>
                          <span className={`ml-2 text-label-sm uppercase font-bold tracking-wider px-2 py-0.5 rounded-lg ${
                            user.status === 'active' ? 'bg-[#d1fae5] text-[#065f46]' : 'bg-[#fee2e2] text-[#991b1b]'
                          }`}>
                            {user.status}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <PermissionGuard module="users" action="update">
                            <button
                              onClick={() => openFormModal(user)}
                              className="p-2 rounded border border-outline-variant bg-surface text-secondary hover:bg-surface-container-low transition-all duration-200"
                              title="Edit"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                          </PermissionGuard>
                          <PermissionGuard module="users" action="delete">
                            <button
                              onClick={() => handleDelete(user.id)}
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
              {filteredUsers.map((user: any) => (
                <div key={user.id} className="bg-surface-container-lowest border border-outline-variant p-4 rounded shadow-ambient-diffused space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-body-md font-semibold text-on-surface">{user.name}</h4>
                      <p className="text-body-sm text-on-surface-variant">{user.email}</p>
                    </div>
                    {user.role ? (
                      <span className="inline-flex items-center text-label-sm font-semibold px-2 py-0.5 rounded bg-secondary-container text-on-secondary-container border border-secondary-container/20">
                        <Shield className="h-3 w-3 mr-1" />
                        {user.role.name}
                      </span>
                    ) : (
                      <span className="text-body-sm text-on-surface-variant italic">No Role</span>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between border-t border-outline-variant/30 pt-3">
                    <div className="flex items-center space-x-2 min-h-[48px]">
                      <button
                        onClick={() => toggleUserStatus(user)}
                        disabled={!checkPermission('users', 'update')}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                          checkPermission('users', 'update') ? 'cursor-pointer' : 'opacity-70 cursor-default'
                        }`}
                        style={{
                          backgroundColor: user.status === 'active' ? '#10b981' : '#ef4444',
                        }}
                      >
                        <span
                          className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                            user.status === 'active' ? 'translate-x-5' : 'translate-x-0.5'
                          }`}
                        />
                      </button>
                      <span className={`text-label-sm uppercase font-bold tracking-wider px-2 py-0.5 rounded-lg ${
                        user.status === 'active' ? 'bg-[#d1fae5] text-[#065f46]' : 'bg-[#fee2e2] text-[#991b1b]'
                      }`}>
                        {user.status}
                      </span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <PermissionGuard module="users" action="update">
                        <button
                          onClick={() => openFormModal(user)}
                          className="p-2 rounded border border-outline-variant bg-surface text-secondary hover:bg-surface-container-low transition-all duration-200"
                          title="Edit"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                      </PermissionGuard>
                      <PermissionGuard module="users" action="delete">
                        <button
                          onClick={() => handleDelete(user.id)}
                          className="p-2 rounded border border-outline-variant bg-surface text-error hover:bg-error/10 transition-all duration-200"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </PermissionGuard>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* CREATE/EDIT USER MODAL */}
      {isFormModalOpen && (
        <div className="fixed inset-0 bg-inverse-surface/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn font-sans">
          <div className="bg-surface-container-lowest border border-outline-variant rounded w-full max-w-md shadow-ambient-diffused overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-outline-variant flex items-center justify-between shrink-0">
              <h3 className="text-headline-sm text-on-surface">
                {selectedUser ? 'Edit User Details' : 'Create New User'}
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
                  Full Name <span className="text-error">*</span>
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="block w-full px-3 py-2 bg-surface-container-low border border-outline-variant rounded text-on-surface focus:outline-none focus:ring-1 focus:ring-primary text-body-sm"
                  placeholder="John Doe"
                  required
                />
              </div>

              <div>
                <label className="block text-body-sm font-semibold text-on-surface-variant mb-1">
                  Email Address <span className="text-error">*</span>
                </label>
                <input
                  type="email"
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  className="block w-full px-3 py-2 bg-surface-container-low border border-outline-variant rounded text-on-surface focus:outline-none focus:ring-1 focus:ring-primary text-body-sm"
                  placeholder="john@example.com"
                  required
                />
              </div>

              <div>
                <label className="block text-body-sm font-semibold text-on-surface-variant mb-1">
                  Password {selectedUser ? '(Leave blank to keep current)' : <span className="text-error">*</span>}
                </label>
                <input
                  type="password"
                  value={formPassword}
                  onChange={(e) => setFormPassword(e.target.value)}
                  className="block w-full px-3 py-2 bg-surface-container-low border border-outline-variant rounded text-on-surface focus:outline-none focus:ring-1 focus:ring-primary text-body-sm"
                  placeholder="••••••••"
                  required={!selectedUser}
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

              <div>
                <label className="block text-body-sm font-semibold text-on-surface-variant mb-1">
                  Assign Role
                </label>
                <select
                  value={formRole || ''}
                  onChange={(e) => setFormRole(e.target.value ? Number(e.target.value) : null)}
                  className="block w-full px-3 py-2 bg-surface-container-low border border-outline-variant rounded text-on-surface focus:outline-none focus:ring-1 focus:ring-primary text-body-sm"
                >
                  <option value="">No Role Assigned</option>
                  {roles?.map((role: any) => (
                    <option key={role.id} value={role.id}>
                      {role.name}
                    </option>
                  ))}
                </select>
              </div>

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
                  Save User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
