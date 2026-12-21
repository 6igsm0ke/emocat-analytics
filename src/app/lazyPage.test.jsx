import { render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import { lazyPage } from './lazyPage';

const show = (Page) =>
  render(
    <Suspense fallback="Loading…">
      <Page />
    </Suspense>,
  );

describe('lazyPage', () => {
  it('shows the fallback while the code is on its way', async () => {
    show(lazyPage(() => Promise.resolve({ default: () => 'The page' })));
    expect(screen.getByText('Loading…')).toBeInTheDocument();
    expect(await screen.findByText('The page')).toBeInTheDocument();
  });

  it('renders a preloaded page at once, without the fallback', async () => {
    const Page = lazyPage(() => Promise.resolve({ default: () => 'The page' }));
    await Page.preload();
    show(Page);
    expect(screen.getByText('The page')).toBeInTheDocument();
  });

  it('survives a failed preload and loads the page on render', async () => {
    const load = vi
      .fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue({ default: () => 'The page' });
    const Page = lazyPage(load);
    await Page.preload();
    show(Page);
    expect(await screen.findByText('The page')).toBeInTheDocument();
  });
});
