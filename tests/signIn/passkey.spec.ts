import { passkeyTest as test } from '@utils/fixtures';
import { TAG } from '@utils/testData/tags';

test.describe('Sign In with a passkey', {
  tag: [TAG.type.regression, TAG.area.signIn, TAG.owner.annaSydoruk],
}, () => {
  test('TC-SIGNIN-006: User with a passkey signs in without a verification code', async ({
    signInPage,
    headerComponent,
  }) => {
    test.slow();

    await test.step('1. Open the Sign in page and let Booking accept the passkey', async () => {
      await signInPage.signInWithPasskey();
    });

    await test.step('2. Check the user is signed in', async () => {
      await headerComponent.verifySignedIn();
    });
  });
});
