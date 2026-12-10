import { test } from '@utils/fixtures/desktop';
import { hideWebdriverFlag } from '@utils/helpers/browser';
import { INVALID_EMAIL_CASES } from '@utils/testData/signIn';
import { TAG } from '@utils/testData/tags';

test.describe('Sign In', { tag: [TAG.type.regression, TAG.area.signIn, TAG.owner.annaSydoruk] }, () => {
  test.beforeEach(async ({ context }) => {
    await hideWebdriverFlag(context);
  });

  test('TC-SIGNIN-001: Verify an error for an invalid email', async ({ signInPage }) => {
    for (const [index, { title, email, expectedError }] of INVALID_EMAIL_CASES.entries()) {
      await test.step(`${index + 1}. Submit ${title} ("${email}") and check the error`, async () => {
        await signInPage.open();
        await signInPage.submitEmail(email);
        await signInPage.verifyEmailError(expectedError);
      });
    }
  });
});
