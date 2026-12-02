import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '../context/ThemeContext';
import { ToastProvider } from '../context/ToastContext';
import { AuthProvider } from '../context/AuthContext';
import { LandingPage } from '../pages/LandingPage';
import { LoginPage } from '../pages/LoginPage';
import { OpportunityCard } from '../components/opportunities/OpportunityCard';

// Mock fetch cleanly so components don't hit network in unit tests
vi.stubGlobal(
  'fetch',
  vi.fn(() =>
    Promise.resolve({
      ok: true,
      json: () => Promise.resolve({ previews: [] }),
    })
  )
);

describe('CampusX Frontend Component Tests', () => {
  it('renders LandingPage with required hero heading, CTAs, and theme toggle', async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter>
              <LandingPage />
            </MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    );

    expect(screen.getByRole('heading', { name: /Discover Beyond Classrooms/i })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Get Started/i }).length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: /Explore Features/i })).toBeInTheDocument();

    const themeBtn = screen.getByRole('button', { name: /Toggle color theme/i });
    expect(document.documentElement.dataset.theme).toBe('dark');
    await user.click(themeBtn);
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('validates LoginPage form inputs with Zod before submitting', async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter>
              <LoginPage />
            </MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    );

    await user.click(screen.getByRole('button', { name: /^Log in$/i }));
    expect(screen.getByText(/Enter a valid email address/i)).toBeInTheDocument();
    expect(screen.getByText(/Password is required/i)).toBeInTheDocument();
  });

  it('renders OpportunityCard with transparent match score and explanation', () => {
    render(
      <MemoryRouter>
        <OpportunityCard
          opportunity={{
            id: 'opp-1',
            title: 'AI Bootcamp',
            description: 'Hands-on ML',
            category: 'Workshop',
            organizerId: 'org-1',
            organizerName: 'AI Club',
            organizerVerified: true,
            date: new Date(Date.now() + 5 * 86400000).toISOString(),
            time: '10:00 AM',
            durationHours: 3,
            registrationDeadline: new Date(Date.now() + 3 * 86400000).toISOString(),
            mode: 'On-Campus',
            venue: 'Lab 204',
            address: 'SECE Campus',
            city: 'Coimbatore',
            requiredSkills: ['Python'],
            tags: ['AI and Machine Learning'],
            relevantGoals: ['Technology and Innovation'],
            experienceLevel: 'Beginner',
            totalSeats: 40,
            registeredCount: 10,
            availableSeats: 30,
            approvalStatus: 'approved',
            status: 'open',
            recommendation: {
              overallScore: 88,
              factors: [],
              explanation: 'Recommended because you are interested in AI and Machine Learning.',
              matchedInterests: ['AI and Machine Learning'],
              matchedSkills: ['Python'],
            },
          }}
        />
      </MemoryRouter>
    );

    expect(screen.getByText('AI Bootcamp')).toBeInTheDocument();
    expect(screen.getByText('88%')).toBeInTheDocument();
    expect(
      screen.getByText(/Recommended because you are interested in AI and Machine Learning/i)
    ).toBeInTheDocument();
  });
});
