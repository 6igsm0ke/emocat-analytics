import { act, screen, waitFor, within } from '@testing-library/react';
import { delay, http, HttpResponse } from 'msw';
import { server } from '@/mocks/server';
import { renderApp } from '../renderApp';

const MANAGER = { userId: 'u-14' };
const PSYCHOLOGIST = { userId: 'u-6' };
const results = () => within(screen.getByRole('region', { name: 'Results' }));
const names = () =>
  results()
    .getAllByRole('link')
    .map((a) => a.firstChild.textContent);
const loaded = () => screen.findByRole('navigation', { name: 'Pages of students' });

/** Records every search the server is asked for. */
function recordSearches() {
  const searches = [];
  const listener = ({ request }) => {
    const url = new URL(request.url);
    if (url.pathname === '/api/students') searches.push(url.searchParams.get('q'));
  };
  server.events.on('request:start', listener);
  onTestFinished(() => server.events.removeListener('request:start', listener));
  return searches;
}

describe('students: search', () => {
  it('asks the server once for a whole word and puts the word into the address', async () => {
    const searches = recordSearches();
    const { user, router } = renderApp('/students', MANAGER);
    await loaded();
    expect(names()).toHaveLength(10);

    await user.type(screen.getByLabelText('Search students'), 'tomiris');
    await waitFor(() => expect(router.state.location.search).toBe('?q=tomiris'));
    await waitFor(() => expect(names().every((n) => n.startsWith('Tomiris'))).toBe(true));
    expect(searches).toEqual([null, 'tomiris']);
  });

  it('shows the last query even if the answer to an earlier one is slower', async () => {
    server.use(
      http.get('*/api/students', async ({ request }) => {
        const q = new URL(request.url).searchParams.get('q');
        if (q === 'slow') await delay(400);
        const items = [{ id: 'st-1', name: `Result for ${q}`, className: '7A', theta: 0 }];
        return HttpResponse.json({ items, total: 1, classes: [] });
      }),
    );
    const { router } = renderApp('/students?q=slow', MANAGER);
    await screen.findByText('Loading students…');
    await act(() => router.navigate('/students?q=fast'));
    expect(await screen.findByText('Result for fast')).toBeInTheDocument();
    await act(() => delay(500));
    expect(names()).toEqual(['Result for fast']);
  });

  it('keeps the old list next to an error and recovers with "Try again"', async () => {
    const { user } = renderApp('/students', MANAGER);
    await loaded();
    server.use(http.get('*/api/students', () => HttpResponse.json({ message: 'Down.' }, { status: 503 }), { once: true }));
    await user.selectOptions(screen.getByLabelText('Level'), 'low');
    expect(await screen.findByRole('alert')).toHaveTextContent('Down.');
    expect(names()).toHaveLength(10);
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
    expect(results().getAllByText(/^−/)).toHaveLength(10);
  });
});

describe('students: navigation', () => {
  it('restores the filters from the address and keeps them while a student is open', async () => {
    const searches = recordSearches();
    const { user, router } = renderApp('/students?class=c-9a&sort=theta-desc', MANAGER);
    await loaded();
    await waitFor(() => expect(screen.getByLabelText('Class')).toHaveValue('c-9a'));
    expect(screen.getByLabelText('Sort by')).toHaveValue('theta-desc');

    await user.click(results().getAllByRole('link')[0]);
    await user.click(await screen.findByRole('link', { name: 'Sessions' }));
    expect(await screen.findByRole('table', { name: 'Test sessions' })).toBeInTheDocument();
    expect(router.state.location.pathname).toMatch(/^\/students\/st-\d+\/sessions$/);
    expect(router.state.location.search).toBe('?class=c-9a&sort=theta-desc');
    expect(searches).toHaveLength(1); // opening a student does not search again

    await user.selectOptions(screen.getByLabelText('Level'), 'high');
    expect(router.state.location.pathname).toMatch(/\/sessions$/); // and a filter does not close them
  });

  it('follows the Back button, also in the search field', async () => {
    const { user, router } = renderApp('/students?q=aida', MANAGER);
    await loaded();
    await act(() => router.navigate('/students?q=madi'));
    expect(screen.getByLabelText('Search students')).toHaveValue('madi');
    await act(() => router.navigate(-1));
    await waitFor(() => expect(screen.getByLabelText('Search students')).toHaveValue('aida'));
    await user.click(results().getAllByRole('link')[0]);
    expect(router.state.location.search).toBe('?q=aida');
  });

  it('says that a student does not exist', async () => {
    renderApp('/students/st-9999', MANAGER);
    expect(await screen.findByText('Student not found')).toBeInTheDocument();
  });

  it('returns to the full address after sign-in', async () => {
    const { user, router } = renderApp('/students?level=low', { authenticated: false });
    await user.type(await screen.findByLabelText('Password'), 'demo1234');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    await loaded();
    expect(router.state.location.pathname + router.state.location.search).toBe('/students?level=low');
  });
});

describe('students: access', () => {
  it('shows a teacher only the classes they lead', async () => {
    renderApp('/students');
    await loaded();
    const options = within(screen.getByLabelText('Class')).getAllByRole('option');
    expect(options.map((o) => o.textContent)).toEqual(['All classes', '8A']);
  });

  it('refuses a teacher a student of another class, even by a direct address', async () => {
    renderApp('/students/st-1');
    expect(await screen.findByText('This student is in a class you do not lead.')).toBeInTheDocument();
  });

  it('hides wellbeing from an administrator and never asks the server for it', async () => {
    const asked = vi.fn();
    server.use(http.get('*/api/students/:id/wellbeing', asked));
    renderApp('/students/st-31/wellbeing', { userId: 'u-2' });
    expect(await screen.findByText('Psychologists only')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Wellbeing' })).not.toBeInTheDocument();
    expect(asked).not.toHaveBeenCalled();
  });

  it('shows wellbeing to the psychologist', async () => {
    const { user } = renderApp('/students/st-31', PSYCHOLOGIST);
    await user.click(await screen.findByRole('link', { name: 'Wellbeing' }));
    expect(await screen.findByRole('table', { name: 'Self-reported emotions' })).toBeInTheDocument();
  });

  it.each([
    ['a teacher', 'u-1', ['Dashboard', 'Item bank', 'Students']],
    ['a manager', 'u-14', ['Dashboard', 'Item bank', 'Students', 'Responses']],
    ['a psychologist', 'u-6', ['Dashboard', 'Item bank', 'Students']],
    ['an administrator', 'u-2', ['Dashboard', 'Item bank', 'Students', 'Responses', 'Admin']],
  ])('gives %s a menu of their own', async (_who, userId, expected) => {
    renderApp('/settings', { userId });
    const nav = within(await screen.findByRole('navigation', { name: 'Main' }));
    const labels = nav.getAllByRole('link').map((a) => a.textContent.replace(/\d+$/, ''));
    expect(labels.filter((l) => !['Notifications', 'Settings'].includes(l))).toEqual(expected);
  });

  it('lets a teacher read the item bank and add drafts, but not move items', async () => {
    renderApp('/items/s-math');
    expect(await screen.findByText('Solve 3x + 7 = 22')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add draft' })).toBeInTheDocument();
    expect(screen.queryByLabelText(/^Status of/)).not.toBeInTheDocument();
  });

  it('closes the response log to a teacher', async () => {
    renderApp('/responses');
    expect(await screen.findByText('Managers and administrators only')).toBeInTheDocument();
  });
});
