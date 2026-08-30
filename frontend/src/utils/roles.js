export const ROLE_LABELS = {
  acheteur_pro: 'Acheteur professionnel',
  producteur: 'Producteur',
  admin: 'Opérateur Omnia',
}

export function homeRouteForRole(role) {
  if (role === 'producteur') return '/espace-producteur'
  if (role === 'admin') return '/operateur'
  return '/catalogue'
}
