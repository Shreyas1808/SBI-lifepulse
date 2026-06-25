import time
import threading
import logging
from typing import List
from backend.services.proactive_notification_service import ProactiveNotificationService

logger = logging.getLogger("sbi_lifepulse.scheduler")

class DailySimulationScheduler:
    def __init__(self):
        self.proactive_service = ProactiveNotificationService()
        self._running = False
        self._thread = None

    def simulate_daily_analysis(self, user_ids: List[str]):
        """
        Simulates the daily routine of scanning user transaction records,
        detecting milestones, and updating proactive engagement advices.
        """
        logger.info(f"Starting simulated daily AI analysis for users: {user_ids}")
        for uid in user_ids:
            try:
                self.proactive_service.generate_proactive_notifications(uid)
            except Exception as e:
                logger.error(f"Daily analysis simulation failed for user {uid}: {e}")
        logger.info("Simulated daily AI analysis complete.")

    def start_background_simulation(self, user_ids: List[str], interval_seconds: int = 3600):
        """
        Runs a simulation in a background thread that periodically triggers uvicorn analysis.
        """
        if self._running:
            logger.warning("Scheduler simulation is already running.")
            return

        self._running = True
        def loop():
            while self._running:
                logger.info("Scheduler simulation interval reached. Triggering analysis...")
                self.simulate_daily_analysis(user_ids)
                # Sleep in short segments to respond quickly to stops
                for _ in range(interval_seconds):
                    if not self._running:
                        break
                    time.sleep(1)

        self._thread = threading.Thread(target=loop, daemon=True)
        self._thread.start()
        logger.info(f"Background simulation thread started with interval {interval_seconds}s.")

    def stop_background_simulation(self):
        self._running = False
        logger.info("Background simulation thread stopped.")
