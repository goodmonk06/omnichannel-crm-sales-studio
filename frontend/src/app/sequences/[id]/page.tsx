'use client';

import { trpc } from '@/lib/trpc';
import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

export default function SequenceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const sequenceId = params.id as string;

  const { data: sequence, isLoading, refetch } = trpc.sequence.get.useQuery({ id: sequenceId });
  const { data: contacts } = trpc.contact.list.useQuery({});
  const [isAddingStep, setIsAddingStep] = useState(false);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [selectedContactId, setSelectedContactId] = useState('');

  const [stepFormData, setStepFormData] = useState({
    type: 'EMAIL' as const,
    subject: '',
    bodyTemplate: '',
    delayDays: 0,
    delayHours: 0,
  });

  const addStep = trpc.sequence.addStep.useMutation({
    onSuccess: () => {
      refetch();
      setIsAddingStep(false);
      setStepFormData({
        type: 'EMAIL',
        subject: '',
        bodyTemplate: '',
        delayDays: 0,
        delayHours: 0,
      });
    },
  });

  const enrollContact = trpc.sequence.enrollContact.useMutation({
    onSuccess: () => {
      refetch();
      setIsEnrolling(false);
      setSelectedContactId('');
    },
  });

  const handleAddStep = (e: React.FormEvent) => {
    e.preventDefault();
    addStep.mutate({
      sequenceId,
      ...stepFormData,
    });
  };

  const handleEnroll = () => {
    if (!selectedContactId) return;
    enrollContact.mutate({
      sequenceId,
      contactId: selectedContactId,
    });
  };

  if (isLoading) {
    return <div className="p-8">Loading sequence...</div>;
  }

  if (!sequence) {
    return (
      <div className="p-8">
        <div className="text-center py-12">
          <div className="text-6xl mb-4">❌</div>
          <div className="text-lg text-gray-600">Sequence not found</div>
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
        ← Back to Sequences
      </button>

      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">{sequence.name}</h1>
        {sequence.description && (
          <p className="text-gray-600">{sequence.description}</p>
        )}
        {sequence.industry && (
          <span className="inline-block mt-2 text-xs bg-primary-100 text-primary-700 px-2 py-1 rounded">
            {sequence.industry}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Steps Section */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Sequence Steps</h2>
            <button
              onClick={() => setIsAddingStep(true)}
              className="btn btn-primary"
            >
              + Add Step
            </button>
          </div>

          {isAddingStep && (
            <div className="mb-6 card bg-gray-50">
              <h3 className="font-semibold mb-4">Add New Step</h3>
              <form onSubmit={handleAddStep} className="space-y-4">
                <div>
                  <label className="label">Step Type</label>
                  <select
                    value={stepFormData.type}
                    onChange={(e) => setStepFormData({ ...stepFormData, type: e.target.value as any })}
                    className="input"
                  >
                    <option value="EMAIL">Email</option>
                    <option value="SMS">SMS</option>
                    <option value="DM">Direct Message</option>
                    <option value="TASK">Manual Task</option>
                  </select>
                </div>

                {(stepFormData.type === 'EMAIL' || stepFormData.type === 'DM') && (
                  <div>
                    <label className="label">Subject</label>
                    <input
                      type="text"
                      value={stepFormData.subject}
                      onChange={(e) => setStepFormData({ ...stepFormData, subject: e.target.value })}
                      className="input"
                      placeholder="Email subject line"
                    />
                  </div>
                )}

                <div>
                  <label className="label">Message Template</label>
                  <textarea
                    required
                    value={stepFormData.bodyTemplate}
                    onChange={(e) => setStepFormData({ ...stepFormData, bodyTemplate: e.target.value })}
                    className="input"
                    rows={6}
                    placeholder="Hi {{firstName}},&#10;&#10;I noticed {{company}} is in the {{industry}} industry...&#10;&#10;Use variables: {{firstName}}, {{lastName}}, {{company}}, {{industry}}, {{title}}"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Available variables: firstName, lastName, company, industry, title, email
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Delay (Days)</label>
                    <input
                      type="number"
                      min="0"
                      value={stepFormData.delayDays}
                      onChange={(e) => setStepFormData({ ...stepFormData, delayDays: parseInt(e.target.value) })}
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="label">Delay (Hours)</label>
                    <input
                      type="number"
                      min="0"
                      max="23"
                      value={stepFormData.delayHours}
                      onChange={(e) => setStepFormData({ ...stepFormData, delayHours: parseInt(e.target.value) })}
                      className="input"
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  <button type="submit" className="btn btn-primary">
                    Add Step
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAddingStep(false)}
                    className="btn btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="space-y-3">
            {sequence.steps?.map((step, index) => (
              <div key={step.id} className="card bg-white">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center font-semibold">
                    {step.stepNumber}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs bg-gray-200 px-2 py-1 rounded font-medium">
                        {step.type}
                      </span>
                      {(step.delayDays > 0 || step.delayHours > 0) && (
                        <span className="text-xs text-gray-500">
                          Delay: {step.delayDays}d {step.delayHours}h
                        </span>
                      )}
                    </div>
                    {step.subject && (
                      <div className="font-medium mb-1">{step.subject}</div>
                    )}
                    <div className="text-sm text-gray-600 whitespace-pre-wrap">
                      {step.bodyTemplate}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {sequence.steps?.length === 0 && !isAddingStep && (
            <div className="text-center py-12 bg-gray-50 rounded-lg">
              <div className="text-4xl mb-2">📝</div>
              <p className="text-gray-600">No steps yet. Add your first step to get started.</p>
            </div>
          )}
        </div>

        {/* Enrollments Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Enrollments</h2>
            <button
              onClick={() => setIsEnrolling(true)}
              className="btn btn-primary text-sm"
            >
              + Enroll
            </button>
          </div>

          {isEnrolling && (
            <div className="mb-4 card bg-gray-50">
              <h3 className="font-semibold mb-3 text-sm">Enroll Contact</h3>
              <select
                value={selectedContactId}
                onChange={(e) => setSelectedContactId(e.target.value)}
                className="input mb-3"
              >
                <option value="">Select a contact</option>
                {contacts?.map(contact => (
                  <option key={contact.id} value={contact.id}>
                    {contact.firstName} {contact.lastName} ({contact.email})
                  </option>
                ))}
              </select>
              <div className="flex gap-2">
                <button
                  onClick={handleEnroll}
                  disabled={!selectedContactId}
                  className="btn btn-primary text-sm"
                >
                  Enroll
                </button>
                <button
                  onClick={() => setIsEnrolling(false)}
                  className="btn btn-secondary text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <div className="space-y-2">
            {sequence.enrollments?.map((enrollment) => (
              <div key={enrollment.id} className="card bg-white text-sm">
                <div className="font-medium">
                  {enrollment.contact.firstName} {enrollment.contact.lastName}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {enrollment.contact.email}
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <span className={`text-xs px-2 py-1 rounded ${
                    enrollment.status === 'ACTIVE'
                      ? 'bg-green-100 text-green-700'
                      : enrollment.status === 'COMPLETED'
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-gray-100 text-gray-700'
                  }`}>
                    {enrollment.status}
                  </span>
                  <span className="text-xs text-gray-500">
                    Step {enrollment.currentStepNumber}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {sequence.enrollments?.length === 0 && !isEnrolling && (
            <div className="text-center py-8 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">No enrollments yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
