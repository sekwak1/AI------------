import React, { useState, useEffect, useMemo } from 'react'
import { Sparkles } from 'lucide-react'
import { WORKS } from './data/works'
import { CRITIC_ORDER } from './data/critics'
import { buildCustomAlternative } from './data/customHypothesisEngine'
import Navbar from './components/Navbar'
import LandingSearch from './components/LandingSearch'
import SceneTimeline from './components/SceneTimeline'
import ScenePixelPlayer from './components/ScenePixelPlayer'
import WhatIfPanel from './components/WhatIfPanel'
import ResultDashboard from './components/ResultDashboard'
import CodexModal from './components/CodexModal'

const STORAGE_KEY = 'rescene_alternate_codex_v1'

export default function App() {
  // Stage: 'landing' | 'explore' | 'simulating' | 'result'
  const [stage, setStage] = useState('landing')
  const [selectedWork, setSelectedWork] = useState(null)
  const [selectedScene, setSelectedScene] = useState(null)

  // Stage 2 state
  const [selectedAltId, setSelectedAltId] = useState(null)
  const [customHypothesis, setCustomHypothesis] = useState('')
  const [useCustom, setUseCustom] = useState(false)
  const [selectedCritics, setSelectedCritics] = useState(CRITIC_ORDER)

  // Stage 3 active alternative object
  const [activeAlternative, setActiveAlternative] = useState(null)

  // Codex (Saved Alternate History) state
  const [codexEntries, setCodexEntries] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      return raw ? JSON.parse(raw) : []
    } catch {
      return []
    }
  })
  const [isCodexOpen, setIsCodexOpen] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(codexEntries))
    } catch {
      // ignore storage quota errors
    }
  }, [codexEntries])

  const handleGoHome = () => {
    setStage('landing')
    setSelectedWork(null)
    setSelectedScene(null)
    setSelectedAltId(null)
    setCustomHypothesis('')
    setUseCustom(false)
    setActiveAlternative(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSelectWork = (work) => {
    setSelectedWork(work)
    setSelectedScene(null)
    setSelectedAltId(null)
    setCustomHypothesis('')
    setUseCustom(false)
    setActiveAlternative(null)
    setStage('explore')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSelectScene = (scene) => {
    setSelectedScene(scene)
    setSelectedAltId(scene.alternatives[0]?.id || null)
    setCustomHypothesis('')
    setUseCustom(false)
    setTimeout(() => {
      const player = document.getElementById('scene-pixel-player')
      const panel = document.getElementById('what-if-panel')
      const target = player || panel
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
      }
    }, 60)
  }

  const handleSelectAlt = (altId) => {
    setUseCustom(false)
    setSelectedAltId(altId)
  }

  const handleChangeCustom = (val) => {
    setCustomHypothesis(val)
    if (val.trim().length > 0) {
      setUseCustom(true)
    } else {
      setUseCustom(false)
    }
  }

  const handleFocusCustom = () => {
    if (customHypothesis.trim().length > 0) {
      setUseCustom(true)
    }
  }

  const handleToggleCritic = (criticId) => {
    setSelectedCritics((prev) => {
      if (prev.includes(criticId)) {
        if (prev.length === 1) return prev // Keep at least 1 critic
        return prev.filter((id) => id !== criticId)
      }
      return CRITIC_ORDER.filter((id) => prev.includes(id) || id === criticId)
    })
  }

  const handleSimulate = () => {
    if (!selectedWork || !selectedScene) return

    let resolvedAlt = null
    if (useCustom && customHypothesis.trim().length >= 3) {
      resolvedAlt = buildCustomAlternative(
        selectedWork,
        selectedScene,
        customHypothesis
      )
    } else {
      resolvedAlt =
        selectedScene.alternatives.find((a) => a.id === selectedAltId) ||
        selectedScene.alternatives[0]
    }

    if (!resolvedAlt) return

    setActiveAlternative(resolvedAlt)
    setStage('simulating')
    window.scrollTo({ top: 0, behavior: 'smooth' })

    setTimeout(() => {
      setStage('result')
    }, 650)
  }

  const handleQuickSwitchAlternative = (alt) => {
    setActiveAlternative(alt)
    setSelectedAltId(alt.id)
    setUseCustom(false)
  }

  const currentEntryKey = useMemo(() => {
    if (!selectedWork || !selectedScene || !activeAlternative) return null
    return `${selectedWork.id}::${selectedScene.id}::${activeAlternative.label}`
  }, [selectedWork, selectedScene, activeAlternative])

  const isCurrentSaved = useMemo(() => {
    if (!currentEntryKey) return false
    return codexEntries.some((entry) => entry.key === currentEntryKey)
  }, [codexEntries, currentEntryKey])

  const handleSaveToCodex = () => {
    if (!selectedWork || !selectedScene || !activeAlternative || !currentEntryKey) {
      return
    }
    if (isCurrentSaved) {
      setIsCodexOpen(true)
      return
    }

    const now = new Date()
    const formattedTime = `${now.getFullYear()}.${String(
      now.getMonth() + 1
    ).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')} ${String(
      now.getHours()
    ).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

    const newEntry = {
      id: `codex-${Date.now()}`,
      key: currentEntryKey,
      workId: selectedWork.id,
      workTitle: selectedWork.title,
      sceneId: selectedScene.id,
      sceneTitle: selectedScene.title,
      alternative: activeAlternative,
      selectedCritics: [...selectedCritics],
      savedAt: formattedTime,
    }

    setCodexEntries((prev) => [newEntry, ...prev])
  }

  const handleLoadCodexEntry = (entry) => {
    const work = WORKS.find((w) => w.id === entry.workId)
    if (!work) return
    const scene = work.scenes.find((s) => s.id === entry.sceneId)
    if (!scene) return

    setSelectedWork(work)
    setSelectedScene(scene)
    setActiveAlternative(entry.alternative)
    setSelectedAltId(entry.alternative.isCustom ? null : entry.alternative.id)
    setUseCustom(Boolean(entry.alternative.isCustom))
    setCustomHypothesis(entry.alternative.isCustom ? entry.alternative.label : '')
    setSelectedCritics(
      entry.selectedCritics?.length ? entry.selectedCritics : CRITIC_ORDER
    )
    setStage('result')
    setIsCodexOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDeleteCodexEntry = (entryId) => {
    setCodexEntries((prev) => prev.filter((item) => item.id !== entryId))
  }

  return (
    <div className="cinema-backdrop min-h-screen text-[#ece8df]">
      <Navbar
        stage={stage}
        selectedWork={selectedWork}
        selectedScene={selectedScene}
        savedCount={codexEntries.length}
        onGoHome={handleGoHome}
        onSelectWork={handleSelectWork}
        onOpenCodex={() => setIsCodexOpen(true)}
      />

      {stage === 'landing' && (
        <LandingSearch onSelectWork={handleSelectWork} />
      )}

      {stage === 'explore' && selectedWork && (
        <main className="mx-auto max-w-7xl px-4 pt-8 pb-20 sm:px-6 lg:px-8">
          <SceneTimeline
            work={selectedWork}
            selectedSceneId={selectedScene?.id || null}
            onSelectScene={handleSelectScene}
          />

          {selectedScene && (
            <>
              <ScenePixelPlayer scene={selectedScene} />
              <WhatIfPanel
                scene={selectedScene}
                selectedAltId={selectedAltId}
                customHypothesis={customHypothesis}
                useCustom={useCustom}
                selectedCritics={selectedCritics}
                onSelectAlt={handleSelectAlt}
                onChangeCustom={handleChangeCustom}
                onFocusCustom={handleFocusCustom}
                onToggleCritic={handleToggleCritic}
                onSimulate={handleSimulate}
              />
            </>
          )}
        </main>
      )}

      {stage === 'simulating' && (
        <main className="flex min-h-[75vh] flex-col items-center justify-center px-5 text-center">
          <div className="relative flex h-20 w-20 items-center justify-center rounded-full border border-[#d4af37]/40 bg-[#d4af37]/10">
            <span className="absolute inset-0 rounded-full border border-[#d4af37]/40 animate-ping" />
            <Sparkles className="h-8 w-8 text-[#f0d57c]" />
          </div>
          <h2 className="mt-6 font-serif-kr text-2xl font-bold text-[#f6f1e4]">
            서사의 분기를 재구성하고, 거장 평론회를 개회하는 중…
          </h2>
          <p className="mt-2 text-xs text-[#9ca4b7]">
            니체 · 한나 아렌트 · 마키아벨리가 바뀐 인과율을 분석하고 있습니다
          </p>
        </main>
      )}

      {stage === 'result' && selectedWork && selectedScene && activeAlternative && (
        <main className="mx-auto max-w-7xl px-4 pt-8 pb-24 sm:px-6 lg:px-8">
          <ResultDashboard
            work={selectedWork}
            scene={selectedScene}
            alternative={activeAlternative}
            selectedCritics={selectedCritics}
            isSaved={isCurrentSaved}
            onBackToTwist={() => {
              setStage('explore')
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
            onQuickSwitchAlternative={handleQuickSwitchAlternative}
            onSaveToCodex={handleSaveToCodex}
            onOpenCodex={() => setIsCodexOpen(true)}
          />
        </main>
      )}

      <CodexModal
        isOpen={isCodexOpen}
        entries={codexEntries}
        onClose={() => setIsCodexOpen(false)}
        onLoadEntry={handleLoadCodexEntry}
        onDeleteEntry={handleDeleteCodexEntry}
      />
    </div>
  )
}
