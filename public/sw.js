self.addEventListener("push", (event) => {
  let payload = { title: "Unstructured", body: "", url: "/" };
  try {
    if (event.data) {
      const text = event.data.text();
      if (text.startsWith("{")) payload = { ...payload, ...JSON.parse(text) };
      else payload = { ...payload, body: text };
    }
  } catch {
    /* keep the default title */
  }
  event.waitUntil(
    self.registration.showNotification(payload.title || "Unstructured", {
      body: payload.body || "",
      data: { url: payload.url || "/" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/";
  event.waitUntil(self.clients.openWindow(url));
});
