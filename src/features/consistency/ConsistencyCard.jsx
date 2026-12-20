import { Flame, Medal, TrendingUp } from "lucide-react";
import "./consistency.css";

const INITIAL_CONSISTENCY = {
  activeTier: { id: "beginner", label: "Beginner", color: "yellow" },
  highestTier: { id: "beginner", label: "Beginner", color: "yellow" },
  pointsTowardNextPromotion: 0,
  pointsToNextPromotion: 21,
  promotionProgressPercent: 0,
  totalLearningDays: 0,
  resetCount: 0
};

/**
 * Reusable consistency progression card.
 *
 * Progress and tier values are returned by the authenticated API. The
 * component deliberately does not calculate or award points in the browser.
 */
export default function ConsistencyCard({ consistency }) {
  const progress = consistency || INITIAL_CONSISTENCY;
  const activeTier = progress.activeTier || INITIAL_CONSISTENCY.activeTier;
  const highestTier = progress.highestTier || activeTier;
  const isPrimo = activeTier.id === "primo";
  const percentage = Math.max(
    0,
    Math.min(100, Number(progress.promotionProgressPercent) || 0)
  );

  return (
    <section className="consistency-card" aria-labelledby="consistency-heading">
      <div className="consistency-card-heading">
        <div>
          <span className="auth-card-kicker">YOUR LEARNING RHYTHM</span>
          <h2 id="consistency-heading">Consistency journey.</h2>
          <p>Small, meaningful learning days move you forward.</p>
        </div>
        <span className="consistency-heading-icon"><Flame size={20} /></span>
      </div>

      <div className="consistency-current">
        <div>
          <span className="consistency-label">CURRENT TAG</span>
          <span className={`consistency-tier consistency-tier--${activeTier.color || "yellow"}`}>
            {activeTier.label || "Beginner"}
          </span>
        </div>
        <div className="consistency-best">
          <Medal size={17} />
          <span>Highest earned: <strong>{highestTier.label || "Beginner"}</strong></span>
        </div>
      </div>

      <div className="consistency-progress-block">
        <div className="consistency-progress-copy">
          <span>{isPrimo ? "Final tier reached" : "Progress to next promotion"}</span>
          <strong>
            {isPrimo
              ? "Primo"
              : `${Number(progress.pointsTowardNextPromotion) || 0} / 21 points`}
          </strong>
        </div>
        <div
          className="consistency-progress-track"
          role="progressbar"
          aria-label="Progress to next consistency promotion"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percentage}
        >
          <span style={{ width: `${isPrimo ? 100 : percentage}%` }} />
        </div>
        <p>
          {isPrimo
            ? "You have reached the final consistency tier."
            : `${Number(progress.pointsToNextPromotion) || 21} more qualifying learning days to your next tag.`}
        </p>
      </div>

      <div className="consistency-stats">
        <div>
          <strong>{Number(progress.totalLearningDays) || 0}</strong>
          <span>Qualifying learning days</span>
        </div>
        <div>
          <strong>{Number(progress.resetCount) || 0}</strong>
          <span>Streak resets</span>
        </div>
      </div>

      <div className="consistency-note">
        <TrendingUp size={15} />
        <span>One completed learning day earns one point. Two missed days are allowed; three or more trigger a reset.</span>
      </div>
    </section>
  );
}
