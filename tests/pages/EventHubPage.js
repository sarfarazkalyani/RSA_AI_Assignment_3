import { expect } from '@playwright/test';

export class EventHubPage {
  constructor(page) {
    this.page = page;
    this.bookingDetailsUrl = null;
    this.openedBookingReference = null;

    this.emailInput = page.getByRole('textbox', { name: 'Email' });
    this.passwordInput = page.getByRole('textbox', { name: 'Password' });
    this.signInButton = page.getByRole('button', { name: 'Sign In' });
    this.browseEventsLink = page.getByRole('link', { name: 'Browse Events →' });
    this.hollywoodConcert = page
      .getByRole('article')
      .filter({ hasText: 'ConcertFeaturedHollywood' });
    this.bookNowButton = this.hollywoodConcert.getByTestId('book-now-btn');
    this.plusButton = page.getByRole('button', { name: '+' });
    this.ticketQuantity = page.getByText('3', { exact: true });
    this.eventHeading = page.getByRole('heading', {
      name: 'Hollywood Monsoon Night — Los',
    });
    this.priceMarker = page.getByText('$').nth(4);
    this.fullNameInput = page.getByRole('textbox', { name: 'Full Name*' });
    this.customerEmailInput = page.getByTestId('customer-email');
    this.phoneInput = page.getByRole('textbox', { name: 'Phone Number*' });
    this.confirmBookingButton = page.getByRole('button', {
      name: 'Confirm Booking',
    });
    this.bookingConfirmedHeading = page.getByRole('heading', {
      name: 'Booking Confirmed! 🎉',
    });
    this.confirmationBookingReference = page.getByText(/^H-[A-Z0-9]+$/);
    this.confirmationTickets = page.getByText('Tickets3');
    this.confirmationAmount = page.getByText('$7,500');
    this.viewMyBookingsButton = page.getByRole('button', {
      name: 'View My Bookings',
    });
    this.cancelBookingButton = page.getByRole('button', {
      name: 'Cancel Booking',
    });
    this.cancellationDialog = page.getByRole('dialog', {
      name: 'Cancel this booking?',
    });
    this.yesCancelButton = page.getByTestId('confirm-dialog-yes');
    this.cancellationMessage = this.cancellationDialog.getByText(/Cancelling/);
    this.logoutButton = page.getByTestId('logout-btn');
  }

  async openLogin() {
    await this.page.goto('https://eventhub.rahulshettyacademy.com/login');
  }

  async verifyLoginFields() {
    await expect(this.emailInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
    await expect(this.signInButton).toBeVisible();
  }

  async login(email, password) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.signInButton.click();
  }

  async verifyBrowseEventsLink() {
    await expect(this.browseEventsLink).toBeVisible();
  }

  async browseEvents() {
    await this.browseEventsLink.click();
  }

  async selectHollywoodConcert() {
    await this.bookNowButton.click();
  }

  async increaseTickets() {
    await this.plusButton.click();
  }

  async verifyTicketQuantity() {
    await expect(this.ticketQuantity).toBeVisible();
  }

  async verifyEventHeading() {
    await expect(this.eventHeading).toBeVisible();
  }

  async verifyConfirmationPriceMarker() {
    await expect(this.priceMarker).toBeVisible();
  }

  async enterCustomerDetails(fullName, email, phone) {
    await this.fullNameInput.fill(fullName);
    await this.customerEmailInput.fill(email);
    await this.phoneInput.fill(phone);
  }

  async confirmBooking() {
    await this.confirmBookingButton.click();
  }

  async verifyBookingConfirmation() {
    await expect(this.bookingConfirmedHeading).toBeVisible();
  }

  async captureBookingReference() {
    await expect(this.confirmationBookingReference.first()).toBeVisible();
    const bookingReference = await this.confirmationBookingReference
      .first()
      .textContent();

    if (!bookingReference) {
      throw new Error('Booking reference was not found after confirmation.');
    }

    return bookingReference.trim();
  }

  async verifyConfirmationReference(bookingReference) {
    await expect(
      this.page.getByText(bookingReference, { exact: true }),
    ).toBeVisible();
  }

  async verifyConfirmationSummary() {
    await expect(this.confirmationTickets).toBeVisible();
    await expect(this.confirmationAmount).toBeVisible();
  }

  async viewMyBookings() {
    await this.viewMyBookingsButton.click();
  }

  async verifyBookingsPageUrl() {
    await expect(this.page).toHaveURL(/\/bookings\/?$/);
  }

  bookingCard(bookingReference) {
    const bookingReferenceText = this.page.getByText(bookingReference, {
      exact: true,
    });

    return bookingReferenceText.locator(
      'xpath=ancestor::div[.//button[normalize-space()="View Details"] or .//a[normalize-space()="View Details"]][1]',
    );
  }

  async verifyBookingCard(bookingReference) {
    const card = this.bookingCard(bookingReference);

    await expect(card).toBeVisible();
    await expect(card.getByText(/confirmed/i)).toBeVisible();
    await expect(card.getByText('🎫 3 tickets')).toBeVisible();
    await expect(card.getByText('$')).toBeVisible();
  }

  async openBookingDetails(bookingReference) {
    const card = this.bookingCard(bookingReference);
    const bookingDetailsLink = card.locator('a[href^="/bookings/"]');

    await expect(card).toBeVisible();
    await expect(bookingDetailsLink).toBeVisible();
    const href = await bookingDetailsLink.getAttribute('href');

    if (!href) {
      throw new Error(
        `Booking details link was not found for ${bookingReference}.`,
      );
    }

    this.bookingDetailsUrl = new URL(href, this.page.url()).href;
    this.openedBookingReference = bookingReference;
    await bookingDetailsLink.click();
    await expect(this.page).toHaveURL(this.bookingDetailsUrl);
  }

  async verifyBookingDetailsReference(bookingReference) {
    if (
      this.openedBookingReference !== bookingReference ||
      !this.bookingDetailsUrl
    ) {
      throw new Error(
        `Booking details were not opened for ${bookingReference}.`,
      );
    }

    await expect(this.page).toHaveURL(this.bookingDetailsUrl);
  }

  async cancelBooking(bookingReference) {
    if (
      this.openedBookingReference !== bookingReference ||
      !this.bookingDetailsUrl
    ) {
      throw new Error(
        `Cannot cancel booking ${bookingReference} because its details were not opened.`,
      );
    }

    await expect(this.page).toHaveURL(this.bookingDetailsUrl);
    await this.cancelBookingButton.click();
  }

  async verifyCancellationDialog(bookingReference) {
    await expect(this.cancellationDialog).toBeVisible();
    await expect(this.cancellationMessage).toBeVisible();
    await expect(this.cancellationMessage).toContainText(bookingReference);
    await expect(this.yesCancelButton).toBeVisible();
  }

  async confirmCancellation() {
    await this.yesCancelButton.click();
  }

  async verifyBookingCardGone(bookingReference) {
    await expect(this.bookingCard(bookingReference)).toHaveCount(0);
  }

  async logout() {
    await this.logoutButton.click();
  }

  async verifyLoginPageUrl() {
    await expect(this.page).toHaveURL(/\/login\/?$/);
  }
}
