export function authMotionY() {
    return 0;
}

export function authFadeUpTransition(delay = 0) {
    return {
        duration: 0.5,
        delay,
        ease: [0.4, 0, 0.2, 1],
    };
}

export const authStepDuration = 0.3;
export const authMotionEase = [0.4, 0, 0.2, 1];