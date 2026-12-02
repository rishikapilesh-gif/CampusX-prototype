import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Plus, RefreshCw, Users, Zap } from 'lucide-react';
import { apiRequest, ApiError } from '../lib/api';
import { OpportunityItem, TalentAssessmentData } from '../types';
import { RadarChart } from '../components/charts/SvgCharts';
import { OpportunityCard } from '../components/opportunities/OpportunityCard';
import { SkeletonBlock } from '../components/ui/Common';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

interface TalentQuestionItem {
  index: number;
  prompt: string;
  options: { index: number; text: string }[];
}

export const TalentDiscoveryPage: React.FC = () => {
  const { addToast } = useToast();
  const { refreshUser } = useAuth();

  const [questions, setQuestions] = useState<TalentQuestionItem[]>([]);
  const [assessment, setAssessment] = useState<TalentAssessmentData | null>(null);
  const [recommendedOpportunities, setRecommendedOpportunities] = useState<OpportunityItem[]>([]);
  const [disclaimer, setDisclaimer] = useState('');
  const [loading, setLoading] = useState(true);

  const [quizActive, setQuizActive] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [qRes, aRes] = await Promise.all([
        apiRequest<{ questions: TalentQuestionItem[]; disclaimer: string }>('/talent/questions'),
        apiRequest<{
          assessment: TalentAssessmentData | null;
          recommendedOpportunities: OpportunityItem[];
          disclaimer: string;
        }>('/talent/assessment'),
      ]);
      setQuestions(qRes.questions);
      setAssessment(aRes.assessment);
      setRecommendedOpportunities(aRes.recommendedOpportunities || []);
      setDisclaimer(aRes.disclaimer || qRes.disclaimer);
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to load talent explorer.', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const startQuiz = () => {
    setAnswers([]);
    setCurrentIdx(0);
    setQuizActive(true);
  };

  const handleSelectOption = async (optionIdx: number) => {
    const nextAnswers = [...answers];
    nextAnswers[currentIdx] = optionIdx;
    setAnswers(nextAnswers);

    if (currentIdx < questions.length - 1) {
      setCurrentIdx((i) => i + 1);
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<{
        assessment: TalentAssessmentData;
        recommendedOpportunities: OpportunityItem[];
      }>('/talent/assessment', {
        method: 'POST',
        body: JSON.stringify({ answers: nextAnswers }),
      });
      setAssessment(res.assessment);
      setRecommendedOpportunities(res.recommendedOpportunities || []);
      setQuizActive(false);
      addToast('Exploratory profile saved!');
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to submit questionnaire.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddInterest = async (interest: string) => {
    try {
      await apiRequest('/talent/add-interest', {
        method: 'POST',
        body: JSON.stringify({ interest }),
      });
      await Promise.all([loadData(), refreshUser()]);
      addToast(`Added "${interest}" to your profile interests`);
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to add interest.', 'error');
    }
  };

  if (loading) {
    return <SkeletonBlock className="h-96" />;
  }

  if (quizActive && questions[currentIdx]) {
    const q = questions[currentIdx];
    const progressPct = Math.round(((currentIdx + 1) / questions.length) * 100);
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#38BDF8]">
              Question {currentIdx + 1} of {questions.length}
            </span>
            <h1 className="text-2xl font-extrabold mt-1">Hidden Talent Discovery</h1>
          </div>
          <button
            type="button"
            onClick={() => setQuizActive(false)}
            className="px-3 py-1.5 rounded-xl border text-xs font-medium"
            style={{ borderColor: 'var(--cx-border)' }}
          >
            Exit
          </button>
        </div>

        <div className="cx-card p-6 sm:p-8 space-y-5">
          <div
            className="h-2 rounded-full overflow-hidden"
            style={{ backgroundColor: 'var(--cx-card-secondary)' }}
          >
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${progressPct}%`, background: 'var(--cx-gradient)' }}
            />
          </div>

          <h2 className="text-xl font-bold leading-snug">{q.prompt}</h2>

          <div className="space-y-2.5">
            {q.options.map((opt) => (
              <button
                key={opt.index}
                type="button"
                disabled={submitting}
                onClick={() => handleSelectOption(opt.index)}
                className="w-full text-left p-4 rounded-xl border transition-colors hover:border-violet-500 hover:bg-violet-500/10 text-sm font-medium"
                style={{
                  borderColor: 'var(--cx-border)',
                  backgroundColor: 'var(--cx-card-secondary)',
                }}
              >
                {opt.text}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between pt-2">
            {currentIdx > 0 ? (
              <button
                type="button"
                onClick={() => setCurrentIdx((i) => i - 1)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold"
                style={{ color: 'var(--cx-muted)' }}
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Previous question
              </button>
            ) : (
              <span />
            )}
            <span className="text-xs" style={{ color: 'var(--cx-muted)' }}>
              Exploratory guide · pick what resonates most
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (!assessment) {
    return (
      <div className="cx-card p-8 sm:p-12 text-center max-w-3xl mx-auto space-y-5">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-violet-500/20 text-violet-300">
          <Zap className="w-3.5 h-3.5" /> 8 Questions · Exploratory Self-Discovery
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight">
          Discover Interests You Haven’t Tried Yet
        </h1>
        <p className="text-sm max-w-xl mx-auto leading-relaxed" style={{ color: 'var(--cx-muted)' }}>
          Answer eight quick scenario questions across Creative, Analytical, Technical, Social,
          Leadership, and Impact dimensions to uncover new clubs, skills, and opportunities.
        </p>
        <button
          type="button"
          onClick={startQuiz}
          className="cx-btn-primary px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
        >
          Start Exploratory Questionnaire <ArrowRight className="w-4 h-4" />
        </button>
        <p
          className="text-xs p-3 rounded-xl border border-dashed max-w-xl mx-auto"
          style={{ borderColor: 'var(--cx-border)', color: 'var(--cx-muted)' }}
        >
          {disclaimer}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Exploratory Interest Profile
          </h1>
          <p className="text-xs mt-1 max-w-2xl" style={{ color: 'var(--cx-muted)' }}>
            {disclaimer}
          </p>
        </div>
        <button
          type="button"
          onClick={startQuiz}
          className="px-4 py-2 rounded-xl border text-sm font-semibold inline-flex items-center gap-2 self-start"
          style={{
            borderColor: 'var(--cx-border)',
            backgroundColor: 'var(--cx-card-secondary)',
          }}
        >
          <RefreshCw className="w-4 h-4" /> Retake questionnaire
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="cx-card p-6">
          <h2 className="text-lg font-bold mb-4">Category Scores</h2>
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <RadarChart
              axes={assessment.categoryScores.map((c) => ({
                label: c.category,
                percentage: c.percentage,
              }))}
            />
            <div className="flex-1 w-full space-y-3">
              {[...assessment.categoryScores]
                .sort((a, b) => b.percentage - a.percentage)
                .map((c) => (
                  <div key={c.category} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>{c.category}</span>
                      <span>{c.percentage}%</span>
                    </div>
                    <div
                      className="h-2 rounded-full overflow-hidden"
                      style={{ backgroundColor: 'var(--cx-card-secondary)' }}
                    >
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${c.percentage}%`, background: 'var(--cx-gradient)' }}
                      />
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>

        <div className="cx-card p-6 space-y-4">
          <h2 className="text-lg font-bold">Suggested Interests</h2>
          <div className="space-y-3">
            {assessment.suggestedInterests.map((item) => (
              <div key={item.interest} className="cx-card-flat p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold">{item.interest}</span>
                    <span className="text-xs font-semibold text-sky-400">{item.percentage}%</span>
                  </div>
                  {item.alreadyInProfile ? (
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400">
                      In your profile
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleAddInterest(item.interest)}
                      className="px-2.5 py-1 rounded-lg bg-violet-500/20 text-violet-300 text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add to profile
                    </button>
                  )}
                </div>
                <p className="text-xs" style={{ color: 'var(--cx-muted)' }}>
                  Based on: {item.reasons.map((r) => `Q${r.questionNumber}`).join(', ')}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="cx-card p-5 space-y-3">
          <h3 className="text-base font-bold">Relevant skills to explore</h3>
          <div className="flex flex-wrap gap-2">
            {assessment.suggestedSkills.length ? (
              assessment.suggestedSkills.map((sk) => (
                <span
                  key={sk}
                  className="text-xs px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/30"
                >
                  {sk}
                </span>
              ))
            ) : (
              <span className="text-xs" style={{ color: 'var(--cx-muted)' }}>
                You already listed the key skills linked to these interests.
              </span>
            )}
          </div>
        </div>

        <div className="cx-card p-5 space-y-3">
          <h3 className="text-base font-bold">Suggested clubs</h3>
          <div className="space-y-2">
            {assessment.suggestedClubs.map((club) => (
              <div key={club} className="flex items-center gap-2 text-sm">
                <Users className="w-4 h-4 text-sky-400 shrink-0" />
                <span>{club}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="cx-card p-5 space-y-3">
          <h3 className="text-base font-bold">Suggested learning activities</h3>
          <div className="space-y-2">
            {assessment.suggestedActivities.map((act, idx) => (
              <div key={idx} className="text-xs flex items-start justify-between gap-2">
                <span>• {act.activity}</span>
                <span
                  className="shrink-0 px-2 py-0.5 rounded-full text-[10px]"
                  style={{ backgroundColor: 'var(--cx-card-secondary)', color: 'var(--cx-muted)' }}
                >
                  {act.fromInterest}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {recommendedOpportunities.length > 0 && (
        <div className="cx-card p-6 space-y-4">
          <h2 className="text-lg font-bold">Recommended Opportunities Based on Your Profile</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recommendedOpportunities.map((opp) => (
              <OpportunityCard key={opp.id} opportunity={opp} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
