import { Component, OnDestroy, signal } from "@angular/core";
@Component({
  selector: "speaking-recorder",
  standalone: true,
  template: ` <h3>Listen to your rehearsal</h3>
    <p>
      Record on this device, play it back and download a copy before leaving the
      exercise.
    </p>
    <button (click)="start()" [disabled]="active() || pending()">
      Record rehearsal
    </button>
    @if (active()) {
      <button (click)="stop()">Finish recording</button>
    }
    @if (url()) {
      <audio controls [src]="url()"></audio
      ><a class="btn" [href]="url()" download="devpath-rehearsal"
        >Download recording</a
      >
    }
    <p role="status">{{ message() }}</p>`,
})
export class SpeakingRecorder implements OnDestroy {
  active = signal(false);
  pending = signal(false);
  url = signal("");
  message = signal("");
  private recorder?: MediaRecorder;
  private stream?: MediaStream;
  private destroyed = false;
  async start() {
    if (this.pending() || this.active()) return;
    this.pending.set(true);
    try {
      if (!window.MediaRecorder || !navigator.mediaDevices?.getUserMedia)
        throw Error();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (this.destroyed) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      this.stream = stream;
      const recorder = (this.recorder = new MediaRecorder(stream));
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        if (this.destroyed) return;
        this.active.set(false);
        if (chunks.length) {
          URL.revokeObjectURL(this.url());
          this.url.set(
            URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType })),
          );
          this.message.set("Ready for playback");
        }
      };
      recorder.start();
      this.active.set(true);
      this.message.set("Recording on this device");
    } catch {
      this.stream?.getTracks().forEach((track) => track.stop());
      this.message.set(
        "Microphone unavailable. Check browser permission or use written rehearsal.",
      );
    } finally {
      this.pending.set(false);
    }
  }
  stop() {
    if (this.recorder?.state === "recording") this.recorder.stop();
  }
  ngOnDestroy() {
    this.destroyed = true;
    this.stop();
    this.stream?.getTracks().forEach((track) => track.stop());
    URL.revokeObjectURL(this.url());
  }
}
