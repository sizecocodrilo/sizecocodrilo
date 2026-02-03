"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { getStatusColor } from "@/lib/utils";

interface Campaign {
  id: string;
  name: string;
  description: string | null;
  type: string;
  status: string;
  subject: string | null;
  totalSent: number;
  totalOpened: number;
  totalClicked: number;
  totalReplied: number;
  createdAt: string;
  _count?: { campaignContacts: number };
}

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCampaigns();
  }, [statusFilter]);

  async function fetchCampaigns() {
    setLoading(true);
    const params = new URLSearchParams();
    if (statusFilter) params.set("status", statusFilter);
    const res = await fetch(`/api/campaigns?${params}`);
    const data = await res.json();
    setCampaigns(data.campaigns || []);
    setLoading(false);
  }

  async function updateStatus(id: string, status: string) {
    await fetch(`/api/campaigns/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    fetchCampaigns();
  }

  async function deleteCampaign(id: string) {
    if (!confirm("Supprimer cette campagne ?")) return;
    await fetch(`/api/campaigns/${id}`, { method: "DELETE" });
    fetchCampaigns();
  }

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Campagnes</h1>
          <p className="mt-1 text-sm text-gray-500">
            Gérez vos campagnes d&apos;emailing automatisées
          </p>
        </div>
        <Link href="/campaigns/new" className="btn-primary">
          + Nouvelle campagne
        </Link>
      </div>

      <div className="mb-6 flex gap-2">
        {["", "draft", "active", "paused", "completed"].map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              statusFilter === s
                ? "bg-primary-100 text-primary-700"
                : "bg-white text-gray-600 hover:bg-gray-100"
            }`}
          >
            {s === "" ? "Toutes" : s === "draft" ? "Brouillon" : s === "active" ? "Active" : s === "paused" ? "En pause" : "Terminée"}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Chargement...</div>
      ) : campaigns.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-500">Aucune campagne trouvée</p>
          <Link href="/campaigns/new" className="btn-primary mt-4 inline-block">
            Créer votre première campagne
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {campaigns.map((campaign) => {
            const openRate = campaign.totalSent > 0 ? Math.round((campaign.totalOpened / campaign.totalSent) * 100) : 0;
            return (
              <div key={campaign.id} className="card">
                <div className="mb-4 flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900">{campaign.name}</h3>
                    {campaign.description && (
                      <p className="mt-1 text-sm text-gray-500 line-clamp-2">{campaign.description}</p>
                    )}
                  </div>
                  <span className={`badge ${getStatusColor(campaign.status)}`}>
                    {campaign.status === "draft" ? "Brouillon" : campaign.status === "active" ? "Active" : campaign.status === "paused" ? "En pause" : "Terminée"}
                  </span>
                </div>

                <div className="mb-4 grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-lg bg-gray-50 p-2 text-center">
                    <div className="font-semibold text-gray-900">{campaign.totalSent}</div>
                    <div className="text-gray-500">Envoyés</div>
                  </div>
                  <div className="rounded-lg bg-gray-50 p-2 text-center">
                    <div className="font-semibold text-gray-900">{campaign.totalOpened}</div>
                    <div className="text-gray-500">Ouverts</div>
                  </div>
                  <div className="rounded-lg bg-gray-50 p-2 text-center">
                    <div className="font-semibold text-gray-900">{campaign.totalClicked}</div>
                    <div className="text-gray-500">Cliqués</div>
                  </div>
                  <div className="rounded-lg bg-gray-50 p-2 text-center">
                    <div className="font-semibold text-gray-900">{campaign.totalReplied}</div>
                    <div className="text-gray-500">Réponses</div>
                  </div>
                </div>

                {/* Open rate bar */}
                <div className="mb-4">
                  <div className="mb-1 flex justify-between text-xs text-gray-500">
                    <span>Taux d&apos;ouverture</span>
                    <span>{openRate}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-gray-200">
                    <div
                      className="h-2 rounded-full bg-primary-500 transition-all"
                      style={{ width: `${openRate}%` }}
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  {campaign.status === "draft" && (
                    <button onClick={() => updateStatus(campaign.id, "active")} className="btn-primary flex-1 text-xs">
                      Lancer
                    </button>
                  )}
                  {campaign.status === "active" && (
                    <button onClick={() => updateStatus(campaign.id, "paused")} className="btn-secondary flex-1 text-xs">
                      Pause
                    </button>
                  )}
                  {campaign.status === "paused" && (
                    <button onClick={() => updateStatus(campaign.id, "active")} className="btn-primary flex-1 text-xs">
                      Reprendre
                    </button>
                  )}
                  <button onClick={() => deleteCampaign(campaign.id)} className="btn-secondary text-xs text-red-600">
                    Supprimer
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
