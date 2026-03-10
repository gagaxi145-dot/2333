import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Background } from './components/Background';
import { PlantRenderer } from './components/PlantRenderer';
import { LivingSphere } from './components/LivingSphere';
import { InputBar } from './components/InputBar';
import { FloatingLabel } from './components/FloatingLabel';
import { SPECIES, REGIONS, NARRATIVE_FRAGMENTS } from './data';
import { AppState, AppSettings, PlantInstance, Species, Region, InteractionRecord } from './types';
import { X, Zap, Shield, Map as MapIcon, History, ScrollText, ChevronLeft, ChevronRight, Settings, Book, Map as MapTabIcon, Sprout, Bot } from 'lucide-react';
import { cn } from './utils';
import { DeepChatInput } from './components/DeepChatInput';
import { analyzeEmotion, generateDeeperChatResponse } from './services/gemini';

const MOCK_ARCHIVED_PLANT: PlantInstance = {
  id: "mock_zen_1",
  speciesId: "s_zen",
  stage: "bloom",
  status: "stable",
  lastFedAt: Date.now(),
  totalNutrients: 100,
  growthProgress: 100,
  survivalHabit: "耐受性强",
  resistanceValue: 50,
  observerDiary: "在波动的信号中，生命依然在寻找平衡。",
  cycleLength: 7,
  cycleStartDate: Date.now() - 7 * 24 * 60 * 60 * 1000,
  isCycleComplete: true,
  discoveryRegionId: "r1",
  growthFrames: [
    { day: 1, color: "#4A4A5A", note: "它第一次感知到你了。", description: "植物形态为灰暗小球，几乎无特征" },
    { day: 2, color: "#5A5A8A", note: "它昨晚有一点动静。", description: "球体边缘出现轻微光晕" },
    { day: 3, color: "#6B5FA0", note: "它长出了新的东西，我还不确定是什么。", description: "表面出现两个凸起，像是在生长什么" },
    { day: 4, color: "#7B4FBF", note: "它今天一直对着同一个方向。", description: "凸起变大，颜色加深" },
    { day: 5, color: "#8B5FD0", note: "它好像快要有动静了。", description: "整体形态更饱满，有轻微发光" },
    { day: 6, color: "#9B6FE0", note: "它在做最后的调整。", description: "表面出现纹路，颜色趋于稳定" },
    { day: 7, color: "#A070E8", note: "记录完毕。它这次长成了这样。", description: "最终形态，完整的禅意浮苔，颜色饱和稳定" },
  ]
};

const INITIAL_STATE: AppState = {
  currentPlant: {
    id: "current_1",
    speciesId: "s1",
    stage: "sprout",
    status: "stable",
    lastFedAt: Date.now(),
    totalNutrients: 20,
    growthProgress: 30,
    cycleLength: 7,
    cycleStartDate: Date.now() - 2 * 24 * 60 * 60 * 1000,
    isCycleComplete: false,
  },
  unlockedRegions: ["r1", "r2", "r3"],
  fragments: [
    { id: "f1", title: "温室日志：起始", content: "我被派往这个遥远的星球，负责建立第一个异星植物培育点。这里的空气中弥漫着一种奇怪的甜味。", discoveredAt: Date.now() - 100000 },
    { id: "f2", title: "灰脊平原：痕迹", content: "这里的地面有被什么东西压过的痕迹，但形状不像任何已知生命体。信号记录显示这个痕迹大约存在了很长时间，比我们到达这里早得多。", discoveredAt: Date.now() - 50000 },
  ],
  explorationAvailable: true,
  lastOpenTimestamp: Date.now(),
  lastEventTimestamp: Date.now(),
  daysInGreenhouse: 12,
  archivedPlants: [MOCK_ARCHIVED_PLANT]
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'greenhouse' | 'exploration' | 'archive' | 'assistant' | 'settings'>('greenhouse');
  const [appState, setAppState] = useState<AppState>(INITIAL_STATE);
  
  // Emotion feedback state
  const [isReceiving, setIsReceiving] = useState(false);
  const [assistantFeedback, setAssistantFeedback] = useState<string | null>(null);
  const [plantEmotionState, setPlantEmotionState] = useState<'normal' | 'sad' | 'anxious' | 'calm'>('normal');
  
  // Deep chat state
  const [isDeepChatOpen, setIsDeepChatOpen] = useState(false);
  const [isChatting, setIsChatting] = useState(false);
  
  // Archive detail state
  const [selectedSpecies, setSelectedSpecies] = useState<Species | null>(null);
  const [selectedArchivedPlant, setSelectedArchivedPlant] = useState<PlantInstance | null>(null);
  const [isPlaybackActive, setIsPlaybackActive] = useState(false);
  const [playbackFrame, setPlaybackFrame] = useState(-1);

  // Exploration state
  const [explorationState, setExplorationState] = useState<'idle' | 'departing' | 'traveling' | 'arriving' | 'result'>('idle');
  const [explorationMessage, setExplorationMessage] = useState<string | null>(null);
  const [explorationResultData, setExplorationResultData] = useState<string | null>(null);

  const handleExplore = (regionId: string) => {
    if (!appState.explorationAvailable || explorationState !== 'idle') return;
    
    let departureMsg = "我准备出发了，请稍等。";
    if (regionId === "r4") departureMsg = "这个方向的信号一直很弱，我不确定会有什么。";
    else if (regionId === "r5") departureMsg = "那里我之前远远看过，有点奇怪。";
    else if (regionId === "r6") departureMsg = "这片区域在我的记录里一直是空白。";

    setExplorationState('departing');
    setExplorationMessage(departureMsg);
    
    // Step 1: Departure message for 2s
    setTimeout(() => {
      setExplorationState('traveling');
      setExplorationMessage(null);
      
      // Step 2: Traveling animation for 2.5s
      setTimeout(() => {
        setExplorationState('arriving');
        setExplorationMessage("我到了。这里的环境有些特别...");
        
        // Step 3: Arrival message for 2s
        setTimeout(() => {
          setExplorationState('result');
          setExplorationMessage(null);
          setExplorationResultData("探索结果：这里的光线和别的地方不一样，像是从地面往上照。我测量了三次，数据每次都不同。我不知道该怎么解释这个现象。");
          
          setAppState(prev => ({
            ...prev,
            unlockedRegions: [...prev.unlockedRegions, regionId],
            explorationAvailable: false
          }));
        }, 2000);
      }, 2500);
    }, 2000);
  };

  const handleEmotionSubmit = async (text: string) => {
    setIsReceiving(true);
    setAssistantFeedback(null);
    setPlantEmotionState('normal');

    try {
      const result = await analyzeEmotion(text, { botName: 'Assistant', assistantIntervention: 0.5, cycleLength: 7, whiteNoise: false }, appState.currentPlant);
      
      // Map emotion to plant state
      let newState: 'normal' | 'sad' | 'anxious' | 'calm' = 'normal';
      if (['sadness', 'anger'].includes(result.type)) newState = 'sad';
      else if (['anxiety', 'wonder'].includes(result.type)) newState = 'anxious';
      else if (['calm', 'joy'].includes(result.type)) newState = 'calm';

      // Keep receiving state for at least 1.5s for visual effect
      setTimeout(() => {
        setIsReceiving(false);
        setPlantEmotionState(newState);
        
        // Wait a bit before showing assistant card
        setTimeout(() => {
          setAssistantFeedback(result.botReply);
          
          // Save to history
          const newRecord: InteractionRecord = {
            id: `msg_${Date.now()}`,
            timestamp: Date.now(),
            userInput: text,
            botResponse: result.botReply,
            emotionType: result.type
          };
          
          setAppState(prev => ({
            ...prev,
            interactionHistory: [newRecord, ...(prev.interactionHistory || [])]
          }));
        }, 800);
      }, 1500);

    } catch (error) {
      setIsReceiving(false);
    }
  };

  const handleDeepChatSubmit = async (text: string) => {
    setIsChatting(true);
    
    // Add user message immediately
    const userRecord: InteractionRecord = {
      id: `msg_${Date.now()}`,
      timestamp: Date.now(),
      userInput: text,
      botResponse: '', // Will update
    };
    
    setAppState(prev => ({
      ...prev,
      interactionHistory: [...(prev.interactionHistory || []), userRecord]
    }));

    try {
      // Prepare history for API
      const history = (appState.interactionHistory || []).flatMap(r => [
        { role: 'user' as const, content: r.userInput },
        { role: 'bot' as const, content: r.botResponse }
      ]);
      
      const response = await generateDeeperChatResponse(history, text, appState.currentPlant);
      
      // Update the record with bot response
      setAppState(prev => {
        const newHistory = [...(prev.interactionHistory || [])];
        const lastIndex = newHistory.length - 1;
        if (lastIndex >= 0) {
          newHistory[lastIndex] = { ...newHistory[lastIndex], botResponse: response };
        }
        return { ...prev, interactionHistory: newHistory };
      });
    } catch (error) {
      console.error(error);
    } finally {
      setIsChatting(false);
    }
  };

  const renderGreenhouse = () => (
    <div className="flex flex-col items-center h-full relative w-full">
      {!isDeepChatOpen && (
        <motion.div 
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="absolute top-10 text-center w-full"
        >
          <h2 className="text-2xl font-bold text-white/90 tracking-widest">培育室</h2>
          <p className="text-sm text-white/50 mt-1">用情绪喂养你的植物</p>
        </motion.div>
      )}

      {isDeepChatOpen && (
        <button 
          onClick={() => setIsDeepChatOpen(false)}
          className="absolute top-10 left-6 z-30 w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/60 hover:text-white transition-all border border-white/10"
        >
          <ChevronLeft size={24} />
        </button>
      )}
      
      <motion.div 
        className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center"
        animate={{ 
          top: isDeepChatOpen ? '2%' : 'calc(50% - 140px)',
          scale: isDeepChatOpen ? 0.45 : 1,
        }}
        transition={{ duration: 0.5, ease: "easeInOut" }}
      >
        <div className="relative">
          <LivingSphere 
            color={SPECIES[appState.currentPlant?.speciesId || 's1']?.baseColor} 
            size={200} 
            isProcessing={isReceiving || isChatting}
          />
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            {appState.currentPlant && (
              <motion.div
                animate={
                  isReceiving ? { scale: [1, 1.05, 1], opacity: [1, 0.8, 1] } :
                  plantEmotionState === 'sad' ? { scale: 0.9, filter: 'brightness(0.7)' } :
                  plantEmotionState === 'anxious' ? { x: [-2, 2, -2, 2, 0], transition: { repeat: Infinity, duration: 0.5 } } :
                  plantEmotionState === 'calm' ? { scale: 1.1, filter: 'brightness(1.2)' } :
                  { scale: 1, filter: 'brightness(1)', x: 0 }
                }
                transition={isReceiving ? { repeat: Infinity, duration: 1 } : { duration: 0.5 }}
              >
                <PlantRenderer 
                  plant={appState.currentPlant} 
                  species={SPECIES[appState.currentPlant.speciesId]} 
                  width={150} 
                  height={200} 
                />
              </motion.div>
            )}
          </div>
        </div>

        {isDeepChatOpen && appState.currentPlant && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
            className="whitespace-nowrap text-center mt-0 flex items-center gap-2"
          >
            <span className="text-xs font-bold text-white/70">{SPECIES[appState.currentPlant.speciesId]?.name}</span>
            <span className="text-[8px] text-amber-500/80 uppercase tracking-widest">状态: {appState.currentPlant.status}</span>
          </motion.div>
        )}

        {/* Assistant Feedback Card (Only in normal view) */}
        <AnimatePresence>
          {!isDeepChatOpen && assistantFeedback && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              onClick={() => {
                setAssistantFeedback(null);
                setPlantEmotionState('normal');
                setIsDeepChatOpen(true);
              }}
              className="absolute top-full mt-8 left-1/2 -translate-x-1/2 w-72 bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-2xl cursor-pointer z-30"
            >
              <button 
                className="absolute top-3 right-3 text-white/40 hover:text-white transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  setAssistantFeedback(null);
                  setPlantEmotionState('normal');
                }}
              >
                <X size={14} />
              </button>
              <div className="flex gap-3 items-start">
                <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center shrink-0 border border-amber-500/30">
                  <Bot size={16} className="text-amber-500" />
                </div>
                <p className="text-sm text-white/90 leading-relaxed pt-1">
                  {assistantFeedback}
                </p>
              </div>
              <p className="text-[10px] text-amber-500/60 text-center mt-3 uppercase tracking-widest">点击进入深度对话</p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Deep Chat UI */}
      <AnimatePresence>
        {isDeepChatOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="absolute top-[22%] bottom-24 w-full flex flex-col px-6"
          >
            <div className="flex-1 overflow-y-auto custom-scrollbar mb-4 space-y-4 pr-2">
              {appState.interactionHistory?.map(record => (
                <div key={record.id} className="flex flex-col gap-3">
                  {/* User Message */}
                  <div className="flex justify-end">
                    <div className="bg-white/10 border border-white/10 rounded-2xl rounded-tr-sm px-4 py-2.5 max-w-[80%]">
                      <p className="text-sm text-white/90">{record.userInput}</p>
                    </div>
                  </div>
                  {/* Bot Message */}
                  {record.botResponse && (
                    <div className="flex justify-start items-end gap-2">
                      <div className="w-6 h-6 rounded-full bg-amber-500/20 flex items-center justify-center shrink-0 border border-amber-500/30 mb-1">
                        <Bot size={12} className="text-amber-500" />
                      </div>
                      <div className="bg-black/40 border border-white/5 rounded-2xl rounded-tl-sm px-4 py-2.5 max-w-[80%]">
                        <p className="text-sm text-amber-500/90 leading-relaxed">{record.botResponse}</p>
                      </div>
                    </div>
                  )}
                </div>
              ))}
              {isChatting && (
                <div className="flex justify-start items-end gap-2">
                  <div className="w-6 h-6 rounded-full bg-amber-500/20 flex items-center justify-center shrink-0 border border-amber-500/30 mb-1">
                    <Bot size={12} className="text-amber-500" />
                  </div>
                  <div className="bg-black/40 border border-white/5 rounded-2xl rounded-tl-sm px-4 py-3 max-w-[80%] flex items-center gap-1">
                    <div className="w-1.5 h-1.5 bg-amber-500/50 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-1.5 h-1.5 bg-amber-500/50 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-1.5 h-1.5 bg-amber-500/50 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}
            </div>
            <DeepChatInput onSubmit={handleDeepChatSubmit} disabled={isChatting} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Normal Input Bar */}
      {!isDeepChatOpen && (
        <div className="absolute bottom-24 w-full px-6">
          <InputBar 
            onSubmit={handleEmotionSubmit} 
            disabled={isReceiving || !!assistantFeedback} 
            placeholder={isReceiving ? "接收中..." : "记录此刻的心情..."}
          />
        </div>
      )}
    </div>
  );

  const renderExploration = () => {
    const unlockedCount = appState.unlockedRegions.length;
    const totalCount = REGIONS.length;

    return (
      <div className="flex flex-col h-full relative pt-12">
        <div className="text-center mb-6 px-6 shrink-0">
          <h2 className="text-2xl font-bold text-white/90 tracking-widest">探索地图</h2>
          <p className="text-sm text-amber-400 mt-1">已点亮区域 {unlockedCount} / {totalCount}</p>
          {appState.explorationAvailable && (
            <p className="text-xs text-emerald-400 mt-2 animate-pulse">当前有 1 次可用的探索机会</p>
          )}
        </div>

        <div className="relative flex-1 overflow-y-auto custom-scrollbar pb-24 px-4">
          <div className="relative w-full h-[800px] bg-[#2A2421] rounded-3xl border border-[#4A3F35] overflow-hidden shadow-inner flex-shrink-0"
               style={{ backgroundImage: 'radial-gradient(circle at 50% 50%, #3A322C 0%, #1A1614 100%)' }}>
            
            {/* Connection Lines */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-30">
              {REGIONS.map(region => 
                region.connections.map(targetId => {
                  const target = REGIONS.find(r => r.id === targetId);
                  if (!target) return null;
                  
                  // Only draw line if at least one is unlocked or explorable
                  const isRegionVisible = appState.unlockedRegions.includes(region.id) || region.connections.some(c => appState.unlockedRegions.includes(c));
                  const isTargetVisible = appState.unlockedRegions.includes(target.id) || target.connections.some(c => appState.unlockedRegions.includes(c));
                  
                  if (!isRegionVisible && !isTargetVisible) return null;

                  return (
                    <line 
                      key={`${region.id}-${target.id}`}
                      x1={`${region.x}%`} y1={`${region.y}%`}
                      x2={`${target.x}%`} y2={`${target.y}%`}
                      stroke="#8B7355"
                      strokeWidth="2"
                      strokeDasharray="4 4"
                    />
                  );
                })
              )}
            </svg>

            {/* Regions */}
            {REGIONS.map(region => {
              const isUnlocked = appState.unlockedRegions.includes(region.id);
              const isExplorable = !isUnlocked && region.connections.some(c => appState.unlockedRegions.includes(c));
              const isUnreached = !isUnlocked && !isExplorable;

              return (
                <button
                  key={region.id}
                  onClick={() => isExplorable && handleExplore(region.id)}
                  disabled={!isExplorable || explorationState !== 'idle'}
                  className={cn(
                    "absolute w-20 h-20 -translate-x-1/2 -translate-y-1/2 rounded-full flex flex-col items-center justify-center transition-all duration-500",
                    isUnlocked ? "bg-gradient-to-br from-[#D4A373] to-[#A0522D] shadow-[0_0_20px_rgba(212,163,115,0.4)] border-2 border-[#FFE4B5] z-10" : 
                    isExplorable ? "bg-[#3A322C]/80 backdrop-blur-sm border border-[#8B7355] border-dashed hover:bg-[#4A3F35] cursor-pointer z-20" : 
                    "bg-black/40 border border-white/5 opacity-20 pointer-events-none z-0"
                  )}
                  style={{ left: `${region.x}%`, top: `${region.y}%` }}
                >
                  {isUnlocked && (
                    <>
                      <div className="absolute inset-0 rounded-full bg-[url('https://www.transparenttextures.com/patterns/stucco.png')] opacity-30 mix-blend-overlay pointer-events-none"></div>
                      <span className="text-[10px] font-bold text-white drop-shadow-md px-1 text-center leading-tight">{region.name}</span>
                    </>
                  )}
                  {isExplorable && (
                    <span className="text-xl font-bold text-[#8B7355] animate-pulse">?</span>
                  )}
                </button>
              );
            })}
            
            {/* Traveling Animation overlay */}
            <AnimatePresence>
              {explorationState === 'traveling' && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-black/60 backdrop-blur-sm z-30 flex items-center justify-center"
                >
                  <div className="flex flex-col items-center">
                    <div className="w-12 h-12 border-4 border-amber-500/30 border-t-amber-500 rounded-full animate-spin mb-4"></div>
                    <p className="text-amber-500 font-bold tracking-widest text-sm">正在前往未知区域...</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Exploration Messages & Results */}
        <AnimatePresence>
          {explorationMessage && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="absolute bottom-24 left-6 right-6 bg-slate-900/95 backdrop-blur-xl border border-amber-500/30 p-4 rounded-2xl shadow-2xl z-40 flex items-start gap-3"
            >
              <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center shrink-0 border border-amber-500/30">
                <Bot size={16} className="text-amber-500" />
              </div>
              <p className="text-sm text-white/90 leading-relaxed pt-1">{explorationMessage}</p>
            </motion.div>
          )}
          
          {explorationState === 'result' && explorationResultData && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="absolute inset-x-6 top-1/2 -translate-y-1/2 bg-slate-900/95 backdrop-blur-xl border border-emerald-500/30 p-6 rounded-3xl shadow-2xl z-50 flex flex-col items-center text-center"
            >
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0 border border-emerald-500/30 mb-4">
                <MapIcon size={32} className="text-emerald-500" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">探索发现</h3>
              <p className="text-sm text-white/80 leading-relaxed mb-6">{explorationResultData}</p>
              <button 
                onClick={() => {
                  setExplorationState('idle');
                  setExplorationResultData(null);
                }}
                className="px-8 py-3 bg-emerald-500/20 text-emerald-500 font-bold rounded-xl border border-emerald-500/50 hover:bg-emerald-500/30 transition-colors w-full"
              >
                确认并返回
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  const renderArchive = () => (
    <div className="flex flex-col h-full relative p-6 pt-12">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-white/90 tracking-widest">图鉴</h2>
        <p className="text-sm text-white/50 mt-1">已发现的物种与记录</p>
      </div>

      <div className="grid grid-cols-2 gap-4 overflow-y-auto custom-scrollbar pb-24">
        {appState.archivedPlants?.map(plant => {
          const species = SPECIES[plant.speciesId];
          return (
            <button
              key={plant.id}
              onClick={() => {
                setSelectedArchivedPlant(plant);
                setSelectedSpecies(species);
              }}
              className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col items-center hover:bg-white/10 transition-all"
            >
              <div className="w-20 h-20 mb-3 relative">
                <PlantRenderer plant={plant} species={species} width={80} height={80} />
              </div>
              <h3 className="text-sm font-bold text-white/90">{species.name}</h3>
              <p className="text-[10px] text-amber-500 mt-1 uppercase tracking-widest">{species.rarity}</p>
            </button>
          );
        })}
        {/* Placeholder for undiscovered */}
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="bg-white/5 border border-white/10 border-dashed rounded-2xl p-4 flex flex-col items-center justify-center opacity-30 h-36">
            <span className="text-2xl text-white/20">?</span>
          </div>
        ))}
      </div>
    </div>
  );

  const renderAssistant = () => (
    <div className="flex flex-col h-full relative p-6 pt-12">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-white/90 tracking-widest">助手记录</h2>
        <p className="text-sm text-white/50 mt-1">所有的观察与回应</p>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar pb-24 space-y-4">
        {(!appState.interactionHistory || appState.interactionHistory.length === 0) ? (
          <div className="flex flex-col items-center justify-center h-40 text-white/30">
            <Bot size={40} className="mb-2 opacity-50" />
            <p className="text-sm">暂无记录</p>
          </div>
        ) : (
          appState.interactionHistory.map(record => (
            <div key={record.id} className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3">
              <div className="flex justify-between items-start">
                <p className="text-sm text-white/70 italic">"{record.userInput}"</p>
                <span className="text-[10px] text-white/30 shrink-0 ml-4">
                  {new Date(record.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <div className="flex gap-3 items-start bg-black/20 rounded-xl p-3 border border-white/5">
                <div className="w-6 h-6 rounded-full bg-amber-500/20 flex items-center justify-center shrink-0 border border-amber-500/30 mt-0.5">
                  <Bot size={12} className="text-amber-500" />
                </div>
                <p className="text-sm text-amber-500/90 leading-relaxed">
                  {record.botResponse}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  const renderSettings = () => (
    <div className="flex flex-col h-full relative p-6 pt-12">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-white/90 tracking-widest">设置</h2>
      </div>
      <div className="space-y-4">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
          <h3 className="text-sm font-bold text-white/90 mb-2">培育周期</h3>
          <div className="flex gap-2">
            <button className="flex-1 py-2 bg-amber-500/20 text-amber-500 rounded-lg text-sm font-bold border border-amber-500/50">7天</button>
            <button className="flex-1 py-2 bg-white/5 text-white/50 rounded-lg text-sm font-bold border border-white/10">14天</button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-full h-screen bg-[#050810] text-white overflow-hidden relative font-sans">
      <Background />
      
      <div className="relative z-10 h-full flex flex-col">
        <div className="flex-1 overflow-hidden relative">
          {activeTab === 'greenhouse' && renderGreenhouse()}
          {activeTab === 'exploration' && renderExploration()}
          {activeTab === 'archive' && renderArchive()}
          {activeTab === 'assistant' && renderAssistant()}
          {activeTab === 'settings' && renderSettings()}
        </div>

        {/* Navigation Bar */}
        <div className="absolute bottom-0 w-full h-20 bg-slate-900/80 backdrop-blur-xl border-t border-white/10 flex items-center justify-around px-6 z-20">
          <button onClick={() => setActiveTab('greenhouse')} className={cn("flex flex-col items-center gap-1 transition-colors", activeTab === 'greenhouse' ? "text-amber-500" : "text-white/40 hover:text-white/70")}>
            <Sprout size={24} />
            <span className="text-[10px] uppercase tracking-widest font-bold">培育</span>
          </button>
          <button onClick={() => setActiveTab('exploration')} className={cn("flex flex-col items-center gap-1 transition-colors", activeTab === 'exploration' ? "text-amber-500" : "text-white/40 hover:text-white/70")}>
            <MapTabIcon size={24} />
            <span className="text-[10px] uppercase tracking-widest font-bold">探索</span>
          </button>
          <button onClick={() => setActiveTab('archive')} className={cn("flex flex-col items-center gap-1 transition-colors", activeTab === 'archive' ? "text-amber-500" : "text-white/40 hover:text-white/70")}>
            <Book size={24} />
            <span className="text-[10px] uppercase tracking-widest font-bold">图鉴</span>
          </button>
          <button onClick={() => { setActiveTab('greenhouse'); setIsDeepChatOpen(true); }} className={cn("flex flex-col items-center gap-1 transition-colors", activeTab === 'assistant' || isDeepChatOpen ? "text-amber-500" : "text-white/40 hover:text-white/70")}>
            <Bot size={24} />
            <span className="text-[10px] uppercase tracking-widest font-bold">助手</span>
          </button>
          <button onClick={() => setActiveTab('settings')} className={cn("flex flex-col items-center gap-1 transition-colors", activeTab === 'settings' ? "text-amber-500" : "text-white/40 hover:text-white/70")}>
            <Settings size={24} />
            <span className="text-[10px] uppercase tracking-widest font-bold">设置</span>
          </button>
        </div>
      </div>

      {/* Detail Modal */}
      <AnimatePresence>
        {(selectedSpecies || selectedArchivedPlant) && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="w-full max-w-md bg-slate-900 border border-white/10 rounded-[40px] overflow-hidden relative shadow-2xl flex flex-col max-h-[90vh]"
            >
              {/* Close Button */}
              <div className="absolute top-6 right-6 z-30">
                <button 
                  onClick={() => {
                    setSelectedSpecies(null);
                    setSelectedArchivedPlant(null);
                    setIsPlaybackActive(false);
                    setPlaybackFrame(-1);
                  }}
                  className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 backdrop-blur-md flex items-center justify-center text-white/60 hover:text-white transition-all border border-white/10"
                >
                  <X size={20} />
                </button>
              </div>
              
              {/* Gold Accents */}
              <div className="absolute top-0 left-0 w-20 h-20 border-t-4 border-l-4 border-amber-500/60 rounded-tl-[40px] pointer-events-none" />
              <div className="absolute bottom-0 right-0 w-20 h-20 border-b-4 border-r-4 border-amber-500/60 rounded-br-[40px] pointer-events-none" />

              <div className="p-8 flex flex-col items-center overflow-y-auto custom-scrollbar flex-1">
                <div className="w-48 h-48 mb-6 relative shrink-0">
                  <div className="absolute inset-0 bg-amber-500/5 blur-3xl rounded-full" />
                  {isPlaybackActive && selectedArchivedPlant?.growthFrames && playbackFrame >= 0 ? (
                    <div 
                      className="w-full h-full rounded-full flex items-center justify-center relative overflow-hidden"
                      style={{ backgroundColor: selectedArchivedPlant.growthFrames[playbackFrame].color + '20' }}
                    >
                      <motion.div 
                        key={playbackFrame}
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="w-24 h-24 rounded-full shadow-[0_0_30px_rgba(255,255,255,0.2)]"
                        style={{ backgroundColor: selectedArchivedPlant.growthFrames[playbackFrame].color }}
                      />
                      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] font-mono text-white/40">
                        DAY {selectedArchivedPlant.growthFrames[playbackFrame].day}
                      </div>
                    </div>
                  ) : (
                    <PlantRenderer 
                      speciesId={selectedSpecies?.id || selectedArchivedPlant?.speciesId || ''} 
                      species={selectedSpecies || SPECIES[selectedArchivedPlant?.speciesId || '']}
                      stage="bloom" 
                      status="stable" 
                      className="w-full h-full relative z-10" 
                    />
                  )}
                </div>

                <div className="bg-amber-500/10 text-amber-500 text-[10px] font-bold uppercase tracking-[0.2em] px-4 py-1.5 rounded-full mb-4 border border-amber-500/20">
                  {selectedSpecies?.rarity || SPECIES[selectedArchivedPlant?.speciesId || '']?.rarity} 物种
                </div>

                <h3 className="text-3xl font-semibold text-white mb-2 tracking-tight">
                  {selectedSpecies?.name || SPECIES[selectedArchivedPlant?.speciesId || '']?.name}
                </h3>
                
                {isPlaybackActive && selectedArchivedPlant?.growthFrames && playbackFrame >= 0 ? (
                  <div className="text-center mb-8 space-y-2">
                    <p className="text-emerald-400 text-xs font-bold">"{selectedArchivedPlant.growthFrames[playbackFrame].note}"</p>
                    <p className="text-slate-400 text-[10px] leading-relaxed italic">{selectedArchivedPlant.growthFrames[playbackFrame].description}</p>
                  </div>
                ) : (
                  <p className="text-slate-400 text-sm mb-8 leading-relaxed text-center italic">
                    "{selectedSpecies?.description || SPECIES[selectedArchivedPlant?.speciesId || '']?.description}"
                  </p>
                )}
                
                {/* Data Archive Section */}
                {!isPlaybackActive && (
                  <div className="w-full space-y-4 mb-8 shrink-0">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                        <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 flex items-center gap-1">
                          <Zap size={10} className="text-amber-500" />
                          生存习性
                        </h4>
                        <p className="text-sm font-medium text-slate-200">
                          {selectedArchivedPlant?.survivalHabit || '未知'}
                        </p>
                      </div>
                      <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                        <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 flex items-center gap-1">
                          <Shield size={10} className="text-blue-500" />
                          环境抵抗力
                        </h4>
                        <p className="text-sm font-medium text-blue-400">
                          {selectedArchivedPlant?.resistanceValue || 50} 级
                        </p>
                      </div>
                    </div>

                    <div 
                      className="bg-white/5 p-4 rounded-2xl border border-white/5 flex justify-between items-center cursor-pointer hover:bg-white/10 transition-colors group"
                      onClick={() => {
                        setSelectedSpecies(null);
                        setSelectedArchivedPlant(null);
                        setActiveTab('exploration');
                      }}
                    >
                      <div>
                        <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 flex items-center gap-1">
                          <MapIcon size={10} className="text-amber-500" />
                          发现地点
                        </h4>
                        <p className="text-sm font-medium text-amber-400 underline underline-offset-4 decoration-amber-500/30 group-hover:decoration-amber-500/80 transition-colors">
                          {REGIONS.find(r => r.discoveryId === (selectedSpecies?.id || selectedArchivedPlant?.speciesId))?.name || '温室起始区'}
                        </p>
                      </div>
                      {selectedArchivedPlant?.growthFrames && (
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsPlaybackActive(true);
                            setPlaybackFrame(0);
                          }}
                          className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-500 hover:bg-amber-500 hover:text-slate-950 transition-all"
                        >
                          <History size={18} />
                        </button>
                      )}
                    </div>

                    <div className="bg-white/5 p-5 rounded-2xl border border-white/5 relative">
                      <div className="absolute top-4 right-4 opacity-10">
                        <ScrollText size={40} />
                      </div>
                      <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">观察者日记</h4>
                      <p className="text-sm leading-relaxed text-slate-300 italic">
                        "{selectedArchivedPlant?.observerDiary || '暂无记录'}"
                      </p>
                    </div>
                  </div>
                )}

                {isPlaybackActive && selectedArchivedPlant?.growthFrames && (
                  <div className="w-full space-y-6 mb-8">
                    <div className="flex justify-between items-center px-2">
                      <button 
                        disabled={playbackFrame <= 0}
                        onClick={() => setPlaybackFrame(prev => prev - 1)}
                        className="p-2 text-white/40 hover:text-white disabled:opacity-20"
                      >
                        <ChevronLeft size={24} />
                      </button>
                      <div className="flex gap-1.5">
                        {selectedArchivedPlant.growthFrames.map((_, i) => (
                          <div 
                            key={i} 
                            className={cn(
                              "w-1.5 h-1.5 rounded-full transition-all",
                              i === playbackFrame ? "bg-amber-500 w-4" : "bg-white/20"
                            )} 
                          />
                        ))}
                      </div>
                      <button 
                        disabled={playbackFrame >= selectedArchivedPlant.growthFrames.length - 1}
                        onClick={() => setPlaybackFrame(prev => prev + 1)}
                        className="p-2 text-white/40 hover:text-white disabled:opacity-20"
                      >
                        <ChevronRight size={24} />
                      </button>
                    </div>
                    <button 
                      onClick={() => {
                        setIsPlaybackActive(false);
                        setPlaybackFrame(-1);
                      }}
                      className="w-full py-3 text-[10px] text-white/40 uppercase tracking-widest font-bold hover:text-white transition-colors"
                    >
                      退出回放
                    </button>
                  </div>
                )}

                <button 
                  onClick={() => {
                    setSelectedSpecies(null);
                    setSelectedArchivedPlant(null);
                    setIsPlaybackActive(false);
                    setPlaybackFrame(-1);
                  }}
                  className="w-full bg-white/5 hover:bg-white/10 text-white py-4 rounded-2xl transition-all border border-white/10 shrink-0 mt-auto"
                >
                  返回图鉴
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.1); border-radius: 10px; }
      `}</style>
    </div>
  );
}
