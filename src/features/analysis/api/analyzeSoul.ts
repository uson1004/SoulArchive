import type { AnalyzeSoulInput, SoulAnalysisResult } from '../model/types'
import { apiRequest } from '../../../lib/api'

export async function analyzeSoul({ file, imageUrl }: AnalyzeSoulInput): Promise<SoulAnalysisResult> {
  const base64Image = await fileToBase64(file)

  return apiRequest<SoulAnalysisResult>('/api/analyze', {
    method: 'POST',
    body: JSON.stringify({
      imageBase64: base64Image,
      mimeType: file.type || 'image/jpeg',
      imageUrl,
    }),
  })
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = () => {
      const result = reader.result

      if (typeof result !== 'string') {
        reject(new Error('Failed to read uploaded file.'))
        return
      }

      const [, base64 = ''] = result.split(',')
      resolve(base64)
    }

    reader.onerror = () => {
      reject(new Error('Failed to read uploaded file.'))
    }

    reader.readAsDataURL(file)
  })
}
