import { expect, test } from '@playwright/test';

test.describe('CampusX End-to-End User Journeys', () => {
  test('Public landing page, student registration, onboarding, dashboard, explore, talent quiz, connections, collab, portfolio, and mobile nav', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    // 1. Landing Page
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Discover Beyond Classrooms/i })).toBeVisible();

    // 2. Register new student
    const uniqueEmail = `e2e.${Date.now()}@sece.ac.in`;
    await page.getByRole('link', { name: /Get Started/i }).first().click();
    await expect(page).toHaveURL(/\/register/);

    await page.getByLabel(/Full name/i).fill('E2E Student');
    await page.getByLabel(/Email address/i).fill(uniqueEmail);
    await page.getByLabel(/^Password$/i).fill('CampusX123');
    await page.getByLabel(/Confirm password/i).fill('CampusX123');
    await page.getByRole('button', { name: /Create account/i }).click();

    // 3. Student Onboarding (3 steps)
    await expect(page).toHaveURL(/\/onboarding/);
    await expect(page.getByRole('heading', { name: /Academic details/i })).toBeVisible();
    await page.getByRole('button', { name: /Continue/i }).click();

    await expect(page.getByRole('heading', { name: /Your skills & interests/i })).toBeVisible();
    await page.getByRole('button', { name: 'AI and Machine Learning', exact: true }).click();
    await page.getByRole('button', { name: 'Python', exact: true }).click();
    await page.getByRole('button', { name: /Continue/i }).click();

    await expect(page.getByRole('heading', { name: /Goals, availability & experience/i })).toBeVisible();
    await page.getByRole('button', { name: /Complete & Go to Dashboard/i }).click();

    // 4. Student Dashboard
    await expect(page).toHaveURL(/\/app\/dashboard/);
    await expect(page.getByText(/Welcome back, E2E/i)).toBeVisible();

    // 5. Explore Opportunities & Detail + Register + Save
    await page.getByRole('link', { name: /^Explore$/i }).first().click();
    await expect(page).toHaveURL(/\/app\/explore/);
    await expect(page.getByRole('heading', { name: /Explore Opportunities/i })).toBeVisible();
    await page.getByRole('link', { name: 'Intro to Machine Learning with Python (Sample)', exact: true }).click();
    await expect(page.getByText(/Why this matches you/i)).toBeVisible();
    await page.getByRole('button', { name: /Register now/i }).click();
    await expect(page.getByText(/Status: registered/i)).toBeVisible();

    // 6. Hidden Talent Discovery
    await page.getByRole('link', { name: /Hidden Talent/i }).click();
    await expect(page).toHaveURL(/\/app\/talent/);
    await page.getByRole('button', { name: /Start Exploratory Questionnaire/i }).click();
    for (let i = 0; i < 8; i++) {
      await page.locator('button.w-full.text-left').first().click();
    }
    await expect(page.getByText(/Exploratory Interest Profile/i)).toBeVisible();

    // 7. Connections
    await page.getByRole('link', { name: /Connections/i }).click();
    await expect(page).toHaveURL(/\/app\/connections/);
    await expect(page.getByRole('button', { name: /Connect/i }).first()).toBeVisible();

    // 8. Collaboration Hub
    await page.getByRole('link', { name: /Collaboration Hub/i }).click();
    await expect(page).toHaveURL(/\/app\/collaboration/);
    await page.getByRole('button', { name: /New Project/i }).click();
    await page.getByLabel(/Project title/i).fill('E2E Solar Tracker');
    await page.getByLabel(/Problem statement/i).fill('Need automated solar panel tilt.');
    await page.getByLabel(/Description/i).fill('Microcontroller + sensor prototype for campus lab.');
    await page.getByPlaceholder(/Role name/i).fill('Firmware Dev');
    await page.getByRole('button', { name: /Publish project/i }).click();
    await expect(page.getByText('E2E Solar Tracker')).toBeVisible();

    // 9. Experience Portfolio
    await page.getByRole('link', { name: /Portfolio/i }).click();
    await expect(page).toHaveURL(/\/app\/portfolio/);
    await page.getByRole('button', { name: /Add Achievement/i }).click();
    await page.getByLabel(/^Title$/i).fill('E2E Hackathon Finalist');
    await page.getByRole('button', { name: /Save record/i }).click();
    await expect(page.getByText('E2E Hackathon Finalist')).toBeVisible();

    // 10. Mobile Navigation check
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: /Open navigation menu/i }).click();
    await expect(page.getByRole('link', { name: /Notifications/i }).first()).toBeVisible();

    expect(errors).toHaveLength(0);
  });

  test('Demo Organizer login and Admin route protection', async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('button', { name: /Demo Organizer/i }).click();
    await expect(page).toHaveURL(/\/app\/organizer/);
    await expect(page.getByRole('heading', { name: /Organizer Console/i })).toBeVisible();

    // Unauthorized route redirect check (organizer cannot view /app/admin)
    await page.goto('/app/admin');
    await expect(page).toHaveURL(/\/app\/organizer/);
  });
});
