importScripts('https://www.gstatic.com/firebasejs/11.0.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/11.0.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: 'AIzaSyBJ_LsJSgvgdV0VDmBInOAtIzhIiWd-hlM',
  authDomain: 'zain-food-products.firebaseapp.com',
  projectId: 'zain-food-products',
  storageBucket: 'zain-food-products.firebasestorage.app',
  messagingSenderId: '58748925660',
  appId: '1:58748925660:web:de209c6408f17f72e06619',
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = payload.notification?.title || 'New Zain Order!';
  const options = {
    body: payload.notification?.body || 'You have received a new order.',
    icon: '/icon.webp',
  };
  self.registration.showNotification(title, options);
});
