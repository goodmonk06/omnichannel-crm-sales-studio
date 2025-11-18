'use client';

import { trpc } from '@/lib/trpc';
import { useState } from 'react';
import Link from 'next/link';

export default function SequencesPage() {
  const { data: sequences, isLoading, refetch } = trpc.sequence.list.useQuery({});
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    industry: '',
  });

  const createSequence = trpc.sequence.create.useMutation({
    onSuccess: () => {
      refetch();
      setIsCreating(false);
      setFormData({ name: '', description: '', industry: '' });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createSequence.mutate(formData);
  };

  const toggleActive = trpc.sequence.update.useMutation({
    onSuccess: () => refetch(),
  });

  if (isLoading) {
    return <div className="p-8">Loading sequences...</div>;
  }

  return (
    <div className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Sequences</h1>
          <p className="text-gray-600 mt-1">
            Create automated email and message sequences for outreach
          </p>
        </div>
        <button
          onClick={() => setIsCreating(true)}
          className="btn btn-primary"
        >
          + New Sequence
        </button>
      </div>

      {isCreating && (
        <div className="mb-6 card">
          <h3 className="text-lg font-semibold mb-4">Create New Sequence</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Sequence Name *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="input"
                placeholder="e.g., Dental Practice Outreach"
              />
            </div>
            <div>
              <label className="label">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="input"
                rows={3}
                placeholder="Describe the purpose of this sequence..."
              />
            </div>
            <div>
              <label className="label">Target Industry</label>
              <input
                type="text"
                value={formData.industry}
                onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                className="input"
                placeholder="e.g., dental, retail, tech"
              />
            </div>
            <div className="flex gap-2">
              <button type="submit" className="btn btn-primary">
                Create Sequence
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
        {sequences?.map((sequence) => (
          <div key={sequence.id} className="card hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <h3 className="font-semibold text-lg mb-1">{sequence.name}</h3>
                {sequence.industry && (
                  <span className="text-xs bg-primary-100 text-primary-700 px-2 py-1 rounded">
                    {sequence.industry}
                  </span>
                )}
              </div>
              <button
                onClick={() =>
                  toggleActive.mutate({
                    id: sequence.id,
                    isActive: !sequence.isActive,
                  })
                }
                className={`px-3 py-1 rounded text-xs font-medium ${
                  sequence.isActive
                    ? 'bg-green-100 text-green-700'
                    : 'bg-gray-100 text-gray-700'
                }`}
              >
                {sequence.isActive ? 'Active' : 'Inactive'}
              </button>
            </div>

            {sequence.description && (
              <p className="text-sm text-gray-600 mb-4">{sequence.description}</p>
            )}

            <div className="border-t pt-3 mt-3 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Steps:</span>
                <span className="font-medium">{sequence.steps?.length || 0}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Enrollments:</span>
                <span className="font-medium">{sequence.enrollments?.length || 0}</span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t">
              <Link
                href={`/sequences/${sequence.id}`}
                className="text-sm text-primary-600 hover:underline"
              >
                Edit Sequence →
              </Link>
            </div>
          </div>
        ))}
      </div>

      {sequences?.length === 0 && !isCreating && (
        <div className="text-center py-12 text-gray-500">
          <div className="text-6xl mb-4">🔄</div>
          <div className="text-lg mb-2">No sequences yet</div>
          <p className="text-sm mb-4">
            Create your first automated outreach sequence to get started
          </p>
          <button
            onClick={() => setIsCreating(true)}
            className="btn btn-primary"
          >
            Create Your First Sequence
          </button>
        </div>
      )}
    </div>
  );
}
