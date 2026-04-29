import { Link } from 'react-router-dom'
import { FiActivity, FiCalendar, FiUsers, FiTrendingUp, FiShield, FiMapPin, FiPhone, FiMail, FiClock, FiStar, FiCheck, FiX } from 'react-icons/fi'

export default function Landing() {

  const cours = [
    { nom: 'Yoga', categorie: 'Yoga', coach: 'Sarah M.', duree: '60 min', niveau: 'Tous niveaux', places: 8, note: 4.8, couleur: 'bg-purple-500' },
    { nom: 'Cardio HIIT', categorie: 'Cardio', coach: 'Marc D.', duree: '45 min', niveau: 'Intermédiaire', places: 2, note: 4.2, couleur: 'bg-red-500' },
    { nom: 'Zumba', categorie: 'Zumba', coach: 'Lisa K.', duree: '60 min', niveau: 'Tous niveaux', places: 5, note: 4.5, couleur: 'bg-amber-500' },
  ]

  const coachs = [
    { nom: 'Sarah M.', specialite: 'Yoga & Pilates', note: 4.8, exp: '3 ans', initiales: 'SM', couleur: 'from-purple-400 to-purple-600' },
    { nom: 'Marc D.', specialite: 'Cardio & HIIT', note: 4.2, exp: '5 ans', initiales: 'MD', couleur: 'from-blue-400 to-blue-600' },
    { nom: 'Lisa K.', specialite: 'Zumba & Danse', note: 4.5, exp: '4 ans', initiales: 'LK', couleur: 'from-green-400 to-green-600' },
    { nom: 'Tom R.', specialite: 'Boxe & MMA', note: 3.8, exp: '7 ans', initiales: 'TR', couleur: 'from-red-400 to-red-600' },
  ]

  const plans = [
    {
      nom: 'Basic', prix: '25 000', duree: '30 jours',
      features: [
        { label: 'Accès salle illimité', inclus: true },
        { label: 'Vestiaires inclus', inclus: true },
        { label: 'Accès aux cours', inclus: false },
        { label: 'Coaching personnalisé', inclus: false },
        { label: 'Réservation en ligne', inclus: false },
      ],
      populaire: false
    },
    {
      nom: 'Standard', prix: '40 000', duree: '30 jours',
      features: [
        { label: 'Accès salle illimité', inclus: true },
        { label: 'Vestiaires inclus', inclus: true },
        { label: '8 cours par mois', inclus: true },
        { label: 'Réservation en ligne', inclus: true },
        { label: 'Coaching personnalisé', inclus: false },
      ],
      populaire: true
    },
    {
      nom: 'Premium', prix: '60 000', duree: '30 jours',
      features: [
        { label: 'Accès salle illimité', inclus: true },
        { label: 'Vestiaires inclus', inclus: true },
        { label: 'Cours illimités', inclus: true },
        { label: 'Coaching personnalisé', inclus: true },
        { label: 'Réservation en ligne', inclus: true },
      ],
      populaire: false
    },
  ]

  const temoignages = [
    { nom: 'Jean R.', depuis: '2024', note: 5, initiales: 'JR', plan: 'Premium', commentaire: 'GymPro a transformé ma routine sportive. Les coachs sont vraiment excellents et très professionnels !' },
    { nom: 'Marie S.', depuis: '2023', note: 5, initiales: 'MS', plan: 'Standard', commentaire: 'La réservation en ligne est super pratique. Je ne rate plus jamais mes cours !' },
    { nom: 'Paul A.', depuis: '2024', note: 4, initiales: 'PA', plan: 'Basic', commentaire: 'Excellent rapport qualité-prix. Les installations sont modernes. Je recommande vivement !' },
  ]

  return (
    <div className="min-h-screen font-inter">

      {/* ─── NAVBAR ─────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-dark-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
              <FiActivity className="text-white text-lg" />
            </div>
            <span className="text-dark-800 text-xl font-bold">GymPro</span>
          </div>

          {/* Links */}
          <div className="hidden md:flex items-center gap-8">
            {['Accueil', 'Cours', 'Coachs', 'Tarifs', 'Contact'].map((link) => (
              <a key={link} href={`#${link.toLowerCase()}`}
                className="text-dark-400 text-sm hover:text-primary-500 transition-colors">
                {link}
              </a>
            ))}
          </div>

          {/* Boutons */}
          <div className="flex items-center gap-3">
            <Link to="/login" className="btn-secondary text-sm px-4 py-2">
              Se connecter
            </Link>
            <Link to="/inscription" className="btn-primary text-sm px-4 py-2">
              S'inscrire
            </Link>
          </div>
        </div>
      </nav>

      {/* ─── HERO ───────────────────────────────────────── */}
      <section id="accueil" className="min-h-screen bg-gradient-to-br from-dark-900 to-dark-800 
                                        flex items-center pt-16 relative overflow-hidden">
        {/* Pattern */}
        <div className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `repeating-linear-gradient(
              45deg, #ffffff 0px, #ffffff 1px,
              transparent 1px, transparent 20px
            )`
          }}
        />

        <div className="max-w-7xl mx-auto px-6 py-20 w-full relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

            {/* Contenu gauche */}
            <div>
              <div className="inline-flex items-center gap-2 bg-primary-500 bg-opacity-20
                              border border-primary-500 border-opacity-40
                              rounded-full px-4 py-2 mb-6">
                <span className="text-primary-500 text-sm font-semibold">
                  🏋️ Salle de sport N°1 à Antananarivo
                </span>
              </div>

              <h1 className="text-white text-5xl font-bold leading-tight mb-6">
                Transformez votre corps,
                <br />
                <span className="text-primary-500">Dépassez vos limites</span>
              </h1>

              <p className="text-gray-400 text-lg leading-relaxed mb-8">
                Rejoignez GymPro et accédez à plus de 30 cours variés,
                15 coachs certifiés et un suivi personnalisé de votre progression.
              </p>

              <div className="flex gap-4 mb-12">
                <Link to="/inscription"
                  className="btn-primary px-8 py-3 text-base">
                  Commencer maintenant →
                </Link>
                <a href="#cours"
                  className="flex items-center gap-2 text-white border border-white 
                             border-opacity-40 rounded-lg px-8 py-3 text-base
                             hover:bg-white hover:bg-opacity-10 transition-all">
                  ▶ Voir nos cours
                </a>
              </div>

              {/* Stats */}
              <div className="flex gap-8">
                {[
                  { value: '500+', label: 'Membres actifs' },
                  { value: '15+', label: 'Coachs certifiés' },
                  { value: '30+', label: 'Cours disponibles' },
                ].map((s, i) => (
                  <div key={i}>
                    <p className="text-white text-3xl font-bold">{s.value}</p>
                    <p className="text-gray-400 text-sm">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Carte flottante droite */}
            <div className="hidden lg:block">
              <div className="bg-white rounded-2xl p-6 shadow-2xl">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-dark-800 text-lg font-bold">Séances du jour</h3>
                  <span className="text-dark-400 text-sm">26 Avr 2026</span>
                </div>
                <div className="flex flex-col gap-3">
                  {[
                    { heure: '08:00', cours: 'Yoga', coach: 'Sarah M.', places: '8 places', couleur: 'bg-purple-500' },
                    { heure: '10:00', cours: 'Cardio HIIT', coach: 'Marc D.', places: '2 places', couleur: 'bg-red-500' },
                    { heure: '17:00', cours: 'Zumba', coach: 'Lisa K.', places: '5 places', couleur: 'bg-amber-500' },
                    { heure: '19:00', cours: 'Boxe', coach: 'Tom R.', places: 'COMPLET', couleur: 'bg-pink-500' },
                  ].map((s, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 bg-dark-50 rounded-xl">
                      <div className={`w-2 h-10 ${s.couleur} rounded-full flex-shrink-0`} />
                      <span className="bg-primary-50 text-primary-500 text-xs font-bold
                                       px-2 py-1 rounded-lg w-14 text-center">
                        {s.heure}
                      </span>
                      <div className="flex-1">
                        <p className="text-dark-800 text-sm font-semibold">{s.cours}</p>
                        <p className="text-dark-400 text-xs">{s.coach}</p>
                      </div>
                      <span className={`text-xs font-semibold px-2 py-1 rounded-full
                        ${s.places === 'COMPLET'
                          ? 'bg-red-50 text-red-500'
                          : 'bg-secondary-50 text-secondary-500'
                        }`}>
                        {s.places}
                      </span>
                    </div>
                  ))}
                </div>
                <Link to="/inscription"
                  className="btn-primary w-full mt-4 h-10 flex items-center justify-center text-sm">
                  Voir le planning complet
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── INFO SALLE ─────────────────────────────────── */}
      <section className="bg-white py-10 border-b border-dark-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              {
                icon: <FiClock className="text-primary-500 text-3xl" />,
                titre: 'Horaires d\'ouverture',
                lignes: ['Lun - Ven: 06:00 - 21:00', 'Sam: 08:00 - 18:00', 'Dim: Fermé']
              },
              {
                icon: <FiMapPin className="text-secondary-500 text-3xl" />,
                titre: 'Notre adresse',
                lignes: ['Lot 123, Analakely', 'Antananarivo 101', 'Madagascar']
              },
              {
                icon: <FiPhone className="text-amber-500 text-3xl" />,
                titre: 'Nous contacter',
                lignes: ['+261 20 22 000 00', '+261 34 00 000 00', 'contact@gympro.mg']
              },
              {
                icon: <FiUsers className="text-primary-500 text-3xl" />,
                titre: 'Notre salle',
                lignes: ['4 salles disponibles', '150 personnes max', 'Équipements modernes']
              },
            ].map((item, i) => (
              <div key={i} className="flex flex-col items-center text-center gap-3">
                <div className="w-14 h-14 bg-dark-50 rounded-2xl flex items-center justify-center">
                  {item.icon}
                </div>
                <p className="text-dark-800 font-bold text-base">{item.titre}</p>
                {item.lignes.map((l, j) => (
                  <p key={j} className="text-dark-400 text-sm">{l}</p>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FEATURES ───────────────────────────────────── */}
      <section className="py-20 bg-dark-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <p className="text-primary-500 text-sm font-bold tracking-wider mb-2">
              POURQUOI GYMPRO ?
            </p>
            <h2 className="text-dark-800 text-4xl font-bold mb-4">
              Tout pour atteindre vos objectifs
            </h2>
            <p className="text-dark-400 text-lg">
              Une plateforme complète pour votre parcours fitness
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: <FiCalendar />, titre: 'Réservation facile', desc: 'Réservez vos cours en ligne 24h/24 et 7j/7 depuis votre téléphone', couleur: 'bg-primary-50 text-primary-500' },
              { icon: <FiUsers />, titre: 'Coachs certifiés', desc: '15 coachs expérimentés et certifiés pour vous accompagner', couleur: 'bg-secondary-50 text-secondary-500' },
              { icon: <FiTrendingUp />, titre: 'Suivi personnalisé', desc: 'Suivez votre progression et vos performances en temps réel', couleur: 'bg-amber-50 text-amber-500' },
              { icon: <FiShield />, titre: 'Abonnements flexibles', desc: 'Des formules adaptées à tous les budgets, sans engagement', couleur: 'bg-primary-50 text-primary-500' },
            ].map((f, i) => (
              <div key={i} className="card p-7 hover:shadow-lg transition-shadow">
                <div className={`w-14 h-14 ${f.couleur} rounded-2xl flex items-center 
                                justify-center text-2xl mb-4`}>
                  {f.icon}
                </div>
                <h3 className="text-dark-800 text-lg font-bold mb-2">{f.titre}</h3>
                <p className="text-dark-400 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── COURS ──────────────────────────────────────── */}
      <section id="cours" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <p className="text-secondary-500 text-sm font-bold tracking-wider mb-2">
              NOS COURS
            </p>
            <h2 className="text-dark-800 text-4xl font-bold mb-4">
              Découvrez nos cours
            </h2>
            <p className="text-dark-400 text-lg">
              Plus de 30 cours pour tous les niveaux et objectifs
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {cours.map((c, i) => (
              <div key={i} className="card overflow-hidden hover:shadow-lg transition-shadow">
                {/* Image */}
                <div className="h-48 bg-gradient-to-br from-dark-800 to-dark-900 relative">
                  <span className={`absolute top-3 left-3 ${c.couleur} text-white 
                                   text-xs font-bold px-3 py-1 rounded-full`}>
                    {c.categorie}
                  </span>
                  <span className="absolute top-3 right-3 bg-white text-dark-800
                                   text-xs font-medium px-3 py-1 rounded-lg">
                    {c.niveau}
                  </span>
                  <span className="absolute bottom-3 right-3 bg-black bg-opacity-50
                                   text-white text-xs px-2 py-1 rounded-lg">
                    {c.duree}
                  </span>
                </div>

                {/* Body */}
                <div className="p-5">
                  <h3 className="text-dark-800 text-lg font-bold mb-1">{c.nom}</h3>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 bg-primary-50 rounded-full flex items-center 
                                      justify-center text-primary-500 text-xs font-bold">
                        {c.coach.split(' ')[0][0]}
                      </div>
                      <span className="text-dark-400 text-sm">{c.coach}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <FiStar className="text-amber-400 text-sm" />
                      <span className="text-dark-400 text-sm">{c.note}</span>
                    </div>
                  </div>

                  <div className="h-px bg-dark-100 mb-3" />

                  {/* Disponibilité */}
                  <div className="mb-4">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-dark-400">Places disponibles</span>
                      <span className={c.places <= 3 ? 'text-amber-500 font-semibold' : 'text-secondary-500 font-semibold'}>
                        {c.places} places
                      </span>
                    </div>
                    <div className="h-1.5 bg-dark-100 rounded-full">
                      <div className={`h-full rounded-full ${c.places <= 3 ? 'bg-amber-500' : 'bg-secondary-500'}`}
                        style={{ width: `${(c.places / 20) * 100}%` }} />
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Link to="/inscription"
                      className="btn-primary flex-1 h-10 flex items-center justify-center text-sm">
                      Réserver
                    </Link>
                    <button className="btn-secondary h-10 px-4 text-sm">
                      Détails
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center">
            <Link to="/inscription"
              className="btn-secondary px-8 py-3 text-base inline-flex items-center gap-2">
              Voir tous nos cours →
            </Link>
          </div>
        </div>
      </section>

      {/* ─── COACHS ─────────────────────────────────────── */}
      <section id="coachs" className="py-20 bg-dark-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <p className="text-primary-500 text-sm font-bold tracking-wider mb-2">
              NOS COACHS
            </p>
            <h2 className="text-dark-800 text-4xl font-bold mb-4">
              Une équipe de professionnels
            </h2>
            <p className="text-dark-400 text-lg">
              Des experts passionnés à votre service
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {coachs.map((c, i) => (
              <div key={i} className="card p-6 text-center hover:shadow-lg transition-shadow">
                <div className={`w-20 h-20 bg-gradient-to-br ${c.couleur} rounded-full 
                                flex items-center justify-center text-white text-2xl 
                                font-bold mx-auto mb-4`}>
                  {c.initiales}
                </div>
                <h3 className="text-dark-800 text-lg font-bold mb-1">{c.nom}</h3>
                <span className="badge-primary text-xs mb-3 inline-block">{c.specialite}</span>
                <div className="flex items-center justify-center gap-1 mb-3">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <FiStar key={s}
                      className={s <= Math.floor(c.note) ? 'text-amber-400' : 'text-dark-100'}
                    />
                  ))}
                  <span className="text-dark-400 text-sm ml-1">({c.note})</span>
                </div>
                <span className="text-dark-400 text-sm">{c.exp} d'expérience</span>
                <button className="btn-secondary w-full mt-4 h-10 text-sm">
                  Voir profil
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── TARIFS ─────────────────────────────────────── */}
      <section id="tarifs" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <p className="text-secondary-500 text-sm font-bold tracking-wider mb-2">
              NOS TARIFS
            </p>
            <h2 className="text-dark-800 text-4xl font-bold mb-4">
              Choisissez votre formule
            </h2>
            <p className="text-dark-400 text-lg">
              Sans engagement, résiliable à tout moment
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {plans.map((p, i) => (
              <div key={i} className={`relative rounded-2xl p-8 
                ${p.populaire
                  ? 'bg-white border-2 border-primary-500 shadow-xl'
                  : 'card'
                }`}>
                {p.populaire && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <span className="bg-gradient-to-r from-primary-500 to-primary-600
                                     text-white text-xs font-bold px-4 py-1.5 rounded-full">
                      LE PLUS POPULAIRE
                    </span>
                  </div>
                )}

                <p className={`text-sm font-bold tracking-wider mb-2
                  ${p.populaire ? 'text-primary-500' : 'text-dark-400'}`}>
                  {p.nom.toUpperCase()}
                </p>
                <div className="flex items-end gap-1 mb-1">
                  <span className="text-dark-800 text-4xl font-bold">{p.prix}</span>
                  <span className="text-dark-400 text-base mb-1">Ar/mois</span>
                </div>
                <p className="text-dark-400 text-sm mb-6">{p.duree}</p>

                <div className="h-px bg-dark-100 mb-6" />

                <div className="flex flex-col gap-3 mb-8">
                  {p.features.map((f, j) => (
                    <div key={j} className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center
                        flex-shrink-0 ${f.inclus ? 'bg-secondary-50' : 'bg-dark-50'}`}>
                        {f.inclus
                          ? <FiCheck className="text-secondary-500 text-xs" />
                          : <FiX className="text-dark-200 text-xs" />
                        }
                      </div>
                      <span className={`text-sm ${f.inclus ? 'text-dark-800' : 'text-dark-200 line-through'}`}>
                        {f.label}
                      </span>
                    </div>
                  ))}
                </div>

                <Link to="/inscription"
                  className={`w-full h-11 flex items-center justify-center 
                             rounded-lg text-sm font-semibold transition-all
                    ${p.populaire
                      ? 'btn-primary'
                      : 'btn-secondary'
                    }`}>
                  Choisir {p.nom}
                </Link>
              </div>
            ))}
          </div>

          <div className="text-center mt-8">
            <p className="text-dark-400 text-sm">
              🛡️ Sans engagement · Résiliable à tout moment · Paiement sécurisé
            </p>
          </div>
        </div>
      </section>

      {/* ─── TÉMOIGNAGES ────────────────────────────────── */}
      <section className="py-20 bg-dark-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <p className="text-secondary-500 text-sm font-bold tracking-wider mb-2">
              TÉMOIGNAGES
            </p>
            <h2 className="text-dark-800 text-4xl font-bold mb-4">
              Ils nous font confiance
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {temoignages.map((t, i) => (
              <div key={i} className="card p-6">
                <div className="flex items-center gap-1 mb-3">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <FiStar key={s}
                      className={s <= t.note ? 'text-amber-400' : 'text-dark-100'}
                    />
                  ))}
                </div>
                <p className="text-dark-400 text-4xl font-serif mb-2">"</p>
                <p className="text-dark-800 text-sm leading-relaxed mb-4 -mt-4">
                  {t.commentaire}
                </p>
                <div className="h-px bg-dark-100 mb-4" />
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600
                                  rounded-full flex items-center justify-center
                                  text-white text-sm font-bold">
                    {t.initiales}
                  </div>
                  <div>
                    <p className="text-dark-800 text-sm font-bold">{t.nom}</p>
                    <p className="text-dark-400 text-xs">Membre depuis {t.depuis}</p>
                  </div>
                  <span className="badge-primary ml-auto">{t.plan}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ────────────────────────────────────────── */}
      <section className="py-20 bg-gradient-to-br from-dark-900 to-dark-800">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h2 className="text-white text-4xl font-bold mb-4">
            Prêt à commencer votre transformation ?
          </h2>
          <p className="text-gray-400 text-lg mb-8">
            Rejoignez plus de 500 membres qui font confiance à GymPro
          </p>
          <div className="flex gap-4 justify-center">
            <Link to="/inscription"
              className="bg-white text-dark-800 font-semibold px-8 py-3 
                         rounded-lg hover:bg-dark-50 transition-all text-base">
              S'inscrire maintenant
            </Link>
            <a href="#contact"
              className="border border-white border-opacity-40 text-white 
                         font-semibold px-8 py-3 rounded-lg 
                         hover:bg-white hover:bg-opacity-10 transition-all text-base">
              Nous contacter
            </a>
          </div>
        </div>
      </section>

      {/* ─── FOOTER ─────────────────────────────────────── */}
      <footer id="contact" className="bg-dark-900 py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-10">

            {/* Col 1 */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
                  <FiActivity className="text-white" />
                </div>
                <span className="text-white text-lg font-bold">GymPro</span>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed mb-4">
                Votre partenaire fitness à Antananarivo.
                Transformez votre corps avec nous.
              </p>
              <div className="flex gap-3">
                {['f', 'in', 'tw', 'wa'].map((s, i) => (
                  <div key={i} className="w-9 h-9 bg-white bg-opacity-10 rounded-lg
                                          flex items-center justify-center cursor-pointer
                                          hover:bg-primary-500 transition-colors">
                    <span className="text-white text-xs font-bold">{s}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Col 2 */}
            <div>
              <h4 className="text-white font-bold mb-4">Liens rapides</h4>
              <div className="flex flex-col gap-2">
                {['Accueil', 'Nos Cours', 'Nos Coachs', 'Tarifs', 'Contact'].map((l) => (
                  <a key={l} href="#"
                    className="text-gray-400 text-sm hover:text-primary-500 transition-colors">
                    {l}
                  </a>
                ))}
              </div>
            </div>

            {/* Col 3 */}
            <div>
              <h4 className="text-white font-bold mb-4">Nos Cours</h4>
              <div className="flex flex-col gap-2">
                {['Yoga', 'Cardio HIIT', 'Zumba', 'Boxe', 'Musculation', 'Pilates'].map((l) => (
                  <a key={l} href="#"
                    className="text-gray-400 text-sm hover:text-primary-500 transition-colors">
                    {l}
                  </a>
                ))}
              </div>
            </div>

            {/* Col 4 */}
            <div>
              <h4 className="text-white font-bold mb-4">Contact</h4>
              <div className="flex flex-col gap-3">
                {[
                  { icon: <FiMapPin />, text: 'Lot 123, Analakely, Antananarivo' },
                  { icon: <FiPhone />, text: '+261 20 22 000 00' },
                  { icon: <FiMail />, text: 'contact@gympro.mg' },
                  { icon: <FiClock />, text: 'Lun-Ven: 06:00 - 21:00' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="text-primary-500">{item.icon}</span>
                    <span className="text-gray-400 text-sm">{item.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-white border-opacity-10 pt-6
                          flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-gray-400 text-sm">
              © 2026 GymPro. Tous droits réservés.
            </p>
            <div className="flex gap-4">
              <a href="#" className="text-gray-400 text-sm hover:text-white">
                Conditions d'utilisation
              </a>
              <a href="#" className="text-gray-400 text-sm hover:text-white">
                Politique de confidentialité
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}