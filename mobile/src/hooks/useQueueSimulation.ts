import { useAppContext } from '../context/AppContext';

/**
 * Consumer hook exposing the global controlled queue simulation state and controls.
 * The single interval timer lives in AppProvider so position updates stay synchronized
 * across Home and My Queue without duplicate timers.
 */
export function useQueueSimulation() {
  const {
    activeTicket,
    isSimulationPaused,
    toggleSimulationPaused,
    stepQueueSimulation,
  } = useAppContext();

  const hasActiveTicket = Boolean(activeTicket);

  return {
    isSimulationActive: hasActiveTicket && !isSimulationPaused,
    isSimulationPaused,
    toggleSimulationPaused,
    stepQueueSimulation,
  };
}
