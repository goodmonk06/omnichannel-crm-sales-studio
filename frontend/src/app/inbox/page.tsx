'use client';

import { trpc } from '@/lib/trpc';
import { useState } from 'react';
import { format } from 'date-fns';

const ACTIVITY_TYPES = ['EMAIL', 'DM', 'SMS', 'CALL', 'MEETING', 'NOTE'] as const;

export default function InboxPage() {
  const [selectedType, setSelectedType] = useState<string>('');
  const { data: activities, isLoading, refetch } = trpc.activity.list.useQuery({
    type: selectedType as any || undefined,
    take: 100,
  });

  const typeColors: Record<string, string> = {
    EMAIL: 'bg-blue-100 text-blue-700',
    DM: 'bg-purple-100 text-purple-700',
    SMS: 'bg-green-100 text-green-700',
    CALL: 'bg-orange-100 text-orange-700',
    MEETING: 'bg-pink-100 text-pink-700',
    NOTE: 'bg-gray-100 text-gray-700',
  };

  const typeIcons: Record<string, string> = {
    EMAIL: '📧',
    DM: '💬',
    SMS: '📱',
    CALL: '📞',
    MEETING: '🤝',
    NOTE: '📝',
  };

  if (isLoading) {
    return <div className="p-8">Loading activities...</div>;
  }

  const getActivityStats = () => {
    const stats: Record<string, number> = {};
    ACTIVITY_TYPES.forEach(type => {
      stats[type] = activities?.filter(a => a.type === type).length || 0;
    });
    return stats;
  };

  const stats = getActivityStats();

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Inbox</h1>
        <p className="text-gray-600">
          View all sent emails, messages, and activity logs
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        <button
          onClick={() => setSelectedType('')}
          className={`card text-center transition-all ${
            selectedType === '' ? 'ring-2 ring-primary-500' : ''
          }`}
        >
          <div className="text-2xl mb-1">📊</div>
          <div className="text-2xl font-bold">{activities?.length || 0}</div>
          <div className="text-xs text-gray-600">All Activities</div>
        </button>

        {ACTIVITY_TYPES.map(type => (
          <button
            key={type}
            onClick={() => setSelectedType(type)}
            className={`card text-center transition-all ${
              selectedType === type ? 'ring-2 ring-primary-500' : ''
            }`}
          >
            <div className="text-2xl mb-1">{typeIcons[type]}</div>
            <div className="text-2xl font-bold">{stats[type]}</div>
            <div className="text-xs text-gray-600">{type}</div>
          </button>
        ))}
      </div>

      {/* Activity List */}
      <div className="bg-white rounded-lg shadow-sm">
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="font-semibold">
            {selectedType ? `${selectedType} Activities` : 'All Activities'}
          </h2>
        </div>

        <div className="divide-y divide-gray-200">
          {activities?.map((activity) => (
            <div key={activity.id} className="px-6 py-4 hover:bg-gray-50">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <span className={`inline-flex items-center px-3 py-1 rounded text-xs font-medium ${typeColors[activity.type]}`}>
                    {typeIcons[activity.type]} {activity.type}
                  </span>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-medium text-gray-900">{activity.subject}</h3>
                    <time className="text-sm text-gray-500 flex-shrink-0 ml-4">
                      {format(new Date(activity.createdAt), 'MMM d, yyyy HH:mm')}
                    </time>
                  </div>

                  {activity.body && (
                    <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                      {activity.body}
                    </p>
                  )}

                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    {activity.contact && (
                      <div>
                        👤 {activity.contact.firstName} {activity.contact.lastName}
                        <span className="ml-1">({activity.contact.email})</span>
                      </div>
                    )}
                    {activity.account && (
                      <div>🏢 {activity.account.name}</div>
                    )}
                    {activity.deal && (
                      <div>💼 {activity.deal.name}</div>
                    )}
                  </div>

                  {/* Email tracking info */}
                  {activity.type === 'EMAIL' && (
                    <div className="flex items-center gap-3 mt-2 text-xs">
                      {activity.sentAt && (
                        <span className="text-green-600">✓ Sent</span>
                      )}
                      {activity.openedAt && (
                        <span className="text-blue-600">👁 Opened</span>
                      )}
                      {activity.clickedAt && (
                        <span className="text-purple-600">🖱 Clicked</span>
                      )}
                      {activity.repliedAt && (
                        <span className="text-orange-600">↩️ Replied</span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {activities?.length === 0 && (
          <div className="px-6 py-12 text-center text-gray-500">
            <div className="text-6xl mb-4">📬</div>
            <div className="text-lg mb-2">No activities yet</div>
            <p className="text-sm">
              {selectedType
                ? `No ${selectedType} activities found`
                : 'Start creating sequences and contacts to see activities here'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
