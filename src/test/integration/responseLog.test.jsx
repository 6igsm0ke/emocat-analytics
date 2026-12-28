import { screen, waitFor, within } from '@testing-library/react';
import { renderApp } from '../renderApp';

/** Data rows on screen, without the header row. The list may be virtualised, so this is not the total. */
const bodyRows = () => within(screen.getByTestId('log-body')).getAllByRole('row');
const total = () => screen.getByTestId('log-total');

describe('response log', () => {
  it('loads 5,000 answers, searches, flags and sorts', async () => {
    const { user } = renderApp('/responses', { userId: 'u-14' });
    expect(await screen.findByRole('table', { name: 'Responses' })).toHaveAttribute('aria-rowcount', '5001');
    expect(total()).toHaveTextContent('5,000');

    await user.click(screen.getByLabelText('Search answers'));
    await user.paste('s-0142');
    await waitFor(() => expect(Number(total().textContent)).toBeLessThan(60));
    for (const row of bodyRows()) expect(row).toHaveTextContent('S-0142');

    await user.click(within(bodyRows()[1]).getByRole('checkbox'));
    expect(within(bodyRows()[1]).getByRole('checkbox')).toBeChecked();
    expect(within(bodyRows()[0]).getByRole('checkbox')).not.toBeChecked();
    expect(screen.getByTestId('log-flagged')).toHaveTextContent('1');

    await user.click(screen.getByRole('button', { name: 'Time, s' }));
    expect(screen.getByRole('columnheader', { name: /Time/ })).toHaveAttribute('aria-sort', 'ascending');
    const seconds = bodyRows().map((row) => Number(within(row).getAllByRole('cell').at(-1).textContent));
    expect(seconds).toEqual([...seconds].sort((a, b) => a - b));
  }, 30_000);

  it('loads the item fit chart only when it is opened', async () => {
    const { user } = renderApp('/responses', { userId: 'u-14' });
    const button = await screen.findByRole('button', { name: 'Show item fit' });
    await screen.findByRole('table', { name: 'Responses' });
    expect(screen.queryByRole('heading', { name: 'Item fit' })).not.toBeInTheDocument();
    await user.click(button);
    expect(await screen.findByRole('heading', { name: 'Item fit' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Furthest from the model' })).toBeInTheDocument();
  }, 30_000);

  it('says so when nothing matches', async () => {
    const { user } = renderApp('/responses', { userId: 'u-14' });
    await user.click(await screen.findByLabelText('Search answers'));
    await user.paste('no such answer');
    expect(await screen.findByText('No answers match these filters')).toBeInTheDocument();
    expect(total()).toHaveTextContent('0');
  }, 30_000);
});
