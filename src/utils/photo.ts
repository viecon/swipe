export interface Photo {
  id: string
  name: string
  url: string
  file: File
}

export function readPhotosFromFiles(files: FileList): Promise<Photo[]> {
  const promises = Array.from(files).map((file) => {
    return new Promise<Photo>((resolve) => {
      const url = URL.createObjectURL(file)
      resolve({
        id: crypto.randomUUID(),
        name: file.name,
        url,
        file,
      })
    })
  })
  return Promise.all(promises)
}

export function revokePhotoUrls(photos: Photo[]) {
  photos.forEach((p) => URL.revokeObjectURL(p.url))
}
