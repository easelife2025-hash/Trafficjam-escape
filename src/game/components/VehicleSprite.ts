import Phaser from 'phaser';
import { dirVector } from '../logic/board';
import { gameAudio } from '../logic/audio';
import { getEngineSoundProfile } from '../logic/audioProfiles';
import {
  computeSlideDurationMs,
  getIndicatorLocalAnchors,
  getVehicleMotionProfile,
  getWheelLocalAnchors,
  sampleMotionEnvelope,
  VehicleMotionProfile,
} from '../logic/vehicleMotion';
import { CardinalDir, VehicleState } from '../types';
import { getOrCreateVehicleTexture } from './textures';

export interface BoardMetrics {
  originX: number;
  originY: number;
  cellSize: number;
  cols: number;
  rows: number;
}

export type TireMarkCallback = (
  worldX: number,
  worldY: number,
  angleRad: number,
  trackWidthPx: number,
  alpha: number
) => void;

function cursorForVehicle(dir: CardinalDir): string {
  return dir === 'left' || dir === 'right' ? 'ew-resize' : 'ns-resize';
}

export class VehicleSprite extends Phaser.GameObjects.Container {
  public readonly vehicleId: string;
  public dataState: VehicleState;

  private groundShadow: Phaser.GameObjects.Graphics;
  private halo: Phaser.GameObjects.Graphics;
  private wheelsLayer: Phaser.GameObjects.Graphics;
  private sprite: Phaser.GameObjects.Image;
  private brakeGlow: Phaser.GameObjects.Graphics;
  private indicatorGlow: Phaser.GameObjects.Graphics;
  private hitZone: Phaser.GameObjects.Zone;

  private activeTween: Phaser.Tweens.Tween | null = null;
  private motionProfile: VehicleMotionProfile;
  private selected = false;
  private hovered = false;
  private lifted = false;
  private metrics: BoardMetrics;

  // Dynamic animation state (zero per-frame heap churn)
  private wheelPhase = 0;
  private frontSteerRad = 0;
  private suspOffsetPx = 0;
  private suspSquat = 0;
  private brakeFlashAlpha = 0;
  private brakeFlashRemainingMs = 0;
  private brakeFlashDurationMs = 180;
  private tweenBrakeAlpha = 0;
  private indicatorSide: 'left' | 'right' | null = null;
  private indicatorTimerMs = 0;
  private lastIndicatorOn = false;
  private lastTrackedX = 0;
  private lastTrackedY = 0;

  constructor(scene: Phaser.Scene, state: VehicleState, metrics: BoardMetrics) {
    super(scene, 0, 0);
    this.vehicleId = state.id;
    this.dataState = { ...state };
    this.metrics = metrics;
    this.motionProfile = getVehicleMotionProfile(
      state.style,
      state.length,
      state.rule ?? 'normal'
    );

    this.groundShadow = scene.add.graphics();
    this.add(this.groundShadow);

    this.halo = scene.add.graphics();
    this.add(this.halo);

    this.wheelsLayer = scene.add.graphics();
    this.add(this.wheelsLayer);

    const texKey = getOrCreateVehicleTexture(
      scene,
      state.style,
      state.length,
      state.dir,
      state.color,
      state.accentColor,
      state.rule ?? 'normal',
      false
    );

    this.sprite = scene.add.image(0, 0, texKey);
    this.add(this.sprite);

    this.brakeGlow = scene.add.graphics().setAlpha(0);
    this.add(this.brakeGlow);

    this.indicatorGlow = scene.add.graphics().setAlpha(0);
    this.add(this.indicatorGlow);

    this.hitZone = scene.add.zone(0, 0, 64, 64).setInteractive({
      cursor: cursorForVehicle(state.dir),
      draggable: false,
    });
    this.hitZone.setData('vehicleId', state.id);
    this.add(this.hitZone);

    this.applyMetrics(metrics, false);
    this.lastTrackedX = this.x;
    this.lastTrackedY = this.y;
    scene.add.existing(this);
  }

  public getHitZone(): Phaser.GameObjects.Zone {
    return this.hitZone;
  }

  public getMotionProfile(): VehicleMotionProfile {
    return this.motionProfile;
  }

  public setAppearance(color: string, accentColor?: string): void {
    this.dataState = { ...this.dataState, color, accentColor };
    const texKey = getOrCreateVehicleTexture(
      this.scene,
      this.dataState.style,
      this.dataState.length,
      this.dataState.dir,
      color,
      accentColor,
      this.dataState.rule ?? 'normal',
      false
    );
    this.sprite.setTexture(texKey);
    this.applyMetrics(this.metrics, false);
  }

  public setInteractionState(selected: boolean, hovered: boolean): void {
    if (this.selected === selected && this.hovered === hovered) return;
    this.selected = selected;
    this.hovered = hovered;
    this.redrawHalo();
  }

  public applyMetrics(metrics: BoardMetrics, animate = false): void {
    this.metrics = metrics;
    const { cellSize } = metrics;
    const padRatio = 16 / 104;
    const wCells = this.dataState.orientation === 'h' ? this.dataState.length : 1;
    const hCells = this.dataState.orientation === 'v' ? this.dataState.length : 1;

    const displayW = (wCells + padRatio * 2) * cellSize;
    const displayH = (hCells + padRatio * 2) * cellSize;
    this.sprite.setDisplaySize(displayW, displayH);

    // Generous touch hitbox matching occupied cells closely
    this.hitZone.setSize(wCells * cellSize - 2, hCells * cellSize - 2);
    this.redrawGroundShadow();
    this.redrawHalo();
    this.redrawWheels();
    this.redrawBrakeGlow();

    if (this.dataState.exited) {
      this.setVisible(false);
      return;
    }

    const target = this.getGridCenter(this.dataState.x, this.dataState.y);
    if (animate) {
      this.animateTo(target.x, target.y, 120);
    } else {
      this.stopTween();
      this.setPosition(target.x, target.y);
      this.lastTrackedX = target.x;
      this.lastTrackedY = target.y;
    }
  }

  public getGridCenter(gx: number, gy: number): { x: number; y: number } {
    const { originX, originY, cellSize } = this.metrics;
    const wCells = this.dataState.orientation === 'h' ? this.dataState.length : 1;
    const hCells = this.dataState.orientation === 'v' ? this.dataState.length : 1;
    return {
      x: originX + (gx + wCells / 2) * cellSize,
      y: originY + (gy + hCells / 2) * cellSize,
    };
  }

  public syncState(
    next: VehicleState,
    animate = true,
    onTireMark?: TireMarkCallback
  ): void {
    const wasExited = Boolean(this.dataState.exited);
    this.dataState = { ...next };
    this.motionProfile = getVehicleMotionProfile(
      next.style,
      next.length,
      next.rule ?? 'normal'
    );

    if (next.exited) {
      this.animateExitOut(onTireMark);
      return;
    }

    if (wasExited && !next.exited) {
      // Restored via Undo: pull neatly back into bay from the gate side
      this.stopTween();
      this.setVisible(true);
      this.setAlpha(1);
      this.hitZone.setInteractive({
        cursor: cursorForVehicle(next.dir),
        draggable: false,
      });
      const { dx, dy } = dirVector(next.dir);
      const fromOff = this.getGridCenter(
        next.x + dx * 2.2,
        next.y + dy * 2.2
      );
      this.setPosition(fromOff.x, fromOff.y);
      this.lastTrackedX = fromOff.x;
      this.lastTrackedY = fromOff.y;
      const target = this.getGridCenter(next.x, next.y);
      this.animateTo(target.x, target.y);
      return;
    }

    const target = this.getGridCenter(next.x, next.y);
    if (animate) {
      this.animateTo(target.x, target.y);
    } else {
      this.stopTween();
      this.setPosition(target.x, target.y);
      this.lastTrackedX = target.x;
      this.lastTrackedY = target.y;
    }
  }

  /** Called continuously during drag so wheels roll smoothly & subtle suspension reacts. */
  public setDragVisualPosition(x: number, y: number): void {
    const dxPx = x - this.lastTrackedX;
    const dyPx = y - this.lastTrackedY;
    this.lastTrackedX = x;
    this.lastTrackedY = y;
    this.setPosition(x, y);

    const { dx, dy } = dirVector(this.dataState.dir);
    const signedTravel = dxPx * dx + dyPx * dy;
    if (Math.abs(signedTravel) > 0.05) {
      this.advanceWheelPhase(signedTravel);
      const lean = Phaser.Math.Clamp(signedTravel * 0.14, -2.2, 2.2);
      this.suspOffsetPx = Phaser.Math.Linear(this.suspOffsetPx, -lean, 0.35);
      this.applySuspensionVisuals();
    }
  }

  public flashBrakes(durationMs = 210): void {
    this.brakeFlashDurationMs = Math.max(80, durationMs);
    this.brakeFlashRemainingMs = this.brakeFlashDurationMs;
    this.brakeFlashAlpha = 0.95;
    this.updateBrakeLightAlpha();
  }

  public animateExitOut(onTireMark?: TireMarkCallback): void {
    this.stopTween();
    this.hitZone.disableInteractive();
    this.selected = false;
    this.hovered = false;
    this.redrawHalo();

    const { dx, dy } = dirVector(this.dataState.dir);
    const { cellSize, cols, rows } = this.metrics;
    const travelCells =
      this.dataState.dir === 'right' || this.dataState.dir === 'left'
        ? cols + 2.5
        : rows + 2.5;
    const startX = this.x;
    const startY = this.y;
    const destX = startX + dx * travelCells * cellSize * 0.56;
    const destY = startY + dy * travelCells * cellSize * 0.56;
    const turnSign = this.dataState.dir === 'right' || this.dataState.dir === 'down' ? 1 : -1;
    const trackWidth = cellSize * 0.66;
    const duration = Math.round(
      Math.max(360, Math.min(580, 390 + (this.motionProfile.minDurationMs - 120) * 1.1))
    );

    this.indicatorSide = turnSign > 0 ? 'right' : 'left';
    this.indicatorTimerMs = duration;

    const progress = { t: 0 };
    let emittedMarks = 0;

    this.activeTween = this.scene.tweens.add({
      targets: progress,
      t: 1,
      duration,
      ease: 'Linear',
      onUpdate: () => {
        const raw = progress.t;
        // Progressive acceleration out the driveway + slight exit merge turn near the end
        const accelT = Math.pow(raw, 1.85);
        const turnT = raw > 0.35 ? Math.pow((raw - 0.35) / 0.65, 1.45) : 0;
        const turnRad = turnSign * this.motionProfile.steerMaxRad * 0.55 * turnT;

        const perpX = -dy * turnSign * cellSize * 0.24 * turnT * turnT;
        const perpY = dx * turnSign * cellSize * 0.24 * turnT * turnT;
        const nx = Phaser.Math.Linear(startX, destX, accelT) + perpX;
        const ny = Phaser.Math.Linear(startY, destY, accelT) + perpY;

        const stepDist = Math.hypot(nx - this.lastTrackedX, ny - this.lastTrackedY);
        this.lastTrackedX = nx;
        this.lastTrackedY = ny;
        this.setPosition(nx, ny);
        this.setRotation(turnRad);
        this.advanceWheelPhase(stepDist);

        // Front wheels steer as vehicle merges out past the curb
        this.frontSteerRad = turnSign * this.motionProfile.steerMaxRad * 0.9 * Math.sin(turnT * Math.PI * 0.7);
        this.redrawWheels();

        // Squat rear suspension under brisk launch acceleration
        const launchSquat = Math.sin(Math.min(1, raw * 1.8) * Math.PI);
        this.suspOffsetPx = -launchSquat * this.motionProfile.bodyPitchPx * 0.95;
        this.suspSquat = launchSquat * this.motionProfile.suspensionSquat * 0.8;
        this.applySuspensionVisuals();

        if (onTireMark && raw > 0.38 && emittedMarks < 3 && raw > 0.4 + emittedMarks * 0.14) {
          emittedMarks += 1;
          const baseHeading = Math.atan2(dy, dx) + turnRad;
          onTireMark(nx, ny, baseHeading, trackWidth, 0.22);
          if (emittedMarks === 1) {
            const profile = getEngineSoundProfile(
              this.dataState.style,
              this.dataState.length,
              this.dataState.rule
            );
            gameAudio.playTireScreech(this.dataState.isTarget ? 0.78 : 0.48, profile);
          }
        }

        if (raw > 0.65) {
          this.setAlpha(Math.max(0, 1 - (raw - 0.65) / 0.35));
        }
      },
      onComplete: () => {
        this.activeTween = null;
        this.resetDynamicPosture();
        this.setVisible(false);
        this.setAlpha(1);
      },
    });
  }

  public animateSpawnFromEntrance(
    entranceDir: CardinalDir,
    durationMs = 580,
    onTireMark?: TireMarkCallback
  ): void {
    this.stopTween();
    const { dx, dy } = dirVector(entranceDir);
    const { cellSize } = this.metrics;

    // Curved turn-in approach from outside the curb into the cleared parking bay
    const start = this.getGridCenter(
      this.dataState.x + dx * (this.dataState.length + 0.95),
      this.dataState.y + dy * (this.dataState.length + 0.95)
    );
    const dest = this.getGridCenter(this.dataState.x, this.dataState.y);

    const lateralSign = entranceDir === 'left' || entranceDir === 'up' ? -1 : 1;
    const perpX = -dy * lateralSign * cellSize * 0.36;
    const perpY = dx * lateralSign * cellSize * 0.36;
    const startAngle =
      entranceDir === 'left'
        ? 0.22
        : entranceDir === 'right'
        ? -0.22
        : entranceDir === 'up'
        ? -0.22
        : 0.22;

    // Turning direction for indicators as vehicle straightens into the bay
    this.indicatorSide = startAngle > 0 ? 'left' : 'right';
    this.indicatorTimerMs = durationMs;

    const scaledDuration = Math.round(
      durationMs * (this.motionProfile.minDurationMs > 180 ? 1.18 : 1.0)
    );
    const initX = start.x + perpX;
    const initY = start.y + perpY;
    this.setPosition(initX, initY);
    this.lastTrackedX = initX;
    this.lastTrackedY = initY;
    this.setRotation(startAngle);
    this.setAlpha(0.35);
    this.setVisible(true);
    this.redrawBrakeGlow();
    this.tweenBrakeAlpha = 0;
    this.updateBrakeLightAlpha();

    const trackWidth = cellSize * 0.66;
    const baseHeading = Math.atan2(dest.y - start.y, dest.x - start.x);
    let markStep = 0;

    const progress = { t: 0 };
    this.activeTween = this.scene.tweens.add({
      targets: progress,
      t: 1,
      duration: scaledDuration,
      ease: 'Linear',
      onUpdate: () => {
        const raw = progress.t;
        const env = sampleMotionEnvelope(raw, this.motionProfile);
        const curveFade = Math.pow(1 - Math.min(1, raw * 1.15), 2);
        const px = Phaser.Math.Linear(start.x, dest.x, env.posT) + perpX * curveFade;
        const py = Phaser.Math.Linear(start.y, dest.y, env.posT) + perpY * curveFade;

        const stepDist = Math.hypot(px - this.lastTrackedX, py - this.lastTrackedY);
        this.lastTrackedX = px;
        this.lastTrackedY = py;
        this.setPosition(px, py);

        const bodyRot = startAngle * curveFade;
        this.setRotation(bodyRot);
        this.setAlpha(Math.min(1, 0.35 + raw * 1.9));

        // Wheels roll smoothly forward & front wheels turn opposite to initial swing to align into bay
        this.advanceWheelPhase(stepDist);
        const steerSign = startAngle > 0 ? -1 : 1;
        this.frontSteerRad =
          steerSign * this.motionProfile.steerMaxRad * Math.sin(Math.min(1, raw * 1.25) * Math.PI);
        this.redrawWheels();

        // Realistic suspension dive under deceleration braking
        this.suspOffsetPx = env.pitchNorm * this.motionProfile.bodyPitchPx;
        this.suspSquat = env.squatNorm * this.motionProfile.suspensionSquat;
        this.applySuspensionVisuals();

        // Brake lights engage clearly throughout deceleration into the bay
        this.tweenBrakeAlpha = env.brakeIntensity * 0.94;
        this.updateBrakeLightAlpha();

        // Faint twin tire turn marks left briefly on asphalt during the curved swing-in
        if (onTireMark && raw > 0.14 && markStep < 4 && raw > 0.15 + markStep * 0.13) {
          markStep += 1;
          onTireMark(px, py, baseHeading + bodyRot, trackWidth, 0.24 * (1 - raw * 0.45));
          if (markStep === 1) {
            const profile = getEngineSoundProfile(
              this.dataState.style,
              this.dataState.length,
              this.dataState.rule
            );
            gameAudio.playTireScreech(0.32, profile);
          }
        }
      },
      onComplete: () => {
        const profile = getEngineSoundProfile(
          this.dataState.style,
          this.dataState.length,
          this.dataState.rule
        );
        gameAudio.playTireBrake(profile, 0.55);
        this.activeTween = null;
        this.setPosition(dest.x, dest.y);
        this.lastTrackedX = dest.x;
        this.lastTrackedY = dest.y;
        this.resetDynamicPosture();
        this.setAlpha(1);
      },
    });
  }

  public animateTo(
    x: number,
    y: number,
    durationMs?: number,
    customEase?: 'Linear' | 'Quad.easeIn'
  ): void {
    this.stopTween();
    this.setVisible(true);
    this.setAlpha(1);

    const startX = this.x;
    const startY = this.y;
    const totalDx = x - startX;
    const totalDy = y - startY;
    const distPx = Math.hypot(totalDx, totalDy);

    if (distPx < 0.8) {
      this.setPosition(x, y);
      this.lastTrackedX = x;
      this.lastTrackedY = y;
      return;
    }

    const { cellSize } = this.metrics;
    const cellsMoved = distPx / Math.max(20, cellSize);
    const resolvedDuration =
      durationMs ?? computeSlideDurationMs(cellsMoved, this.motionProfile);

    const { dx, dy } = dirVector(this.dataState.dir);
    // +1 if moving forward, -1 if reversing
    const travelSign = totalDx * dx + totalDy * dy >= 0 ? 1 : -1;
    const travelUnitX = totalDx / distPx;
    const travelUnitY = totalDy / distPx;

    const progress = { t: 0 };
    this.activeTween = this.scene.tweens.add({
      targets: progress,
      t: 1,
      duration: resolvedDuration,
      ease: 'Linear',
      onUpdate: () => {
        const raw = progress.t;
        if (customEase === 'Quad.easeIn') {
          const p = raw * raw;
          const nx = Phaser.Math.Linear(startX, x, p);
          const ny = Phaser.Math.Linear(startY, y, p);
          const stepDist = Math.hypot(nx - this.lastTrackedX, ny - this.lastTrackedY);
          this.lastTrackedX = nx;
          this.lastTrackedY = ny;
          this.setPosition(nx, ny);
          this.advanceWheelPhase(stepDist * travelSign);
          const launchSquat = Math.sin(Math.min(1, raw * 1.4) * Math.PI);
          this.suspOffsetPx = -launchSquat * this.motionProfile.bodyPitchPx;
          this.suspSquat = launchSquat * this.motionProfile.suspensionSquat;
          this.applySuspensionVisuals(travelUnitX, travelUnitY);
          return;
        }

        const env = sampleMotionEnvelope(raw, this.motionProfile);
        const nx = Phaser.Math.Linear(startX, x, env.posT);
        const ny = Phaser.Math.Linear(startY, y, env.posT);
        const stepDist = Math.hypot(nx - this.lastTrackedX, ny - this.lastTrackedY);
        this.lastTrackedX = nx;
        this.lastTrackedY = ny;
        this.setPosition(nx, ny);

        // Rotate wheels proportionally to exact travel distance & direction (forward vs reverse)
        this.advanceWheelPhase(stepDist * travelSign);

        // Suspension pitch: squat backward on takeoff, dive forward when braking
        this.suspOffsetPx = env.pitchNorm * this.motionProfile.bodyPitchPx;
        this.suspSquat = env.squatNorm * this.motionProfile.suspensionSquat;
        this.applySuspensionVisuals(travelUnitX, travelUnitY);

        // Rear red brake lights light up during the braking phase
        this.tweenBrakeAlpha = env.brakeIntensity * 0.95;
        this.updateBrakeLightAlpha();
      },
      onComplete: () => {
        this.activeTween = null;
        this.setPosition(x, y);
        this.lastTrackedX = x;
        this.lastTrackedY = y;
        this.resetDynamicPosture();
      },
    });
  }

  public playBump(dirX: number, dirY: number): void {
    const base = this.getGridCenter(this.dataState.x, this.dataState.y);
    const shift = this.metrics.cellSize * 0.1;
    this.stopTween();
    this.flashBrakes(240);

    this.activeTween = this.scene.tweens.add({
      targets: this,
      x: base.x + dirX * shift,
      y: base.y + dirY * shift,
      scaleX: dirX !== 0 ? 0.965 : 1.03,
      scaleY: dirY !== 0 ? 0.965 : 1.03,
      duration: 65,
      ease: 'Quad.easeOut',
      yoyo: true,
      onComplete: () => {
        this.setPosition(base.x, base.y);
        this.lastTrackedX = base.x;
        this.lastTrackedY = base.y;
        this.setScale(1, 1);
        this.activeTween = null;
      },
    });
  }

  public playLift(lifted: boolean): void {
    this.lifted = lifted;
    this.redrawGroundShadow();
    const base = this.getBaseScale();
    const mult = lifted ? 1.028 : 1;
    this.scene.tweens.add({
      targets: this.sprite,
      scaleX: base.sx * mult,
      scaleY: base.sy * mult,
      y: lifted ? -2.2 : 0,
      duration: 90,
      ease: 'Quad.easeOut',
    });
  }

  /** Lightweight per-frame animation tick for brake decay & turn indicator blink. */
  public updateAnimations(dtMs: number, timeMs: number): void {
    if (this.brakeFlashRemainingMs > 0) {
      this.brakeFlashRemainingMs = Math.max(0, this.brakeFlashRemainingMs - dtMs);
      this.brakeFlashAlpha =
        (this.brakeFlashRemainingMs / Math.max(1, this.brakeFlashDurationMs)) * 0.95;
      this.updateBrakeLightAlpha();
    }

    if (this.indicatorTimerMs > 0 && this.indicatorSide) {
      this.indicatorTimerMs = Math.max(0, this.indicatorTimerMs - dtMs);
      const isOn = Math.sin(timeMs * 0.024) > -0.15;
      const blink = isOn ? 1 : 0.14;
      if (isOn !== this.lastIndicatorOn && this.visible && this.alpha > 0.2) {
        this.lastIndicatorOn = isOn;
        gameAudio.playIndicatorTick(isOn);
      }
      this.indicatorGlow.setAlpha(this.indicatorTimerMs > 0 ? blink * 0.95 : 0);
      if (this.indicatorTimerMs <= 0) {
        this.indicatorSide = null;
        this.lastIndicatorOn = false;
      } else {
        this.redrawIndicatorGlow();
      }
    } else if (this.indicatorGlow.alpha > 0) {
      this.indicatorGlow.setAlpha(0);
      this.lastIndicatorOn = false;
    }
  }

  private getBaseScale(): { sx: number; sy: number } {
    const { cellSize } = this.metrics;
    const padRatio = 16 / 104;
    const wCells = this.dataState.orientation === 'h' ? this.dataState.length : 1;
    const hCells = this.dataState.orientation === 'v' ? this.dataState.length : 1;
    const displayW = (wCells + padRatio * 2) * cellSize;
    const displayH = (hCells + padRatio * 2) * cellSize;
    return {
      sx: displayW / this.sprite.width,
      sy: displayH / this.sprite.height,
    };
  }

  private advanceWheelPhase(signedTravelPx: number): void {
    const stride = Math.max(12, this.metrics.cellSize * 0.25 * this.motionProfile.wheelScale);
    this.wheelPhase = (this.wheelPhase + signedTravelPx / stride) % 1000;
    this.redrawWheels();
  }

  private applySuspensionVisuals(travelUnitX?: number, travelUnitY?: number): void {
    const { dx, dy } = dirVector(this.dataState.dir);
    const ux = travelUnitX ?? dx;
    const uy = travelUnitY ?? dy;
    const base = this.getBaseScale();
    const isH = this.dataState.orientation === 'h';
    const sxMult = isH ? 1 - this.suspSquat : 1 + this.suspSquat * 0.42;
    const syMult = isH ? 1 + this.suspSquat * 0.42 : 1 - this.suspSquat;
    const liftLift = this.lifted ? 1.028 : 1;

    this.sprite.setPosition(
      ux * this.suspOffsetPx,
      uy * this.suspOffsetPx + (this.lifted ? -2.2 : 0)
    );
    this.sprite.setScale(base.sx * sxMult * liftLift, base.sy * syMult * liftLift);

    // Subtle ground shadow response during suspension dive/squat
    const shadowShift = -this.suspOffsetPx * 0.35;
    this.groundShadow.setPosition(shadowShift * 0.5, shadowShift * 0.35);
    this.groundShadow.setScale(1 + this.suspSquat * 0.25, 1 + this.suspSquat * 0.25);
  }

  private resetDynamicPosture(): void {
    this.setScale(1, 1);
    this.setRotation(0);
    this.frontSteerRad = 0;
    this.suspOffsetPx = 0;
    this.suspSquat = 0;
    this.tweenBrakeAlpha = 0;
    this.indicatorSide = null;
    this.indicatorTimerMs = 0;
    this.indicatorGlow.setAlpha(0);
    this.updateBrakeLightAlpha();
    this.applySuspensionVisuals();
    this.redrawWheels();
    this.groundShadow.setPosition(0, 0);
    this.groundShadow.setScale(1, 1);
  }

  private updateBrakeLightAlpha(): void {
    this.brakeGlow.setAlpha(Math.max(this.tweenBrakeAlpha, this.brakeFlashAlpha));
  }

  private stopTween(): void {
    if (this.activeTween) {
      this.activeTween.stop();
      this.activeTween = null;
    }
    this.resetDynamicPosture();
  }

  private redrawGroundShadow(): void {
    const g = this.groundShadow;
    g.clear();
    const { cellSize } = this.metrics;
    const isH = this.dataState.orientation === 'h';
    const wCells = isH ? this.dataState.length : 1;
    const hCells = isH ? 1 : this.dataState.length;
    const bodyW = (wCells - 14 / 104) * cellSize;
    const bodyH = (hCells - 24 / 104) * cellSize;
    const radius =
      this.dataState.style === 'bus' ? cellSize * 0.14 : cellSize * 0.19;

    // Directional afternoon drop shadow (slightly wider & softer when lifted by finger/pointer)
    const ox = this.lifted ? cellSize * 0.078 : cellSize * 0.048;
    const oy = this.lifted ? cellSize * 0.105 : cellSize * 0.068;
    const alpha = this.lifted ? 0.28 : 0.36;
    const spread = this.lifted ? 3 : 0;

    g.fillStyle(0x0d1218, alpha);
    g.fillRoundedRect(
      -bodyW / 2 + ox - spread * 0.5,
      -bodyH / 2 + oy - spread * 0.5,
      bodyW + spread,
      bodyH + spread,
      radius
    );
  }

  private redrawWheels(): void {
    const g = this.wheelsLayer;
    g.clear();
    const { cellSize } = this.metrics;
    const anchors = getWheelLocalAnchors(
      this.dataState.dir,
      this.dataState.length,
      cellSize
    );
    const phase = ((this.wheelPhase % 1) + 1) % 1;

    for (const w of anchors) {
      const angle = w.baseAngle + (w.isFront ? this.frontSteerRad : 0);
      const ca = Math.cos(angle);
      const sa = Math.sin(angle);
      const hw = w.lengthPx * 0.5;
      const hh = w.widthPx * 0.5;

      // Four corners of rotated wheel box
      const x1 = w.x + (-hw * ca - -hh * sa);
      const y1 = w.y + (-hw * sa + -hh * ca);
      const x2 = w.x + (hw * ca - -hh * sa);
      const y2 = w.y + (hw * sa + -hh * ca);
      const x3 = w.x + (hw * ca - hh * sa);
      const y3 = w.y + (hw * sa + hh * ca);
      const x4 = w.x + (-hw * ca - hh * sa);
      const y4 = w.y + (-hw * sa + hh * ca);

      g.fillStyle(0x191e23, 1);
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.lineTo(x3, y3);
      g.lineTo(x4, y4);
      g.closePath();
      g.fillPath();

      // Two subtle rotating tire tread pips synced to forward/reverse motion
      g.lineStyle(Math.max(1.4, cellSize * 0.025), 0x45505b, 0.85);
      for (let t = 0; t < 2; t++) {
        const frac = ((phase + t * 0.5) % 1) - 0.5;
        const along = frac * w.lengthPx * 0.72;
        const tx = w.x + along * ca;
        const ty = w.y + along * sa;
        const nx = -sa * hh * 0.75;
        const ny = ca * hh * 0.75;
        g.lineBetween(tx - nx, ty - ny, tx + nx, ty + ny);
      }
    }
  }

  private redrawBrakeGlow(): void {
    this.brakeGlow.clear();
    const { cellSize } = this.metrics;
    const isH = this.dataState.orientation === 'h';
    const halfLen = (this.dataState.length * cellSize) / 2 - 4;
    const offset = Math.max(8, cellSize * 0.22);

    this.brakeGlow.fillStyle(0xff4230, 0.94);
    if (this.dataState.dir === 'right') {
      this.brakeGlow.fillRoundedRect(-halfLen - 2, -offset - 4, 8, 8, 4);
      this.brakeGlow.fillRoundedRect(-halfLen - 2, offset - 4, 8, 8, 4);
    } else if (this.dataState.dir === 'left') {
      this.brakeGlow.fillRoundedRect(halfLen - 6, -offset - 4, 8, 8, 4);
      this.brakeGlow.fillRoundedRect(halfLen - 6, offset - 4, 8, 8, 4);
    } else if (this.dataState.dir === 'down') {
      this.brakeGlow.fillRoundedRect(-offset - 4, -halfLen - 2, 8, 8, 4);
      this.brakeGlow.fillRoundedRect(offset - 4, -halfLen - 2, 8, 8, 4);
    } else {
      this.brakeGlow.fillRoundedRect(-offset - 4, halfLen - 6, 8, 8, 4);
      this.brakeGlow.fillRoundedRect(offset - 4, halfLen - 6, 8, 8, 4);
    }

    // Soft red asphalt reflection behind rear taillights
    this.brakeGlow.fillStyle(0xff3e2d, 0.36);
    if (isH) {
      const rx = this.dataState.dir === 'right' ? -halfLen - 10 : halfLen;
      this.brakeGlow.fillEllipse(rx + 5, -offset, 16, 13);
      this.brakeGlow.fillEllipse(rx + 5, offset, 16, 13);
    } else {
      const ry = this.dataState.dir === 'down' ? -halfLen - 10 : halfLen;
      this.brakeGlow.fillEllipse(-offset, ry + 5, 13, 16);
      this.brakeGlow.fillEllipse(offset, ry + 5, 13, 16);
    }
  }

  private redrawIndicatorGlow(): void {
    const g = this.indicatorGlow;
    g.clear();
    if (!this.indicatorSide) return;
    const pts = getIndicatorLocalAnchors(
      this.dataState.dir,
      this.dataState.length,
      this.metrics.cellSize,
      this.indicatorSide
    );
    for (const pt of pts) {
      g.fillStyle(0xffb732, 0.32);
      g.fillCircle(pt.x, pt.y, 8.5);
      g.fillStyle(0xffcf4d, 0.96);
      g.fillCircle(pt.x, pt.y, 3.6);
    }
  }

  private redrawHalo(): void {
    this.halo.clear();
    if ((!this.selected && !this.hovered) || this.dataState.exited) return;

    const { cellSize } = this.metrics;
    const isH = this.dataState.orientation === 'h';
    const wCells = isH ? this.dataState.length : 1;
    const hCells = isH ? 1 : this.dataState.length;
    const boxW = wCells * cellSize - (isH ? 2 : 6);
    const boxH = hCells * cellSize - (isH ? 6 : 2);

    if (this.selected) {
      this.halo.lineStyle(3, 0xfff8e6, 0.95);
      this.halo.strokeRoundedRect(-boxW / 2, -boxH / 2, boxW, boxH, 16);
    } else if (this.hovered) {
      this.halo.lineStyle(2, 0xfff8e6, 0.55);
      this.halo.strokeRoundedRect(-boxW / 2, -boxH / 2, boxW, boxH, 15);
    }
  }
}
