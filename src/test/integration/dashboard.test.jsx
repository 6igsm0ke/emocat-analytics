import { screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { server } from '@/mocks/server';
import { renderApp } from '../renderApp';

describe('dashboard', () => {
  it('shows a loading state, then the KPIs from the API', async () => {
    renderApp('/dashboard');
    expect(await screen.findByText('Loading analytics…')).toBeInTheDocument();
    expect(await screen.findByTestId('kpi-students')).toHaveTextContent('124');
    expect(screen.getByTestId('kpi-theta')).toHaveTextContent('+0.12');
    expect(screen.getByTestId('kpi-items')).toHaveTextContent('16');
    expect(screen.getByText(/synthetic/)).toBeInTheDocument();
  });

  it('shows an error with a working retry button', async () => {
    server.use(
      http.get('*/api/analytics/summary', () => HttpResponse.json({ message: 'Analytics service is down.' }, { status: 503 }), {
        once: true,
      }),
    );
    const { user } = renderApp('/dashboard');

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Analytics service is down.');

    await user.click(within(alert).getByRole('button', { name: 'Try again' }));
    expect(await screen.findByTestId('kpi-students')).toHaveTextContent('124');
  });
});
