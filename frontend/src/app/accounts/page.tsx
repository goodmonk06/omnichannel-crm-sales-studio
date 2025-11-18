'use client';

import { trpc } from '@/lib/trpc';
import { useState } from 'react';

export default function AccountsPage() {
  const { data: accounts, isLoading, refetch } = trpc.account.list.useQuery({});
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    type: 'CORPORATE' as const,
    industry: '',
    email: '',
    phone: '',
    website: '',
  });

  const createAccount = trpc.account.create.useMutation({
    onSuccess: () => {
      refetch();
      setIsCreating(false);
      setFormData({
        name: '',
        type: 'CORPORATE',
        industry: '',
        email: '',
        phone: '',
        website: '',
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createAccount.mutate(formData);
  };

  if (isLoading) {
    return <div className="p-8">Loading accounts...</div>;
  }

  return (
    <div className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold">Accounts</h1>
        <button
          onClick={() => setIsCreating(true)}
          className="btn btn-primary"
        >
          + New Account
        </button>
      </div>

      {isCreating && (
        <div className="mb-6 card">
          <h3 className="text-lg font-semibold mb-4">Create New Account</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Account Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input"
                  placeholder="Company Name"
                />
              </div>
              <div>
                <label className="label">Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                  className="input"
                >
                  <option value="CORPORATE">Corporate</option>
                  <option value="INDIVIDUAL">Individual</option>
                </select>
              </div>
              <div>
                <label className="label">Industry</label>
                <input
                  type="text"
                  value={formData.industry}
                  onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                  className="input"
                  placeholder="e.g., dental, retail, tech"
                />
              </div>
              <div>
                <label className="label">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="input"
                  placeholder="contact@company.com"
                />
              </div>
              <div>
                <label className="label">Phone</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="input"
                  placeholder="+1 (555) 123-4567"
                />
              </div>
              <div>
                <label className="label">Website</label>
                <input
                  type="url"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  className="input"
                  placeholder="https://company.com"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button type="submit" className="btn btn-primary">
                Create Account
              </button>
              <button
                type="button"
                onClick={() => setIsCreating(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {accounts?.map((account) => (
          <div key={account.id} className="card hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-semibold text-lg">{account.name}</h3>
                <span className="text-xs bg-gray-200 px-2 py-1 rounded">
                  {account.type}
                </span>
              </div>
            </div>

            {account.industry && (
              <div className="text-sm text-gray-600 mb-2">
                <span className="font-medium">Industry:</span> {account.industry}
              </div>
            )}

            {account.email && (
              <div className="text-sm text-gray-600 mb-1">
                📧 {account.email}
              </div>
            )}

            {account.phone && (
              <div className="text-sm text-gray-600 mb-1">
                📱 {account.phone}
              </div>
            )}

            {account.website && (
              <div className="text-sm text-gray-600 mb-3">
                🌐 <a href={account.website} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">
                  {account.website}
                </a>
              </div>
            )}

            <div className="border-t pt-3 mt-3 flex gap-4 text-sm text-gray-600">
              <div>
                <span className="font-medium">{account.contacts?.length || 0}</span> contacts
              </div>
              <div>
                <span className="font-medium">{account.deals?.length || 0}</span> deals
              </div>
            </div>
          </div>
        ))}
      </div>

      {accounts?.length === 0 && !isCreating && (
        <div className="text-center py-12 text-gray-500">
          No accounts yet. Click "New Account" to create one.
        </div>
      )}
    </div>
  );
}
