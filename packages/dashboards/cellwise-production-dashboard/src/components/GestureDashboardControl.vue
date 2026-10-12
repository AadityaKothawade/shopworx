<template>
  <div class="gesture-control">
    <button class="gesture-toggle" @click="toggle">{{ enabled ? 'Stop Gestures' : 'Start Gesture Control' }}</button>
    <div v-if="enabled" class="gesture-status" role="status">
      <strong>Touchless control: {{ status }}</strong>
      <div>{{ detail }}</div>
      <div class="gesture-pointer" :style="{ left: pointer.x + '%', top: pointer.y + '%' }" v-show="active && pointer.visible">●</div>
    </div>
    <video ref="video" class="gesture-camera" autoplay playsinline muted></video>
  </div>
</template>

<script>
export default {
  name: 'GestureDashboardControl',
  data() {
    return {
      enabled: false, active: false, status: 'Stopped', detail: 'Camera is off',
      pointer: { x: 50, y: 50, visible: false },
      stream: null, raf: null, recognizer: null, pose: null,
      lastVideoTime: -1, lastCommandAt: 0, lastPoseZ: null, focused: null,
      pinchWasOn: false, openPalmSince: 0, openPalmPaused: false,
      pointSince: 0, lastPointTarget: null, lastX: null, lastMoveAt: 0,
      zoomLevel: 0, loadingVision: false,
    };
  },
  beforeDestroy() { this.stop(); },
  methods: {
    log(message) { if (this.detail !== message) { this.detail = message; console.info(`[GesturePOC] ${message}`); } },
    async toggle() { if (this.enabled) this.stop(); else await this.start(); },
    async start() {
      if (this.loadingVision) return;
      this.loadingVision = true;
      try {
        this.status = 'Starting'; this.log('Loading MediaPipe models...');
        const vision = await import(/* webpackIgnore: true */ 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14');
        const files = await vision.FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm',
        );
        this.recognizer = await vision.GestureRecognizer.createFromOptions(files, {
          baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task', delegate: 'GPU' },
          runningMode: 'VIDEO', numHands: 1,
        });
        this.pose = await vision.PoseLandmarker.createFromOptions(files, {
          baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task', delegate: 'GPU' },
          runningMode: 'VIDEO', numPoses: 1,
        });
        this.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false });
        this.$refs.video.srcObject = this.stream;
        await this.$refs.video.play();
        this.enabled = true; this.status = 'Waiting for person'; this.log('Camera started; video preview is hidden. Waiting for person presence.');
        this.raf = requestAnimationFrame(this.processFrame);
      } catch (e) {
        this.status = 'Startup error';
        this.log(`${e.name || 'Error'}: ${e.message}. Check camera permission and internet access for model download.`);
        this.stop(false);
      } finally { this.loadingVision = false; }
    },
    stop(update = true) {
      if (this.raf) cancelAnimationFrame(this.raf);
      this.raf = null;
      if (this.stream) this.stream.getTracks().forEach(t => t.stop());
      this.stream = null;
      if (this.$refs.video) this.$refs.video.srcObject = null;
      this.enabled = false; this.active = false; this.pointer.visible = false;
      if (this.recognizer) this.recognizer.close();
      if (this.pose) this.pose.close();
      this.recognizer = null; this.pose = null;
      if (update) { this.status = 'Stopped'; this.log('Camera stopped and models disposed.'); }
    },
    processFrame() {
      if (!this.enabled || !this.$refs.video || !this.recognizer || !this.pose) return;
      const video = this.$refs.video;
      if (video.readyState >= 2 && video.currentTime !== this.lastVideoTime) {
        this.lastVideoTime = video.currentTime;
        const now = performance.now();
        try {
          const p = this.pose.detectForVideo(video, now);
          const landmarks = p.landmarks && p.landmarks[0];
          const person = !!(landmarks && landmarks[11] && landmarks[12] && landmarks[11].visibility > 0.35 && landmarks[12].visibility > 0.35);
          if (!person) {
            this.active = false; this.pointer.visible = false; this.status = 'Person not detected';
            this.log('Person not detected — gesture commands locked. Stand facing the camera.');
          } else {
            if (!this.active) this.log('Person detected.');
            this.active = true;
            const result = this.recognizer.recognizeForVideo(video, now);
            const hand = result.landmarks && result.landmarks[0];
            const gesture = result.gestures && result.gestures[0] && result.gestures[0][0];
            if (!hand) {
              this.status = 'Person detected · Hand not detected';
              this.pointer.visible = false; this.log('Person detected; hand not detected. Raise one hand clearly.');
            } else {
              this.status = 'Person detected · Hand detected';
              const index = hand[8]; this.pointer.x = Math.max(1, Math.min(99, (1 - index.x) * 100));
              this.pointer.y = Math.max(2, Math.min(98, index.y * 100)); this.pointer.visible = true;
              const name = gesture ? gesture.categoryName : 'Unknown';
              this.log(`Person detected · Hand detected · Gesture: ${name}`);
              this.handleGesture(name, hand, landmarks, now);
            }
          }
        } catch (e) { this.log(`Frame error: ${e.message}`); }
      }
      this.raf = requestAnimationFrame(this.processFrame);
    },
    handleGesture(name, hand, pose, now) {
      const commandReady = now - this.lastCommandAt > 1100;
      const thumb = hand[4], index = hand[8];
      const pinch = Math.hypot(thumb.x - index.x, thumb.y - index.y) < 0.055;
      if (name === 'Open_Palm') {
        if (!this.openPalmSince) this.openPalmSince = now;
        if (now - this.openPalmSince > 900 && commandReady) {
          this.openPalmPaused = !this.openPalmPaused; this.lastCommandAt = now;
          this.status = this.openPalmPaused ? 'Paused' : 'Active';
          this.log(this.openPalmPaused ? 'Open palm held: gesture control paused.' : 'Open palm held: gesture control activated.');
          this.openPalmSince = 0;
        }
      } else this.openPalmSince = 0;
      if (this.openPalmPaused) return;
      if (pinch && !this.pinchWasOn && commandReady) {
        this.lastCommandAt = now; this.clickAtPointer(); this.log('Pinch detected: clicked/highlighted target under pointer.');
      }
      this.pinchWasOn = pinch;
      if (name === 'Thumb_Up' && commandReady) {
        this.zoomLevel = Math.min(3, this.zoomLevel + 1); this.lastCommandAt = now;
        this.applyZoom(); this.log(`Thumbs up: zoom in (${this.zoomLevel}/3).`);
      } else if (name === 'Thumb_Down' && commandReady) {
        this.zoomLevel = Math.max(0, this.zoomLevel - 1); this.lastCommandAt = now;
        this.applyZoom(); this.log(`Thumbs down: zoom out (${this.zoomLevel}/3).`);
      } else if (name === 'Victory' && commandReady) {
        this.lastCommandAt = now; this.zoomLevel = 0; this.exitFocus(); this.applyZoom(true);
        this.log('Victory sign: reset zoom and restore dashboard overview.');
      }
      // Pointing: move a screen pointer; dwell selects a card after 1.2 seconds.
      if (name === 'Pointing_Up') {
        const el = document.elementFromPoint((1 - index.x) * window.innerWidth, index.y * window.innerHeight);
        const target = el && el.closest('.v-card, [data-gesture-target]');
        if (target !== this.lastPointTarget) { this.lastPointTarget = target; this.pointSince = now; }
        else if (target && now - this.pointSince > 1200 && commandReady) {
          this.focusElement(target); this.lastCommandAt = now; this.log(`Point dwell: selected ${target.innerText.trim().slice(0, 60) || 'dashboard section'}.`);
        }
      } else { this.lastPointTarget = null; this.pointSince = 0; }
      // Push/pull motion is inferred from wrist depth over time; tune for camera placement.
      const wrist = pose && pose[0];
      if (wrist && wrist.visibility > 0.35 && this.lastPoseZ !== null && now - this.lastMoveAt > 1300 && commandReady) {
        const dz = wrist.z - this.lastPoseZ;
        if (dz < -0.12) { this.focusElement(this.getPointerTarget()); this.lastMoveAt = now; this.lastCommandAt = now; this.log('Push forward: focus selected dashboard section.'); }
        else if (dz > 0.12 && this.focused) { this.exitFocus(); this.lastMoveAt = now; this.lastCommandAt = now; this.log('Pull back: restored dashboard overview.'); }
      }
      if (wrist) this.lastPoseZ = wrist.z;
    },
    getPointerTarget() {
      return document.elementFromPoint(this.pointer.x / 100 * window.innerWidth, this.pointer.y / 100 * window.innerHeight)?.closest('.v-card, [data-gesture-target]');
    },
    clickAtPointer() {
      const el = this.getPointerTarget();
      if (el) { this.focusElement(el); el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window })); }
    },
    focusElement(el) {
      if (!el) return;
      if (this.focused && this.focused !== el) this.exitFocus();
      this.focused = el; el.dataset.gestureFocused = 'true';
      el.style.position = 'relative'; el.style.zIndex = '5';
      el.style.transform = 'scale(1.025)'; el.style.transformOrigin = 'center';
      el.style.boxShadow = '0 0 0 4px #20c997, 0 8px 24px rgba(0,0,0,.3)';
      document.querySelectorAll('.v-card, [data-gesture-target]').forEach(card => {
        if (card !== el) card.style.opacity = '.16';
      });
    },
    exitFocus() {
      document.querySelectorAll('[data-gesture-focused], .v-card, [data-gesture-target]').forEach(el => {
        el.style.opacity = ''; el.style.transform = ''; el.style.boxShadow = ''; el.style.zIndex = ''; el.style.position = '';
        delete el.dataset.gestureFocused;
      });
      this.focused = null;
    },
    applyZoom(reset = false) {
      if (reset) this.zoomLevel = 0;
      const target = this.focused || this.getPointerTarget();
      if (!target) return;
      target.style.transform = `scale(${1 + this.zoomLevel * 0.08})`;
      target.style.transformOrigin = 'center';
      target.style.zIndex = '6';
    },
  },
};
</script>

<style scoped>
.gesture-control { position: fixed; right: 14px; bottom: 14px; z-index: 99999; font-family: Arial, sans-serif; }
.gesture-toggle { border: 0; border-radius: 7px; padding: 10px 13px; background: #145c4b; color: white; font-weight: 700; cursor: pointer; box-shadow: 0 2px 10px #0005; }
.gesture-status { margin-top: 8px; padding: 10px 12px; width: 270px; border-radius: 8px; color: #fff; background: #111d; font-size: 12px; line-height: 1.5; }
.gesture-camera { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
.gesture-pointer { position: fixed; z-index: 100000; color: #20c997; font-size: 30px; line-height: 1; transform: translate(-50%, -50%); pointer-events: none; text-shadow: 0 0 4px #000; }
</style>
