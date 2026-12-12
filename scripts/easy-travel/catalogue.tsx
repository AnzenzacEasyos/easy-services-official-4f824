import { type FormEvent, useEffect, useMemo, useState } from "react";

const WHATSAPP = "243818403779";

const copy = {
  fr: {
    nav: ["Accueil", "Services", "Destinations", "À propos", "Contact"],
    badge: "Dubaï • Kinshasa • Monde",
    titleA: "Votre voyage",
    titleB: "commence ici.",
    intro:
      "Visas, billets d’avion et accompagnement personnalisé pour voyager, étudier ou travailler à l’international.",
    heroPrimary: "Démarrer une demande",
    heroSecondary: "Découvrir nos services",
    trust: ["Accompagnement humain", "Suivi sur WhatsApp", "Réseau international"],
    formEyebrow: "Parlez-nous de votre projet",
    formTitle: "Préparez votre demande en 1 minute",
    formText:
      "Choisissez votre destination et nous préparons automatiquement votre message pour un conseiller.",
    name: "Nom complet",
    destination: "Destination ou service",
    date: "Date de départ souhaitée",
    travelers: "Voyageurs",
    submit: "Continuer sur WhatsApp",
    select: "Sélectionnez une option",
    servicesEyebrow: "Nos expertises",
    servicesTitle: "Un accompagnement complet, du projet au départ",
    destinationsEyebrow: "Destinations à la une",
    destinationsTitle: "Des projets qui traversent les frontières",
    processEyebrow: "Simple et transparent",
    processTitle: "Votre dossier en trois étapes",
    aboutEyebrow: "Pourquoi Easy Travel Agency",
    aboutTitle: "Une équipe proche de vous, où que vous soyez",
    finalTitle: "Prêt à ouvrir votre horizon ?",
    finalText:
      "Expliquez-nous votre projet. Un conseiller vous répond directement sur WhatsApp.",
    cta: "Parler à un conseiller",
  },
  en: {
    nav: ["Home", "Services", "Destinations", "About", "Contact"],
    badge: "Dubai • Kinshasa • Worldwide",
    titleA: "Your journey",
    titleB: "starts here.",
    intro:
      "Visas, flight tickets and personalized support to travel, study or work internationally.",
    heroPrimary: "Start a request",
    heroSecondary: "Explore our services",
    trust: ["Human guidance", "WhatsApp follow-up", "International network"],
    formEyebrow: "Tell us about your plans",
    formTitle: "Prepare your request in 1 minute",
    formText:
      "Choose your destination and we automatically prepare your message for an advisor.",
    name: "Full name",
    destination: "Destination or service",
    date: "Preferred departure date",
    travelers: "Travelers",
    submit: "Continue on WhatsApp",
    select: "Select an option",
    servicesEyebrow: "Our expertise",
    servicesTitle: "Complete support, from your plans to departure",
    destinationsEyebrow: "Featured destinations",
    destinationsTitle: "Plans that cross borders",
    processEyebrow: "Simple and transparent",
    processTitle: "Your application in three steps",
    aboutEyebrow: "Why Easy Travel Agency",
    aboutTitle: "A team close to you, wherever you are",
    finalTitle: "Ready to broaden your horizons?",
    finalText:
      "Tell us about your project. An advisor will answer you directly on WhatsApp.",
    cta: "Talk to an advisor",
  },
};

const services = [
  {
    icon: "✦",
    title: "Démarches visa",
    text: "Tourisme, études et travail : vérification, constitution et suivi de votre dossier.",
  },
  {
    icon: "✈",
    title: "Billetterie internationale",
    text: "Recherche d’itinéraires, réservation de vols et accompagnement avant le départ.",
  },
  {
    icon: "◇",
    title: "Conseil personnalisé",
    text: "Une orientation claire selon votre profil, votre destination et votre objectif de voyage.",
  },
];

type Destination = {
  slug: string;
  country: string;
  flag: string;
  region: "Amérique" | "Europe" | "Asie" | "Moyen-Orient" | "Océanie";
  visa: string;
  image: string;
  highlight: string;
  note: string;
  documents: string[];
};

const destinations: Destination[] = [
  {
    slug: "canada",
    country: "Canada",
    flag: "🇨🇦",
    region: "Amérique",
    visa: "Tourisme · Entrée Express",
    image: "/travel/assets/destinations/canada.webp",
    highlight: "Tourisme et immigration qualifiée",
    note: "Le test de langue concerne notamment le parcours Entrée Express.",
    documents: [
      "Passeport en cours de validité et photo d’identité récente",
      "Preuve d’hébergement ou lettre d’invitation selon le séjour",
      "Justificatifs de ressources et relevés bancaires",
      "Test d’anglais ou de français pour le parcours Entrée Express",
      "Documents professionnels et d’état civil selon le profil",
    ],
  },
  {
    slug: "usa",
    country: "États-Unis",
    flag: "🇺🇸",
    region: "Amérique",
    visa: "Études · Tourisme",
    image: "/travel/assets/destinations/usa.webp",
    highlight: "Projet d’études ou de visite",
    note: "Le test d’anglais dépend de l’établissement et du programme d’études.",
    documents: [
      "Passeport en cours de validité et photo d’identité récente",
      "Admission ou justificatif du projet d’études",
      "Preuve de ressources pour financer les études et le séjour",
      "Preuve d’hébergement et itinéraire de voyage",
      "Test d’anglais lorsque l’établissement le demande",
    ],
  },
  {
    slug: "brazil",
    country: "Brésil",
    flag: "🇧🇷",
    region: "Amérique",
    visa: "Tourisme",
    image: "/travel/assets/destinations/brazil.webp",
    highlight: "Dossier touristique complet",
    note: "Les pièces et leur certification sont vérifiées avant le dépôt.",
    documents: [
      "Passeport avec une validité minimale recommandée de 6 mois",
      "Formulaire de demande rempli en ligne",
      "Relevés bancaires certifiés des 3 derniers mois",
      "Réservation d’hôtel confirmée et itinéraire aller-retour",
      "Photo format passeport récente sur fond blanc",
    ],
  },
  {
    slug: "albania",
    country: "Albanie",
    flag: "🇦🇱",
    region: "Europe",
    visa: "Tourisme · Jusqu’à 90 jours",
    image: "/travel/assets/destinations/albania.jpg",
    highlight: "Offre annoncée à 600 $",
    note: "Pour un dossier provenant de la RDC, prévoir idéalement 6 à 8 semaines.",
    documents: [
      "Passeport valable au moins 6 mois après la date de retour prévue",
      "Photo d’identité récente",
      "Réservation d’hôtel ou lettre d’invitation",
      "Itinéraire de vol aller-retour",
      "Justificatifs financiers, dont relevés bancaires demandés",
      "Documents requis traduits en anglais et notariés selon le dossier",
    ],
  },
  {
    slug: "schengen",
    country: "Espagne / Schengen",
    flag: "🇪🇸",
    region: "Europe",
    visa: "Tourisme · Rendez-vous",
    image: "/travel/assets/destinations/spain.jpg",
    highlight: "Préparation et rendez-vous",
    note: "Ne pas acheter le billet définitif avant la décision du visa.",
    documents: [
      "Formulaire Schengen rempli et signé",
      "Passeport délivré depuis moins de 10 ans, 2 pages libres et validité suffisante",
      "Deux photos d’identité récentes et copies des anciens visas",
      "Réservation de vol et preuve d’hébergement ou invitation officielle",
      "Assurance voyage couvrant au moins 30 000 € dans l’espace Schengen",
      "Relevés bancaires des 3 derniers mois et justificatifs professionnels",
    ],
  },
  {
    slug: "australia",
    country: "Australie",
    flag: "🇦🇺",
    region: "Océanie",
    visa: "Tourisme",
    image: "/travel/assets/destinations/australia.webp",
    highlight: "Découverte et séjour touristique",
    note: "Les exigences sanitaires varient selon le pays de départ et l’itinéraire.",
    documents: [
      "Scan de la page de données du passeport",
      "Photo d’identité numérique récente sur fond neutre",
      "Réservation d’hôtel ou lettre d’invitation",
      "Relevés bancaires ou justificatifs de revenus",
      "Certificats sanitaires uniquement lorsqu’ils s’appliquent à l’itinéraire",
    ],
  },
  {
    slug: "singapore",
    country: "Singapour",
    flag: "🇸🇬",
    region: "Asie",
    visa: "Tourisme",
    image: "/travel/assets/destinations/singapore.webp",
    highlight: "Séjour court et organisé",
    note: "La durée réellement autorisée est confirmée par les autorités d’entrée.",
    documents: [
      "Passeport valable au moins 6 mois à compter de l’entrée prévue",
      "Billet de retour ou de continuation",
      "Preuve de fonds suffisants pour toute la durée du séjour",
      "Adresse d’hébergement et itinéraire de voyage",
    ],
  },
  {
    slug: "south-korea",
    country: "Corée du Sud",
    flag: "🇰🇷",
    region: "Asie",
    visa: "Tourisme",
    image: "/travel/assets/destinations/korea.webp",
    highlight: "Dossier financier renforcé",
    note: "Les preuves financières et professionnelles sont centrales dans l’évaluation.",
    documents: [
      "Passeport original avec validité suffisante et au moins 2 pages vierges",
      "Formulaire de demande complété, daté et signé",
      "Photo récente en couleur sur fond blanc, format 3,5 × 4,5 cm",
      "Relevés bancaires des 3 derniers mois et 3 à 6 bulletins de paie",
      "Contrat ou attestation d’emploi récente, signée et tamponnée",
      "Réservations d’hôtel fermes et itinéraire aller-retour",
    ],
  },
  {
    slug: "cambodia",
    country: "Cambodge",
    flag: "🇰🇭",
    region: "Asie",
    visa: "Tourisme",
    image: "/travel/assets/destinations/cambodia.jpg",
    highlight: "Culture, temples et découverte",
    note: "Une checklist personnalisée est remise après l’étude du profil.",
    documents: [
      "Passeport avec validité suffisante pour le séjour",
      "Photo d’identité numérique récente",
      "Réservation d’hôtel ou lettre d’invitation",
      "Itinéraire de voyage et preuve de sortie",
      "Justificatifs de ressources",
    ],
  },
  {
    slug: "uae",
    country: "Émirats arabes unis",
    flag: "🇦🇪",
    region: "Moyen-Orient",
    visa: "Tourisme · Travail",
    image: "/travel/assets/destinations/uae.webp",
    highlight: "Dubaï et les Émirats",
    note: "Pour le travail, la procédure dépend de l’employeur et du permis proposé.",
    documents: [
      "Scan clair du passeport avec validité suffisante",
      "Photo d’identité numérique récente",
      "Preuve de séjour ou coordonnées de l’hébergeur",
      "Justificatifs de ressources pour le tourisme",
      "Offre et documents de l’employeur pour une procédure de travail",
    ],
  },
  {
    slug: "oman",
    country: "Oman",
    flag: "🇴🇲",
    region: "Moyen-Orient",
    visa: "Tourisme",
    image: "/travel/assets/destinations/oman.webp",
    highlight: "Séjour au Sultanat d’Oman",
    note: "Le type de visa est confirmé selon la durée, la nationalité et le motif.",
    documents: [
      "Scan de la page de données du passeport",
      "Photo d’identité numérique récente sur fond neutre",
      "Réservation d’hôtel ou lettre d’invitation",
      "Itinéraire de vol et justificatifs de ressources",
      "Documents sanitaires uniquement lorsqu’ils sont applicables",
    ],
  },
  {
    slug: "turkey",
    country: "Turquie",
    flag: "🇹🇷",
    region: "Moyen-Orient",
    visa: "Programme travail",
    image: "/travel/assets/destinations/turkey.webp",
    highlight: "Programme annoncé à 3 452 000 CDF",
    note: "Le programme, le tarif et l’employeur doivent être confirmés avec un conseiller.",
    documents: [
      "Diplômes traduits officiellement en turc ou en anglais",
      "Extrait de casier judiciaire récent de moins de 6 mois",
      "Assurance voyage et médicale couvrant le début du séjour",
      "Passeport et documents professionnels selon le poste",
      "Pièces complémentaires demandées par le partenaire ou l’employeur",
    ],
  },
];

const destinationOptions = destinations.map((destination) => destination.country);
const destinationFilters = ["Toutes", "Amérique", "Europe", "Asie", "Moyen-Orient", "Océanie"];

const steps = [
  ["01", "Présentez votre projet", "Remplissez le formulaire ou contactez-nous directement."],
  ["02", "Préparez le dossier", "Recevez la liste adaptée des documents et notre accompagnement."],
  ["03", "Suivez votre demande", "Restez informé jusqu’à la prochaine étape de votre voyage."],
];

function whatsappUrl(message: string) {
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;
}

export default function Home() {
  const [lang, setLang] = useState<"fr" | "en">("fr");
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("lang") === "en") setLang("en");
    setReady(true);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = lang === "fr" ? "Easy Travel Agency | Visas, études et voyages" : "Easy Travel Agency | Visas, studies and travel";
  }, [lang]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [destinationFilter, setDestinationFilter] = useState("Toutes");
  const [selectedDestination, setSelectedDestination] = useState<Destination | null>(null);
  const t = useMemo(() => copy[lang], [lang]);
  const visibleDestinations =
    destinationFilter === "Toutes"
      ? destinations
      : destinations.filter((destination) => destination.region === destinationFilter);

  function submitRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const message =
      lang === "fr"
        ? `Bonjour Easy Travel Agency,\n\nJe souhaite recevoir un accompagnement.\n• Nom : ${form.get("name")}\n• Destination/service : ${form.get("destination")}\n• Date souhaitée : ${form.get("date") || "À préciser"}\n• Nombre de voyageurs : ${form.get("travelers")}`
        : `Hello Easy Travel Agency,\n\nI would like assistance.\n• Name: ${form.get("name")}\n• Destination/service: ${form.get("destination")}\n• Preferred date: ${form.get("date") || "To be confirmed"}\n• Travelers: ${form.get("travelers")}`;
    window.open(whatsappUrl(message), "_blank", "noopener,noreferrer");
  }

  return (
    <main>
      <div className="topline">
        <div className="shell topline-inner">
          <div className="top-contact">
            <a href="tel:+243818403779">+243 818 403 779</a>
            <span />
            <a href="mailto:Easytravelagencyinfo@gmail.com">
              Easytravelagencyinfo@gmail.com
            </a>
          </div>
          <a className="locations" href="/#services">Easy Services Global</a>
        </div>
      </div>

      <header className="header">
        <div className="shell header-inner">
          <a className="brand" href="#accueil" aria-label="Easy Travel Agency">
            <img src="/travel/assets/logo.png" alt="Logo Easy Travel Agency" />
          </a>
          <nav className={menuOpen ? "nav open" : "nav"} aria-label="Navigation principale">
            {t.nav.map((item, index) => (
              <a
                key={item}
                href={["#accueil", "#services", "#destinations", "#apropos", "#contact"][index]}
                onClick={() => setMenuOpen(false)}
              >
                {item}
              </a>
            ))}
          </nav>
          <div className="header-actions">
            <div className="languages" aria-label="Choix de langue">
              <button aria-pressed={lang === "fr"} className={lang === "fr" ? "active" : ""} onClick={() => setLang("fr")}>
                FR
              </button>
              <span>/</span>
              <button aria-pressed={lang === "en"} className={lang === "en" ? "active" : ""} onClick={() => setLang("en")}>
                EN
              </button>
            </div>
            <a className="mini-wa" href={whatsappUrl("Bonjour Easy Travel Agency")} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
            <button
              className="menu-button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Ouvrir le menu"
              aria-expanded={menuOpen}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      <section className="hero" id="accueil">
        <div className="hero-shade" />
        <div className="shell hero-layout">
          <div className="hero-copy">
            <div className="eyebrow light">{t.badge}</div>
            <h1>
              {t.titleA}
              <br />
              <em>{t.titleB}</em>
            </h1>
            <p>{t.intro}</p>
            <div className="hero-buttons">
              <a className="button gold" href="#demande">
                {t.heroPrimary} <span>↗</span>
              </a>
              <a className="button ghost" href="#services">
                {t.heroSecondary}
              </a>
            </div>
            <div className="trust-row">
              {t.trust.map((item) => (
                <span key={item}>✓ {item}</span>
              ))}
            </div>
          </div>

          <form className="request-card" id="demande" inert={!ready} onSubmit={submitRequest}>
            <div className="eyebrow">{t.formEyebrow}</div>
            <h2>{t.formTitle}</h2>
            <p>{t.formText}</p>
            <label>
              {t.name}
              <input name="name" type="text" autoComplete="name" placeholder={lang === "fr" ? "Votre nom" : "Your name"} required />
            </label>
            <label>
              {t.destination}
              <select name="destination" defaultValue="" required>
                <option value="" disabled>
                  {t.select}
                </option>
                {destinationOptions.map((destination) => (
                  <option key={destination}>{destination}</option>
                ))}
                <option>Billet d’avion international</option>
                <option>Autre destination</option>
              </select>
            </label>
            <div className="form-grid">
              <label>
                {t.date}
                <input name="date" type="date" />
              </label>
              <label>
                {t.travelers}
                <select name="travelers" defaultValue="1 personne">
                  <option>1 personne</option>
                  <option>2 personnes</option>
                  <option>Famille / groupe</option>
                </select>
              </label>
            </div>
            <button className="button gold form-submit" type="submit">
              {t.submit} <span>↗</span>
            </button>
            <small>{lang === "fr" ? "Vérifiez votre message dans WhatsApp avant l’envoi. Aucun paiement en ligne." : "Review your message in WhatsApp before sending. No online payments."}</small>
          </form>
        </div>
      </section>

      <section className="service-strip" aria-label="Avantages">
        <div className="shell strip-grid">
          <div><strong>01</strong><span>Conseil selon votre profil</span></div>
          <div><strong>02</strong><span>Documents expliqués clairement</span></div>
          <div><strong>03</strong><span>Suivi avant le départ</span></div>
        </div>
      </section>

      <section className="section services" id="services">
        <div className="shell">
          <div className="section-heading split">
            <div>
              <div className="eyebrow">{t.servicesEyebrow}</div>
              <h2>{t.servicesTitle}</h2>
            </div>
            <p>
              Nous réunissons les services essentiels pour vous éviter les démarches dispersées
              et vous faire avancer avec clarté.
            </p>
          </div>
          <div className="services-grid">
            {services.map((service, index) => (
              <article className="service-card" key={service.title}>
                <div className="service-icon">{service.icon}</div>
                <div className="card-number">0{index + 1}</div>
                <h3>{service.title}</h3>
                <p>{service.text}</p>
                <a href={whatsappUrl(`Bonjour, je souhaite des informations sur : ${service.title}`)} target="_blank" rel="noopener noreferrer">
                  En savoir plus <span>→</span>
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section destinations" id="destinations">
        <div className="shell">
          <div className="section-heading center">
            <div className="eyebrow">{t.destinationsEyebrow}</div>
            <h2>{t.destinationsTitle}</h2>
            <p className="destination-lead">
              Explorez nos principales destinations et consultez les documents généralement
              demandés avant de parler à un conseiller.
            </p>
          </div>
          <div className="destination-filters" aria-label="Filtrer les destinations">
            {destinationFilters.map((filter) => (
              <button
                className={destinationFilter === filter ? "active" : ""}
                key={filter}
                aria-pressed={destinationFilter === filter}
                onClick={() => setDestinationFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>
          <div className="destination-catalog">
            {visibleDestinations.map((destination) => (
              <article className="destination-tile" key={destination.slug}>
                <div className="destination-media">
                  <img loading="lazy" src={destination.image} alt={`Destination ${destination.country}`} />
                  <span className="destination-region">{destination.region}</span>
                </div>
                <div className="destination-tile-body">
                  <div className="destination-meta">
                    <span>{destination.flag}</span>
                    <small>{destination.visa}</small>
                  </div>
                  <h3>{destination.country}</h3>
                  <p>{destination.highlight}</p>
                  <button onClick={() => setSelectedDestination(destination)}>
                    Voir les détails <b>↗</b>
                  </button>
                </div>
              </article>
            ))}
          </div>
          <div className="requirements-notice">
            <strong>Information importante</strong>
            <p>
              Les listes de documents sont indicatives. Les exigences, délais, tarifs et décisions
              relèvent des autorités compétentes et peuvent changer selon la nationalité, le profil
              et la date de dépôt. Easy Travel Agency fournit un accompagnement, sans garantir
              l’obtention du visa.
            </p>
          </div>
        </div>
      </section>

      <section className="section process">
        <div className="shell process-layout">
          <div className="process-intro">
            <div className="eyebrow">{t.processEyebrow}</div>
            <h2>{t.processTitle}</h2>
            <p>
              À chaque étape, vous savez quoi préparer et quelle est la prochaine action.
            </p>
            <a className="text-link" href="#demande">Commencer maintenant →</a>
          </div>
          <div className="steps">
            {steps.map(([number, title, text]) => (
              <article className="step" key={number}>
                <strong>{number}</strong>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="about" id="apropos">
        <div className="about-image" role="img" aria-label="Avion sur une piste d'aéroport" />
        <div className="about-panel">
          <div className="eyebrow light">{t.aboutEyebrow}</div>
          <h2>{t.aboutTitle}</h2>
          <p>
            Easy Travel Agency relie Dubaï, Kinshasa et le monde avec une méthode fondée sur
            l’écoute, la transparence et le suivi personnalisé.
          </p>
          <div className="about-points">
            <div><b>✓</b><span><strong>Conseils adaptés</strong> à votre situation et votre destination.</span></div>
            <div><b>✓</b><span><strong>Communication directe</strong> avec notre équipe sur WhatsApp.</span></div>
            <div><b>✓</b><span><strong>Service international</strong> pour visas, études et voyages.</span></div>
          </div>
        </div>
      </section>

      <section className="section final-cta" id="contact">
        <div className="shell final-box">
          <div>
            <div className="eyebrow light">Easy Travel Agency</div>
            <h2>{t.finalTitle}</h2>
            <p>{t.finalText}</p>
          </div>
          <a className="button gold" href={whatsappUrl("Bonjour Easy Travel Agency, je souhaite parler à un conseiller.")} target="_blank" rel="noopener noreferrer">
            {t.cta} <span>↗</span>
          </a>
        </div>
      </section>

      <footer>
        <div className="shell footer-grid">
          <div className="footer-brand">
            <img src="/travel/assets/logo.png" alt="Easy Travel Agency" />
            <p>Global Visa | Voyages<br />Dubaï | Kinshasa | Monde</p>
          </div>
          <div>
            <h3>Navigation</h3>
            <a href="#services">Services</a>
            <a href="#destinations">Destinations</a>
            <a href="#apropos">À propos</a>
          </div>
          <div>
            <h3>Contact</h3>
            <a href="tel:+243818403779">+243 818 403 779</a>
            <a href="mailto:Easytravelagencyinfo@gmail.com">Easytravelagencyinfo@gmail.com</a>
            <a href="https://www.tiktok.com/@easy.travel11" target="_blank" rel="noopener noreferrer">TikTok @easy.travel11</a>
          </div>
        </div>
        <div className="shell copyright">
          <span>© 2026 Easy Travel Agency</span>
          <span>Votre partenaire de confiance pour le monde entier.</span>
        </div>
      </footer>

      <a
        className="floating-wa"
        href={whatsappUrl("Bonjour Easy Travel Agency, je souhaite avoir des informations.")}
        target="_blank" rel="noopener noreferrer"
        aria-label="Contacter Easy Travel Agency sur WhatsApp"
      >
        <span>◔</span>
        <b>WhatsApp</b>
      </a>

      {selectedDestination && (
        <div
          className="destination-modal"
          role="dialog"
          aria-modal="true"
          aria-label={`Informations visa ${selectedDestination.country}`}
          onClick={() => setSelectedDestination(null)}
        >
          <div className="modal-card" onClick={(event) => event.stopPropagation()}>
            <button
              className="modal-close"
              onClick={() => setSelectedDestination(null)}
              aria-label="Fermer"
            >
              ×
            </button>
            <div className="modal-visual">
              <img
                src={selectedDestination.image}
                alt={`Vue de ${selectedDestination.country}`}
              />
              <div>
                <span>{selectedDestination.flag} {selectedDestination.region}</span>
                <h2>{selectedDestination.country}</h2>
                <p>{selectedDestination.visa}</p>
              </div>
            </div>
            <div className="modal-content">
              <div className="eyebrow">Checklist indicative</div>
              <h3>Documents généralement demandés</h3>
              <ul>
                {selectedDestination.documents.map((document) => (
                  <li key={document}><span>✓</span>{document}</li>
                ))}
              </ul>
              <div className="modal-note">
                <strong>À retenir</strong>
                <p>{selectedDestination.note}</p>
              </div>
              <a
                className="button gold"
                href={whatsappUrl(
                  `Bonjour Easy Travel Agency, je souhaite une étude personnalisée pour : ${selectedDestination.country} (${selectedDestination.visa}).`,
                )}
                target="_blank" rel="noopener noreferrer"
              >
                Demander une étude sur WhatsApp <span>↗</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
