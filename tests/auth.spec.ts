import { test, expect } from '../src/fixtures/test';
import { NO_AUTH, USERS } from '../src/data/users';

test.describe('Login', () => {
  // These tests exercise the login form itself, so they must start logged out.
  test.use({ storageState: NO_AUTH });

  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('standard_user can log in and lands on the product list', async ({ loginPage, inventoryPage }) => {
    await loginPage.login(USERS.standard);

    await inventoryPage.expectOnPage();
    await expect(inventoryPage.header.title).toHaveText('Products');
    await expect(inventoryPage.items).toHaveCount(6);
  });

  test('locked_out_user is blocked with an explicit error', async ({ page, loginPage }) => {
    await loginPage.login(USERS.lockedOut);

    await loginPage.expectError('Sorry, this user has been locked out.');
    await expect(page).toHaveURL('/');
  });

  test('a wrong password is rejected', async ({ loginPage }) => {
    await loginPage.login(USERS.standard, 'not_the_password');

    await loginPage.expectError('Username and password do not match any user in this service');
  });

  const requiredFieldCases = [
    { title: 'username is required', username: '', password: 'secret_sauce', error: 'Username is required' },
    { title: 'password is required', username: USERS.standard, password: '', error: 'Password is required' },
  ];

  for (const { title, username, password, error } of requiredFieldCases) {
    test(`validation: ${title}`, async ({ loginPage }) => {
      await loginPage.login(username, password);
      await loginPage.expectError(error);
    });
  }

  test('protected pages redirect anonymous users to login', async ({ page, loginPage }) => {
    await page.goto('/inventory.html');

    await expect(page).toHaveURL('/');
    await loginPage.expectError("You can only access '/inventory.html' when you are logged in.");
  });
});

test.describe('Logout', () => {
  // Uses the shared standard_user session restored from storageState.
  test('logging out from the burger menu ends the session', async ({ page, inventoryPage, loginPage }) => {
    await inventoryPage.goto();
    await inventoryPage.expectOnPage();

    await inventoryPage.header.logout();

    await expect(page).toHaveURL('/');
    await expect(loginPage.loginButton).toBeVisible();

    // The session cookie is gone, so protected pages are no longer reachable.
    await page.goto('/inventory.html');
    await expect(page).toHaveURL('/');
  });
});
