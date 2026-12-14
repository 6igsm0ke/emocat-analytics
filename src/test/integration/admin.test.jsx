import { screen, waitFor, within } from '@testing-library/react';
import { renderApp } from '../renderApp';

const ADMIN = { userId: 'u-2' };
const usersTable = () => screen.getByRole('table', { name: 'Users' });
const userRows = () => within(usersTable()).getAllByRole('row').slice(1); // without the header row

describe('admin', () => {
  it('lists users page by page and searches them on the server', async () => {
    const { user } = renderApp('/admin', ADMIN);

    await screen.findByRole('table', { name: 'Users' });
    expect(within(screen.getByRole('navigation', { name: 'Main' })).getByRole('link', { name: 'Admin' })).toBeInTheDocument();
    expect(userRows()).toHaveLength(8);
    expect(screen.getByText('1–8 of 13')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Search users'), 'dana');

    await waitFor(() => expect(userRows()).toHaveLength(1));
    expect(userRows()[0]).toHaveTextContent('Dana Ospanova');
    expect(screen.getByText('1–1 of 1')).toBeInTheDocument();
  });

  it('changes a teacher’s role once the server agrees, and frees the class they led', async () => {
    const { user } = renderApp('/admin', ADMIN);
    expect(await screen.findByLabelText('Teacher of 7A')).toHaveValue('u-3'); // Dana leads 7A

    await user.selectOptions(screen.getByLabelText('Role of Dana Ospanova'), 'psychologist');

    await waitFor(() => expect(screen.getByLabelText('Role of Dana Ospanova')).toHaveValue('psychologist'));
    expect(screen.getByLabelText('Teacher of 7A')).toHaveValue('');

    // The change is stored on the server: filtering by role finds her among the psychologists.
    await user.selectOptions(screen.getByLabelText('Role'), 'psychologist');
    await waitFor(() => expect(userRows()).toHaveLength(2));
    expect(within(usersTable()).getByText('Dana Ospanova')).toBeInTheDocument();
    expect(within(usersTable()).getByText('Madina Seitova')).toBeInTheDocument();
  });

  it('does not let an administrator remove their own rights', async () => {
    const { user } = renderApp('/admin', ADMIN);
    await screen.findByRole('table', { name: 'Users' });

    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(await screen.findByText('9–13 of 13')).toBeInTheDocument();
    await user.selectOptions(await screen.findByLabelText('Role of School Admin'), 'teacher');

    expect(await screen.findByRole('alert')).toHaveTextContent('You cannot remove your own administrator rights.');
    expect(screen.getByLabelText('Role of School Admin')).toHaveValue('admin');
    expect(screen.getByRole('switch', { name: 'School Admin is active' })).toBeChecked();

    await user.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('invites a user, who then appears in the list, and the bell tells about it', async () => {
    const { user } = renderApp('/admin', ADMIN);
    const bell = await screen.findByRole('button', { name: /Notifications, 2 unread/ });
    await screen.findByRole('table', { name: 'Users' });

    await user.click(screen.getByRole('button', { name: 'Invite user' }));
    const form = screen.getByRole('form', { name: 'Invite a user' });
    await user.type(within(form).getByLabelText('Full name'), 'Aigerim Bekova');
    await user.type(within(form).getByLabelText('Email'), 'teacher@emocat.dev');
    await user.click(within(form).getByRole('button', { name: 'Send invite' }));
    expect(await within(form).findByRole('alert')).toHaveTextContent('A user with this email already exists.');

    await user.clear(within(form).getByLabelText('Email'));
    await user.type(within(form).getByLabelText('Email'), 'aigerim.bekova@emocat.dev');
    await user.selectOptions(within(form).getByLabelText('Role'), 'psychologist');
    await user.click(within(form).getByRole('button', { name: 'Send invite' }));

    await waitFor(() => expect(bell).toHaveAccessibleName(/3 unread/));
    expect(await screen.findByText('1–8 of 14')).toBeInTheDocument();
    expect(userRows()[0]).toHaveTextContent('Aigerim Bekova');
    expect(screen.getByLabelText('Role of Aigerim Bekova')).toHaveValue('psychologist');
    expect(screen.queryByRole('form', { name: 'Invite a user' })).not.toBeInTheDocument();
  });

  it('hides the admin area from a teacher', async () => {
    renderApp('/admin');

    expect(await screen.findByText('Administrators only')).toBeInTheDocument();
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(within(nav).getByRole('link', { name: 'Dashboard' })).toBeInTheDocument();
    expect(within(nav).queryByRole('link', { name: 'Admin' })).not.toBeInTheDocument();
    expect(screen.queryByRole('table', { name: 'Users' })).not.toBeInTheDocument();
  });

  it('does not let a deactivated user sign in', async () => {
    const { user } = renderApp('/login', { authenticated: false });

    await user.clear(await screen.findByLabelText('Email'));
    await user.type(screen.getByLabelText('Email'), 'nurlan.iskakov@emocat.dev');
    await user.type(screen.getByLabelText('Password'), 'demo1234');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('This account is deactivated. Ask your administrator.');
  });
});
