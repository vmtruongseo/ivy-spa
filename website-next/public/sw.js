self.addEventListener('push', function (event) {
  if (event.data) {
    let data;
    try {
      data = event.data.json();
    } catch (e) {
      // Fallback for plain text messages (e.g. from DevTools test)
      data = {
        title: 'IVY Spa Notification',
        body: event.data.text(),
        url: '/'
      };
    }

    const options = {
      body: data.body,
      icon: data.icon || '/icons/icon-192x192.png',
      badge: '/icons/badge-72x72.png',
      vibrate: [100, 50, 100],
      data: {
        dateOfArrival: Date.now(),
        primaryKey: '2',
        url: data.url || '/'
      },
    }
    
    const promiseChain = Promise.all([
      self.registration.showNotification(data.title, options)
        .catch(err => console.error('Failed to show notification (Permission denied?):', err)),
      // Update app badge if supported
      (async () => {
        if ('setAppBadge' in navigator) {
          try {
            // Increment or set to a specific number if sent in data
            const count = data.badgeCount || 1;
            await navigator.setAppBadge(count);
          } catch (error) {
            console.error('Failed to set app badge:', error);
          }
        }
      })()
    ]);

    event.waitUntil(promiseChain);
  }
})

self.addEventListener('notificationclick', function (event) {
  event.notification.close()
  
  // Clear badge on click
  if ('clearAppBadge' in navigator) {
    navigator.clearAppBadge().catch(error => console.error('Failed to clear app badge:', error));
  }

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (clientList) {
      if (clientList.length > 0) {
        let client = clientList[0]
        for (let i = 0; i < clientList.length; i++) {
          if (clientList[i].focused) {
            client = clientList[i]
          }
        }
        return client.focus()
      }
      return clients.openWindow(event.notification.data.url)
    })
  )
})

self.addEventListener('install', function(event) {
  self.skipWaiting();
});

self.addEventListener('activate', function(event) {
  event.waitUntil(self.clients.claim());
});

// Required for PWA Installability
self.addEventListener('fetch', function(event) {
  // Pass-through to network
});
