import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api/',
    prepareHeaders: (headers) => {
      const token = localStorage.getItem('token');
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['User', 'Role', 'Permission'],
  endpoints: (builder) => ({
    // Auth Endpoints
    login: builder.mutation({
      query: (credentials) => ({
        url: 'token/',
        method: 'POST',
        body: credentials,
      }),
    }),
    
    // User Endpoints
    getUsers: builder.query({
      query: () => 'users/',
      providesTags: ['User'],
    }),
    createUser: builder.mutation({
      query: (userData) => ({
        url: 'users/',
        method: 'POST',
        body: userData,
      }),
      invalidatesTags: ['User'],
    }),
    updateUser: builder.mutation({
      query: ({ id, ...patch }) => ({
        url: `users/${id}/`,
        method: 'PATCH',
        body: patch,
      }),
      invalidatesTags: ['User'],
    }),
    deleteUser: builder.mutation({
      query: (id) => ({
        url: `users/${id}/`,
        method: 'DELETE',
      }),
      invalidatesTags: ['User'],
    }),


    // Role Endpoints
    getRoles: builder.query({
      query: () => 'roles/',
      providesTags: ['Role'],
    }),
    createRole: builder.mutation({
      query: (roleData) => ({
        url: 'roles/',
        method: 'POST',
        body: roleData,
      }),
      invalidatesTags: ['Role'],
    }),
    updateRole: builder.mutation({
      query: ({ id, ...patch }) => ({
        url: `roles/${id}/`,
        method: 'PATCH',
        body: patch,
      }),
      invalidatesTags: ['Role'],
    }),
    deleteRole: builder.mutation({
      query: (id) => ({
        url: `roles/${id}/`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Role'],
    }),
    assignRolePermissions: builder.mutation({
      query: ({ roleId, permission_ids }) => ({
        url: `roles/${roleId}/permissions/`,
        method: 'POST',
        body: { permission_ids },
      }),
      invalidatesTags: ['Role'],
    }),

    // Permission Endpoints
    getPermissions: builder.query({
      query: () => 'permissions/',
      providesTags: ['Permission'],
    }),
    createPermission: builder.mutation({
      query: (permissionData) => ({
        url: 'permissions/',
        method: 'POST',
        body: permissionData,
      }),
      invalidatesTags: ['Permission'],
    }),
    updatePermission: builder.mutation({
      query: ({ id, ...patch }) => ({
        url: `permissions/${id}/`,
        method: 'PATCH',
        body: patch,
      }),
      invalidatesTags: ['Permission'],
    }),
    deletePermission: builder.mutation({
      query: (id) => ({
        url: `permissions/${id}/`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Permission'],
    }),
  }),
});

export const {
  useLoginMutation,
  useGetUsersQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,

  useGetRolesQuery,
  useCreateRoleMutation,
  useUpdateRoleMutation,
  useDeleteRoleMutation,
  useAssignRolePermissionsMutation,
  useGetPermissionsQuery,
  useCreatePermissionMutation,
  useUpdatePermissionMutation,
  useDeletePermissionMutation,
} = apiSlice;
