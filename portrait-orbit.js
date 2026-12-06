// Presentation camera motion only. Manual orbit remains unrestricted.
const turn = 2 * Math.PI;
const ease = t => t * t * t * (10 + t * (-15 + 6 * t));
export function createPortraitOrbit() {
  const limit = 32 * Math.PI / 180;
  let front = 0, fromYaw = 0, fromPitch = 0, target = limit;
  let elapsed = 0, duration = 8, returning = false;
  return {
    restart(yaw = 0, pitch = 0) {
      front = Math.round(yaw / turn) * turn;
      fromYaw = yaw; fromPitch = pitch; elapsed = 0;
      returning = Math.abs(yaw - front) > 1e-6 || Math.abs(pitch) > 1e-6;
      target = returning ? front : front + limit;
      duration = returning ? 3.2 : 8;
    },
    step(dt) {
      // Do not skip a large arc after a suspended/background frame.
      elapsed = Math.min(duration, elapsed + Math.max(0, Math.min(.05, dt)));
      const t = ease(elapsed / duration);
      const pose = {yaw: fromYaw + (target - fromYaw) * t, pitch: fromPitch * (1 - t)};
      if (elapsed === duration) {
        fromYaw = target; fromPitch = 0; elapsed = 0;
        target = returning ? front + limit : target > front ? front - limit : front + limit;
        duration = returning ? 8 : 16; returning = false;
      }
      return pose;
    },
  };
}
