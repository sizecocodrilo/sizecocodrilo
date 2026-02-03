"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  agency: string | null;
}

export default function NewCampaignPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selectedContacts, setSelectedContacts] = useState<string[]>([]);
  const [contactSearch, setContactSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: "",
    type: "email",
    subject: "",
    body: "",
    delayDays: 3,
    maxFollowUps: 3,
    scheduledAt: "",
  });

  useEffect(() => {
    fetch("/api/contacts?limit=100")
      .then((res) => res.json())
      .then((data) => setContacts(data.contacts || []));
  }, []);

  const filteredContacts = contacts.filter(
    (c) =>
      `${c.firstName} ${c.lastName} ${c.email} ${c.agency || ""}`
        .toLowerCase()
        .includes(contactSearch.toLowerCase())
  );

  function toggleContact(id: string) {
    setSelectedContacts((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  }

  async function handleSubmit() {
    setLoading(true);
    try {
      const res = await fetch("/api/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          contactIds: selectedContacts,
          scheduledAt: form.scheduledAt || null,
        }),
      });
      if (res.ok) {
        router.push("/campaigns");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-8 text-2xl font-bold text-gray-900">Nouvelle campagne</h1>

      {/* Steps indicator */}
      <div className="mb-8 flex items-center gap-2">
        {[1, 2, 3, 4].map((s) => (
          <div key={s} className="flex items-center gap-2">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium ${
                s <= step ? "bg-primary-600 text-white" : "bg-gray-200 text-gray-500"
              }`}
            >
              {s}
            </div>
            {s < 4 && <div className={`h-0.5 w-12 ${s < step ? "bg-primary-600" : "bg-gray-200"}`} />}
          </div>
        ))}
      </div>

      <div className="card">
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Détails de la campagne</h2>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Nom</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field"
                placeholder="Ex: Prospection agents Paris Q1"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Description</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="input-field"
                rows={3}
                placeholder="Description de la campagne"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="input-field"
              >
                <option value="email">Email</option>
                <option value="sms">SMS</option>
                <option value="multi-channel">Multi-canal</option>
              </select>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Contenu de l&apos;email</h2>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Objet</label>
              <input
                type="text"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="input-field"
                placeholder="Objet de l'email"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Corps du message
              </label>
              <textarea
                value={form.body}
                onChange={(e) => setForm({ ...form, body: e.target.value })}
                className="input-field font-mono text-sm"
                rows={12}
                placeholder="Bonjour {{firstName}},&#10;&#10;Votre message ici...&#10;&#10;Cordialement"
              />
              <p className="mt-1 text-xs text-gray-500">
                Variables disponibles : {"{{firstName}}"}, {"{{lastName}}"}, {"{{agency}}"}, {"{{city}}"}
              </p>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Sélection des contacts</h2>
            <input
              type="text"
              value={contactSearch}
              onChange={(e) => setContactSearch(e.target.value)}
              className="input-field"
              placeholder="Rechercher des contacts..."
            />
            <p className="text-sm text-gray-500">
              {selectedContacts.length} contact(s) sélectionné(s)
            </p>
            <div className="max-h-80 overflow-y-auto rounded-lg border border-gray-200">
              {filteredContacts.map((contact) => (
                <label
                  key={contact.id}
                  className="flex items-center gap-3 border-b border-gray-100 px-4 py-3 hover:bg-gray-50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedContacts.includes(contact.id)}
                    onChange={() => toggleContact(contact.id)}
                    className="rounded border-gray-300"
                  />
                  <div>
                    <div className="text-sm font-medium">
                      {contact.firstName} {contact.lastName}
                    </div>
                    <div className="text-xs text-gray-500">
                      {contact.email} {contact.agency && `- ${contact.agency}`}
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Planification</h2>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Date d&apos;envoi (laisser vide pour envoyer maintenant)
              </label>
              <input
                type="datetime-local"
                value={form.scheduledAt}
                onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
                className="input-field"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Délai entre relances (jours)
                </label>
                <input
                  type="number"
                  value={form.delayDays}
                  onChange={(e) => setForm({ ...form, delayDays: Number(e.target.value) })}
                  className="input-field"
                  min={1}
                  max={30}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Nombre max de relances
                </label>
                <input
                  type="number"
                  value={form.maxFollowUps}
                  onChange={(e) => setForm({ ...form, maxFollowUps: Number(e.target.value) })}
                  className="input-field"
                  min={0}
                  max={10}
                />
              </div>
            </div>

            {/* Summary */}
            <div className="rounded-lg bg-gray-50 p-4">
              <h3 className="mb-2 text-sm font-semibold">Résumé</h3>
              <ul className="space-y-1 text-sm text-gray-600">
                <li>Campagne : {form.name || "—"}</li>
                <li>Objet : {form.subject || "—"}</li>
                <li>Contacts : {selectedContacts.length}</li>
                <li>Relances : {form.maxFollowUps} (tous les {form.delayDays} jours)</li>
              </ul>
            </div>
          </div>
        )}

        <div className="mt-6 flex justify-between">
          {step > 1 ? (
            <button onClick={() => setStep(step - 1)} className="btn-secondary">
              Précédent
            </button>
          ) : (
            <div />
          )}
          {step < 4 ? (
            <button onClick={() => setStep(step + 1)} className="btn-primary">
              Suivant
            </button>
          ) : (
            <button onClick={handleSubmit} disabled={loading} className="btn-primary">
              {loading ? "Création..." : "Créer la campagne"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
