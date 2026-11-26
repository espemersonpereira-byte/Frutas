import React, { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  Hammer,
  Shuffle,
  PlusCircle,
  Crosshair,
  RotateCcw,
  Star,
  Volume2,
  VolumeX,
  Lightbulb,
  Play,
  Pause,
  Map as MapIcon,
  Sparkles,
  Clock,
  Check,
} from 'lucide-react';
import { FruitId, SpecialType } from '../data/fruits';
import { LevelConfig, WORLD_BIOMES } from '../data/levels';
import { FruitSvg } from './FruitSvg';
import { CellExplosionEvent, ExplosionLayer } from './ExplosionLayer';
import { VictoryParticleCanvas } from './VictoryParticleCanvas';
import { soundFX } from '../utils/sound';
import { PlayerSaveData } from '../utils/storage';

export interface BoardCell {
  id: string;
  row: number;
  col: number;
  playable: boolean;
  fruitId: FruitId | null;
  special: SpecialType;
  jelly: number; // 0, 1, 2
  ice: boolean;
  crate: number; // 0, 1, 2
  isNew?: boolean;
}

interface GameBoardProps {
  level: LevelConfig;
  saveData: PlayerSaveData;
  onLevelVictory: (levelId: number, score: number, stars: number) => void;
  onConsumeBooster: (
    type: 'hammer' | 'shuffle' | 'extraMoves' | 'rowBlast'
  ) => boolean;
  onBack: () => void;
  onOpenMap: () => void;
  onNextLevel: (nextId: number) => void;
  onToggleSound: () => void;
}

let tileUidCounter = 1;
function nextTileId() {
  tileUidCounter += 1;
  return `tile-${Date.now()}-${tileUidCounter}`;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  level,
  saveData,
  onLevelVictory,
  onConsumeBooster,
  onBack,
  onOpenMap,
  onNextLevel,
  onToggleSound,
}) => {
  const world = WORLD_BIOMES[level.worldId - 1];

  const [grid, setGrid] = useState<BoardCell[][]>([]);
  const [movesLeft, setMovesLeft] = useState<number>(level.moves);
  const [timeLeft, setTimeLeft] = useState<number>(level.timeLimitSeconds);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [collectedFruits, setCollectedFruits] = useState<Record<string, number>>(
    {}
  );
  const [selectedCoord, setSelectedCoord] = useState<[number, number] | null>(
    null
  );
  const [hintCoords, setHintCoords] = useState<
    [[number, number], [number, number]] | null
  >(null);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const [boardShake, setBoardShake] = useState<boolean>(false);
  const [explosions, setExplosions] = useState<CellExplosionEvent[]>([]);
  const [comboBanner, setComboBanner] = useState<string | null>(null);
  const [activeBoosterMode, setActiveBoosterMode] = useState<
    'none' | 'hammer' | 'rowBlast'
  >('none');
  const [gameStatus, setGameStatus] = useState<'PLAYING' | 'VICTORY' | 'DEFEAT'>(
    'PLAYING'
  );
  const [defeatReason, setDefeatReason] = useState<'MOVES' | 'TIME'>('MOVES');

  // Real-time finger/pointer drag visual state so fruits follow the user's touch
  const [dragVisual, setDragVisual] = useState<{
    row: number;
    col: number;
    dx: number;
    dy: number;
    targetRow: number | null;
    targetCol: number | null;
  } | null>(null);

  // Animated swap sliding state (both for valid swaps and invalid bounce-backs)
  const [swapMotion, setSwapMotion] = useState<{
    r1: number;
    c1: number;
    r2: number;
    c2: number;
    phase: 'sliding' | 'reverting';
  } | null>(null);

  const touchStartRef = useRef<{
    row: number;
    col: number;
    x: number;
    y: number;
  } | null>(null);
  const didDragSwapRef = useRef<boolean>(false);
  const justSelectedOnPointerDownRef = useRef<boolean>(false);

  const randomFruit = useCallback((): FruitId => {
    const list = level.availableFruits;
    return list[Math.floor(Math.random() * list.length)];
  }, [level.availableFruits]);

  const initBoard = useCallback(() => {
    const newGrid: BoardCell[][] = [];
    for (let r = 0; r < level.rows; r++) {
      const rowCells: BoardCell[] = [];
      for (let c = 0; c < level.cols; c++) {
        const playable = level.playableGrid[r][c];
        const crate = level.crateGrid[r][c];
        const jelly = level.jellyGrid[r][c];
        const ice = level.iceGrid[r][c];

        let fruitId: FruitId | null = null;
        if (playable && crate === 0) {
          let candidate = randomFruit();
          let attempts = 0;
          while (
            attempts < 20 &&
            ((c >= 2 &&
              rowCells[c - 1]?.fruitId === candidate &&
              rowCells[c - 2]?.fruitId === candidate) ||
              (r >= 2 &&
                newGrid[r - 1][c]?.fruitId === candidate &&
                newGrid[r - 2][c]?.fruitId === candidate))
          ) {
            candidate = randomFruit();
            attempts++;
          }
          fruitId = candidate;
        }

        rowCells.push({
          id: nextTileId(),
          row: r,
          col: c,
          playable,
          fruitId,
          special: 'none',
          jelly,
          ice,
          crate,
        });
      }
      newGrid.push(rowCells);
    }

    setGrid(newGrid);
    setMovesLeft(level.moves);
    setTimeLeft(level.timeLimitSeconds);
    setIsPaused(false);
    setScore(0);
    setCollectedFruits({});
    setSelectedCoord(null);
    setHintCoords(null);
    setExplosions([]);
    setComboBanner(null);
    setActiveBoosterMode('none');
    setGameStatus('PLAYING');
    setDefeatReason('MOVES');
    setIsAnimating(false);
    setDragVisual(null);
    setSwapMotion(null);
  }, [level, randomFruit]);

  useEffect(() => {
    initBoard();
  }, [initBoard]);

  // Level Countdown Timer (pauses when isPaused or not PLAYING)
  useEffect(() => {
    if (gameStatus !== 'PLAYING' || isPaused) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          soundFX.playGameOver();
          setDefeatReason('TIME');
          setGameStatus('DEFEAT');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [gameStatus, isPaused]);

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const remainingJelly = grid.reduce(
    (sum, row) => sum + row.reduce((rSum, cell) => rSum + cell.jelly, 0),
    0
  );
  const remainingIce = grid.reduce(
    (sum, row) => sum + row.reduce((rSum, cell) => rSum + (cell.ice ? 1 : 0), 0),
    0
  );
  const remainingCrates = grid.reduce(
    (sum, row) => sum + row.reduce((rSum, cell) => rSum + cell.crate, 0),
    0
  );

  const checkGoalsCompleted = useCallback(
    (
      currentGrid: BoardCell[][],
      currentCollected: Record<string, number>
    ): boolean => {
      if (currentGrid.length === 0) return false;

      for (const goal of level.fruitGoals) {
        if ((currentCollected[goal.fruitId] || 0) < goal.count) {
          return false;
        }
      }

      if (level.totalJellyCount > 0) {
        const jLeft = currentGrid.reduce(
          (s, r) => s + r.reduce((rs, c) => rs + c.jelly, 0),
          0
        );
        if (jLeft > 0) return false;
      }

      if (level.totalIceCount > 0) {
        const iLeft = currentGrid.reduce(
          (s, r) => s + r.reduce((rs, c) => rs + (c.ice ? 1 : 0), 0),
          0
        );
        if (iLeft > 0) return false;
      }

      if (level.totalCrateCount > 0) {
        const cLeft = currentGrid.reduce(
          (s, r) => s + r.reduce((rs, c) => rs + c.crate, 0),
          0
        );
        if (cLeft > 0) return false;
      }

      return true;
    },
    [level]
  );

  const findMatches = useCallback(
    (board: BoardCell[][]) => {
      const R = level.rows;
      const C = level.cols;
      const horizRuns: [number, number][][] = [];
      const vertRuns: [number, number][][] = [];

      for (let r = 0; r < R; r++) {
        let run: [number, number][] = [];
        for (let c = 0; c < C; c++) {
          const cell = board[r][c];
          if (cell.playable && cell.crate === 0 && cell.fruitId) {
            if (
              run.length === 0 ||
              board[run[0][0]][run[0][1]].fruitId === cell.fruitId
            ) {
              run.push([r, c]);
            } else {
              if (run.length >= 3) horizRuns.push(run);
              run = [[r, c]];
            }
          } else {
            if (run.length >= 3) horizRuns.push(run);
            run = [];
          }
        }
        if (run.length >= 3) horizRuns.push(run);
      }

      for (let c = 0; c < C; c++) {
        let run: [number, number][] = [];
        for (let r = 0; r < R; r++) {
          const cell = board[r][c];
          if (cell.playable && cell.crate === 0 && cell.fruitId) {
            if (
              run.length === 0 ||
              board[run[0][0]][run[0][1]].fruitId === cell.fruitId
            ) {
              run.push([r, c]);
            } else {
              if (run.length >= 3) vertRuns.push(run);
              run = [[r, c]];
            }
          } else {
            if (run.length >= 3) vertRuns.push(run);
            run = [];
          }
        }
        if (run.length >= 3) vertRuns.push(run);
      }

      return { horizRuns, vertRuns };
    },
    [level.rows, level.cols]
  );

  const findValidMove = useCallback(
    (board: BoardCell[][]): [[number, number], [number, number]] | null => {
      if (board.length === 0) return null;
      const R = level.rows;
      const C = level.cols;

      const trySwapMatch = (
        r1: number,
        c1: number,
        r2: number,
        c2: number
      ): boolean => {
        const a = board[r1][c1];
        const b = board[r2][c2];
        if (
          !a.playable ||
          !b.playable ||
          a.crate > 0 ||
          b.crate > 0 ||
          a.ice ||
          b.ice ||
          !a.fruitId ||
          !b.fruitId
        ) {
          return false;
        }
        if (a.special === 'rainbow' || b.special === 'rainbow') return true;
        if (a.special !== 'none' && b.special !== 'none') return true;

        const tempId = a.fruitId;
        a.fruitId = b.fruitId;
        b.fruitId = tempId;
        const { horizRuns, vertRuns } = findMatches(board);
        b.fruitId = a.fruitId;
        a.fruitId = tempId;

        return horizRuns.length > 0 || vertRuns.length > 0;
      };

      for (let r = 0; r < R; r++) {
        for (let c = 0; c < C; c++) {
          if (c + 1 < C && trySwapMatch(r, c, r, c + 1)) {
            return [
              [r, c],
              [r, c + 1],
            ];
          }
          if (r + 1 < R && trySwapMatch(r, c, r + 1, c)) {
            return [
              [r, c],
              [r + 1, c],
            ];
          }
        }
      }
      return null;
    },
    [level.rows, level.cols, findMatches]
  );

  const cloneGrid = (src: BoardCell[][]): BoardCell[][] =>
    src.map((row) => row.map((cell) => ({ ...cell })));

  const shuffleFruitsOnGrid = useCallback(
    (sourceGrid: BoardCell[][]): BoardCell[][] => {
      const next = cloneGrid(sourceGrid);
      const movableCoords: [number, number][] = [];
      const fruitsPool: { fruitId: FruitId; special: SpecialType }[] = [];

      for (let r = 0; r < level.rows; r++) {
        for (let c = 0; c < level.cols; c++) {
          const cell = next[r][c];
          if (cell.playable && cell.crate === 0 && !cell.ice && cell.fruitId) {
            movableCoords.push([r, c]);
            fruitsPool.push({ fruitId: cell.fruitId, special: cell.special });
          }
        }
      }

      for (let i = fruitsPool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [fruitsPool[i], fruitsPool[j]] = [fruitsPool[j], fruitsPool[i]];
      }

      movableCoords.forEach(([r, c], idx) => {
        next[r][c].fruitId = fruitsPool[idx].fruitId;
        next[r][c].special = fruitsPool[idx].special;
        next[r][c].id = nextTileId();
      });

      return next;
    },
    [level.rows, level.cols]
  );

  const resolveBoardCascades = useCallback(
    async (
      initialGrid: BoardCell[][],
      initialScore: number,
      initialCollected: Record<string, number>,
      newMovesLeft: number,
      swappedTarget?: [number, number],
      forcedClearCoords?: {
        coords: [number, number][];
        beamType?: 'horizontal' | 'vertical' | 'cross' | 'bomb';
      }
    ) => {
      setIsAnimating(true);
      setHintCoords(null);

      let workingGrid = cloneGrid(initialGrid);
      let workingScore = initialScore;
      const workingCollected = { ...initialCollected };
      let comboStep = 0;

      const sleep = (ms: number) =>
        new Promise((resolve) => setTimeout(resolve, ms));

      while (true) {
        const toExplode = new Set<string>();
        const beamMap = new Map<
          string,
          'horizontal' | 'vertical' | 'cross' | 'bomb'
        >();
        const spawnsToPlace: {
          row: number;
          col: number;
          fruitId: FruitId;
          special: SpecialType;
        }[] = [];

        if (comboStep === 0 && forcedClearCoords) {
          forcedClearCoords.coords.forEach(([r, c]) => {
            if (
              r >= 0 &&
              r < level.rows &&
              c >= 0 &&
              c < level.cols &&
              workingGrid[r][c].playable
            ) {
              toExplode.add(`${r},${c}`);
              if (forcedClearCoords.beamType) {
                beamMap.set(`${r},${c}`, forcedClearCoords.beamType);
              }
            }
          });
        }

        const { horizRuns, vertRuns } = findMatches(workingGrid);

        if (
          toExplode.size === 0 &&
          horizRuns.length === 0 &&
          vertRuns.length === 0
        ) {
          break;
        }

        comboStep += 1;
        const currentSwap = swappedTarget;

        const horizSet = new Set<string>();
        horizRuns.forEach((run) => {
          run.forEach(([r, c]) => {
            horizSet.add(`${r},${c}`);
            toExplode.add(`${r},${c}`);
          });
          if (run.length >= 5) {
            const pivot =
              currentSwap &&
              run.some(([r, c]) => r === currentSwap[0] && c === currentSwap[1])
                ? currentSwap
                : run[Math.floor(run.length / 2)];
            const fId = workingGrid[pivot[0]][pivot[1]].fruitId!;
            spawnsToPlace.push({
              row: pivot[0],
              col: pivot[1],
              fruitId: fId,
              special: 'rainbow',
            });
          } else if (run.length === 4) {
            const pivot =
              currentSwap &&
              run.some(([r, c]) => r === currentSwap[0] && c === currentSwap[1])
                ? currentSwap
                : run[1];
            const fId = workingGrid[pivot[0]][pivot[1]].fruitId!;
            spawnsToPlace.push({
              row: pivot[0],
              col: pivot[1],
              fruitId: fId,
              special: 'striped-v',
            });
          }
        });

        vertRuns.forEach((run) => {
          let intersectsHoriz: [number, number] | null = null;
          for (const [r, c] of run) {
            if (horizSet.has(`${r},${c}`)) {
              intersectsHoriz = [r, c];
            }
            toExplode.add(`${r},${c}`);
          }

          if (intersectsHoriz !== null) {
            const [ir, ic] = intersectsHoriz;
            const fId = workingGrid[ir][ic].fruitId!;
            spawnsToPlace.push({
              row: ir,
              col: ic,
              fruitId: fId,
              special: 'bomb',
            });
          } else if (run.length >= 5) {
            const pivot =
              currentSwap &&
              run.some(([r, c]) => r === currentSwap[0] && c === currentSwap[1])
                ? currentSwap
                : run[Math.floor(run.length / 2)];
            const fId = workingGrid[pivot[0]][pivot[1]].fruitId!;
            spawnsToPlace.push({
              row: pivot[0],
              col: pivot[1],
              fruitId: fId,
              special: 'rainbow',
            });
          } else if (run.length === 4) {
            const pivot =
              currentSwap &&
              run.some(([r, c]) => r === currentSwap[0] && c === currentSwap[1])
                ? currentSwap
                : run[1];
            const fId = workingGrid[pivot[0]][pivot[1]].fruitId!;
            spawnsToPlace.push({
              row: pivot[0],
              col: pivot[1],
              fruitId: fId,
              special: 'striped-h',
            });
          }
        });

        const processedSpecials = new Set<string>();
        let expanded = true;
        while (expanded) {
          expanded = false;
          for (const key of Array.from(toExplode)) {
            if (processedSpecials.has(key)) continue;
            const [r, c] = key.split(',').map(Number);
            const cell = workingGrid[r][c];
            if (cell && cell.special !== 'none') {
              processedSpecials.add(key);
              if (cell.special === 'striped-h') {
                beamMap.set(key, 'horizontal');
                for (let cc = 0; cc < level.cols; cc++) {
                  if (
                    workingGrid[r][cc].playable &&
                    !toExplode.has(`${r},${cc}`)
                  ) {
                    toExplode.add(`${r},${cc}`);
                    expanded = true;
                  }
                }
              } else if (cell.special === 'striped-v') {
                beamMap.set(key, 'vertical');
                for (let rr = 0; rr < level.rows; rr++) {
                  if (
                    workingGrid[rr][c].playable &&
                    !toExplode.has(`${rr},${c}`)
                  ) {
                    toExplode.add(`${rr},${c}`);
                    expanded = true;
                  }
                }
              } else if (cell.special === 'bomb') {
                beamMap.set(key, 'bomb');
                for (let dr = -1; dr <= 1; dr++) {
                  for (let dc = -1; dc <= 1; dc++) {
                    const nr = r + dr;
                    const nc = c + dc;
                    if (
                      nr >= 0 &&
                      nr < level.rows &&
                      nc >= 0 &&
                      nc < level.cols &&
                      workingGrid[nr][nc].playable &&
                      !toExplode.has(`${nr},${nc}`)
                    ) {
                      toExplode.add(`${nr},${nc}`);
                      expanded = true;
                    }
                  }
                }
              } else if (cell.special === 'rainbow') {
                const targetFruit = cell.fruitId || randomFruit();
                for (let rr = 0; rr < level.rows; rr++) {
                  for (let cc = 0; cc < level.cols; cc++) {
                    if (
                      workingGrid[rr][cc].playable &&
                      workingGrid[rr][cc].fruitId === targetFruit &&
                      !toExplode.has(`${rr},${cc}`)
                    ) {
                      toExplode.add(`${rr},${cc}`);
                      expanded = true;
                    }
                  }
                }
              }
            }
          }
        }

        const currentExplosions: CellExplosionEvent[] = [];
        const pointsPerCell = 60 * comboStep;
        let idxCount = 0;

        for (const key of toExplode) {
          const [r, c] = key.split(',').map(Number);
          const cell = workingGrid[r][c];
          const fruitId = cell.fruitId || level.availableFruits[0];
          const isSpecial =
            cell.special !== 'none' || beamMap.has(key) || toExplode.size >= 5;

          currentExplosions.push({
            id: `exp-${Date.now()}-${r}-${c}-${Math.random()}`,
            row: r,
            col: c,
            fruitId,
            isSpecial,
            beamType: beamMap.get(key),
            scoreText:
              idxCount === Math.floor(toExplode.size / 2)
                ? `+${toExplode.size * pointsPerCell}`
                : undefined,
          });
          idxCount++;

          if (cell.fruitId) {
            workingCollected[cell.fruitId] =
              (workingCollected[cell.fruitId] || 0) + 1;
          }

          if (cell.jelly > 0) {
            cell.jelly = Math.max(0, cell.jelly - 1);
            workingScore += 120;
          }
          if (cell.ice) {
            cell.ice = false;
            workingScore += 110;
          }
          if (cell.crate > 0) {
            cell.crate = Math.max(0, cell.crate - 1);
            workingScore += 150;
          }

          const neighbors = [
            [r - 1, c],
            [r + 1, c],
            [r, c - 1],
            [r, c + 1],
          ];
          for (const [nr, nc] of neighbors) {
            if (
              nr >= 0 &&
              nr < level.rows &&
              nc >= 0 &&
              nc < level.cols &&
              workingGrid[nr][nc].crate > 0 &&
              !toExplode.has(`${nr},${nc}`)
            ) {
              workingGrid[nr][nc].crate = Math.max(
                0,
                workingGrid[nr][nc].crate - 1
              );
              workingScore += 140;
            }
          }

          cell.fruitId = null;
          cell.special = 'none';
        }

        for (const sp of spawnsToPlace) {
          const cell = workingGrid[sp.row][sp.col];
          if (cell.playable && cell.crate === 0) {
            cell.fruitId = sp.fruitId;
            cell.special = sp.special;
            cell.id = nextTileId();
          }
        }

        workingScore += toExplode.size * pointsPerCell;

        const hasBigExplosion =
          toExplode.size >= 4 || comboStep >= 2 || processedSpecials.size > 0;
        soundFX.playFruitExplosion(comboStep, hasBigExplosion);

        if (hasBigExplosion) {
          setBoardShake(true);
          setTimeout(() => setBoardShake(false), 320);
        }

        if (comboStep === 2) setComboBanner('SUCULENTO! 2x');
        else if (comboStep === 3) setComboBanner('EXPLOSÃO TROPICAL! 3x');
        else if (comboStep >= 4)
          setComboBanner(`TEMPESTADE DE SUCO! ${comboStep}x`);
        else if (toExplode.size >= 5) setComboBanner('DELÍCIA DE FRUTAS!');

        setExplosions(currentExplosions);
        setScore(workingScore);
        setCollectedFruits({ ...workingCollected });
        setGrid(cloneGrid(workingGrid));

        await sleep(340);

        for (let c = 0; c < level.cols; c++) {
          let writeRow = level.rows - 1;
          for (let r = level.rows - 1; r >= 0; r--) {
            if (!workingGrid[r][c].playable || workingGrid[r][c].crate > 0) {
              writeRow = r - 1;
              continue;
            }
            if (workingGrid[r][c].fruitId !== null) {
              if (writeRow !== r) {
                workingGrid[writeRow][c].fruitId = workingGrid[r][c].fruitId;
                workingGrid[writeRow][c].special = workingGrid[r][c].special;
                workingGrid[writeRow][c].id = workingGrid[r][c].id;
                workingGrid[r][c].fruitId = null;
                workingGrid[r][c].special = 'none';
              }
              writeRow--;
              while (
                writeRow >= 0 &&
                (!workingGrid[writeRow][c].playable ||
                  workingGrid[writeRow][c].crate > 0)
              ) {
                writeRow--;
              }
            }
          }

          for (let r = level.rows - 1; r >= 0; r--) {
            if (
              workingGrid[r][c].playable &&
              workingGrid[r][c].crate === 0 &&
              workingGrid[r][c].fruitId === null
            ) {
              workingGrid[r][c].fruitId = randomFruit();
              workingGrid[r][c].special = 'none';
              workingGrid[r][c].id = nextTileId();
              workingGrid[r][c].isNew = true;
            }
          }
        }

        setGrid(cloneGrid(workingGrid));
        setExplosions([]);
        swappedTarget = undefined;
        await sleep(240);
      }

      setComboBanner(null);

      const won = checkGoalsCompleted(workingGrid, workingCollected);
      if (won) {
        const moveBonus = newMovesLeft * 220;
        const finalScore = workingScore + moveBonus;
        setScore(finalScore);

        let earnedStars = 1;
        if (finalScore >= level.starThresholds[2]) earnedStars = 3;
        else if (finalScore >= level.starThresholds[1]) earnedStars = 2;

        soundFX.playLevelClear(earnedStars);
        try {
          confetti({
            particleCount: 90,
            spread: 75,
            origin: { y: 0.6 },
          });
        } catch {
          // Ignore confetti errors in headless canvas
        }
        setGameStatus('VICTORY');
        onLevelVictory(level.id, finalScore, earnedStars);
        setIsAnimating(false);
        return;
      }

      if (newMovesLeft <= 0) {
        soundFX.playGameOver();
        setDefeatReason('MOVES');
        setGameStatus('DEFEAT');
        setIsAnimating(false);
        return;
      }

      if (!findValidMove(workingGrid)) {
        setComboBanner('Embaralhando Frutas...');
        await sleep(550);
        workingGrid = shuffleFruitsOnGrid(workingGrid);
        setGrid(cloneGrid(workingGrid));
        setComboBanner(null);
      }

      setIsAnimating(false);
    },
    [
      level,
      findMatches,
      randomFruit,
      checkGoalsCompleted,
      onLevelVictory,
      findValidMove,
      shuffleFruitsOnGrid,
    ]
  );

  const attemptSwap = useCallback(
    async (
      r1: number,
      c1: number,
      r2: number,
      c2: number,
      fromDragGesture = false
    ) => {
      if (isAnimating || isPaused || gameStatus !== 'PLAYING') return;
      if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;

      const cellA = grid[r1]?.[c1];
      const cellB = grid[r2]?.[c2];
      if (
        !cellA ||
        !cellB ||
        !cellA.playable ||
        !cellB.playable ||
        cellA.crate > 0 ||
        cellB.crate > 0 ||
        cellA.ice ||
        cellB.ice ||
        !cellA.fruitId ||
        !cellB.fruitId
      ) {
        soundFX.playInvalidSwap();
        setSelectedCoord(null);
        setDragVisual(null);
        return;
      }

      setIsAnimating(true);
      setSelectedCoord(null);
      setDragVisual(null);

      const sleep = (ms: number) =>
        new Promise((resolve) => setTimeout(resolve, ms));

      // Visually slide the two fruits across to each other's cell
      if (!fromDragGesture) {
        setSwapMotion({ r1, c1, r2, c2, phase: 'sliding' });
        await sleep(165);
      } else {
        setSwapMotion({ r1, c1, r2, c2, phase: 'sliding' });
        await sleep(95);
      }

      const nextGrid = cloneGrid(grid);

      const tempFruit = nextGrid[r1][c1].fruitId;
      const tempSpec = nextGrid[r1][c1].special;
      const tempId = nextGrid[r1][c1].id;

      nextGrid[r1][c1].fruitId = nextGrid[r2][c2].fruitId;
      nextGrid[r1][c1].special = nextGrid[r2][c2].special;
      nextGrid[r1][c1].id = nextGrid[r2][c2].id;

      nextGrid[r2][c2].fruitId = tempFruit;
      nextGrid[r2][c2].special = tempSpec;
      nextGrid[r2][c2].id = tempId;

      const isRainbowSwap =
        cellA.special === 'rainbow' || cellB.special === 'rainbow';
      const isDualSpecial =
        cellA.special !== 'none' && cellB.special !== 'none';

      let forcedClearCoords:
        | {
            coords: [number, number][];
            beamType?: 'horizontal' | 'vertical' | 'cross' | 'bomb';
          }
        | undefined;

      if (isRainbowSwap) {
        const targetColor =
          cellA.special === 'rainbow' ? cellB.fruitId : cellA.fruitId;
        const coords: [number, number][] = [
          [r1, c1],
          [r2, c2],
        ];
        for (let rr = 0; rr < level.rows; rr++) {
          for (let cc = 0; cc < level.cols; cc++) {
            if (
              nextGrid[rr][cc].playable &&
              (cellA.special === 'rainbow' && cellB.special === 'rainbow'
                ? true
                : nextGrid[rr][cc].fruitId === targetColor)
            ) {
              coords.push([rr, cc]);
            }
          }
        }
        forcedClearCoords = { coords, beamType: 'bomb' };
      } else if (isDualSpecial) {
        const coords: [number, number][] = [];
        for (let cc = 0; cc < level.cols; cc++) coords.push([r2, cc]);
        for (let rr = 0; rr < level.rows; rr++) coords.push([rr, c2]);
        forcedClearCoords = { coords, beamType: 'cross' };
      }

      const { horizRuns, vertRuns } = findMatches(nextGrid);

      if (
        !forcedClearCoords &&
        horizRuns.length === 0 &&
        vertRuns.length === 0
      ) {
        // Invalid move: animate the two fruits bouncing right back to their original spots
        soundFX.playInvalidSwap();
        setSwapMotion({ r1, c1, r2, c2, phase: 'reverting' });
        await sleep(165);
        setSwapMotion(null);
        setIsAnimating(false);
        return;
      }

      setSwapMotion(null);
      soundFX.playSwap();
      const updatedMoves = movesLeft - 1;
      setMovesLeft(updatedMoves);
      setGrid(nextGrid);

      await resolveBoardCascades(
        nextGrid,
        score,
        collectedFruits,
        updatedMoves,
        [r2, c2],
        forcedClearCoords
      );
    },
    [
      isAnimating,
      isPaused,
      gameStatus,
      grid,
      level.rows,
      level.cols,
      findMatches,
      movesLeft,
      resolveBoardCascades,
      score,
      collectedFruits,
    ]
  );

  const handleCellTap = async (r: number, c: number) => {
    if (didDragSwapRef.current) {
      didDragSwapRef.current = false;
      return;
    }
    if (isAnimating || isPaused || gameStatus !== 'PLAYING') return;
    const cell = grid[r]?.[c];
    if (!cell || !cell.playable) return;

    if (activeBoosterMode === 'hammer') {
      if (onConsumeBooster('hammer')) {
        setActiveBoosterMode('none');
        await resolveBoardCascades(
          grid,
          score,
          collectedFruits,
          movesLeft,
          undefined,
          {
            coords: [[r, c]],
            beamType: 'bomb',
          }
        );
      }
      return;
    }

    if (activeBoosterMode === 'rowBlast') {
      if (onConsumeBooster('rowBlast')) {
        setActiveBoosterMode('none');
        const coords: [number, number][] = [];
        for (let cc = 0; cc < level.cols; cc++) coords.push([r, cc]);
        for (let rr = 0; rr < level.rows; rr++) coords.push([rr, c]);
        await resolveBoardCascades(
          grid,
          score,
          collectedFruits,
          movesLeft,
          undefined,
          {
            coords,
            beamType: 'cross',
          }
        );
      }
      return;
    }

    if (cell.crate > 0 || cell.ice || !cell.fruitId) return;

    if (justSelectedOnPointerDownRef.current) {
      justSelectedOnPointerDownRef.current = false;
      return;
    }

    if (!selectedCoord) {
      setSelectedCoord([r, c]);
      soundFX.playSwap();
      return;
    }

    const [sr, sc] = selectedCoord;
    if (sr === r && sc === c) {
      setSelectedCoord(null);
      return;
    }

    if (Math.abs(sr - r) + Math.abs(sc - c) === 1) {
      await attemptSwap(sr, sc, r, c, false);
    } else {
      setSelectedCoord([r, c]);
      soundFX.playSwap();
    }
  };

  const handlePointerDown = (e: React.PointerEvent, r: number, c: number) => {
    if (
      isAnimating ||
      isPaused ||
      gameStatus !== 'PLAYING' ||
      activeBoosterMode !== 'none'
    )
      return;

    const cell = grid[r]?.[c];
    if (!cell || !cell.playable || cell.crate > 0 || cell.ice || !cell.fruitId)
      return;

    didDragSwapRef.current = false;
    justSelectedOnPointerDownRef.current = false;
    touchStartRef.current = {
      row: r,
      col: c,
      x: e.clientX,
      y: e.clientY,
    };

    // If user touches a fruit that is NOT adjacent to an already-selected fruit,
    // immediately highlight and animate the touched fruit so it feels alive under the finger
    const isAlreadySelected =
      selectedCoord?.[0] === r && selectedCoord?.[1] === c;
    const isAdjacentToSelected =
      selectedCoord !== null &&
      Math.abs(selectedCoord[0] - r) + Math.abs(selectedCoord[1] - c) === 1;

    if (!isAlreadySelected && !isAdjacentToSelected) {
      setSelectedCoord([r, c]);
      justSelectedOnPointerDownRef.current = true;
      soundFX.playSwap();
    }

    setDragVisual({
      row: r,
      col: c,
      dx: 0,
      dy: 0,
      targetRow: null,
      targetCol: null,
    });
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (
      !touchStartRef.current ||
      isAnimating ||
      isPaused ||
      gameStatus !== 'PLAYING'
    )
      return;

    const rawDx = e.clientX - touchStartRef.current.x;
    const rawDy = e.clientY - touchStartRef.current.y;
    const { row, col } = touchStartRef.current;

    const absX = Math.abs(rawDx);
    const absY = Math.abs(rawDy);

    if (absX < 4 && absY < 4) {
      return;
    }

    // Lock movement primarily along the dominant drag axis (horizontal or vertical)
    // with slight secondary freedom so the fruit feels organic under the finger
    const maxOffset = 46;
    let clampedDx = 0;
    let clampedDy = 0;
    let targetRow: number | null = row;
    let targetCol: number | null = col;

    if (absX >= absY) {
      clampedDx = Math.max(-maxOffset, Math.min(maxOffset, rawDx));
      clampedDy = Math.max(-10, Math.min(10, rawDy * 0.25));
      targetCol = rawDx > 0 ? col + 1 : col - 1;
      if (targetCol < 0 || targetCol >= level.cols) {
        targetCol = null;
        clampedDx *= 0.35;
      }
    } else {
      clampedDy = Math.max(-maxOffset, Math.min(maxOffset, rawDy));
      clampedDx = Math.max(-10, Math.min(10, rawDx * 0.25));
      targetRow = rawDy > 0 ? row + 1 : row - 1;
      if (targetRow < 0 || targetRow >= level.rows) {
        targetRow = null;
        clampedDy *= 0.35;
      }
    }

    // Check if the neighbor cell is a valid movable fruit
    if (targetRow !== null && targetCol !== null) {
      const neighbor = grid[targetRow]?.[targetCol];
      if (
        !neighbor ||
        !neighbor.playable ||
        neighbor.crate > 0 ||
        neighbor.ice ||
        !neighbor.fruitId
      ) {
        targetRow = null;
        targetCol = null;
      }
    }

    setDragVisual({
      row,
      col,
      dx: clampedDx,
      dy: clampedDy,
      targetRow,
      targetCol,
    });

    // Commit swap automatically once the user drags the fruit far enough into the neighbor cell
    const commitThreshold = 38;
    if (
      (absX >= commitThreshold || absY >= commitThreshold) &&
      targetRow !== null &&
      targetCol !== null
    ) {
      touchStartRef.current = null;
      didDragSwapRef.current = true;
      attemptSwap(row, col, targetRow, targetCol, true);
    }
  };

  const handlePointerUp = () => {
    if (touchStartRef.current && dragVisual) {
      const { row, col, dx, dy, targetRow, targetCol } = dragVisual;
      const dist = Math.hypot(dx, dy);
      touchStartRef.current = null;

      // If user dragged at least halfway toward a neighbor cell and released, complete the move!
      if (dist >= 16 && targetRow !== null && targetCol !== null) {
        didDragSwapRef.current = true;
        attemptSwap(row, col, targetRow, targetCol, true);
        return;
      }
    }
    touchStartRef.current = null;
    setDragVisual(null);
  };

  const handleShowHint = () => {
    if (isAnimating || isPaused || gameStatus !== 'PLAYING') return;
    const move = findValidMove(grid);
    if (move) {
      setHintCoords(move);
    }
  };

  const currentStars =
    score >= level.starThresholds[2]
      ? 3
      : score >= level.starThresholds[1]
      ? 2
      : score >= level.starThresholds[0]
      ? 1
      : 0;

  const isCellHinted = (r: number, c: number) =>
    hintCoords?.some(([hr, hc]) => hr === r && hc === c) || false;

  return (
    <div
      className={`min-h-screen w-full bg-gradient-to-b ${world.bgGradient} text-white flex flex-col justify-between p-2.5 sm:p-4 select-none`}
    >
      {/* Top Compact HUD Bar */}
      <header className="max-w-4xl w-full mx-auto rounded-3xl bg-slate-950/80 border border-white/15 backdrop-blur-md px-3.5 py-2.5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              onClick={onBack}
              className="min-h-[44px] px-3 py-2 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold flex items-center gap-1.5 active:scale-95 transition-transform cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Voltar</span>
            </button>
            <div className="w-7 h-7 shrink-0 hidden sm:block animate-fruit-bob">
              <FruitSvg fruitId={world.signatureFruit} />
            </div>
            <div className="truncate">
              <div className="text-[11px] font-bold text-amber-300 truncate">
                Fase {level.id} · {world.name}
              </div>
              <h1 className="font-display font-bold text-sm sm:text-base text-white truncate">
                {level.title}
              </h1>
            </div>
          </div>

          {/* Moves, Normal Level Timer & Single Pause/Play Toggle Button */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-auto">
            {/* Level Timer */}
            <div
              className={`px-3 py-1.5 rounded-2xl border-2 shadow-lg text-center ${
                timeLeft <= 25
                  ? 'bg-red-600/90 border-amber-300 animate-pulse'
                  : 'bg-slate-900/90 border-white/25'
              }`}
            >
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-300 flex items-center justify-center gap-1">
                <Clock className="w-3 h-3 text-amber-300" />
                <span>Tempo</span>
              </div>
              <div className="font-display font-bold text-base sm:text-lg leading-none text-white tabular-nums mt-0.5">
                {formatTimer(timeLeft)}
              </div>
            </div>

            {/* Moves Counter */}
            <div className="px-3.5 py-1.5 rounded-2xl bg-gradient-to-b from-rose-500 to-red-700 border-2 border-white/80 shadow-lg text-center">
              <div className="text-[10px] font-bold uppercase tracking-wider text-rose-100">
                Jogadas
              </div>
              <div className="font-display font-bold text-base sm:text-lg leading-none text-white tabular-nums mt-0.5">
                {movesLeft}
              </div>
            </div>

            {/* Single Pause / Play Toggle Button */}
            <button
              onClick={() => setIsPaused((p) => !p)}
              className={`min-h-[44px] px-3.5 py-2 rounded-2xl border font-display font-bold text-xs flex items-center gap-1.5 shadow transition-all cursor-pointer whitespace-nowrap ${
                isPaused
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 border-white scale-105'
                  : 'bg-amber-400/20 hover:bg-amber-400/30 text-amber-300 border-amber-300/40'
              }`}
              title={isPaused ? 'Retomar Jogo (Play)' : 'Pausar Jogo'}
            >
              {isPaused ? (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>Play</span>
                </>
              ) : (
                <>
                  <Pause className="w-4 h-4 fill-current" />
                  <span>Pausar</span>
                </>
              )}
            </button>

            <button
              onClick={handleShowHint}
              className="min-h-[44px] min-w-[44px] rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 flex items-center justify-center text-amber-300 cursor-pointer"
              title="Mostrar Dica"
              aria-label="Mostrar Dica"
            >
              <Lightbulb className="w-5 h-5" />
            </button>

            <button
              onClick={onToggleSound}
              className="min-h-[44px] min-w-[44px] rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 flex items-center justify-center text-white cursor-pointer"
              aria-label="Alternar Som"
            >
              {saveData.soundEnabled ? (
                <Volume2 className="w-5 h-5 text-amber-300" />
              ) : (
                <VolumeX className="w-5 h-5 text-slate-400" />
              )}
            </button>
          </div>
        </div>

        {/* Mission Objectives & Score Strip */}
        <div className="mt-2.5 pt-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {level.fruitGoals.map((goal) => {
              const current = collectedFruits[goal.fruitId] || 0;
              const done = current >= goal.count;
              return (
                <div
                  key={goal.fruitId}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-xs font-bold transition-colors ${
                    done
                      ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                      : 'bg-slate-900/90 border-white/15 text-white'
                  }`}
                >
                  <div className="w-5 h-5 shrink-0 animate-fruit-bob">
                    <FruitSvg fruitId={goal.fruitId} />
                  </div>
                  <span className="tabular-nums">
                    {Math.min(current, goal.count)}/{goal.count}
                  </span>
                  {done && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                </div>
              );
            })}

            {level.totalJellyCount > 0 && (
              <div
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-xs font-bold ${
                  remainingJelly === 0
                    ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                    : 'bg-pink-500/20 border-pink-400/40 text-pink-200'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-pink-300" />
                <span className="tabular-nums">Gelatina: {remainingJelly}</span>
              </div>
            )}

            {level.totalIceCount > 0 && (
              <div
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-xs font-bold ${
                  remainingIce === 0
                    ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                    : 'bg-sky-500/20 border-sky-400/40 text-sky-200'
                }`}
              >
                <span className="tabular-nums">❄️ Gelo: {remainingIce}</span>
              </div>
            )}

            {level.totalCrateCount > 0 && (
              <div
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-xs font-bold ${
                  remainingCrates === 0
                    ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                    : 'bg-amber-500/20 border-amber-400/40 text-amber-200'
                }`}
              >
                <span className="tabular-nums">
                  📦 Caixotes: {remainingCrates}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 ml-auto">
            <div className="flex items-center gap-1">
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className={`w-4 h-4 ${
                    s <= currentStars
                      ? 'text-amber-300 fill-amber-300 scale-110'
                      : 'text-slate-600'
                  } transition-transform`}
                />
              ))}
            </div>
            <div className="text-right">
              <span className="text-[11px] text-slate-400 mr-1.5">Pontos:</span>
              <span className="font-display font-bold text-base text-amber-300 tabular-nums">
                {score.toLocaleString('pt-BR')}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Active Booster Instruction Banner */}
      {activeBoosterMode !== 'none' && (
        <div className="max-w-md mx-auto mt-2 px-4 py-2 rounded-2xl bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-between gap-3 shadow-lg">
          <span>
            {activeBoosterMode === 'hammer'
              ? '🔨 Toque em qualquer fruta ou obstáculo para explodir!'
              : '⚡ Toque em uma casa para explodir a linha e coluna inteira!'}
          </span>
          <button
            onClick={() => setActiveBoosterMode('none')}
            className="px-2.5 py-1 rounded-lg bg-slate-950 text-white text-xs cursor-pointer"
          >
            Cancelar
          </button>
        </div>
      )}

      {/* Center Interactive Fruit Match-3 Arena (World-Themed Frame) */}
      <main className="my-auto py-2 flex items-center justify-center">
        <div
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`relative w-full max-w-[470px] aspect-square p-2.5 sm:p-3.5 rounded-[32px] border-4 shadow-2xl backdrop-blur-md flex items-center justify-center ${
            world.boardBorder
          } ${boardShake ? 'animate-board-shake' : ''}`}
        >
          {/* Particle Explosion Overlay Layer */}
          <ExplosionLayer
            explosions={explosions}
            rows={level.rows}
            cols={level.cols}
            comboBanner={comboBanner}
          />

          {/* Pause Overlay Inside the Board */}
          {isPaused && (
            <div className="absolute inset-0 z-40 rounded-[28px] bg-slate-950/85 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center">
              <div className="w-16 h-16 mb-3 animate-fruit-bob">
                <FruitSvg fruitId={world.signatureFruit} />
              </div>
              <h2 className="font-display font-bold text-2xl text-white">
                Jogo Pausado
              </h2>
              <p className="text-xs text-slate-300 mt-1 mb-5">
                O tempo e suas jogadas estão aguardando você
              </p>
              <button
                onClick={() => setIsPaused(false)}
                className="min-h-[52px] px-8 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-display font-bold text-base shadow-xl border-2 border-white flex items-center gap-2 active:scale-95 transition-transform cursor-pointer"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>Play</span>
              </button>
            </div>
          )}

          {/* Dynamic Grid Matrix */}
          <div
            style={{
              gridTemplateColumns: `repeat(${level.cols}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${level.rows}, minmax(0, 1fr))`,
            }}
            className="w-full h-full grid gap-1 sm:gap-1.5 touch-none"
          >
            {grid.map((row, r) =>
              row.map((cell, c) => {
                if (!cell.playable) {
                  return (
                    <div
                      key={`void-${r}-${c}`}
                      className="w-full h-full rounded-2xl bg-transparent pointer-events-none"
                    />
                  );
                }

                const isSelected =
                  selectedCoord?.[0] === r && selectedCoord?.[1] === c;
                const isNeighborOfSelected =
                  selectedCoord !== null &&
                  Math.abs(selectedCoord[0] - r) +
                    Math.abs(selectedCoord[1] - c) ===
                    1 &&
                  cell.crate === 0 &&
                  !cell.ice &&
                  cell.fruitId !== null;
                const isHint = isCellHinted(r, c);

                // Check if this fruit is actively being dragged by the player's finger
                const isDraggingSource =
                  dragVisual?.row === r && dragVisual?.col === c;
                const isDraggingTarget =
                  dragVisual?.targetRow === r && dragVisual?.targetCol === c;

                // Check if this fruit is part of a sliding swap or bounce-back animation
                const isSwapSource =
                  swapMotion?.r1 === r && swapMotion?.c1 === c;
                const isSwapTarget =
                  swapMotion?.r2 === r && swapMotion?.c2 === c;

                let fruitTransform = '';
                let fruitTransition =
                  'transform 160ms cubic-bezier(0.22, 1, 0.36, 1)';
                let isElevated = false;

                if (isDraggingSource && dragVisual) {
                  const tilt = Math.max(-14, Math.min(14, dragVisual.dx * 0.35));
                  fruitTransform = `translate3d(${dragVisual.dx}px, ${dragVisual.dy}px, 0) scale(1.22) rotate(${tilt}deg)`;
                  fruitTransition = 'none';
                  isElevated = true;
                } else if (isDraggingTarget && dragVisual) {
                  // Neighboring fruit slides in the opposite direction as the player drags toward it
                  fruitTransform = `translate3d(${-dragVisual.dx * 0.82}px, ${-dragVisual.dy * 0.82}px, 0) scale(0.94)`;
                  fruitTransition = 'transform 60ms linear';
                  isElevated = true;
                } else if ((isSwapSource || isSwapTarget) && swapMotion) {
                  const dirRow = isSwapSource
                    ? swapMotion.r2 - swapMotion.r1
                    : swapMotion.r1 - swapMotion.r2;
                  const dirCol = isSwapSource
                    ? swapMotion.c2 - swapMotion.c1
                    : swapMotion.c1 - swapMotion.c2;

                  if (swapMotion.phase === 'sliding') {
                    fruitTransform = `translate3d(${dirCol * 105}%, ${dirRow * 105}%, 0) scale(${
                      isSwapSource ? 1.15 : 0.95
                    })`;
                  } else {
                    // Reverting back to original spot on invalid move
                    fruitTransform = 'translate3d(0%, 0%, 0) scale(1)';
                  }
                  fruitTransition =
                    'transform 165ms cubic-bezier(0.22, 1, 0.36, 1)';
                  isElevated = true;
                }

                return (
                  <button
                    key={cell.id}
                    type="button"
                    onPointerDown={(e) => handlePointerDown(e, r, c)}
                    onClick={() => handleCellTap(r, c)}
                    className={`relative w-full h-full rounded-2xl flex items-center justify-center p-1 transition-colors duration-150 cursor-pointer touch-none ${
                      cell.jelly === 2
                        ? 'bg-pink-500/45 border-2 border-pink-300 shadow-inner'
                        : cell.jelly === 1
                        ? 'bg-pink-400/25 border border-pink-300/60'
                        : world.cellTint
                    } ${
                      isSelected
                        ? 'ring-4 ring-amber-300 bg-amber-400/30 z-30 shadow-lg shadow-amber-400/30'
                        : isNeighborOfSelected
                        ? 'ring-2 ring-amber-300/50 bg-amber-300/15 hover:bg-amber-300/25'
                        : 'hover:brightness-110'
                    } ${isElevated ? 'z-30' : ''} ${
                      isHint ? 'animate-hint-wiggle ring-2 ring-emerald-300' : ''
                    }`}
                  >
                    {/* Wooden Crate Obstacle */}
                    {cell.crate > 0 ? (
                      <div
                        className={`w-full h-full rounded-xl flex flex-col items-center justify-center border-2 ${
                          cell.crate === 2
                            ? 'bg-amber-800 border-amber-300'
                            : 'bg-amber-700/90 border-amber-400/80'
                        } shadow-md`}
                      >
                        <span className="text-base sm:text-lg leading-none">
                          📦
                        </span>
                        {cell.crate === 2 && (
                          <span className="text-[9px] font-bold text-amber-200">
                            2×
                          </span>
                        )}
                      </div>
                    ) : (
                      cell.fruitId && (
                        <div
                          style={{
                            transform: fruitTransform || undefined,
                            transition: fruitTransition,
                          }}
                          className="w-[88%] h-[88%] pointer-events-none flex items-center justify-center"
                        >
                          <div
                            style={{
                              animationDelay: isSelected
                                ? '0ms'
                                : `${((r * 3 + c) % 6) * 230}ms`,
                            }}
                            className={`w-full h-full ${
                              isSelected && !fruitTransform
                                ? 'animate-fruit-selected drop-shadow-[0_6px_12px_rgba(251,191,36,0.55)]'
                                : !fruitTransform
                                ? 'animate-fruit-bob'
                                : 'drop-shadow-[0_10px_16px_rgba(0,0,0,0.45)]'
                            }`}
                          >
                            <FruitSvg
                              fruitId={cell.fruitId}
                              special={cell.special}
                            />
                          </div>
                        </div>
                      )
                    )}

                    {/* Ice Crystal Overlay */}
                    {cell.ice && (
                      <div className="absolute inset-0 rounded-2xl bg-sky-300/40 border-2 border-sky-200/90 backdrop-blur-[1px] flex items-end justify-end p-1 pointer-events-none">
                        <span className="text-[10px] leading-none">❄️</span>
                      </div>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      </main>

      {/* Bottom Ergonomic Thumb-Zone Boosters & Reset Toolbar */}
      <footer className="max-w-xl w-full mx-auto rounded-3xl bg-slate-950/80 border border-white/15 backdrop-blur-md px-3 py-2.5 shadow-xl">
        <div className="grid grid-cols-5 gap-2">
          <button
            onClick={() =>
              setActiveBoosterMode((m) => (m === 'hammer' ? 'none' : 'hammer'))
            }
            disabled={saveData.boosters.hammer <= 0 || isAnimating || isPaused}
            className={`min-h-[52px] rounded-2xl p-1.5 flex flex-col items-center justify-center border text-xs font-bold transition-all cursor-pointer ${
              activeBoosterMode === 'hammer'
                ? 'bg-amber-400 text-slate-950 border-white scale-105'
                : saveData.boosters.hammer > 0
                ? 'bg-slate-900 hover:bg-slate-800 text-white border-white/15'
                : 'bg-slate-950/40 text-slate-500 border-white/5 cursor-not-allowed'
            }`}
            title="Martelo de Suco: Explode 1 peça ou obstáculo"
          >
            <div className="flex items-center gap-1">
              <Hammer className="w-4 h-4 text-rose-400" />
              <span className="tabular-nums">{saveData.boosters.hammer}</span>
            </div>
            <span className="text-[10px] mt-0.5 truncate">Martelo</span>
          </button>

          <button
            onClick={() =>
              setActiveBoosterMode((m) =>
                m === 'rowBlast' ? 'none' : 'rowBlast'
              )
            }
            disabled={
              saveData.boosters.rowBlast <= 0 || isAnimating || isPaused
            }
            className={`min-h-[52px] rounded-2xl p-1.5 flex flex-col items-center justify-center border text-xs font-bold transition-all cursor-pointer ${
              activeBoosterMode === 'rowBlast'
                ? 'bg-amber-400 text-slate-950 border-white scale-105'
                : saveData.boosters.rowBlast > 0
                ? 'bg-slate-900 hover:bg-slate-800 text-white border-white/15'
                : 'bg-slate-950/40 text-slate-500 border-white/5 cursor-not-allowed'
            }`}
            title="Raio Cruzado: Explode linha e coluna inteira"
          >
            <div className="flex items-center gap-1">
              <Crosshair className="w-4 h-4 text-sky-400" />
              <span className="tabular-nums">{saveData.boosters.rowBlast}</span>
            </div>
            <span className="text-[10px] mt-0.5 truncate">Raio Cruz</span>
          </button>

          <button
            onClick={() => {
              if (isAnimating || isPaused) return;
              if (onConsumeBooster('shuffle')) {
                soundFX.playSwap();
                setGrid((prev) => shuffleFruitsOnGrid(prev));
              }
            }}
            disabled={saveData.boosters.shuffle <= 0 || isAnimating || isPaused}
            className={`min-h-[52px] rounded-2xl p-1.5 flex flex-col items-center justify-center border text-xs font-bold transition-all cursor-pointer ${
              saveData.boosters.shuffle > 0
                ? 'bg-slate-900 hover:bg-slate-800 text-white border-white/15'
                : 'bg-slate-950/40 text-slate-500 border-white/5 cursor-not-allowed'
            }`}
            title="Misturar todas as frutas do tabuleiro"
          >
            <div className="flex items-center gap-1">
              <Shuffle className="w-4 h-4 text-emerald-400" />
              <span className="tabular-nums">{saveData.boosters.shuffle}</span>
            </div>
            <span className="text-[10px] mt-0.5 truncate">Misturar</span>
          </button>

          <button
            onClick={() => {
              if (isAnimating || isPaused) return;
              if (onConsumeBooster('extraMoves')) {
                soundFX.playSwap();
                setMovesLeft((m) => m + 5);
                setTimeLeft((t) => t + 30);
              }
            }}
            disabled={
              saveData.boosters.extraMoves <= 0 || isAnimating || isPaused
            }
            className={`min-h-[52px] rounded-2xl p-1.5 flex flex-col items-center justify-center border text-xs font-bold transition-all cursor-pointer ${
              saveData.boosters.extraMoves > 0
                ? 'bg-slate-900 hover:bg-slate-800 text-white border-white/15'
                : 'bg-slate-950/40 text-slate-500 border-white/5 cursor-not-allowed'
            }`}
            title="Adicionar +5 jogadas e +30s"
          >
            <div className="flex items-center gap-1">
              <PlusCircle className="w-4 h-4 text-amber-400" />
              <span className="tabular-nums">
                {saveData.boosters.extraMoves}
              </span>
            </div>
            <span className="text-[10px] mt-0.5 truncate">+5 Jogadas</span>
          </button>

          <button
            onClick={initBoard}
            disabled={isAnimating}
            className="min-h-[52px] rounded-2xl p-1.5 flex flex-col items-center justify-center bg-slate-900 hover:bg-slate-800 text-slate-200 border border-white/15 text-xs font-bold cursor-pointer"
            title="Reiniciar Fase"
          >
            <RotateCcw className="w-4 h-4 text-rose-300" />
            <span className="text-[10px] mt-0.5 truncate">Reiniciar</span>
          </button>
        </div>
      </footer>

      {/* VICTORY MODAL WITH SCREEN-WIDE PARTICLE CELEBRATION */}
      {gameStatus === 'VICTORY' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 overflow-hidden">
          {/* Screen-wide HTML5 Canvas Particle Celebration (Stars, Shockwaves & Ribbons) */}
          <VictoryParticleCanvas
            starsEarned={Math.max(1, currentStars)}
            accentColor={world.accentColor}
          />

          {/* Ambient CSS Radiant Victory Rays Behind Card */}
          <div
            className="pointer-events-none absolute w-[540px] h-[540px] rounded-full opacity-25 blur-2xl animate-victory-rays"
            style={{
              background: `conic-gradient(from 0deg, transparent, ${world.accentColor}, #fde047, transparent, #fde047, transparent)`,
            }}
          />

          <div className="relative z-10 w-full max-w-md rounded-3xl bg-slate-900/95 border-2 border-amber-300 p-6 shadow-2xl text-center text-white">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-300/40 text-xs font-bold text-amber-300">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>FASE {level.id} CONCLUÍDA!</span>
            </div>
            <h2 className="font-display font-bold text-3xl text-white mt-2">
              {Math.max(1, currentStars) === 3
                ? 'Explosão Perfeita!'
                : Math.max(1, currentStars) === 2
                ? 'Vitória Suculenta!'
                : 'Fase Superada!'}
            </h2>
            <p className="text-xs text-slate-300 mt-1">{level.title}</p>

            {/* Celebratory Animated Stars Row */}
            <div className="my-6 flex items-center justify-center gap-4">
              {[1, 2, 3].map((s) => {
                const earned =
                  score >= level.starThresholds[s - 1] || s === 1;
                return (
                  <div
                    key={s}
                    style={
                      earned
                        ? { animationDelay: `${100 + (s - 1) * 240}ms` }
                        : undefined
                    }
                    className={`relative w-18 h-18 rounded-2xl flex items-center justify-center border-2 transition-transform ${
                      earned
                        ? 'bg-gradient-to-b from-amber-300/30 to-amber-500/20 border-amber-300 shadow-xl shadow-amber-400/35 animate-star-celebrate'
                        : 'bg-slate-800/80 border-slate-700 opacity-50'
                    } ${s === 2 && earned ? '-translate-y-2 scale-110' : ''}`}
                  >
                    {earned && (
                      <span className="pointer-events-none absolute -inset-1.5 rounded-2xl bg-amber-300/20 blur-md animate-pulse" />
                    )}
                    <Star
                      className={`relative z-10 w-11 h-11 ${
                        earned
                          ? 'text-amber-300 fill-amber-300 drop-shadow-[0_0_12px_rgba(253,224,71,0.85)]'
                          : 'text-slate-600'
                      }`}
                    />
                  </div>
                );
              })}
            </div>

            <div className="rounded-2xl bg-slate-950/80 border border-white/10 p-4 mb-5">
              <div className="text-xs text-slate-400">
                Pontuação Final · {Math.max(1, currentStars)}{' '}
                {Math.max(1, currentStars) === 1
                  ? 'Estrela Conquistada'
                  : 'Estrelas Conquistadas'}
              </div>
              <div className="font-display font-bold text-3xl text-amber-300 tabular-nums mt-0.5">
                {score.toLocaleString('pt-BR')}
              </div>
              <div className="text-xs text-emerald-400 font-bold mt-1">
                +{Math.max(1, currentStars) * 25} Moedas · Nova Fase Desbloqueada!
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={onOpenMap}
                className="flex-1 min-h-[50px] rounded-2xl bg-slate-800 hover:bg-slate-700 border border-white/15 font-display font-bold text-sm text-white flex items-center justify-center gap-2 cursor-pointer"
              >
                <MapIcon className="w-4 h-4 text-amber-300" />
                <span>Ver Mapa</span>
              </button>

              {level.id < 200 && (
                <button
                  onClick={() => onNextLevel(level.id + 1)}
                  className="flex-1 min-h-[50px] rounded-2xl bg-gradient-to-r from-rose-500 via-amber-500 to-emerald-500 font-display font-bold text-base text-white shadow-xl flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>Fase {level.id + 1}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* DEFEAT / OUT OF MOVES OR TIME MODAL */}
      {gameStatus === 'DEFEAT' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4">
          <div className="w-full max-w-md rounded-3xl bg-slate-900 border-2 border-rose-500/60 p-6 shadow-2xl text-center text-white">
            <div className="text-xs font-bold text-rose-400">
              {defeatReason === 'TIME'
                ? `TEMPO ESGOTADO · FASE ${level.id}`
                : `FIM DAS JOGADAS · FASE ${level.id}`}
            </div>
            <h2 className="font-display font-bold text-2xl text-white mt-1">
              Quase Lá!
            </h2>
            <p className="text-sm text-slate-300 mt-2">
              Faltou muito pouco para completar todos os objetivos de{' '}
              <strong>{level.title}</strong>.
            </p>

            <div className="my-5 flex flex-col gap-3">
              <button
                onClick={() => {
                  setMovesLeft((m) => Math.max(5, m + 5));
                  setTimeLeft((t) => Math.max(45, t + 45));
                  setGameStatus('PLAYING');
                }}
                className="w-full min-h-[50px] rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-display font-bold text-sm shadow-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <PlusCircle className="w-5 h-5" />
                <span>Continuar (+5 Jogadas e +45s)</span>
              </button>

              <button
                onClick={initBoard}
                className="w-full min-h-[50px] rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-display font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Tentar Novamente</span>
              </button>

              <button
                onClick={onBack}
                className="w-full min-h-[46px] rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Voltar para a Tela Anterior</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
