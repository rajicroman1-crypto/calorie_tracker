export interface RecognizedFood {
  name: string;
  calories: number;
  notes?: string;
}

export class RecognitionServiceUnavailable extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RecognitionServiceUnavailable";
  }
}

export async function recognizeFood(
  imageDataUrl: string
): Promise<RecognizedFood> {
  const response = await fetch("/api/recognize", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ image: imageDataUrl }),
  });

  const json = await response.json().catch(() => null);

  if (response.status === 503 || (json && json.ok === false && json.configured === false)) {
    throw new RecognitionServiceUnavailable(
      json?.message ?? "Servis prepoznavanja nije konfiguriran."
    );
  }

  if (!response.ok || !json || !json.ok) {
    throw new Error(json?.error ?? "Greška pri prepoznavanju.");
  }

  return json.data as RecognizedFood;
}
