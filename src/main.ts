import { Component } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { RouterOutlet, provideRouter, withHashLocation } from "@angular/router";
import { provideServiceWorker } from "@angular/service-worker";
@Component({
  selector: "academy-root",
  imports: [RouterOutlet],
  template: "<router-outlet/>",
})
class Root {}
bootstrapApplication(Root, {
  providers: [
    provideRouter(
      [
        {
          path: "**",
          loadComponent: () => import("./academy").then((m) => m.Academy),
        },
      ],
      withHashLocation(),
    ),
    provideServiceWorker("ngsw-worker.js", {
      enabled: location.protocol === "https:" || location.port === "4173",
    }),
  ],
});
