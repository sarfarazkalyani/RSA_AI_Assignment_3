import { test } from '@playwright/test';
import { EventHubPage } from './pages/EventHubPage';

test('book and cancel an EventHub concert booking', async ({ page }) => {
  const email = process.env.EVENTHUB_EMAIL;
  const password = process.env.EVENTHUB_PASSWORD;

  if (!email || !password) {
    throw new Error(
      'EVENTHUB_EMAIL and EVENTHUB_PASSWORD must be set before running this test.',
    );
  }

  const eventHub = new EventHubPage(page);

  await eventHub.openLogin();
  await eventHub.verifyLoginFields();
  await eventHub.login(email, password);
  await eventHub.verifyBrowseEventsLink();
  await eventHub.browseEvents();
  await eventHub.selectHollywoodConcert();
  await eventHub.increaseTickets();
  await eventHub.increaseTickets();
  await eventHub.verifyTicketQuantity();
  await eventHub.verifyEventHeading();
  await eventHub.verifyConfirmationPriceMarker();
  await eventHub.enterCustomerDetails(
    'Samuel Jackson',
    'samuel_jackson@hollywood.com',
    '7845965236',
  );
  await eventHub.confirmBooking();
  await eventHub.verifyBookingConfirmation();

  const bookingReference = await eventHub.captureBookingReference();
  await eventHub.verifyConfirmationReference(bookingReference);
  await eventHub.verifyConfirmationSummary();

  await eventHub.viewMyBookings();
  await eventHub.verifyBookingsPageUrl();
  await eventHub.verifyBookingCard(bookingReference);
  await eventHub.openBookingDetails(bookingReference);
  await eventHub.verifyBookingDetailsReference(bookingReference);
  await eventHub.cancelBooking(bookingReference);
  await eventHub.verifyCancellationDialog(bookingReference);
  await eventHub.confirmCancellation();
  await eventHub.verifyBookingsPageUrl();
  await eventHub.verifyBookingCardGone(bookingReference);
  await eventHub.logout();
  await eventHub.verifyLoginPageUrl();
});
