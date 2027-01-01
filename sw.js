self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SYNC_REMINDERS") {
    self.daeeReminders = Array.isArray(event.data.reminders) ? event.data.reminders : [];
  }
});

// استقبال إشعار وأنت خارج التطبيق
self.addEventListener("push", (event) => {
  let data = { title: "ضي — Daee", body: "لديك إشعار جديد", url: "./", tag: "daee-push" };
  try {
    if (event.data) {
      const parsed = event.data.json();
      data = Object.assign(data, parsed);
    }
  } catch (_) {
    if (event.data) data.body = event.data.text() || data.body;
  }

  const options = {
    body: data.body,
    icon: "./1798232551924.png",
    badge: "./1798232551924.png",
    tag: data.tag || "daee-push",
    renotify: true,
    data: { url: data.url || "./" }
  };

  event.waitUntil(self.registration.showNotification(data.title, options));
});

// فتح التطبيق عند الضغط على الإشعار
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || "./";
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientsList) => {
      for (const client of clientsList) {
        if ("focus" in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow(targetUrl);
    })
  );
});
