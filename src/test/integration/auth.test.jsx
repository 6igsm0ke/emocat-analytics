import { screen } from '@testing-library/react';
import { renderApp } from '../renderApp';

describe('authentication', () => {
  it('redirects an anonymous visitor to the login page and back after sign-in', async () => {
    const { user, router, tokenStorage } = renderApp('/notifications', { authenticated: false });

    await screen.findByRole('button', { name: 'Sign in' });
    expect(router.state.location.pathname).toBe('/login');

    await user.type(screen.getByLabelText('Password'), 'wrong-password');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password.');

    await user.clear(screen.getByLabelText('Password'));
    await user.type(screen.getByLabelText('Password'), 'demo1234');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('heading', { name: 'Notifications' })).toBeInTheDocument();
    expect(tokenStorage.get()).toBe('mock-token-u-1');
  });

  it('signs out and clears user data', async () => {
    const { user, store } = renderApp('/dashboard');
    await user.click(await screen.findByRole('button', { name: 'Sign out' }));
    await screen.findByRole('button', { name: 'Sign in' });
    expect(store.getState().auth.user).toBeNull();
    expect(store.getState().dashboard.summary).toBeNull();
  });
});
