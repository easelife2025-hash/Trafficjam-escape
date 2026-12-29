import { CardinalDir, LevelDefinition, TutorialHint, VehicleState } from '../types';
import { getMoveBounds, isExitClear, isWinningPosition } from './board';

/**
 * Computes the next interactive tutorial step for Level 1 strictly from current board state.
 * Teaches sliding cars both forward and backward to clear the single exit path.
 * Never auto-solves moves: waits for the player to perform each action, and adapts cleanly
 * if the player makes partial slides or uses Undo.
 */
export function getTutorialHint(
  level: LevelDefinition,
  vehicles: VehicleState[],
  tutorialSkipped: boolean
): TutorialHint | null {
  if (tutorialSkipped || level.id !== 1) return null;
  if (isWinningPosition(vehicles)) return null;

  const find = (id: string) => vehicles.find((v) => v.id === id);
  const v4 = find('v4');
  const v3 = find('v3');
  const v6 = find('v6');
  const v1 = find('v1');
  const hero = find('hero');

  if (!v4 || !v3 || !v6 || !v1 || !hero) return null;

  // Step 5: Hero path is clear — guide the player's red coupe out the single East exit!
  if (isExitClear(vehicles, level.cols, level.rows, level.exits)) {
    return {
      stepIndex: 5,
      totalSteps: 5,
      vehicleId: 'hero',
      action: 'exit',
      dir: 'right',
      fromX: hero.x,
      fromY: hero.y,
      toX: level.cols - hero.length + 1.25,
      toY: hero.y,
      shortCue: 'Drive out',
    };
  }

  // Step 1: Slide v4 left from (3,4) to (2,4) (or further left) to clear col 4
  if (v4.x > 2 && v3.y < 3) {
    const b = getMoveBounds(vehicles, 'v4', level.cols, level.rows, level.exits);
    if (b.minX <= 2) {
      return {
        stepIndex: 1,
        totalSteps: 5,
        vehicleId: 'v4',
        action: 'move',
        dir: 'left',
        fromX: v4.x,
        fromY: v4.y,
        toX: 2,
        toY: v4.y,
        shortCue: 'Slide left',
      };
    }
  }

  // Step 2: Slide v3 down from (4,2) to (4,3) to clear the red coupe's lane on col 4
  if (v3.y < 3) {
    const b = getMoveBounds(vehicles, 'v3', level.cols, level.rows, level.exits);
    if (b.maxY >= 3) {
      return {
        stepIndex: 2,
        totalSteps: 5,
        vehicleId: 'v3',
        action: 'move',
        dir: 'down',
        fromX: v3.x,
        fromY: v3.y,
        toX: 4,
        toY: 3,
        shortCue: 'Slide down',
      };
    }
  }

  // Step 3: Slide v6 (top bus) right from (1,0) to (3,0) to open col 2 above v1
  if (v6.x < 3 && v1.y > 0) {
    const b = getMoveBounds(vehicles, 'v6', level.cols, level.rows, level.exits);
    if (b.maxX >= 3) {
      return {
        stepIndex: 3,
        totalSteps: 5,
        vehicleId: 'v6',
        action: 'move',
        dir: 'right',
        fromX: v6.x,
        fromY: v6.y,
        toX: 3,
        toY: 0,
        shortCue: 'Slide right',
      };
    }
  }

  // Step 4: Slide v1 up from (2,1) to (2,0) to clear the red coupe's lane on col 2
  if (v1.y > 0) {
    const b = getMoveBounds(vehicles, 'v1', level.cols, level.rows, level.exits);
    if (b.minY === 0) {
      return {
        stepIndex: 4,
        totalSteps: 5,
        vehicleId: 'v1',
        action: 'move',
        dir: 'up',
        fromX: v1.x,
        fromY: v1.y,
        toX: 2,
        toY: 0,
        shortCue: 'Slide up',
      };
    }
  }

  return null;
}

/**
 * Returns subtle visual-only intro direction spotlight for post-tutorial levels
 * introducing new single-exit directions (North in Lot 2, South in Lot 4, West in Lot 6).
 */
export function getMechanicIntroExit(level: LevelDefinition): CardinalDir | null {
  if (level.id === 2) return 'up';
  if (level.id === 4) return 'down';
  if (level.id === 6) return 'left';
  return null;
}
