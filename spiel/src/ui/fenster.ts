// So ist ein Menüfenster aufgebaut. Jedes Fenster liegt in einer eigenen Datei im Ordner fenster.
export interface Punkt { x: number; y: number }
export interface Fenster {
  /** wird auch als CSS-Klasse benutzt */ id: string; titel: string; html(): string;
  /** ändert sich dieser Wert, wird neu gezeichnet */ marke?(): unknown;
  klick?(tu: string, knopf: HTMLElement, von: Punkt): void; gezeichnet?(e: HTMLElement): void; zu?(): void;
}
