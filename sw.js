// sw.js - The Background Notification Engine
self.addEventListener('install', (event) => {
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(self.clients.claim());
});

// Listen for the custom message from our app to fire an alert
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'TRIGGER_NOTIFICATION') {
        const pendingText = event.data.text;
        const count = event.data.count;

        self.registration.showNotification("FocusReminder Alert", {
            body: `Current Priority: "${pendingText}"\nYou have ${count} tasks left for today.`,
            icon: 'https://cdn-icons-png.flaticon.com/512/3602/3602149.png',
            tag: 'focus-alert',
            renotify: true,
            requireInteraction: true,
            // Pass the current app URL down so the click handler can find it
            data: { url: event.source.url }
        });
    }
});

// NEW: Handle Notification Clicks perfectly on Android
self.addEventListener('notificationclick', (event) => {
    event.notification.close(); // Close the notification banner immediately

    const targetUrl = event.notification.data ? event.notification.data.url : '/';

    event.waitUntil(
        // Check if the app tab is already open somewhere in Chrome
        // If it is open, focus it. If not, open a fresh window.
        clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
            for (const client of clientList) {
                if (client.url === targetUrl && 'focus' in client) {
                    return client.focus();
                }
            }
            if (clients.openWindow) {
                return clients.openWindow(targetUrl);
            }
        })
    );
});
