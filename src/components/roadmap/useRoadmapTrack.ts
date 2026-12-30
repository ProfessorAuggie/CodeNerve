import { useEffect } from 'react';
import { useUserStore } from '@/store/userStore';

// A shared roadmap URL determines the track even when saved preferences
// arrive after the page mounts. The unqualified /roadmap uses the saved track.
export function useRoadmapTrack(requested?: 'global' | 'lpu') {
  const active = useUserStore(state => state.activePortal);
  const setTrack = useUserStore(state => state.setActivePortal);
  useEffect(() => {
    if (requested && requested !== active) setTrack(requested);
  }, [active, requested, setTrack]);
  return requested ?? active;
}
