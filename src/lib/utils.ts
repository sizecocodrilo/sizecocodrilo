export function classNames(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(amount);
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(date));
}

export function formatDateTime(date: Date | string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

export function getInitials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

export function getLeadScoreColor(score: number): string {
  if (score >= 80) return "text-green-600 bg-green-100";
  if (score >= 60) return "text-blue-600 bg-blue-100";
  if (score >= 40) return "text-yellow-600 bg-yellow-100";
  return "text-gray-600 bg-gray-100";
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    new: "bg-blue-100 text-blue-800",
    contacted: "bg-yellow-100 text-yellow-800",
    interested: "bg-green-100 text-green-800",
    negotiating: "bg-purple-100 text-purple-800",
    client: "bg-emerald-100 text-emerald-800",
    lost: "bg-red-100 text-red-800",
    draft: "bg-gray-100 text-gray-800",
    active: "bg-green-100 text-green-800",
    paused: "bg-yellow-100 text-yellow-800",
    completed: "bg-blue-100 text-blue-800",
    available: "bg-green-100 text-green-800",
    under_offer: "bg-yellow-100 text-yellow-800",
    sold: "bg-red-100 text-red-800",
    rented: "bg-purple-100 text-purple-800",
    qualified: "bg-blue-100 text-blue-800",
    proposal: "bg-purple-100 text-purple-800",
    negotiation: "bg-orange-100 text-orange-800",
    won: "bg-emerald-100 text-emerald-800",
  };
  return colors[status] || "bg-gray-100 text-gray-800";
}

export const CONTACT_STATUSES = [
  { value: "new", label: "Nouveau" },
  { value: "contacted", label: "Contacté" },
  { value: "interested", label: "Intéressé" },
  { value: "negotiating", label: "En négociation" },
  { value: "client", label: "Client" },
  { value: "lost", label: "Perdu" },
];

export const LEAD_STAGES = [
  { value: "new", label: "Nouveau" },
  { value: "qualified", label: "Qualifié" },
  { value: "proposal", label: "Proposition" },
  { value: "negotiation", label: "Négociation" },
  { value: "won", label: "Gagné" },
  { value: "lost", label: "Perdu" },
];

export const PROPERTY_TYPES = [
  { value: "apartment", label: "Appartement" },
  { value: "house", label: "Maison" },
  { value: "land", label: "Terrain" },
  { value: "commercial", label: "Commercial" },
];
