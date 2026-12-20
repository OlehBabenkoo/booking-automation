import { expect, test } from '@playwright/test';
import { HeaderComponent } from './header.component';

export class MobileHeaderComponent extends HeaderComponent {
  private readonly burgerMenuButton = this.root.getByTestId('header-mobile-menu-button');
  private readonly burgerMenu = this.page.getByTestId('header-mobile-menu-modal');
  private readonly closeBurgerMenuButton = this.burgerMenu.getByTestId('header-mobile-menu-modal-close');
  protected readonly languagePickerButton = this.burgerMenu.getByTestId(
    'header-mobile-menu-language-picker-menu-item',
  );
  protected readonly languageModal = this.page.getByTestId('header-mobile-menu-language-picker-modal');
  protected readonly signInButton = this.root.getByTestId('header-small-sign-in-button');

  protected async revealLanguagePicker(): Promise<void> {
    if (!(await this.burgerMenu.isVisible())) {
      await this.openBurgerMenu();
    }
  }

  protected async hideLanguagePicker(): Promise<void> {
    if (await this.burgerMenu.isVisible()) {
      await this.closeBurgerMenu();
    }
  }

  async openBurgerMenu(): Promise<void> {
    await test.step('Open the burger menu', async () => {
      // After a language change Booking can ignore the first click while the page is still loading.
      // The menu slides in slowly in WebKit, so give it time before clicking again (a second click closes it)
      await expect(async () => {
        if (!(await this.burgerMenu.isVisible())) {
          await this.burgerMenuButton.click();
        }
        await expect(this.burgerMenu).toBeVisible({ timeout: 5_000 });
      }).toPass({ timeout: 20_000 });
    });
  }

  async closeBurgerMenu(): Promise<void> {
    await test.step('Close the burger menu', async () => {
      await this.closeBurgerMenuButton.click();
      const isClosedByClick = await this.burgerMenu
        .waitFor({ state: 'hidden', timeout: 5_000 })
        .then(() => true)
        .catch(() => false);
      // In CI (WebKit, US region, with Google sign-in popup on the page) the menu can ignore clicks on its close button
      // after the language modal was closed, even repeated ones. Escape still closes it, like for a keyboard user
      if (!isClosedByClick) {
        await this.page.keyboard.press('Escape');
      }
      await expect(this.burgerMenu).toBeHidden();
    });
  }
}
