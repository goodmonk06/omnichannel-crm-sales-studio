'use client';

import { trpc } from '@/lib/trpc';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { format } from 'date-fns';

export default function ContactDetailPage() {
  const params = useParams();
  const router = useRouter();
  const contactId = params.id as string;

  const { data: contact, isLoading, refetch } = trpc.contact.get.useQuery({ id: contactId });
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    title: '',
    linkedinUrl: '',
    twitterHandle: '',
    tags: '',
  });

  const updateContact = trpc.contact.update.useMutation({
    onSuccess: () => {
      refetch();
      setIsEditing(false);
    },
  });

  const deleteContact = trpc.contact.delete.useMutation({
    onSuccess: () => {
      router.push('/contacts');
    },
  });

  const handleEdit = () => {
    if (contact) {
      setFormData({
        firstName: contact.firstName,
        lastName: contact.lastName,
        email: contact.email,
        phone: contact.phone || '',
        title: contact.title || '',
        linkedinUrl: contact.linkedinUrl || '',
        twitterHandle: contact.twitterHandle || '',
        tags: contact.tags?.join(', ') || '',
      });
      setIsEditing(true);
    }
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    const tags = formData.tags
      ? formData.tags.split(',').map(t => t.trim()).filter(Boolean)
      : undefined;

    updateContact.mutate({
      id: contactId,
      ...formData,
      tags,
    });
  };

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this contact?')) {
      deleteContact.mutate({ id: contactId });
    }
  };

  if (isLoading) {
    return <div className="p-8">Loading contact...</div>;
  }

  if (!contact) {
    return (
      <div className="p-8">
        <div className="text-center py-12">
          <div className="text-6xl mb-4">❌</div>
          <div className="text-lg text-gray-600">Contact not found</div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <button
        onClick={() => router.back()}
        className="mb-4 text-primary-600 hover:underline"
      >
        ← Back to Contacts
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Info */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold mb-2">
                  {contact.firstName} {contact.lastName}
                </h1>
                {contact.title && (
                  <p className="text-lg text-gray-600">{contact.title}</p>
                )}
                {contact.account && (
                  <p className="text-gray-600 mt-1">🏢 {contact.account.name}</p>
                )}
              </div>
              <div className="flex gap-2">
                {!isEditing ? (
                  <>
                    <button onClick={handleEdit} className="btn btn-primary">
                      Edit
                    </button>
                    <button onClick={handleDelete} className="btn btn-secondary">
                      Delete
                    </button>
                  </>
                ) : (
                  <button onClick={() => setIsEditing(false)} className="btn btn-secondary">
                    Cancel
                  </button>
                )}
              </div>
            </div>

            {isEditing ? (
              <form onSubmit={handleUpdate} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">First Name</label>
                    <input
                      type="text"
                      value={formData.firstName}
                      onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                      className="input"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Last Name</label>
                    <input
                      type="text"
                      value={formData.lastName}
                      onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                      className="input"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Email</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="input"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Phone</label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="label">Title</label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="label">LinkedIn URL</label>
                    <input
                      type="url"
                      value={formData.linkedinUrl}
                      onChange={(e) => setFormData({ ...formData, linkedinUrl: e.target.value })}
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="label">Twitter Handle</label>
                    <input
                      type="text"
                      value={formData.twitterHandle}
                      onChange={(e) => setFormData({ ...formData, twitterHandle: e.target.value })}
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="label">Tags (comma-separated)</label>
                    <input
                      type="text"
                      value={formData.tags}
                      onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                      className="input"
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary">
                  Update Contact
                </button>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="border-t pt-4">
                  <h3 className="font-semibold mb-3">Contact Information</h3>
                  <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <dt className="text-sm text-gray-600">Email</dt>
                      <dd className="font-medium">
                        <a href={`mailto:${contact.email}`} className="text-primary-600 hover:underline">
                          {contact.email}
                        </a>
                      </dd>
                    </div>
                    {contact.phone && (
                      <div>
                        <dt className="text-sm text-gray-600">Phone</dt>
                        <dd className="font-medium">
                          <a href={`tel:${contact.phone}`} className="text-primary-600 hover:underline">
                            {contact.phone}
                          </a>
                        </dd>
                      </div>
                    )}
                    {contact.linkedinUrl && (
                      <div>
                        <dt className="text-sm text-gray-600">LinkedIn</dt>
                        <dd className="font-medium">
                          <a
                            href={contact.linkedinUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary-600 hover:underline"
                          >
                            View Profile
                          </a>
                        </dd>
                      </div>
                    )}
                    {contact.twitterHandle && (
                      <div>
                        <dt className="text-sm text-gray-600">Twitter</dt>
                        <dd className="font-medium">
                          <a
                            href={`https://twitter.com/${contact.twitterHandle.replace('@', '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary-600 hover:underline"
                          >
                            @{contact.twitterHandle.replace('@', '')}
                          </a>
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>

                {contact.tags && contact.tags.length > 0 && (
                  <div className="border-t pt-4">
                    <h3 className="font-semibold mb-3">Tags</h3>
                    <div className="flex flex-wrap gap-2">
                      {contact.tags.map((tag, idx) => (
                        <span
                          key={idx}
                          className="bg-primary-100 text-primary-700 px-3 py-1 rounded-full text-sm"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Activities */}
          {contact.activities && contact.activities.length > 0 && (
            <div className="card mt-6">
              <h2 className="text-xl font-semibold mb-4">Recent Activities</h2>
              <div className="space-y-3">
                {contact.activities.slice(0, 5).map((activity) => (
                  <div key={activity.id} className="border-l-4 border-primary-500 pl-4 py-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="font-medium">{activity.subject}</div>
                        <div className="text-sm text-gray-600 mt-1">{activity.type}</div>
                      </div>
                      <div className="text-sm text-gray-500">
                        {format(new Date(activity.createdAt), 'MMM d, yyyy')}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Deals */}
          <div className="card">
            <h3 className="font-semibold mb-3">Deals</h3>
            {contact.deals && contact.deals.length > 0 ? (
              <div className="space-y-2">
                {contact.deals.map((deal) => (
                  <div key={deal.id} className="p-3 bg-gray-50 rounded">
                    <div className="font-medium">{deal.name}</div>
                    {deal.amount && (
                      <div className="text-sm text-gray-600">
                        ${parseFloat(deal.amount.toString()).toLocaleString()}
                      </div>
                    )}
                    <div className="text-xs text-gray-500 mt-1">{deal.status}</div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">No deals yet</p>
            )}
          </div>

          {/* Sequences */}
          <div className="card">
            <h3 className="font-semibold mb-3">Sequence Enrollments</h3>
            {contact.sequenceEnrollments && contact.sequenceEnrollments.length > 0 ? (
              <div className="space-y-2">
                {contact.sequenceEnrollments.map((enrollment) => (
                  <div key={enrollment.id} className="p-3 bg-gray-50 rounded">
                    <div className="font-medium">{enrollment.sequence.name}</div>
                    <div className="text-xs text-gray-500 mt-1">
                      Step {enrollment.currentStepNumber} • {enrollment.status}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">No sequence enrollments</p>
            )}
          </div>

          {/* Metadata */}
          <div className="card">
            <h3 className="font-semibold mb-3">Metadata</h3>
            <dl className="space-y-2 text-sm">
              <div>
                <dt className="text-gray-600">Created</dt>
                <dd className="font-medium">
                  {format(new Date(contact.createdAt), 'MMM d, yyyy HH:mm')}
                </dd>
              </div>
              <div>
                <dt className="text-gray-600">Last Updated</dt>
                <dd className="font-medium">
                  {format(new Date(contact.updatedAt), 'MMM d, yyyy HH:mm')}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
