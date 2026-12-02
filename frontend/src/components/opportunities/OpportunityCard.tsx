import React from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Calendar, CheckCircle2, MapPin, ShieldCheck } from 'lucide-react';
import { OpportunityItem } from '../../types';
import { CATEGORY_COLORS } from '../../constants/domain';
import { MatchRing } from '../ui/Common';

export const OpportunityCard: React.FC<{
  opportunity: OpportunityItem;
  onToggleSave?: (id: string) => void;
  onQuickRegister?: (id: string) => void;
}> = ({ opportunity, onToggleSave, onQuickRegister }) => {
  const accent = CATEGORY_COLORS[opportunity.category] || '#8B5CF6';
  const deadlinePassed = new Date(opportunity.registrationDeadline) < new Date(new Date().setHours(0, 0, 0, 0));
  const isFull = opportunity.availableSeats <= 0;
  const isRegistered =
    Boolean(opportunity.registrationStatus) &&
    opportunity.registrationStatus !== 'cancelled' &&
    opportunity.registrationStatus !== 'removed';

  return (
    <article
      className="cx-card relative overflow-hidden p-5 flex flex-col gap-3 transition-transform duration-150 hover:-translate-y-0.5"
      style={{ borderTop: `3px solid ${accent}` }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="text-xs font-semibold px-2.5 py-1 rounded-full"
            style={{ backgroundColor: `${accent}22`, color: accent }}
          >
            {opportunity.category}
          </span>
          <span
            className="text-xs px-2 py-0.5 rounded-full border"
            style={{ borderColor: 'var(--cx-border)', color: 'var(--cx-muted)' }}
          >
            {opportunity.experienceLevel}
          </span>
          {opportunity.isSample && (
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400">
              Sample
            </span>
          )}
        </div>
        {opportunity.recommendation && <MatchRing score={opportunity.recommendation.overallScore} />}
      </div>

      <div>
        <Link
          to={`/app/opportunities/${opportunity.id}`}
          className="text-base font-bold leading-snug hover:underline block"
        >
          {opportunity.title}
        </Link>
        <p className="text-xs mt-1 flex items-center gap-1" style={{ color: 'var(--cx-muted)' }}>
          {opportunity.organizerName}
          {opportunity.organizerVerified && (
            <ShieldCheck className="w-3.5 h-3.5 text-[#38BDF8]" aria-label="Verified organizer" />
          )}
        </p>
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs" style={{ color: 'var(--cx-muted)' }}>
        <span className="inline-flex items-center gap-1">
          <Calendar className="w-3.5 h-3.5" />
          {new Date(opportunity.date).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
          })}{' '}
          · {opportunity.time}
        </span>
        <span className="inline-flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5" />
          {opportunity.mode === 'Online' ? 'Online' : opportunity.venue}
        </span>
      </div>

      {opportunity.requiredSkills.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {opportunity.requiredSkills.slice(0, 3).map((sk) => (
            <span
              key={sk}
              className="text-xs px-2.5 py-0.5 rounded-full"
              style={{
                backgroundColor: 'var(--cx-card-secondary)',
                color: 'var(--cx-muted)',
              }}
            >
              {sk}
            </span>
          ))}
        </div>
      )}

      {opportunity.recommendation && (
        <div
          className="text-xs p-2.5 rounded-xl border border-dashed"
          style={{
            backgroundColor: 'var(--cx-card-secondary)',
            borderColor: 'var(--cx-border)',
            color: 'var(--cx-muted)',
          }}
        >
          {opportunity.recommendation.explanation}
        </div>
      )}

      <div
        className="mt-auto pt-3 border-t flex items-center justify-between gap-2"
        style={{ borderColor: 'var(--cx-border)' }}
      >
        <span
          className="text-xs font-medium"
          style={{
            color:
              isFull || deadlinePassed
                ? 'var(--cx-error)'
                : opportunity.availableSeats <= 5
                ? 'var(--cx-warning)'
                : 'var(--cx-muted)',
          }}
        >
          {isFull
            ? 'Seats full'
            : deadlinePassed
            ? 'Deadline closed'
            : `${opportunity.availableSeats} seats left`}
        </span>

        <div className="flex items-center gap-2">
          {onToggleSave && (
            <button
              type="button"
              onClick={() => onToggleSave(opportunity.id)}
              aria-label={opportunity.isSaved ? 'Remove from saved' : 'Save opportunity'}
              className="p-2 rounded-xl border transition-colors"
              style={{
                borderColor: opportunity.isSaved ? 'var(--cx-accent)' : 'var(--cx-border)',
                backgroundColor: opportunity.isSaved
                  ? 'rgba(139, 92, 246, 0.16)'
                  : 'var(--cx-card-secondary)',
                color: opportunity.isSaved ? 'var(--cx-accent)' : 'var(--cx-muted)',
              }}
            >
              <Bookmark className="w-4 h-4" fill={opportunity.isSaved ? 'currentColor' : 'none'} />
            </button>
          )}

          {isRegistered ? (
            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {opportunity.registrationStatus}
            </span>
          ) : onQuickRegister ? (
            <button
              type="button"
              disabled={isFull || deadlinePassed}
              onClick={() => onQuickRegister(opportunity.id)}
              className="cx-btn-primary px-3 py-1.5 rounded-xl text-xs font-semibold"
            >
              Register
            </button>
          ) : (
            <Link
              to={`/app/opportunities/${opportunity.id}`}
              className="cx-btn-primary px-3 py-1.5 rounded-xl text-xs font-semibold"
            >
              View
            </Link>
          )}
        </div>
      </div>
    </article>
  );
};
