import { test } from '@utils/fixtures/desktop';
import { signInAccount } from '@utils/helpers/accounts';
import { hideWebdriverFlag } from '@utils/helpers/browser';
import { getVerificationCode } from '@utils/helpers/deadSimpleEmail';
import { signInWithEmailCode } from '@utils/helpers/signIn';
import { TAG } from '@utils/testData/tags';

test.describe('Sign In with a verification code', {
  tag: [TAG.type.regression, TAG.area.signIn, TAG.owner.annaSydoruk],
}, () => {
  test.slow();

  test.beforeEach(async ({ context, signInPage }) => {
    await hideWebdriverFlag(context);
    await signInPage.open();
  });

  test('TC-SIGNIN-002: Sign in with a verification code from email', async ({
    signInPage,
    headerComponent,
  }, testInfo) => {
    const account = signInAccount(testInfo.project.name);

    const since = Date.now();
    await test.step('1. Enter email and click "Continue with email"', async () => {
      await signInPage.submitEmail(account.email);
    });

    const code = await test.step('2. Get the verification code from email', () =>
      getVerificationCode({ account, since }));

    await test.step('3. Enter the code and click "Verify email"', async () => {
      await signInPage.enterVerificationCode(code);
    });

    await test.step('4. Check the user is signed in', async () => {
      await signInPage.verifySignInAccepted();
      await headerComponent.verifySignedIn();
    });
  });

  test('TC-SIGNIN-003: Incorrect verification code is rejected and the user can try again', async ({
    signInPage,
    headerComponent,
  }, testInfo) => {
    const account = signInAccount(testInfo.project.name);

    const since = Date.now();
    await test.step('1. Enter email and click "Continue with email"', async () => {
      await signInPage.submitEmail(account.email);
    });

    const code = await test.step('2. Get the verification code from email', () =>
      getVerificationCode({ account, since }));

    await test.step('3. Enter a code that differs from the real one in every character', async () => {
      const incorrectCode = [...code].map((char) => (char === 'A' ? 'B' : 'A')).join('');
      await signInPage.enterVerificationCode(incorrectCode);
    });

    await test.step('4. Check the code is rejected', async () => {
      await signInPage.verifyCodeRejected();
    });

    await test.step('5. Enter the correct code and check the user is signed in', async () => {
      await signInPage.enterVerificationCode(code);
      await signInPage.verifySignInAccepted();
      await headerComponent.verifySignedIn();
    });
  });

  test('TC-SIGNIN-004: User can request a new verification code and sign in with it', async ({
    signInPage,
    headerComponent,
  }, testInfo) => {
    test.setTimeout(180_000);

    const account = signInAccount(testInfo.project.name);

    await test.step('1. Enter email and wait for the first code', async () => {
      const since = Date.now();
      await signInPage.submitEmail(account.email);
      await getVerificationCode({ account, since });
    });

    const code = await test.step('2. Request a new code and wait for a new email', async () => {
      const since = Date.now();
      await signInPage.requestNewCode();
      return getVerificationCode({ account, since });
    });

    await test.step('3. Enter the code from the new email and check the user is signed in', async () => {
      await signInPage.enterVerificationCode(code);
      await signInPage.verifySignInAccepted();
      await headerComponent.verifySignedIn();
    });
  });
});

test.describe('Sign Out', { tag: [TAG.type.regression, TAG.area.signIn, TAG.owner.annaSydoruk] }, () => {
  test.slow();

  test.beforeEach(async ({ context, signInPage }, testInfo) => {
    await hideWebdriverFlag(context);
    await signInWithEmailCode(signInPage, signInAccount(testInfo.project.name));
  });

  test('TC-SIGNIN-005: Signed-in user can sign out, ending the session', async ({
    page,
    homePage,
    headerComponent,
  }) => {
    await test.step('1. Open the home page as a signed-in user', async () => {
      await homePage.open();
      await headerComponent.verifySignedIn();
    });

    await test.step('2. Sign out via the profile menu', async () => {
      await headerComponent.signOut();
    });

    await test.step('3. Reload and check the user is still signed out', async () => {
      await page.reload();
      await headerComponent.verifySignedOut();
    });
  });
});
