const { onDocumentCreated } = require('firebase-functions/v2/firestore');
const admin = require('firebase-admin');

admin.initializeApp();

exports.onOrderCreated = onDocumentCreated('orders/{orderId}', async (event) => {
  const order = event.data?.data();
  if (!order) return;

  const adminsSnap = await admin.firestore().collection('admins').get();
  const tokens = adminsSnap.docs
    .map((d) => d.data().fcmToken)
    .filter(Boolean);

  if (tokens.length === 0) return;

  await admin.messaging().sendEachForMulticast({
    tokens,
    notification: {
      title: `New Order: ${order.id}`,
      body: `${order.customer?.name || 'Customer'} • ₹${order.totalAmount ?? 0}`,
    },
    webpush: {
      notification: {
        icon: '/icon.webp',
      },
    },
  });
});
