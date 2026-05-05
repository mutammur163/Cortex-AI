/**
 * CognitiveContext — shares the latest cognitive analysis result
 * across the app so RightPanel can update reactively.
 *
 * Any component can call useCognitive() to push a new result;
 * RightPanel listens to it to refresh its live data.
 */
import { createContext, useContext, useState, useCallback } from 'react'

const CognitiveContext = createContext(null)

export function CognitiveProvider({ children }) {
  const [latestResult, setLatestResult] = useState(null)

  const pushCognitiveResult = useCallback((result) => {
    setLatestResult(result)
  }, [])

  return (
    <CognitiveContext.Provider value={{ latestResult, pushCognitiveResult }}>
      {children}
    </CognitiveContext.Provider>
  )
}

export function useCognitive() {
  const ctx = useContext(CognitiveContext)
  if (!ctx) throw new Error('useCognitive must be used inside CognitiveProvider')
  return ctx
}
