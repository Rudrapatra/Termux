import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function playFunnySound() {
  const soundUrl = 'https://raw.githubusercontent.com/Shubham-Saini/Sound-Board/master/sounds/augh.mp3';
  const audio = new Audio(soundUrl);
  audio.volume = 0.5;
  
  // Try to play
  audio.play().catch(err => {
    console.warn('First sound failed:', err);
    // Fallback to a secondary known good link
    const fallback = new Audio('https://www.soundjay.com/buttons/sounds/button-10.mp3');
    fallback.play().catch(() => {});
  });
}
