"use client";

import { useState, useEffect } from "react";

interface UserSettings {
  name: string;
  email: string;
  company: string;
  phone: string;
}

interface SmtpSettings {
  host: string;
  port: number;
  secure: boolean;
  user: string;
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<UserSettings>({
    name: "",
    email: "",
    company: "",
    phone: "",
  });
  const [smtp, setSmtp] = useState<SmtpSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  async function fetchSettings() {
    try {
      const res = await fetch("/api/settings");
      if (!res.ok) throw new Error("Erreur lors du chargement");
      const data = await res.json();
      setSettings({
        name: data.name || "",
        email: data.email || "",
        company: data.company || "",
        phone: data.phone || "",
      });
      if (data.smtp) {
        setSmtp(data.smtp);
      }
    } catch (error) {
      setMessage({
        type: "error",
        text: "Impossible de charger les param\u00e8tres.",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Erreur lors de la sauvegarde");
      }

      setMessage({
        type: "success",
        text: "Param\u00e8tres mis \u00e0 jour avec succ\u00e8s.",
      });
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error.message || "Erreur lors de la sauvegarde.",
      });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-primary-600" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Param\u00e8tres</h1>
        <p className="mt-1 text-sm text-gray-500">
          G\u00e9rez votre profil et vos pr\u00e9f\u00e9rences
        </p>
      </div>

      {/* Notification message */}
      {message && (
        <div
          className={`rounded-lg p-4 text-sm ${
            message.type === "success"
              ? "bg-green-50 text-green-800 border border-green-200"
              : "bg-red-50 text-red-800 border border-red-200"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Profile form */}
      <div className="card">
        <h2 className="mb-6 text-lg font-semibold text-gray-900">
          Informations du profil
        </h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label
                htmlFor="name"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Nom complet
              </label>
              <input
                id="name"
                type="text"
                className="input-field"
                value={settings.name}
                onChange={(e) =>
                  setSettings({ ...settings, name: e.target.value })
                }
                placeholder="Jean Dupont"
                required
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Adresse email
              </label>
              <input
                id="email"
                type="email"
                className="input-field"
                value={settings.email}
                onChange={(e) =>
                  setSettings({ ...settings, email: e.target.value })
                }
                placeholder="jean@exemple.fr"
                required
              />
            </div>

            <div>
              <label
                htmlFor="company"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Entreprise / Agence
              </label>
              <input
                id="company"
                type="text"
                className="input-field"
                value={settings.company}
                onChange={(e) =>
                  setSettings({ ...settings, company: e.target.value })
                }
                placeholder="Immobilier Express"
              />
            </div>

            <div>
              <label
                htmlFor="phone"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                T\u00e9l\u00e9phone
              </label>
              <input
                id="phone"
                type="tel"
                className="input-field"
                value={settings.phone}
                onChange={(e) =>
                  setSettings({ ...settings, phone: e.target.value })
                }
                placeholder="+33 6 12 34 56 78"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              className="btn-secondary"
              onClick={fetchSettings}
              disabled={saving}
            >
              Annuler
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? "Enregistrement..." : "Enregistrer"}
            </button>
          </div>
        </form>
      </div>

      {/* SMTP settings display */}
      <div className="card">
        <h2 className="mb-6 text-lg font-semibold text-gray-900">
          Configuration SMTP
        </h2>
        {smtp ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Serveur SMTP
              </p>
              <p className="mt-1 text-sm text-gray-900">{smtp.host}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Port</p>
              <p className="mt-1 text-sm text-gray-900">{smtp.port}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">
                Connexion s\u00e9curis\u00e9e
              </p>
              <p className="mt-1">
                <span
                  className={`badge ${
                    smtp.secure
                      ? "bg-green-100 text-green-800"
                      : "bg-yellow-100 text-yellow-800"
                  }`}
                >
                  {smtp.secure ? "SSL/TLS activ\u00e9" : "Non s\u00e9curis\u00e9"}
                </span>
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">
                Utilisateur SMTP
              </p>
              <p className="mt-1 text-sm text-gray-900">{smtp.user}</p>
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center">
            <p className="text-sm text-gray-500">
              Aucune configuration SMTP d\u00e9tect\u00e9e.
            </p>
            <p className="mt-1 text-xs text-gray-400">
              Configurez les variables d&apos;environnement SMTP_HOST, SMTP_PORT,
              SMTP_SECURE, SMTP_USER et SMTP_PASS dans votre fichier .env
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
