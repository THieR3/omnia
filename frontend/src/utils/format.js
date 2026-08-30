export function formatFcfa(amount) {
  const value = Math.round(amount ?? 0)
  return `${value.toLocaleString('fr-FR')} FCFA`
}

const EMOJI_KEYWORDS = [
  [/riz/i, '🌾'],
  [/mangue/i, '🥭'],
  [/tomate/i, '🍅'],
  [/oignon/i, '🧅'],
  [/mil|maïs|sorgho|céréale/i, '🌽'],
  [/poisson|thiof|thon/i, '🐟'],
  [/poulet|volaille/i, '🍗'],
  [/légume/i, '🥬'],
  [/fruit/i, '🍊'],
  [/lait/i, '🥛'],
  [/arachide/i, '🥜'],
]

export function productEmoji(nom = '') {
  const match = EMOJI_KEYWORDS.find(([pattern]) => pattern.test(nom))
  return match ? match[1] : '🌿'
}

export function formatDateTime(isoString) {
  if (!isoString) return null
  const date = new Date(isoString)
  return date.toLocaleString('fr-FR', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function nightCollectionStatus(cutoffHour = 20) {
  const now = new Date()
  const withinDeadline = now.getHours() < cutoffHour
  return {
    withinDeadline,
    message: withinDeadline
      ? `Commandez avant ${cutoffHour}h00 : collecte de nuit ce soir, livraison demain à 13h00 à l'entrepôt Omnia Dakar.`
      : `L'heure limite de ${cutoffHour}h00 est dépassée : votre collecte sera programmée demain soir, pour une livraison le surlendemain à 13h00.`,
  }
}

export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}
