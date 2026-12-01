import { useEffect, useState } from 'react'
import { getFinalistUsers } from '@/app/api/UsersApi'

export type Finalist = { id: number, firstName: string, lastName: string }

/* Shared between the logistics step (picker) and the validation step (recap),
 * so the list is fetched once per page load. Reset on failure to allow a retry. */
let finalistsPromise: Promise<Finalist[]> | null = null

const fetchFinalists = () => {
  if (!finalistsPromise) {
    finalistsPromise = getFinalistUsers()
      .then((res: any) => {
        if (!Array.isArray(res)) throw new Error('Failed to fetch finalists')
        return res as Finalist[]
      })
      .catch((err) => {
        finalistsPromise = null
        console.error(err)
        return []
      })
  }
  return finalistsPromise
}

export const finalistName = (finalists: Finalist[], id?: string) => {
  const finalist = finalists.find((f) => String(f.id) === id)
  return finalist ? `${finalist.firstName} ${finalist.lastName}` : undefined
}

export const useFinalists = () => {
  const [finalists, setFinalists] = useState<Finalist[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    fetchFinalists().then((list) => {
      if (cancelled) return
      setFinalists(list)
      setLoading(false)
    })
    return () => { cancelled = true }
  }, [])

  return { finalists, loading }
}
