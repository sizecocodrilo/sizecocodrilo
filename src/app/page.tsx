import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-blue-50">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <h1 className="text-2xl font-bold text-primary-900">ProspectImmo</h1>
          <div className="flex items-center gap-4">
            <Link href="/login" className="btn-secondary">
              Connexion
            </Link>
            <Link href="/register" className="btn-primary">
              Essai gratuit
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-7xl px-6 py-24 text-center">
        <h2 className="text-5xl font-bold tracking-tight text-gray-900">
          Automatisez votre prospection
          <span className="block text-primary-600">immobilière</span>
        </h2>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-600">
          ProspectImmo vous aide à automatiser la prospection auprès des agents
          immobiliers. Gérez vos contacts, lancez des campagnes email
          automatiques et suivez vos leads en temps réel.
        </p>
        <div className="mt-10 flex items-center justify-center gap-4">
          <Link href="/register" className="btn-primary px-8 py-3 text-base">
            Commencer gratuitement
          </Link>
          <Link href="#features" className="btn-secondary px-8 py-3 text-base">
            Découvrir les fonctionnalités
          </Link>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl px-6 py-24">
        <h3 className="mb-12 text-center text-3xl font-bold text-gray-900">
          Tout ce dont vous avez besoin
        </h3>
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div key={feature.title} className="card">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary-100 text-2xl">
                {feature.icon}
              </div>
              <h4 className="mb-2 text-lg font-semibold">{feature.title}</h4>
              <p className="text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary-900 py-20 text-center text-white">
        <h3 className="text-3xl font-bold">
          Prêt à transformer votre prospection ?
        </h3>
        <p className="mx-auto mt-4 max-w-xl text-primary-200">
          Rejoignez des centaines de professionnels de l&apos;immobilier qui
          automatisent leur prospection avec ProspectImmo.
        </p>
        <Link
          href="/register"
          className="mt-8 inline-flex items-center rounded-lg bg-white px-8 py-3 text-base font-medium text-primary-900 hover:bg-primary-50 transition-colors"
        >
          Démarrer maintenant
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white py-8 text-center text-sm text-gray-500">
        <p>&copy; 2026 ProspectImmo. Tous droits réservés.</p>
      </footer>
    </div>
  );
}

const features = [
  {
    icon: "👥",
    title: "CRM Immobilier",
    description:
      "Gérez votre base d'agents immobiliers avec un CRM dédié. Importez, segmentez et qualifiez vos contacts.",
  },
  {
    icon: "📧",
    title: "Campagnes Email Automatiques",
    description:
      "Créez des séquences d'emails automatiques avec des templates personnalisables et des relances programmées.",
  },
  {
    icon: "🏠",
    title: "Gestion des Biens",
    description:
      "Centralisez vos biens immobiliers, suivez leur disponibilité et associez-les à vos leads.",
  },
  {
    icon: "📊",
    title: "Pipeline de Leads",
    description:
      "Visualisez et gérez vos opportunités avec un pipeline de vente intuitif et un scoring automatique.",
  },
  {
    icon: "📈",
    title: "Analytics & Reporting",
    description:
      "Suivez vos KPIs en temps réel : taux d'ouverture, réponses, conversions et performance des campagnes.",
  },
  {
    icon: "⚡",
    title: "Automatisations",
    description:
      "Configurez des règles pour automatiser les relances, la qualification des leads et les notifications.",
  },
];
