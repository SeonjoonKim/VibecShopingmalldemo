import { useCallback, useEffect, useState } from 'react'

const WIDGET_SCRIPT_ID = 'cloudinary-upload-widget'
const WIDGET_SCRIPT_SRC = 'https://upload-widget.cloudinary.com/global/all.js'

const loadCloudinaryScript = () => {
  if (window.cloudinary) {
    return Promise.resolve()
  }

  const existingScript = document.getElementById(WIDGET_SCRIPT_ID)
  if (existingScript) {
    return new Promise((resolve, reject) => {
      existingScript.addEventListener('load', () => resolve())
      existingScript.addEventListener('error', () => reject(new Error('Cloudinary 스크립트 로드에 실패했습니다.')))
    })
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.id = WIDGET_SCRIPT_ID
    script.src = WIDGET_SCRIPT_SRC
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Cloudinary 스크립트 로드에 실패했습니다.'))
    document.body.appendChild(script)
  })
}

function CloudinaryImageUpload({ value, onChange, onError }) {
  const [isReady, setIsReady] = useState(Boolean(window.cloudinary))
  const [isUploading, setIsUploading] = useState(false)

  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET
  const isConfigured = Boolean(cloudName && uploadPreset)

  useEffect(() => {
    if (!isConfigured) {
      return
    }

    loadCloudinaryScript()
      .then(() => setIsReady(true))
      .catch((error) => onError?.(error.message))
  }, [isConfigured, onError])

  const openUploadWidget = useCallback(() => {
    if (!isConfigured) {
      onError?.('Cloudinary 환경 변수가 설정되지 않았습니다.')
      return
    }

    if (!window.cloudinary) {
      onError?.('Cloudinary 위젯을 불러오는 중입니다. 잠시 후 다시 시도해주세요.')
      return
    }

    const widget = window.cloudinary.createUploadWidget(
      {
        cloudName,
        uploadPreset,
        sources: ['local', 'url', 'camera'],
        multiple: false,
        cropping: false,
        resourceType: 'image',
        clientAllowedFormats: ['jpg', 'jpeg', 'png', 'webp', 'gif'],
        maxFileSize: 5000000,
      },
      (error, result) => {
        if (error) {
          setIsUploading(false)
          onError?.(error.message || '이미지 업로드에 실패했습니다.')
          return
        }

        if (result.event === 'queues-start') {
          setIsUploading(true)
        }

        if (result.event === 'success') {
          onChange(result.info.secure_url)
          setIsUploading(false)
        }

        if (result.event === 'close' || result.event === 'abort') {
          setIsUploading(false)
        }
      }
    )

    widget.open()
  }, [cloudName, uploadPreset, isConfigured, onChange, onError])

  const handleRemoveImage = () => {
    onChange('')
  }

  return (
    <div className="admin-image-upload">
      <div className="admin-image-upload-actions">
        <button
          type="button"
          className="admin-primary-button"
          onClick={openUploadWidget}
          disabled={!isConfigured || !isReady || isUploading}
        >
          {isUploading ? '업로드 중...' : 'Cloudinary로 이미지 업로드'}
        </button>
        {value && (
          <button type="button" className="admin-secondary-button" onClick={handleRemoveImage}>
            이미지 제거
          </button>
        )}
      </div>

      {!isConfigured && (
        <p className="admin-image-upload-hint error">
          `.env`에 `VITE_CLOUDINARY_CLOUD_NAME`과 `VITE_CLOUDINARY_UPLOAD_PRESET`을 설정해주세요.
        </p>
      )}

      {value ? (
        <div className="admin-image-preview">
          <p>이미지 미리보기</p>
          <img src={value} alt="업로드된 상품 이미지 미리보기" />
        </div>
      ) : (
        <div className="admin-image-upload-placeholder">
          <p>업로드된 이미지가 없습니다.</p>
          <span>버튼을 눌러 상품 이미지를 추가하세요.</span>
        </div>
      )}
    </div>
  )
}

export default CloudinaryImageUpload
