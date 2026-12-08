const functions = require('firebase-functions/v1');
const admin = require('firebase-admin');

admin.initializeApp();

exports.onOrderCreated = functions.firestore
  .document('orders/{orderId}')
  .onCreate(async (snap) => {
    const order = snap.data();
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
