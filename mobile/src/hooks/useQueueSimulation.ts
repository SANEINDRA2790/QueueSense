import { useEffect } from 'react';
import { SIMULATION_CONFIG } from '../constants';
import { useAppContext } from '../context/AppContext';

/**
 * Controlled local queue progression hook for MVP demonstration.
 * Advances the active ticket position on a predictable interval unless paused.
 */
export function useQueueSimulation() {
  const {
    activeTicket,
    isSimulationPaused,
    toggleSimulationPaused,
    stepQueueSimulation,
  } = useAppContext();

  const hasActiveTicket = Boolean(activeTicket);

  useEffect(() => {
    if (!hasActiveTicket || isSimulationPaused) {
      return undefined;
    }

    const intervalId = setInterval(() => {
      stepQueueSimulation();
    }, SIMULATION_CONFIG.STEP_INTERVAL_MS);

    return () => {
      clearInterval(intervalId);
    };
  }, [hasActiveTicket, isSimulationPaused, stepQueueSimulation]);

  return {
    isSimulationActive: hasActiveTicket && !isSimulationPaused,
    isSimulationPaused,
    toggleSimulationPaused,
    stepQueueSimulation,
  };
}
