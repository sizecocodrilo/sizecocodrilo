"use client";

import { useState } from "react";
import { CONTACT_STATUSES } from "@/lib/utils";

interface ContactModalProps {
  contact?: any;
  onClose: () => void;
  onSuccess: () => void;
}

export default function ContactModal({
  contact,
  onClose,
  onSuccess,
}: ContactModalProps) {
  const isEditing = !!contact;

  const [formData, setFormData] = useState({
    firstName: contact?.firstName || "",
    lastName: contact?.lastName || "",
    email: contact?.email || "",
    phone: contact?.phone || "",
    agency: contact?.agency || "",
    agencyAddress: contact?.agencyAddress || "",
    city: contact?.city || "",
    zipCode: contact?.zipCode || "",
    position: contact?.position || "",
    notes: contact?.notes || "",
    status: contact?.status || "new",
    tags: contact?.tags || "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const url = isEditing
        ? `/api/contacts/${contact.id}`
        : "/api/contacts";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Une erreur est survenue");
      }

      onSuccess();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-lg bg-white p-6 shadow-xl">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">
            {isEditing ? "Modifier le contact" : "Ajouter un contact"}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Prénom */}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Prénom <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                className="input-field"
                placeholder="Jean"
                required
              />
            </div>

            {/* Nom */}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Nom <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                className="input-field"
                placeholder="Dupont"
                required
              />
            </div>

            {/* Email */}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="input-field"
                placeholder="jean.dupont@agence.fr"
                required
              />
            </div>

            {/* Téléphone */}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Téléphone
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="input-field"
                placeholder="06 12 34 56 78"
              />
            </div>

            {/* Agence */}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Agence
              </label>
              <input
                type="text"
                name="agency"
                value={formData.agency}
                onChange={handleChange}
                className="input-field"
                placeholder="Nom de l'agence"
              />
            </div>

            {/* Adresse agence */}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Adresse de l&apos;agence
              </label>
              <input
                type="text"
                name="agencyAddress"
                value={formData.agencyAddress}
                onChange={handleChange}
                className="input-field"
                placeholder="123 rue de la Paix"
              />
            </div>

            {/* Ville */}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Ville
              </label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                className="input-field"
                placeholder="Paris"
              />
            </div>

            {/* Code postal */}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Code postal
              </label>
              <input
                type="text"
                name="zipCode"
                value={formData.zipCode}
                onChange={handleChange}
                className="input-field"
                placeholder="75001"
              />
            </div>

            {/* Poste */}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Poste
              </label>
              <input
                type="text"
                name="position"
                value={formData.position}
                onChange={handleChange}
                className="input-field"
                placeholder="Agent immobilier, Directeur..."
              />
            </div>

            {/* Statut */}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Statut
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="input-field"
              >
                {CONTACT_STATUSES.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Tags
            </label>
            <input
              type="text"
              name="tags"
              value={formData.tags}
              onChange={handleChange}
              className="input-field"
              placeholder="Séparez les tags par des virgules"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Notes
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              className="input-field min-h-[100px] resize-y"
              placeholder="Notes sur le contact..."
              rows={3}
            />
          </div>

          {/* Boutons */}
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
              disabled={loading}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
            >
              {loading
                ? "Enregistrement..."
                : isEditing
                ? "Mettre à jour"
                : "Créer le contact"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
