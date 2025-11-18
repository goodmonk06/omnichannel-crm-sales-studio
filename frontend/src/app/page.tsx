import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-4">Omnichannel CRM & Sales Studio</h1>
        <p className="text-xl text-gray-600 mb-8">
          Manage your sales pipeline, contacts, and automated outreach sequences all in one place.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link href="/pipeline" className="card hover:shadow-md transition-shadow">
            <h2 className="text-2xl font-semibold mb-2">📊 Pipeline</h2>
            <p className="text-gray-600">
              Visualize and manage your deals in a Kanban-style board.
            </p>
          </Link>

          <Link href="/accounts" className="card hover:shadow-md transition-shadow">
            <h2 className="text-2xl font-semibold mb-2">🏢 Accounts</h2>
            <p className="text-gray-600">
              Manage corporate and individual accounts.
            </p>
          </Link>

          <Link href="/contacts" className="card hover:shadow-md transition-shadow">
            <h2 className="text-2xl font-semibold mb-2">👥 Contacts</h2>
            <p className="text-gray-600">
              Keep track of all your contacts and their details.
            </p>
          </Link>

          <Link href="/sequences" className="card hover:shadow-md transition-shadow">
            <h2 className="text-2xl font-semibold mb-2">🔄 Sequences</h2>
            <p className="text-gray-600">
              Create automated email and message sequences.
            </p>
          </Link>

          <Link href="/inbox" className="card hover:shadow-md transition-shadow">
            <h2 className="text-2xl font-semibold mb-2">📬 Inbox</h2>
            <p className="text-gray-600">
              View all sent emails, messages, and activities.
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}
