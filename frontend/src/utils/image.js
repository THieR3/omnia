const MAX_SIZE_BYTES = 1.5 * 1024 * 1024

export function readImageAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      resolve(null)
      return
    }
    if (!file.type.startsWith('image/')) {
      reject(new Error('Le fichier sélectionné doit être une image.'))
      return
    }
    if (file.size > MAX_SIZE_BYTES) {
      reject(new Error('Image trop volumineuse (max 1.5 Mo).'))
      return
    }
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error("Impossible de lire l'image."))
    reader.readAsDataURL(file)
  })
}
