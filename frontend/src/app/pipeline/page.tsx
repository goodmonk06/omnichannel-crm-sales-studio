'use client';

import { trpc } from '@/lib/trpc';
import { useState } from 'react';

const STATUSES = [
  { key: 'LEAD', label: 'Lead', color: 'bg-gray-100' },
  { key: 'QUALIFIED', label: 'Qualified', color: 'bg-blue-100' },
  { key: 'PROPOSAL', label: 'Proposal', color: 'bg-yellow-100' },
  { key: 'NEGOTIATION', label: 'Negotiation', color: 'bg-orange-100' },
  { key: 'WON', label: 'Won', color: 'bg-green-100' },
  { key: 'LOST', label: 'Lost', color: 'bg-red-100' },
] as const;

export default function PipelinePage() {
  const { data: dealsByStatus, isLoading, refetch } = trpc.deal.getByStatus.useQuery();
  const updateDeal = trpc.deal.update.useMutation({
    onSuccess: () => refetch(),
  });

  const [isCreating, setIsCreating] = useState(false);
  const [newDeal, setNewDeal] = useState({
    name: '',
    amount: '',
    status: 'LEAD' as const,
  });

  const createDeal = trpc.deal.create.useMutation({
    onSuccess: () => {
      refetch();
      setIsCreating(false);
      setNewDeal({ name: '', amount: '', status: 'LEAD' });
    },
  });

  const handleCreateDeal = () => {
    if (!newDeal.name) return;
    createDeal.mutate({
      name: newDeal.name,
      amount: newDeal.amount ? parseFloat(newDeal.amount) : undefined,
      status: newDeal.status,
    });
  };

  const handleStatusChange = (dealId: string, newStatus: string) => {
    updateDeal.mutate({
      id: dealId,
      status: newStatus as any,
    });
  };

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="animate-pulse">Loading pipeline...</div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold">Sales Pipeline</h1>
        <button
          onClick={() => setIsCreating(true)}
          className="btn btn-primary"
        >
          + New Deal
        </button>
      </div>

      {isCreating && (
        <div className="mb-6 card">
          <h3 className="text-lg font-semibold mb-4">Create New Deal</h3>
          <div className="space-y-4">
            <div>
              <label className="label">Deal Name</label>
              <input
                type="text"
                value={newDeal.name}
                onChange={(e) => setNewDeal({ ...newDeal, name: e.target.value })}
                className="input"
                placeholder="Enter deal name"
              />
            </div>
            <div>
              <label className="label">Amount (optional)</label>
              <input
                type="number"
                value={newDeal.amount}
                onChange={(e) => setNewDeal({ ...newDeal, amount: e.target.value })}
                className="input"
                placeholder="0.00"
              />
            </div>
            <div>
              <label className="label">Status</label>
              <select
                value={newDeal.status}
                onChange={(e) => setNewDeal({ ...newDeal, status: e.target.value as any })}
                className="input"
              >
                {STATUSES.map(status => (
                  <option key={status.key} value={status.key}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <button onClick={handleCreateDeal} className="btn btn-primary">
                Create Deal
              </button>
              <button
                onClick={() => setIsCreating(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {STATUSES.map((status) => {
          const deals = dealsByStatus?.[status.key] || [];
          const totalValue = deals.reduce((sum, deal) => {
            return sum + (deal.amount ? parseFloat(deal.amount.toString()) : 0);
          }, 0);

          return (
            <div key={status.key} className={`rounded-lg p-4 ${status.color}`}>
              <div className="mb-3">
                <h3 className="font-semibold text-sm uppercase tracking-wide">
                  {status.label}
                </h3>
                <div className="text-xs text-gray-600 mt-1">
                  {deals.length} deals · ${totalValue.toLocaleString()}
                </div>
              </div>

              <div className="space-y-2">
                {deals.map((deal) => (
                  <div
                    key={deal.id}
                    className="bg-white rounded-lg p-3 shadow-sm border border-gray-200"
                  >
                    <div className="font-medium text-sm mb-1">{deal.name}</div>
                    {deal.amount && (
                      <div className="text-sm text-gray-600">
                        ${parseFloat(deal.amount.toString()).toLocaleString()}
                      </div>
                    )}
                    {deal.contact && (
                      <div className="text-xs text-gray-500 mt-1">
                        {deal.contact.firstName} {deal.contact.lastName}
                      </div>
                    )}
                    {deal.account && (
                      <div className="text-xs text-gray-500">
                        {deal.account.name}
                      </div>
                    )}

                    <select
                      value={status.key}
                      onChange={(e) => handleStatusChange(deal.id, e.target.value)}
                      className="mt-2 text-xs w-full p-1 border border-gray-300 rounded"
                    >
                      {STATUSES.map(s => (
                        <option key={s.key} value={s.key}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
