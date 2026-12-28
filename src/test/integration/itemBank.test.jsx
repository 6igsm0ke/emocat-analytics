import { screen, waitFor, within } from '@testing-library/react';
import { renderApp } from '../renderApp';

const MANAGER = { userId: 'u-14' };

describe('item bank', () => {
  it('activating a calibrated item updates the board, the notification bell and the dashboard', async () => {
    const { user, store } = renderApp('/items/s-math', MANAGER);
    const bell = await screen.findByRole('button', { name: /Notifications, 2 unread/ });

    const stem = 'Slope of the line through (1, 2) and (4, 11)'; // pilot item with 230 responses
    await user.selectOptions(await screen.findByLabelText(`Status of ${stem}`), 'active');

    expect(within(screen.getByRole('region', { name: 'Active' })).getByText(stem)).toBeInTheDocument();
    // The bell lives in the app shell and knows nothing about the item bank, yet it updates.
    await waitFor(() => expect(bell).toHaveAccessibleName(/3 unread/));
    expect(store.getState().dashboard.stale).toBe(true);
  });

  it('undoes the optimistic move when the server rejects an uncalibrated item', async () => {
    const { user } = renderApp('/items/s-math', MANAGER);
    const stem = 'Probability of a sum of 7 with two dice'; // pilot item with only 140 responses

    await user.selectOptions(await screen.findByLabelText(`Status of ${stem}`), 'active');

    expect(await screen.findByRole('alert')).toHaveTextContent('at least 200 are needed');
    expect(within(screen.getByRole('region', { name: 'Pilot' })).getByText(stem)).toBeInTheDocument();
  });

  it('adds a draft item and shows its IRT curves', async () => {
    const { user } = renderApp('/items/s-science', MANAGER);
    await user.type(await screen.findByLabelText('New item'), 'Name the closest planet to the Sun');
    await user.type(screen.getByLabelText('Topic'), 'Astronomy');
    await user.click(screen.getByRole('button', { name: 'Add draft' }));

    const drafts = screen.getByRole('region', { name: 'Draft' });
    await user.click(await within(drafts).findByRole('button', { name: 'Name the closest planet to the Sun' }));
    const details = screen.getByRole('region', { name: 'Item details' });
    expect(within(details).getByText(/measures most precisely around θ = 0\.\d\d/)).toBeInTheDocument();
  });
});
