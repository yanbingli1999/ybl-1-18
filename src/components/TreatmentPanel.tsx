import { useGameStore } from '@/store/useGameStore'
import { getBreed, medicines } from '@/data/gameData'
import type { ActionType } from '@/data/gameData'
import {
  Search, Pill, Syringe, UtensilsCrossed, ShieldAlert, X, AlertTriangle, Ban, Coins, User, FileWarning
} from 'lucide-react'

const actions: { type: ActionType; label: string; icon: typeof Search; color: string; bgColor: string }[] = [
  { type: 'examine', label: '检查', icon: Search, color: 'text-cyan-400', bgColor: 'from-cyan-900/40 to-cyan-800/20' },
  { type: 'medicate', label: '用药', icon: Pill, color: 'text-purple-400', bgColor: 'from-purple-900/40 to-purple-800/20' },
  { type: 'inject', label: '打针', icon: Syringe, color: 'text-green-400', bgColor: 'from-green-900/40 to-green-800/20' },
  { type: 'feed', label: '喂食', icon: UtensilsCrossed, color: 'text-orange-400', bgColor: 'from-orange-900/40 to-orange-800/20' },
  { type: 'isolate', label: '隔离', icon: ShieldAlert, color: 'text-red-400', bgColor: 'from-red-900/40 to-red-800/20' },
]

const actionLabels: Record<ActionType, string> = {
  examine: '检查',
  medicate: '用药',
  inject: '打针',
  feed: '喂食',
  isolate: '隔离',
}

const complaintRiskLabels: Record<string, { label: string; color: string }> = {
  low: { label: '低', color: 'text-green-400' },
  medium: { label: '中', color: 'text-yellow-400' },
  high: { label: '高', color: 'text-red-400' },
}

export default function TreatmentPanel() {
  const activeCaseId = useGameStore(s => s.activeCaseId)
  const cases = useGameStore(s => s.cases)
  const equipment = useGameStore(s => s.equipment)
  const gamePhase = useGameStore(s => s.gamePhase)
  const showMedicineSelector = useGameStore(s => s.showMedicineSelector)
  const pendingAction = useGameStore(s => s.pendingAction)
  const loadTestCases = useGameStore(s => s.loadTestCases)
  const examine = useGameStore(s => s.examine)
  const medicate = useGameStore(s => s.medicate)
  const inject = useGameStore(s => s.inject)
  const feed = useGameStore(s => s.feed)
  const isolate = useGameStore(s => s.isolate)
  const selectMedicine = useGameStore(s => s.selectMedicine)
  const cancelMedicineSelect = useGameStore(s => s.cancelMedicineSelect)

  const selectorTitle = pendingAction === 'feed' ? '选择食物' : pendingAction === 'inject' ? '选择注射剂' : '选择药品'

  const activeCase = cases.find(c => c.id === activeCaseId)
  const breed = activeCase ? getBreed(activeCase.breedId) : null

  if (!activeCase || !breed) return null

  const isDisabled = gamePhase === 'accident' || gamePhase === 'result'

  const pendingForbidden = pendingAction && activeCase.forbiddenTherapies.includes(pendingAction)

  function isActionAvailable(type: ActionType): boolean {
    if (isDisabled) return false
    const equip = equipment.find(e => e.requiredAction === type)
    return equip?.status === 'normal'
  }

  function isForbidden(type: ActionType): boolean {
    return activeCase.forbiddenTherapies.includes(type)
  }

  function handleAction(type: ActionType) {
    switch (type) {
      case 'examine': examine(); break
      case 'medicate': medicate(); break
      case 'inject': inject(); break
      case 'feed': feed(); break
      case 'isolate': isolate(); break
    }
  }

  return (
    <div className="space-y-3">
      <div className="bg-indigo-900/20 border border-indigo-700/30 rounded-xl p-3 space-y-2">
        <div className="flex items-center gap-2">
          <FileWarning className="w-3.5 h-3.5 text-indigo-400" />
          <h4 className="text-xs font-display tracking-wide text-indigo-300">宠主委托</h4>
        </div>
        <div className="grid grid-cols-2 gap-2 text-[11px]">
          <div className="flex items-center gap-1.5">
            <User className="w-3 h-3 text-gray-500" />
            <span className="text-gray-400">宠主:</span>
            <span className="text-gray-200 font-medium">{activeCase.ownerName}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Coins className="w-3 h-3 text-yellow-500" />
            <span className="text-gray-400">预算:</span>
            <span className="text-yellow-300 font-medium">{activeCase.budget} ⬡</span>
          </div>
        </div>
        {activeCase.forbiddenTherapies.length > 0 ? (
          <div className="flex items-start gap-1.5 bg-red-900/20 border border-red-800/30 rounded-lg p-2">
            <Ban className="w-3.5 h-3.5 text-red-400 mt-0.5 flex-shrink-0" />
            <div>
              <span className="text-[10px] text-red-300 font-medium">禁用疗法：</span>
              <span className="text-[11px] text-red-200">
                {activeCase.forbiddenTherapies.map(t => actionLabels[t]).join('、')}
              </span>
            </div>
          </div>
        ) : (
          <div className="text-[10px] text-gray-500 italic">无特殊限制</div>
        )}
        <div className="flex items-center gap-3 text-[10px]">
          <div className="flex items-center gap-1">
            <span className="text-gray-500">满意度:</span>
            <div className="w-16 h-1.5 bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-pink-500 to-rose-400"
                style={{ width: `${activeCase.satisfaction}%` }}
              />
            </div>
            <span className="text-pink-300">{activeCase.satisfaction}%</span>
          </div>
          <div className="flex items-center gap-1">
            <AlertTriangle className="w-2.5 h-2.5 text-gray-500" />
            <span className="text-gray-500">投诉风险:</span>
            <span className={complaintRiskLabels[activeCase.complaintRisk].color}>
              {complaintRiskLabels[activeCase.complaintRisk].label}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <h3 className="font-display text-xs tracking-widest text-gray-400 uppercase">
          诊疗操作
        </h3>
        {activeCase.examined && (
          <span className="text-[10px] text-cyan-500 bg-cyan-900/30 px-2 py-0.5 rounded-full">
            ✓ 已检查
          </span>
        )}
      </div>

      <div className="grid grid-cols-5 gap-2">
        {actions.map(({ type, label, icon: Icon, color, bgColor }) => {
          const available = isActionAvailable(type)
          const equip = equipment.find(e => e.requiredAction === type)
          const forbidden = isForbidden(type)

          return (
            <button
              key={type}
              onClick={() => handleAction(type)}
              disabled={!available}
              className={`
                relative flex flex-col items-center gap-1.5 p-3 rounded-xl transition-all duration-200
                bg-gradient-to-b ${forbidden ? 'from-red-900/50 to-red-950/30' : bgColor}
                border ${forbidden
                  ? 'border-red-600/50 hover:border-red-500/60'
                  : available
                    ? 'border-gray-700/50 hover:border-gray-600'
                    : 'border-gray-800/30'}
                ${available ? 'hover:scale-105 hover:shadow-lg cursor-pointer' : 'opacity-40 cursor-not-allowed'}
                ${type === 'examine' && activeCase.examined ? 'ring-1 ring-cyan-700/30' : ''}
              `}
            >
              <Icon className={`w-5 h-5 ${forbidden ? 'text-red-400' : available ? color : 'text-gray-600'}`} />
              <span className={`text-[11px] font-medium ${forbidden ? 'text-red-300' : available ? 'text-gray-300' : 'text-gray-600'}`}>
                {label}
              </span>
              {forbidden && (
                <span className="absolute -top-1 -right-1">
                  <Ban className="w-3.5 h-3.5 text-red-500 bg-gray-900 rounded-full p-0.5" />
                </span>
              )}
              {equip?.status === 'damaged' && !forbidden && (
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse" />
              )}
            </button>
          )
        })}
      </div>

      {showMedicineSelector && (
        <div className={`relative border rounded-xl p-3 backdrop-blur-sm ${
          pendingForbidden
            ? 'bg-red-900/60 border-red-700/50'
            : 'bg-gray-900/80 border-purple-700/30'
        }`}>
          {pendingForbidden && (
            <div className="flex items-center gap-2 mb-2 bg-red-800/40 border border-red-600/40 rounded-lg p-2">
              <AlertTriangle className="w-4 h-4 text-red-300 flex-shrink-0 animate-pulse" />
              <div className="text-[11px]">
                <span className="text-red-200 font-semibold">⚠ 宠主禁用此疗法！</span>
                <span className="text-red-300 block">继续执行将可能触发赔付，即使治愈也会扣除赔偿。</span>
              </div>
            </div>
          )}
          <button
            onClick={cancelMedicineSelect}
            className="absolute top-2 right-2 text-gray-500 hover:text-gray-300"
          >
            <X className="w-4 h-4" />
          </button>
          <h4 className={`text-xs mb-2 font-display tracking-wide ${
            pendingForbidden ? 'text-red-300' : 'text-purple-400'
          }`}>{selectorTitle}</h4>
          <div className="grid grid-cols-1 gap-1.5">
            {medicines.map(med => {
              const overBudget = med.cost > activeCase.budget
              return (
                <button
                  key={med.id}
                  onClick={() => selectMedicine(med.id)}
                  className={`flex items-center gap-3 p-2 rounded-lg border transition-all text-left ${
                    overBudget
                      ? 'bg-orange-900/30 border-orange-700/40 hover:border-orange-600/50'
                      : 'bg-gray-800/60 border-gray-700/40 hover:border-purple-600/40'
                  }`}
                >
                  <div
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: med.color, boxShadow: `0 0 8px ${med.color}40` }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-gray-200">{med.name}</div>
                    <div className="text-[10px] text-gray-500">{med.effect}</div>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className={`text-[10px] ${overBudget ? 'text-orange-400' : 'text-yellow-500'}`}>
                      {med.cost} ⬡
                    </span>
                    {overBudget && (
                      <span className="text-[9px] text-orange-500">超预算</span>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      )}

      <div className="flex items-center justify-center py-2">
        <div className="pet-display">
          <div className={`pet-${breed.shape}`} style={{ color: breed.color }}>
            <span className="text-5xl block animate-pet-idle">{breed.emoji}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
