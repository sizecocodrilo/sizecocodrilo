"use client";

import { useState, useEffect } from "react";
import {
  LEAD_STAGES,
  getStatusColor,
  getLeadScoreColor,
  formatCurrency,
  formatDate,
  classNames,
} from "@/lib/utils";

interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

interface Property {
  id: string;
  title: string;
}

interface Lead {
  id: string;
  title: string;
  description: string | null;
  value: number | null;
  score: number;
  stage: string;
  priority: string;
  source: string | null;
  nextAction: string | null;
  nextActionAt: string | null;
  contactId: string | null;
  propertyId: string | null;
  contact: Contact | null;
  property: Property | null;
  createdAt: string;
}

interface LeadStats {
  total: number;
  byStage: Record<string, number>;
  totalValue: number;
  wonValue: number;
}

const PRIORITY_CONFIG: Record<string, { label: string; color: string; icon: string }> = {
  low: { label: "Basse", color: "text-gray-500", icon: "↓" },
  medium: { label: "Moyenne", color: "text-blue-500", icon: "→" },
  high: { label: "Haute", color: "text-orange-500", icon: "↑" },
  urgent: { label: "Urgente", color: "text-red-600", icon: "⚡" },
};

const EMPTY_FORM = {
  title: "",
  description: "",
  value: "",
  score: "50",
  stage: "new",
  priority: "medium",
  source: "",
  contactId: "",
  propertyId: "",
  nextAction: "",
  nextActionAt: "",
};

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [stats, setStats] = useState<LeadStats | null>(null);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchLeads();
    fetchContacts();
    fetchProperties();
  }, []);

  async function fetchLeads() {
    try {
      const res = await fetch("/api/leads");
      if (res.ok) {
        const data = await res.json();
        setLeads(data.leads);
        setStats(data.stats);
      }
    } catch (error) {
      console.error("Erreur lors du chargement des leads:", error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchContacts() {
    try {
      const res = await fetch("/api/contacts");
      if (res.ok) {
        const data = await res.json();
        setContacts(data.contacts || data || []);
      }
    } catch {
      // contacts endpoint may not exist yet
    }
  }

  async function fetchProperties() {
    try {
      const res = await fetch("/api/properties");
      if (res.ok) {
        const data = await res.json();
        setProperties(data.properties || data || []);
      }
    } catch {
      // properties endpoint may not exist yet
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        value: formData.value ? parseFloat(formData.value) : null,
        score: parseInt(formData.score),
        contactId: formData.contactId || null,
        propertyId: formData.propertyId || null,
        nextActionAt: formData.nextActionAt || null,
      };
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setShowModal(false);
        setFormData(EMPTY_FORM);
        fetchLeads();
      }
    } catch (error) {
      console.error("Erreur lors de la création du lead:", error);
    } finally {
      setSubmitting(false);
    }
  }

  function getLeadsByStage(stage: string): Lead[] {
    return leads.filter((lead) => lead.stage === stage);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500 text-lg">Chargement des leads...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pipeline des leads</h1>
          <p className="text-gray-500 mt-1">
            Gérez vos opportunités commerciales
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Nouveau lead
        </button>
      </div>

      {/* Stats bar */}
      {stats && (
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
            <p className="text-sm text-gray-500">Total leads</p>
            <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
            <p className="text-sm text-gray-500">Valeur totale</p>
            <p className="text-2xl font-bold text-gray-900">
              {formatCurrency(stats.totalValue)}
            </p>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
            <p className="text-sm text-gray-500">Valeur gagnée</p>
            <p className="text-2xl font-bold text-emerald-600">
              {formatCurrency(stats.wonValue)}
            </p>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
            <p className="text-sm text-gray-500">En négociation</p>
            <p className="text-2xl font-bold text-orange-600">
              {stats.byStage.negotiation || 0}
            </p>
          </div>
        </div>
      )}

      {/* Kanban board */}
      <div className="flex gap-4 overflow-x-auto pb-4">
        {LEAD_STAGES.map((stage) => {
          const stageLeads = getLeadsByStage(stage.value);
          const stageValue = stageLeads.reduce((sum, l) => sum + (l.value || 0), 0);
          return (
            <div
              key={stage.value}
              className="flex-shrink-0 w-72 bg-gray-100 rounded-lg"
            >
              {/* Column header */}
              <div className="p-3 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className={classNames(
                        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                        getStatusColor(stage.value)
                      )}
                    >
                      {stage.label}
                    </span>
                    <span className="text-sm text-gray-500">
                      {stageLeads.length}
                    </span>
                  </div>
                </div>
                {stageValue > 0 && (
                  <p className="text-xs text-gray-400 mt-1">
                    {formatCurrency(stageValue)}
                  </p>
                )}
              </div>

              {/* Cards */}
              <div className="p-2 space-y-2 min-h-[200px] max-h-[calc(100vh-380px)] overflow-y-auto">
                {stageLeads.map((lead) => (
                  <LeadCard key={lead.id} lead={lead} />
                ))}
                {stageLeads.length === 0 && (
                  <p className="text-sm text-gray-400 text-center py-8">
                    Aucun lead
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <div
              className="fixed inset-0 bg-black/40 transition-opacity"
              onClick={() => setShowModal(false)}
            />
            <div className="relative w-full max-w-lg transform rounded-xl bg-white shadow-2xl transition-all">
              <div className="border-b border-gray-200 px-6 py-4">
                <h2 className="text-lg font-semibold text-gray-900">
                  Nouveau lead
                </h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  Ajoutez une nouvelle opportunité au pipeline
                </p>
              </div>

              <form onSubmit={handleSubmit} className="px-6 py-4 space-y-4 max-h-[70vh] overflow-y-auto">
                {/* Title */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Titre <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    placeholder="Ex: Vente appartement T3 Paris 15e"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={2}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    placeholder="Détails sur l'opportunité..."
                  />
                </div>

                {/* Value + Score */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Valeur estimée (EUR)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.value}
                      onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      placeholder="250000"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Score (0-100)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={formData.score}
                      onChange={(e) => setFormData({ ...formData, score: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {/* Stage + Priority */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Étape
                    </label>
                    <select
                      value={formData.stage}
                      onChange={(e) => setFormData({ ...formData, stage: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    >
                      {LEAD_STAGES.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Priorité
                    </label>
                    <select
                      value={formData.priority}
                      onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    >
                      {Object.entries(PRIORITY_CONFIG).map(([value, cfg]) => (
                        <option key={value} value={value}>
                          {cfg.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Contact + Property */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Contact associé
                    </label>
                    <select
                      value={formData.contactId}
                      onChange={(e) => setFormData({ ...formData, contactId: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="">-- Aucun --</option>
                      {contacts.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.firstName} {c.lastName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Bien associé
                    </label>
                    <select
                      value={formData.propertyId}
                      onChange={(e) => setFormData({ ...formData, propertyId: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="">-- Aucun --</option>
                      {properties.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Next action */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Prochaine action
                  </label>
                  <input
                    type="text"
                    value={formData.nextAction}
                    onChange={(e) => setFormData({ ...formData, nextAction: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    placeholder="Ex: Appeler le client"
                  />
                </div>

                {/* Next action date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date de la prochaine action
                  </label>
                  <input
                    type="datetime-local"
                    value={formData.nextActionAt}
                    onChange={(e) => setFormData({ ...formData, nextActionAt: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </form>

              <div className="border-t border-gray-200 px-6 py-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  onClick={handleSubmit}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
                >
                  {submitting ? "Création..." : "Créer le lead"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function LeadCard({ lead }: { lead: Lead }) {
  const priority = PRIORITY_CONFIG[lead.priority] || PRIORITY_CONFIG.medium;

  return (
    <div className="bg-white rounded-lg p-3 shadow-sm border border-gray-200 hover:shadow-md hover:border-gray-300 transition-all cursor-grab active:cursor-grabbing active:shadow-lg">
      {/* Title + Priority */}
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-medium text-gray-900 line-clamp-2">
          {lead.title}
        </h3>
        <span className={classNames("text-xs font-bold flex-shrink-0", priority.color)} title={priority.label}>
          {priority.icon}
        </span>
      </div>

      {/* Contact */}
      {lead.contact && (
        <p className="text-xs text-gray-500 mt-1.5 flex items-center gap-1">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          {lead.contact.firstName} {lead.contact.lastName}
        </p>
      )}

      {/* Value + Score */}
      <div className="flex items-center justify-between mt-2">
        {lead.value != null && lead.value > 0 ? (
          <span className="text-xs font-semibold text-gray-700">
            {formatCurrency(lead.value)}
          </span>
        ) : (
          <span />
        )}
        <span
          className={classNames(
            "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
            getLeadScoreColor(lead.score)
          )}
        >
          {lead.score}
        </span>
      </div>

      {/* Next action */}
      {lead.nextAction && (
        <div className="mt-2 pt-2 border-t border-gray-100">
          <p className="text-xs text-gray-500 truncate" title={lead.nextAction}>
            {lead.nextAction}
          </p>
          {lead.nextActionAt && (
            <p className="text-xs text-gray-400 mt-0.5">
              {formatDate(lead.nextActionAt)}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
