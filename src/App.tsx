import React, { useEffect, useState } from 'react';
import { getLevelById } from './data/levels';
import { SplashScreen } from './components/SplashScreen';
import { UserRegistration } from './components/UserRegistration';
import { MainMenu } from './components/MainMenu';
import { WorldMap } from './components/WorldMap';
import { GameBoard } from './components/GameBoard';
import { OfflineBanner } from './components/PWAInstallModal';
import { DailyRewardModal } from './components/DailyRewardModal';
import {
  DailyRewardTier,
  DEFAULT_SAVE,
  getDailyRewardStatus,
  getTodayDateKey,
  loadPlayerSave,
  PlayerSaveData,
  savePlayerData,
  UserProfile,
} from './utils/storage';
import { soundFX } from './utils/sound';

type AppScreen = 'SPLASH' | 'REGISTER' | 'MENU' | 'MAP' | 'PLAYING';

export default function App() {
  const [saveData, setSaveData] = useState<PlayerSaveData>(() =>
    loadPlayerSave()
  );
  const [screen, setScreen] = useState<AppScreen>('SPLASH');
  const [history, setHistory] = useState<AppScreen[]>([]);
  const [activeLevelId, setActiveLevelId] = useState<number>(
    () => loadPlayerSave().highestUnlockedLevel
  );
  const [showDailyRewardModal, setShowDailyRewardModal] =
    useState<boolean>(false);

  useEffect(() => {
    soundFX.enabled = saveData.soundEnabled;
    savePlayerData(saveData);
  }, [saveData]);

  const navigateTo = (nextScreen: AppScreen) => {
    setHistory((prev) => {
      if (screen === 'SPLASH' || screen === nextScreen) return prev;
      return [...prev, screen];
    });
    setScreen(nextScreen);
  };

  const handleGoBack = () => {
    soundFX.playSwap();
    setHistory((prev) => {
      if (prev.length === 0) {
        setScreen('MENU');
        return [];
      }
      const nextHistory = [...prev];
      const previous = nextHistory.pop() || 'MENU';
      setScreen(previous);
      return nextHistory;
    });
  };

  const handleSplashFinish = () => {
    if (!saveData.userProfile) {
      setScreen('REGISTER');
    } else {
      setScreen('MENU');
    }
  };

  const handleCompleteRegistration = (profile: UserProfile) => {
    setSaveData((prev) => ({
      ...prev,
      userProfile: profile,
    }));
    setHistory([]);
    setScreen('MENU');
  };

  const handleToggleSound = () => {
    setSaveData((prev) => ({
      ...prev,
      soundEnabled: !prev.soundEnabled,
    }));
  };

  const handleResetProgress = () => {
    const fresh: PlayerSaveData = {
      ...DEFAULT_SAVE,
      userProfile: saveData.userProfile,
      soundEnabled: saveData.soundEnabled,
      hasStartedGame: true,
    };
    setSaveData(fresh);
    setActiveLevelId(1);
    navigateTo('PLAYING');
  };

  const handleSelectLevel = (levelId: number) => {
    setSaveData((prev) => ({
      ...prev,
      hasStartedGame: true,
    }));
    setActiveLevelId(levelId);
    navigateTo('PLAYING');
  };

  const handleClaimDailyReward = (tier: DailyRewardTier) => {
    const todayKey = getTodayDateKey();
    setSaveData((prev) => {
      const { canClaimToday, effectiveStreak } = getDailyRewardStatus(prev);
      if (!canClaimToday) return prev;

      return {
        ...prev,
        coins: prev.coins + tier.coins,
        boosters: {
          hammer: prev.boosters.hammer + (tier.boosters.hammer || 0),
          shuffle: prev.boosters.shuffle + (tier.boosters.shuffle || 0),
          extraMoves:
            prev.boosters.extraMoves + (tier.boosters.extraMoves || 0),
          rowBlast: prev.boosters.rowBlast + (tier.boosters.rowBlast || 0),
        },
        dailyReward: {
          lastClaimDate: todayKey,
          streak: effectiveStreak + 1,
          totalClaimed: (prev.dailyReward.totalClaimed || 0) + 1,
        },
      };
    });
  };

  const handleBuyBoosterWithCoins = (
    boosterType: 'hammer' | 'shuffle' | 'extraMoves' | 'rowBlast',
    cost: number
  ): boolean => {
    if (saveData.coins < cost) return false;
    setSaveData((prev) => ({
      ...prev,
      coins: prev.coins - cost,
      boosters: {
        ...prev.boosters,
        [boosterType]: prev.boosters[boosterType] + 1,
      },
    }));
    return true;
  };

  const handleLevelVictory = (
    levelId: number,
    score: number,
    stars: number
  ) => {
    setSaveData((prev) => {
      const existing = prev.levels[levelId] || { stars: 0, bestScore: 0 };
      const nextHighest = Math.min(
        200,
        Math.max(prev.highestUnlockedLevel, levelId + 1)
      );

      return {
        ...prev,
        hasStartedGame: true,
        highestUnlockedLevel: nextHighest,
        coins: prev.coins + stars * 25,
        boosters: {
          hammer: prev.boosters.hammer + 1,
          shuffle: prev.boosters.shuffle + (stars >= 2 ? 1 : 0),
          extraMoves: prev.boosters.extraMoves + (stars === 3 ? 1 : 0),
          rowBlast: prev.boosters.rowBlast + (levelId % 3 === 0 ? 1 : 0),
        },
        levels: {
          ...prev.levels,
          [levelId]: {
            stars: Math.max(existing.stars, stars),
            bestScore: Math.max(existing.bestScore, score),
          },
        },
      };
    });
  };

  const handleConsumeBooster = (
    type: 'hammer' | 'shuffle' | 'extraMoves' | 'rowBlast'
  ): boolean => {
    if (saveData.boosters[type] <= 0) return false;
    setSaveData((prev) => ({
      ...prev,
      boosters: {
        ...prev.boosters,
        [type]: Math.max(0, prev.boosters[type] - 1),
      },
    }));
    return true;
  };

  const currentLevelConfig = getLevelById(activeLevelId);

  return (
    <div className="min-h-screen w-full relative">
      {screen === 'SPLASH' && <SplashScreen onFinish={handleSplashFinish} />}

      {screen === 'REGISTER' && (
        <UserRegistration
          initialProfile={saveData.userProfile}
          onCompleteRegistration={handleCompleteRegistration}
          onBack={saveData.userProfile ? handleGoBack : undefined}
        />
      )}

      {screen === 'MENU' && (
        <MainMenu
          saveData={saveData}
          onStartOrContinueGame={() =>
            handleSelectLevel(saveData.highestUnlockedLevel)
          }
          onOpenMap={() => navigateTo('MAP')}
          onToggleSound={handleToggleSound}
          onResetProgress={handleResetProgress}
          onOpenDailyRewardModal={() => setShowDailyRewardModal(true)}
          onClaimDailyReward={handleClaimDailyReward}
          onEditProfile={() => navigateTo('REGISTER')}
        />
      )}

      {screen === 'MAP' && (
        <WorldMap
          saveData={saveData}
          onSelectLevel={handleSelectLevel}
          onBack={handleGoBack}
          onOpenDailyRewardModal={() => setShowDailyRewardModal(true)}
        />
      )}

      {screen === 'PLAYING' && (
        <GameBoard
          key={currentLevelConfig.id}
          level={currentLevelConfig}
          saveData={saveData}
          onLevelVictory={handleLevelVictory}
          onConsumeBooster={handleConsumeBooster}
          onBack={handleGoBack}
          onOpenMap={() => navigateTo('MAP')}
          onNextLevel={(nextId) => handleSelectLevel(nextId)}
          onToggleSound={handleToggleSound}
        />
      )}

      <DailyRewardModal
        saveData={saveData}
        isOpen={showDailyRewardModal}
        onClose={() => setShowDailyRewardModal(false)}
        onClaimDailyReward={handleClaimDailyReward}
        onBuyBoosterWithCoins={handleBuyBoosterWithCoins}
      />

      <OfflineBanner />
    </div>
  );
}
