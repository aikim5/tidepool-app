const INAT_CV_URL = 'https://api.inaturalist.org/v1/computervision/score_image'

export interface InatIdentification {
  taxon_id: number
  name: string
  common_name: string | null
  score: number // 0–1 confidence
}

export async function identifySpecies(imageFile: File): Promise<InatIdentification[]> {
  const form = new FormData()
  form.append('image', imageFile)

  const headers: HeadersInit = {}
  if (process.env.INAT_API_KEY) {
    headers['Authorization'] = `Bearer ${process.env.INAT_API_KEY}`
  }

  const res = await fetch(INAT_CV_URL, { method: 'POST', headers, body: form })

  if (!res.ok) throw new Error(`iNaturalist CV API error: ${res.status}`)

  const data = await res.json()

  return (data.results ?? []).slice(0, 5).map((r: any) => ({
    taxon_id: r.taxon.id,
    name: r.taxon.name,
    common_name: r.taxon.preferred_common_name ?? null,
    score: r.combined_score / 100,
  }))
}
