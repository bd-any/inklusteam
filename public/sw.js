self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    self.registration.unregister().then(() =>
      self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) =>
        Promise.all(
          clientList.map((client) => {
            if ("navigate" in client) {
              return client.navigate(client.url);
            }

            return Promise.resolve(undefined);
          }),
        ),
      ),
    ),
  );
});
