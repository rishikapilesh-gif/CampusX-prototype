import { describe, expect, it } from 'vitest';
import {
  calculateRecommendationScore,
  RECOMMENDATION_WEIGHTS,
} from '../services/recommendationEngine.js';

describe('Six-Factor Weighted Recommendation Engine', () => {
  it('uses exact 30/25/20/10/10/5 weights summing to 100%', () => {
    const sum = Object.values(RECOMMENDATION_WEIGHTS).reduce((a, b) => a + b, 0);
    expect(sum).toBeCloseTo(1.0, 5);
    expect(RECOMMENDATION_WEIGHTS.interest).toBe(0.3);
    expect(RECOMMENDATION_WEIGHTS.skill).toBe(0.25);
    expect(RECOMMENDATION_WEIGHTS.goal).toBe(0.2);
    expect(RECOMMENDATION_WEIGHTS.category).toBe(0.1);
    expect(RECOMMENDATION_WEIGHTS.availability).toBe(0.1);
    expect(RECOMMENDATION_WEIGHTS.experience).toBe(0.05);
  });

  it('scores 100 for a perfect match across all six factors', () => {
    const saturday = '2026-12-05T09:00:00.000Z'; // Saturday
    const result = calculateRecommendationScore(
      {
        title: 'AI Workshop',
        category: 'Workshop',
        date: saturday,
        mode: 'On-Campus',
        requiredSkills: ['Python', 'Machine Learning'],
        tags: ['AI and Machine Learning', 'Programming'],
        relevantGoals: ['Technology and Innovation'],
        experienceLevel: 'Beginner',
      },
      {
        interests: ['AI and Machine Learning', 'Programming'],
        skills: ['Python', 'Machine Learning'],
        careerGoal: 'Technology and Innovation',
        preferredCategories: ['Workshop'],
        availableDays: ['Sat'],
        experienceLevel: 'Beginner',
      }
    );

    expect(result.overallScore).toBe(100);
    expect(result.factors).toHaveLength(6);
    expect(result.explanation).toContain('AI and Machine Learning');
  });

  it('produces lower deterministic score when interests, skills, goal, and day do not match', () => {
    const monday = '2026-12-07T09:00:00.000Z'; // Monday
    const result = calculateRecommendationScore(
      {
        title: 'Advanced Rover Challenge',
        category: 'Competition',
        date: monday,
        mode: 'On-Campus',
        requiredSkills: ['C++', 'Arduino / ROS'],
        tags: ['Robotics', 'Electronics'],
        relevantGoals: ['Technology and Innovation'],
        experienceLevel: 'Advanced',
      },
      {
        interests: ['Music', 'Writing'],
        skills: ['Photography'],
        careerGoal: 'Creative Industries',
        preferredCategories: ['Cultural'],
        availableDays: ['Sat', 'Sun'],
        experienceLevel: 'Beginner',
      }
    );

    expect(result.overallScore).toBe(1); // 0 + 0 + 0 + 0 + 0 + (0.2 * 5 = 1)
    expect(result.matchedInterests).toHaveLength(0);
    expect(result.matchedSkills).toHaveLength(0);
  });

  it('awards full availability points for Online opportunities regardless of weekday', () => {
    const result = calculateRecommendationScore(
      {
        title: 'Online Research Circle',
        category: 'Research',
        date: '2026-12-07T09:00:00.000Z',
        mode: 'Online',
        requiredSkills: [],
        tags: ['Research'],
        relevantGoals: ['Research and Academia'],
        experienceLevel: 'Beginner',
      },
      {
        interests: ['Research'],
        skills: [],
        careerGoal: 'Research and Academia',
        preferredCategories: ['Research'],
        availableDays: ['Sun'],
        experienceLevel: 'Beginner',
      }
    );

    const avail = result.factors.find((f) => f.key === 'availability');
    expect(avail?.weightedPoints).toBe(10);
  });
});
