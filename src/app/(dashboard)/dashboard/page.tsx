import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  const userId = (session.user as any).id;

  // Fetch all KPIs in parallel
  const [
    totalContacts,
    activeCampaigns,
    totalLeads,
    wonLeads,
    recentContacts,
    campaignStats,
  ] = await Promise.all([
    prisma.contact.count({ where: { userId } }),
    prisma.campaign.count({ where: { userId, status: "active" } }),
    prisma.lead.count({ where: { userId } }),
    prisma.lead.count({ where: { userId, stage: "won" } }),
    prisma.contact.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.campaign.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
      take: 5,
      select: {
        id: true,
        name: true,
        status: true,
        totalSent: true,
        totalOpened: true,
        totalClicked: true,
        totalReplied: true,
      },
    }),
  ]);

  const conversionRate =
    totalLeads > 0 ? ((wonLeads / totalLeads) * 100).toFixed(1) : "0";

  const statusLabels: Record<string, string> = {
    new: "Nouveau",
    contacted: "Contact\u00e9",
    interested: "Int\u00e9ress\u00e9",
    negotiating: "N\u00e9gociation",
    client: "Client",
    lost: "Perdu",
  };

  const campaignStatusLabels: Record<string, string> = {
    draft: "Brouillon",
    active: "Active",
    paused: "En pause",
    completed: "Termin\u00e9e",
  };

  const campaignStatusColors: Record<string, string> = {
    draft: "bg-gray-100 text-gray-800",
    active: "bg-green-100 text-green-800",
    paused: "bg-yellow-100 text-yellow-800",
    completed: "bg-blue-100 text-blue-800",
  };

  const contactStatusColors: Record<string, string> = {
    new: "bg-blue-100 text-blue-800",
    contacted: "bg-yellow-100 text-yellow-800",
    interested: "bg-purple-100 text-purple-800",
    negotiating: "bg-orange-100 text-orange-800",
    client: "bg-green-100 text-green-800",
    lost: "bg-red-100 text-red-800",
  };

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Tableau de bord</h1>
        <p className="mt-1 text-sm text-gray-500">
          Vue d&apos;ensemble de votre activit\u00e9 ProspectImmo
        </p>
      </div>

      {/* KPI stat cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total contacts */}
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Total contacts
              </p>
              <p className="mt-2 text-3xl font-bold text-gray-900">
                {totalContacts}
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
              <svg
                className="h-6 w-6 text-blue-600"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Active campaigns */}
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Campagnes actives
              </p>
              <p className="mt-2 text-3xl font-bold text-gray-900">
                {activeCampaigns}
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
              <svg
                className="h-6 w-6 text-green-600"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Leads in pipeline */}
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Leads en cours
              </p>
              <p className="mt-2 text-3xl font-bold text-gray-900">
                {totalLeads}
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-100">
              <svg
                className="h-6 w-6 text-purple-600"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Conversion rate */}
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Taux de conversion
              </p>
              <p className="mt-2 text-3xl font-bold text-gray-900">
                {conversionRate}%
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100">
              <svg
                className="h-6 w-6 text-amber-600"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Recent contacts table */}
        <div className="card">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            Contacts r\u00e9cents
          </h2>
          {recentContacts.length === 0 ? (
            <p className="text-sm text-gray-500">
              Aucun contact pour le moment.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="pb-3 font-medium text-gray-500">Nom</th>
                    <th className="pb-3 font-medium text-gray-500">Email</th>
                    <th className="pb-3 font-medium text-gray-500">Statut</th>
                    <th className="pb-3 font-medium text-gray-500">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {recentContacts.map((contact) => (
                    <tr key={contact.id} className="hover:bg-gray-50">
                      <td className="py-3 font-medium text-gray-900">
                        {contact.firstName} {contact.lastName}
                      </td>
                      <td className="py-3 text-gray-600">{contact.email}</td>
                      <td className="py-3">
                        <span
                          className={`badge ${
                            contactStatusColors[contact.status] ||
                            "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {statusLabels[contact.status] || contact.status}
                        </span>
                      </td>
                      <td className="py-3 text-gray-500">
                        {new Date(contact.createdAt).toLocaleDateString(
                          "fr-FR"
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Campaign performance summary */}
        <div className="card">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            Performance des campagnes
          </h2>
          {campaignStats.length === 0 ? (
            <p className="text-sm text-gray-500">
              Aucune campagne pour le moment.
            </p>
          ) : (
            <div className="space-y-4">
              {campaignStats.map((campaign) => {
                const openRate =
                  campaign.totalSent > 0
                    ? ((campaign.totalOpened / campaign.totalSent) * 100).toFixed(1)
                    : "0";
                const clickRate =
                  campaign.totalSent > 0
                    ? ((campaign.totalClicked / campaign.totalSent) * 100).toFixed(1)
                    : "0";

                return (
                  <div
                    key={campaign.id}
                    className="rounded-lg border border-gray-100 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-medium text-gray-900">
                        {campaign.name}
                      </h3>
                      <span
                        className={`badge ${
                          campaignStatusColors[campaign.status] ||
                          "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {campaignStatusLabels[campaign.status] ||
                          campaign.status}
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-4 gap-2 text-center text-xs">
                      <div>
                        <p className="font-semibold text-gray-900">
                          {campaign.totalSent}
                        </p>
                        <p className="text-gray-500">Envoy\u00e9s</p>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">
                          {openRate}%
                        </p>
                        <p className="text-gray-500">Ouverture</p>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">
                          {clickRate}%
                        </p>
                        <p className="text-gray-500">Clics</p>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">
                          {campaign.totalReplied}
                        </p>
                        <p className="text-gray-500">R\u00e9ponses</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
