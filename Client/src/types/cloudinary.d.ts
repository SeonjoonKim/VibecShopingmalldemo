/// <reference types="vite/client" />

interface CloudinaryUploadResult {
  event: string
  info?: {
    secure_url: string
  }
}

interface CloudinaryUploadWidget {
  open: () => void
}

interface CloudinaryGlobal {
  createUploadWidget: (
    options: Record<string, unknown>,
    callback: (error: Error | null, result: CloudinaryUploadResult) => void
  ) => CloudinaryUploadWidget
}

declare global {
  interface Window {
    cloudinary?: CloudinaryGlobal
  }
}

export {}
