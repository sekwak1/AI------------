import React, { useState, useEffect, useMemo } from 'react'
import { Sparkles } from 'lucide-react'
import { WORKS } from './data/works'
import { CRITIC_ORDER } from './data/critics'
import { buildCustomAlternative } from './data/customHypothesisEngine'
import { getSceneChoices } from './data/thirdAlternativeEngine'
import Navbar from './components/Navbar'
import LandingSearch from './components/LandingSearch'
import SceneTimeline from './components/SceneTimeline'
import ScenePixelPlayer from './components/ScenePixelPlayer'
import WhatIfPanel from './components/WhatIfPanel'
import DebateArena from './components/DebateArena'
import ResultDashboard from './components/ResultDashboard'
import ImpactPreview from './components/ImpactPreview'
import CodexModal from './components/CodexModal'

const STORAGE_KEY = 'rescene_alternate_codex_v1'

export default function App() {
  const [stage, setStage] = useState('landing')
  const [selectedWork, setSelectedWork] = useState(null)
  const [selectedScene, setSelectedScene] = useState(null)

  const [selectedAltId, setSelectedAltId] = useState(null)
  const [customHypothesis, setCustomHypothesis] = useState('')
  const [useCustom, setUseCustom] = useState(false)
  const [customOpen, setCustomOpen] = useState(false)
  const [selectedCritics, setSelectedCritics] = useState(CRITIC_ORDER)

  const [activeAlternative, setActiveAlternative] = useState(null)
  const [userVerdict, setUserVerdict] = useState(null)
  const [preferOppositeOf, setPreferOppositeOf] = useState(null)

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

  const sceneChoices = useMemo(
    () => getSceneChoices(selectedWork, selectedScene),
    [selectedWork, selectedScene]
  )

  const resetPlayState = () => {
    setSelectedAltId(null)
    setCustomHypothesis('')
    setUseCustom(false)
    setCustomOpen(false)
    setActiveAlternative(null)
    setUserVerdict(null)
    setPreferOppositeOf(null)
  }

  const handleGoHome = () => {
    setStage('landing')
    setSelectedWork(null)
    setSelectedScene(null)
    resetPlayState()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSelectWork = (work) => {
    setSelectedWork(work)
    setSelectedScene(null)
    resetPlayState()
    setStage('explore')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSelectScene = (scene) => {
    setSelectedScene(scene)
    setSelectedAltId(scene.alternatives[0]?.id || null)
    setCustomHypothesis('')
    setUseCustom(false)
    setCustomOpen(false)
    setActiveAlternative(null)
    setUserVerdict(null)
    setPreferOppositeOf(null)
    setTimeout(() => {
      const panel = document.getElementById('what-if-panel')
      if (panel) {
        panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
      }
    }, 60)
  }

  const handleSelectAlt = (altId) => {
    setUseCustom(false)
    setSelectedAltId(altId)
  }

  const handleOpenCustom = () => {
    setCustomOpen(true)
    setUseCustom(true)
    setSelectedAltId(null)
  }

  const handleChangeCustom = (val) => {
    setCustomHypothesis(val)
    setCustomOpen(true)
    setUseCustom(val.trim().length > 0)
    if (val.trim().length > 0) {
      setSelectedAltId(null)
    }
  }

  const resolveAlternative = () => {
    if (!selectedWork || !selectedScene) return null
    if (useCustom && customHypothesis.trim().length >= 3) {
      return buildCustomAlternative(selectedWork, selectedScene, customHypothesis, {
        id: `custom-${selectedScene.id}`,
      })
    }
    return sceneChoices.find((alt) => alt.id === selectedAltId) || sceneChoices[0] || null
  }

  const showImpact = (alternative) => {
    if (!alternative) return
    setActiveAlternative(alternative)
    setUserVerdict(null)
    setStage('impact')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const startDebate = (alternative) => {
    if (!alternative) return
    setActiveAlternative(alternative)
    setUserVerdict(null)
    setStage('simulating')
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setTimeout(() => {
      setStage('debate')
    }, 650)
  }

  const handleSimulate = () => {
    showImpact(resolveAlternative())
  }

  const handleDebateComplete = (verdict) => {
    setUserVerdict(verdict)
    setPreferOppositeOf(null)
    setStage('result')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleQuickSwitchAlternative = (alt) => {
    setSelectedAltId(alt.isCustom ? null : alt.id)
    setUseCustom(Boolean(alt.isCustom))
    setCustomOpen(Boolean(alt.isCustom))
    if (alt.isCustom) setCustomHypothesis(alt.label)
    setPreferOppositeOf(null)
    showImpact(alt)
  }

  const currentEntryKey = useMemo(() => {
    if (!selectedWork || !selectedScene || !activeAlternative) return null
    const vote = userVerdict?.votedCriticId || 'none'
    const rebuttal = userVerdict?.rebuttalTargetId || 'none'
    return `${selectedWork.id}::${selectedScene.id}::${activeAlternative.label}::${vote}::${rebuttal}`
  }, [selectedWork, selectedScene, activeAlternative, userVerdict])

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
    const formattedTime = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(
      now.getDate()
    ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

    const newEntry = {
      id: `codex-${Date.now()}`,
      key: currentEntryKey,
      workId: selectedWork.id,
      workTitle: selectedWork.title,
      sceneId: selectedScene.id,
      sceneTitle: selectedScene.title,
      alternative: activeAlternative,
      selectedCritics: [...selectedCritics],
      userVerdict,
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
    setCustomOpen(Boolean(entry.alternative.isCustom))
    setCustomHypothesis(entry.alternative.isCustom ? entry.alternative.label : '')
    setSelectedCritics(entry.selectedCritics?.length ? entry.selectedCritics : CRITIC_ORDER)
    setUserVerdict(entry.userVerdict || null)
    setPreferOppositeOf(null)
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

      {stage === 'landing' && <LandingSearch onSelectWork={handleSelectWork} />}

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
                work={selectedWork}
                scene={selectedScene}
                choices={sceneChoices}
                selectedAltId={selectedAltId}
                customHypothesis={customHypothesis}
                useCustom={useCustom}
                customOpen={customOpen}
                onSelectAlt={handleSelectAlt}
                onChangeCustom={handleChangeCustom}
                onOpenCustom={handleOpenCustom}
                onSimulate={handleSimulate}
              />
            </>
          )}
        </main>
      )}

      {stage === 'impact' && selectedWork && selectedScene && activeAlternative && (
        <ImpactPreview
          work={selectedWork}
          scene={selectedScene}
          alternative={activeAlternative}
          onBack={() => {
            setStage('explore')
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
          onStartDebate={() => startDebate(activeAlternative)}
        />
      )}

      {stage === 'simulating' && (
        <main className="flex min-h-[75vh] flex-col items-center justify-center px-5 text-center">
          <div className="relative flex h-20 w-20 items-center justify-center rounded-full border border-[#d4af37]/40 bg-[#d4af37]/10">
            <span className="absolute inset-0 rounded-full border border-[#d4af37]/40 animate-ping" />
            <Sparkles className="h-8 w-8 text-[#f0d57c]" />
          </div>
          <h2 className="mt-6 font-serif-kr text-2xl font-bold text-[#f6f1e4]">
            평론 토론장을 여는 중…
          </h2>
          <p className="mt-2 text-xs text-[#9ca4b7]">
            니체 · 한나 아렌트 · 마키아벨리가 한 줄 입장을 준비하고 있습니다
          </p>
        </main>
      )}

      {stage === 'debate' && selectedWork && selectedScene && activeAlternative && (
        <DebateArena
          work={selectedWork}
          scene={selectedScene}
          alternative={activeAlternative}
          selectedCritics={selectedCritics}
          preferOppositeOf={preferOppositeOf}
          onComplete={handleDebateComplete}
          onBack={() => {
            setStage('impact')
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
        />
      )}

      {stage === 'result' && selectedWork && selectedScene && activeAlternative && (
        <main className="mx-auto max-w-7xl px-4 pt-8 pb-24 sm:px-6 lg:px-8">
          <ResultDashboard
            work={selectedWork}
            scene={selectedScene}
            alternative={activeAlternative}
            choices={sceneChoices}
            selectedCritics={selectedCritics}
            userVerdict={userVerdict}
            isSaved={isCurrentSaved}
            onBackToTwist={() => {
              setStage('explore')
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
            onReplayChoices={() => {
              setUserVerdict(null)
              setPreferOppositeOf(null)
              setStage('explore')
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
            onReplayOpposite={() => {
              setPreferOppositeOf(userVerdict?.votedCriticId || null)
              setUserVerdict(null)
              setStage('debate')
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
