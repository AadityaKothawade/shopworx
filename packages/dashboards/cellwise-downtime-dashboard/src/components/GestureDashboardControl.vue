/* eslint-disable max-len, prefer-destructuring, no-mixed-operators, no-param-reassign */

<template>
  <div class="gesture-control">
    <button class="gesture-toggle" @click="toggle">
      {{ enabled ? (active ? 'Pause / Stop Gestures' : 'Resume Gesture Control') : 'Start Gesture Control' }}
    </button>
    <div v-if="enabled" class="gesture-status" role="status">
      <strong>Gesture control: {{ status }}</strong>
      <div>{{ detail }}</div>
      <div class="gesture-help">Open palm: activate · Point: move · 👍 select · 👎 unselect · ✌ reset · Swipe palm left/right: previous/next</div>
      <div class="gesture-pointer" :style="{ left: pointer.x + '%', top: pointer.y + '%' }" v-show="active && pointer.visible">●</div>
    </div>
    <video ref="video" class="gesture-camera" autoplay playsinline muted></video>
  </div>
</template>

<script>
const DASHBOARDS = [
  'cellwise-downtime-dashboard',
  'cellwise-production-dashboard',
  'cellwise-quality-dashboard',
];

export default {
  name: 'GestureDashboardControl',
  data() {
    return {
      enabled: false,
      active: false,
      status: 'Stopped',
      detail: 'Camera is off',
      pointer: { x: 50, y: 50, visible: false },
      stream: null,
      raf: null,
      recognizer: null,
      pose: null,
      lastVideoTime: -1,
      lastCommandAt: 0,
      lastGestureName: '',
      openPalmSince: 0,
      openPalmStartX: null,
      openPalmStartY: null,
      openPalmMoved: false,
      openPalmTriggered: false,
      lastSwipeAt: 0,
      swipeStartX: null,
      swipeStartAt: 0,
      lastX: null,
      focused: null,
      zoomLevel: 0,
      loadingVision: false,
      lastPersonState: null,
      lastHandState: null,
    };
  },
  beforeDestroy() {
    this.stop(false);
  },
  methods: {
    log(message) {
      if (this.detail !== message) {
        this.detail = message;
        console.info(`[GesturePOC] ${message}`);
      }
    },
    async toggle() {
      if (this.enabled) {
        this.stop();
      } else {
        await this.start();
      }
    },
    async start() {
      if (this.loadingVision) return;
      this.loadingVision = true;
      try {
        this.status = 'Starting';
        this.log('Loading MediaPipe Tasks Vision and models...');
        const vision = await import(/* webpackIgnore: true */ 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14');
        const files = await vision.FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm',
        );
        this.recognizer = await vision.GestureRecognizer.createFromOptions(files, {
          baseOptions: {
            modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task',
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numHands: 1,
        });
        this.pose = await vision.PoseLandmarker.createFromOptions(files, {
          baseOptions: {
            modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numPoses: 1,
        });
        this.stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
          audio: false,
        });
        this.$refs.video.srcObject = this.stream;
        await this.$refs.video.play();
        this.enabled = true;
        this.active = false;
        this.status = 'Waiting for person';
        this.log('Camera started; video is hidden. Stand facing the camera, then show an open palm to activate.');
        this.raf = requestAnimationFrame(this.processFrame);
      } catch (e) {
        this.status = 'Startup error';
        this.log(`${e.name || 'Error'}: ${e.message}. Check camera permission, localhost/HTTPS, internet and CDN access.`);
        this.stop(false);
      } finally {
        this.loadingVision = false;
      }
    },
    stop(update = true) {
      if (this.raf) cancelAnimationFrame(this.raf);
      this.raf = null;
      if (this.stream) this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
      if (this.$refs.video) this.$refs.video.srcObject = null;
      this.enabled = false;
      this.active = false;
      this.pointer.visible = false;
      if (this.recognizer) this.recognizer.close();
      if (this.pose) this.pose.close();
      this.recognizer = null;
      this.pose = null;
      this.openPalmSince = 0;
      if (update) {
        this.status = 'Stopped';
        this.log('Camera stopped and MediaPipe models disposed.');
      }
    },
    processFrame() {
      if (!this.enabled || !this.$refs.video || !this.recognizer || !this.pose) return;
      const video = this.$refs.video;
      if (video.readyState >= 2 && video.currentTime !== this.lastVideoTime) {
        this.lastVideoTime = video.currentTime;
        const now = performance.now();
        try {
          const poseResult = this.pose.detectForVideo(video, now);
          const poseLandmarks = poseResult.landmarks && poseResult.landmarks[0];
          const visibility = poseLandmarks && poseLandmarks[11] && poseLandmarks[12]
            ? Math.min(poseLandmarks[11].visibility || 0, poseLandmarks[12].visibility || 0) : 0;
          const personDetected = !!(poseLandmarks && visibility > 0.35);
          if (this.lastPersonState !== personDetected) {
            this.lastPersonState = personDetected;
            this.log(personDetected ? 'Person detected.' : 'Person not detected — gesture commands locked.');
          }
          if (!personDetected) {
            this.active = false;
            this.pointer.visible = false;
            this.status = 'Person not detected';
            this.lastHandState = false;
          } else {
            const result = this.recognizer.recognizeForVideo(video, now);
            const hand = result.landmarks && result.landmarks[0];
            const gesture = result.gestures && result.gestures[0] && result.gestures[0][0];
            if (!hand) {
              this.pointer.visible = false;
              this.status = this.active ? 'Active · hand not detected' : 'Person detected · show open palm';
              if (this.lastHandState !== false) this.log('Person detected; hand not detected. Raise one hand clearly.');
              this.lastHandState = false;
              this.openPalmSince = 0;
              this.openPalmStartX = null;
            } else {
              if (this.lastHandState !== true) this.log('Hand detected.');
              this.lastHandState = true;
              const index = hand[8];
              this.pointer.x = Math.max(1, Math.min(99, (1 - index.x) * 100));
              this.pointer.y = Math.max(2, Math.min(98, index.y * 100));
              this.pointer.visible = this.active;
              const name = gesture ? gesture.categoryName : 'None';
              this.status = this.active ? `Active · ${name}` : `Person + hand detected · ${name} · show open palm`;
              if (name !== this.lastGestureName) {
                this.lastGestureName = name;
                this.log(`Hand detected · MediaPipe gesture: ${name}.`);
              }
              this.handleGesture(name, hand, now);
            }
          }
        } catch (e) {
          this.log(`Frame error: ${e.message}`);
        }
      }
      this.raf = requestAnimationFrame(this.processFrame);
    },
    handleGesture(name, hand, now) {
      const commandReady = now - this.lastCommandAt > 900;
      const wrist = hand[0];
      const x = wrist ? wrist.x : null;

      // An open palm held steadily for 700 ms activates control. A second steady hold pauses it.
      // A horizontal palm swipe is detected separately and navigates dashboards.
      if (name === 'Open_Palm') {
        if (!this.openPalmSince) {
          this.openPalmSince = now;
          this.openPalmStartX = x;
          this.openPalmStartY = wrist ? wrist.y : null;
          this.openPalmMoved = false;
        }
        if (this.openPalmStartX !== null && x !== null && Math.abs(x - this.openPalmStartX) > 0.20) {
          this.openPalmMoved = true;
        }
        if (this.active && this.openPalmMoved && now - this.lastSwipeAt > 1200 && commandReady) {
          const delta = x - this.openPalmStartX;
          if (Math.abs(delta) > 0.20) {
            // Mirrored camera coordinates: moving hand to the viewer's right decreases normalized x.
            this.navigateDashboard(delta < 0 ? 'next' : 'previous');
            this.lastSwipeAt = now;
            this.lastCommandAt = now;
            this.openPalmSince = now;
            this.openPalmStartX = x;
            this.openPalmMoved = false;
            return;
          }
        }
        if (!this.openPalmTriggered && !this.openPalmMoved && now - this.openPalmSince > 700 && commandReady) {
          this.active = !this.active;
          this.openPalmTriggered = true;
          this.lastCommandAt = now;
          this.pointer.visible = this.active;
          this.status = this.active ? 'Active' : 'Paused';
          this.log(this.active
            ? 'Open palm held steadily: gesture control activated.'
            : 'Open palm held steadily: gesture control paused. Remove your hand and show the palm again to reactivate.');
          this.openPalmSince = now;
          this.openPalmStartX = x;
          this.openPalmMoved = false;
        }
      } else {
        this.openPalmSince = 0;
        this.openPalmStartX = null;
        this.openPalmMoved = false;
        this.openPalmTriggered = false;
      }

      if (!this.active) return;

      // Pointing Up controls the pointer using index fingertip coordinates.
      if (name === 'Pointing_Up') {
        this.pointer.visible = true;
        this.pointer.x = Math.max(1, Math.min(99, (1 - hand[8].x) * 100));
        this.pointer.y = Math.max(2, Math.min(98, hand[8].y * 100));
      }

      // Thumbs up selects the card beneath the pointer (one action per cooldown).
      if (name === 'Thumb_Up' && commandReady) {
        const target = this.getPointerTarget();
        if (target) {
          this.focusElement(target);
          this.lastCommandAt = now;
          this.log(`Thumbs up: selected ${this.targetLabel(target)}.`);
        } else {
          this.log('Thumbs up detected, but no dashboard card is under the pointer.');
        }
      } else if (name === 'Thumb_Down' && commandReady) {
        this.exitFocus();
        this.lastCommandAt = now;
        this.log('Thumbs down: selection cleared.');
      } else if (name === 'Victory' && commandReady) {
        this.lastCommandAt = now;
        this.zoomLevel = 0;
        this.exitFocus();
        this.log('Victory sign: reset selection and restore dashboard overview.');
      }
    },
    targetLabel(el) {
      return (el.innerText || el.getAttribute('aria-label') || 'dashboard section').trim().replace(/\s+/g, ' ').slice(0, 55);
    },
    getPointerTarget() {
      const el = document.elementFromPoint(
        this.pointer.x / 100 * window.innerWidth,
        this.pointer.y / 100 * window.innerHeight,
      );
      return el && el.closest('.v-card, [data-gesture-target]');
    },
    focusElement(el) {
      if (!el) return;
      this.exitFocus();
      this.focused = el;
      el.dataset.gestureFocused = 'true';
      el.style.position = 'relative';
      el.style.zIndex = '5';
      el.style.transform = 'scale(1.025)';
      el.style.transformOrigin = 'center';
      el.style.boxShadow = '0 0 0 4px #20c997, 0 8px 24px rgba(0,0,0,.3)';
      document.querySelectorAll('.v-card, [data-gesture-target]').forEach((card) => {
        if (card !== el) card.style.opacity = '.22';
      });
    },
    exitFocus() {
      document.querySelectorAll('[data-gesture-focused], .v-card, [data-gesture-target]').forEach((el) => {
        el.style.opacity = '';
        el.style.transform = '';
        el.style.boxShadow = '';
        el.style.zIndex = '';
        el.style.position = '';
        delete el.dataset.gestureFocused;
      });
      this.focused = null;
    },
    navigateDashboard(direction) {
      const current = this.$route.path.split('/').filter(Boolean).pop();
      const currentIndex = DASHBOARDS.indexOf(current);
      if (currentIndex < 0) {
        this.log(`Cannot navigate: current route "${current}" is not in the dashboard sequence.`);
        return;
      }
      const step = direction === 'next' ? 1 : -1;
      const target = DASHBOARDS[(currentIndex + step + DASHBOARDS.length) % DASHBOARDS.length];
      const query = { ...this.$route.query };
      this.log(`${direction === 'next' ? 'Next' : 'Previous'} dashboard: ${current} → ${target}.`);
      this.$router.push({ path: `/d/${target}/`, query }).catch((error) => {
        if (error && error.name !== 'NavigationDuplicated') console.warn('[GesturePOC] Dashboard navigation failed:', error);
      });
    },
  },
};
</script>

<style scoped>
.gesture-control { position: fixed; right: 14px; bottom: 14px; z-index: 99999; font-family: Arial, sans-serif; }
.gesture-toggle { border: 0; border-radius: 7px; padding: 10px 13px; background: #145c4b; color: white; font-weight: 700; cursor: pointer; box-shadow: 0 2px 10px #0005; }
.gesture-status { margin-top: 8px; padding: 10px 12px; width: 300px; border-radius: 8px; color: #fff; background: #111d; font-size: 12px; line-height: 1.5; }
.gesture-help { margin-top: 5px; opacity: .8; }
.gesture-camera { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
.gesture-pointer { position: fixed; z-index: 100000; color: #20c997; font-size: 30px; line-height: 1; transform: translate(-50%, -50%); pointer-events: none; }
</style>
