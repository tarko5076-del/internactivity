import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLoginMutation } from '../store/apiSlice';
import { Shield, Lock, Mail, AlertCircle, Loader } from 'lucide-react';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const [login, { isLoading }] = useLoginMutation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email || !password) {
      setErrorMsg('Please fill in all fields.');
      return;
    }

    try {
      // 1. Authenticate and get JWT token
      const result = await login({ email, password }).unwrap();
      const accessToken = result.access;
      localStorage.setItem('token', accessToken);
      localStorage.setItem('user_email', email);

      const userResponse = await fetch('/api/users/me/', {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (!userResponse.ok) {
        throw new Error('Failed to load your profile. Please try signing in again.');
      }

      const currentUser = await userResponse.json();
      localStorage.setItem('user_name', currentUser.name);
      localStorage.setItem('is_superuser', currentUser.is_superuser ? 'true' : 'false');

      const roleName = currentUser.role ? currentUser.role.name : '';
      localStorage.setItem('user_roles', JSON.stringify(roleName ? [roleName] : []));

      const permissionsSet = new Set<string>();
      if (currentUser.is_superuser) {
        localStorage.setItem('permissions', JSON.stringify([]));
      } else if (currentUser.role && currentUser.role.status === 'active') {
        currentUser.role.permissions.forEach((perm: { module: string; action: string }) => {
          permissionsSet.add(`${perm.module}:${perm.action}`);
        });
        localStorage.setItem('permissions', JSON.stringify(Array.from(permissionsSet)));
      } else {
        localStorage.setItem('permissions', JSON.stringify([]));
      }

      navigate('/');
    } catch (err: any) {
      console.error(err);
      localStorage.removeItem('token');

      const detail = err?.data?.detail;
      let message = 'Invalid email or password. Please try again.';

      if (typeof detail === 'string') {
        if (detail.toLowerCase().includes('inactive')) {
          message = detail;
        } else if (detail.toLowerCase().includes('no active account')) {
          message = 'Invalid email or password, or this account is inactive.';
        } else {
          message = detail;
        }
      } else if (err?.message) {
        message = err.message;
      }

      setErrorMsg(message);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="bg-primary-container p-3 rounded border border-outline-variant/20 inline-block mb-6 shadow-ambient-diffused">
          <Shield className="h-10 w-10 text-on-primary" />
        </div>
        <h2 className="text-headline-md text-on-surface tracking-tight">
          SecureGate RBAC
        </h2>
        <p className="mt-2 text-body-sm text-on-surface-variant">
          Enter credentials to access your control panel
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-surface-container-lowest border border-outline-variant/50 shadow-ambient-diffused py-8 px-4 rounded sm:px-10">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {errorMsg && (
              <div className="bg-error-container border border-error/20 rounded p-4 flex items-start space-x-3">
                <AlertCircle className="h-5 w-5 text-on-error-container shrink-0" />
                <span className="text-body-sm text-on-error-container">{errorMsg}</span>
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-body-sm font-medium text-on-surface-variant">
                Email address
              </label>
              <div className="mt-1 relative rounded shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-outline" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 bg-surface-container-low border border-outline-variant rounded text-on-surface placeholder-outline focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent text-body-sm transition-all duration-200"
                  placeholder="admin@rbac.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-body-sm font-medium text-on-surface-variant">
                Password
              </label>
              <div className="mt-1 relative rounded shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-outline" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 bg-surface-container-low border border-outline-variant rounded text-on-surface placeholder-outline focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent text-body-sm transition-all duration-200"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center items-center py-2.5 px-4 border border-transparent rounded text-body-sm font-semibold text-on-primary bg-primary-container hover:opacity-90 focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-ambient-diffused"
              >
                {isLoading ? (
                  <>
                    <Loader className="animate-spin h-5 w-5 mr-2" />
                    Signing in...
                  </>
                ) : (
                  'Sign In'
                )}
              </button>
            </div>
          </form>

          {/* Test Accounts Help Box */}
          
        </div>
      </div>
    </div>
  );
};
