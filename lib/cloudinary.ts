export function getCloudinaryUploadUrl() {
  return `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/auto/upload`
}

export async function uploadToCloudinaryUnsigned(file: File) {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('upload_preset', process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET!)

  const response = await fetch(getCloudinaryUploadUrl(), { method: 'POST', body: formData })
  if (!response.ok) throw new Error('Error al subir el archivo a Cloudinary')
  return response.json() as Promise<{ secure_url: string }>
}
