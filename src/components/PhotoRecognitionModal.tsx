"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Modal } from "@/components/ui";
import { recognizeFood, RecognitionServiceUnavailable, type RecognizedFood } from "@/lib/recognize";

type Status = "idle" | "ready" | "loading" | "result" | "unavailable" | "error";

interface PhotoRecognitionModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (name: string, calories: number) => void;
}

export function PhotoRecognitionModal({
  open,
  onClose,
  onConfirm,
}: PhotoRecognitionModalProps) {
  const [image, setImage] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState<RecognizedFood | null>(null);
  const [name, setName] = useState("");
  const [calories, setCalories] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (!open) return;
    // Poništi prijeklicu kamera pri zatvaranju.
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, [open]);

  const startCamera = async () => {
    setCameraError("");
    try {
      if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
        throw new Error("Kamera nije dostupna.");
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => undefined);
      }
      setCameraActive(true);
    } catch {
      setCameraError("Kamera nije dostupna na ovom uređaju.");
    }
  };

  const captureFrame = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    setImage(canvas.toDataURL("image/png"));
    setStatus("ready");
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImage(reader.result as string);
      setStatus("ready");
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async () => {
    if (!image) return;
    setStatus("loading");
    setErrorMessage("");
    try {
      const recognized = await recognizeFood(image);
      setResult(recognized);
      setName(recognized.name);
      setCalories(String(recognized.calories));
      setStatus("result");
    } catch (error) {
      if (error instanceof RecognitionServiceUnavailable) {
        setStatus("unavailable");
      } else {
        setStatus("error");
        setErrorMessage(
          error instanceof Error ? error.message : "Greška pri prepoznavanju."
        );
      }
    }
  };

  const handleConfirm = () => {
    if (!result) return;
    const caloriesValue = Number(calories);
    if (!Number.isFinite(caloriesValue) || caloriesValue < 0) return;
    onConfirm(name.trim() || result.name, Math.round(caloriesValue));
  };

  return (
    <Modal open={open} onClose={onClose} title="Prepoznavanje hrane">
      {status === "idle" ? (
        <div className="grid gap-4">
          <p className="text-sm text-gray-600">
            Slika se šalje samo naš server radi pripreme. API ključ se ne
            čuva ni u klijentu.
          </p>
          <div>
            <label
              htmlFor="photo-file"
              className="block text-sm font-medium text-gray-700"
            >
              Slijedica slike
            </label>
            <input
              id="photo-file"
              type="file"
              accept="image/*"
              className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
              onChange={handleFileChange}
            />
          </div>
          <div>
            <button
              type="button"
              onClick={startCamera}
              className="rounded border border-gray-300 px-3 py-2 text-sm"
            >
              Koristi kameru
            </button>
            {cameraError ? (
              <p className="mt-1 text-sm text-red-600">{cameraError}</p>
            ) : null}
            {cameraActive ? (
              <div className="mt-2">
                <video
                  ref={videoRef}
                  className="w-full rounded border border-gray-300"
                  playsInline
                  muted
                />
                <button
                  type="button"
                  onClick={captureFrame}
                  className="mt-2 rounded bg-teal-700 px-3 py-1 text-sm text-white"
                >
                  Izvij foto
                </button>
              </div>
            ) : null}
          </div>
          {image ? (
            <button
              type="button"
              onClick={handleAnalyze}
              className="rounded bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
            >
              Analiziraj sliku
            </button>
          ) : null}
        </div>
      ) : status === "ready" && image ? (
        <div className="grid gap-4">
          <p className="text-sm text-gray-600">
            Slika je pripremljena. Prije spremanja prikažete prepoznatu
            hranu i procijenjenu kaloriju.
          </p>
          <button
            type="button"
            onClick={handleAnalyze}
            className="rounded bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
          >
            Analiziraj sliku
          </button>
        </div>
      ) : status === "loading" ? (
        <p role="status" className="text-sm text-gray-600">
          Analiziram sliku…
        </p>
      ) : status === "unavailable" ? (
        <div className="grid gap-4">
          <p className="text-sm text-gray-700">
            Servis prepoznavanja nije konfiguriran (OPENAI_API_KEY). Možete
            dodati hranu ručno.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="rounded bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
          >
            Zamijeni ručno
          </button>
        </div>
      ) : status === "error" ? (
        <div className="grid gap-4">
          <p role="alert" className="text-sm text-red-600">{errorMessage}</p>
          <button
            type="button"
            onClick={onClose}
            className="rounded bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
          >
            Zatvori
          </button>
        </div>
      ) : result ? (
        <div className="grid gap-4">
          <div className="rounded border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            Upozorenje: rezultat ovisi o fotografiji, porciji i načinu
            pripreme i nije točan.
          </div>
          <div>
            <label
              htmlFor="recog-name"
              className="block text-sm font-medium text-gray-700"
            >
              Preuzeto hrana
            </label>
            <input
              id="recog-name"
              type="text"
              className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div>
            <label
              htmlFor="recog-calories"
              className="block text-sm font-medium text-gray-700"
            >
              Procijena kalorije (kcal)
            </label>
            <input
              id="recog-calories"
              type="number"
              min={0}
              step={1}
              className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
              value={calories}
              onChange={(e) => setCalories(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleConfirm}
              className="rounded bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
            >
              Potvori i spremi
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
            >
              Zamijeni ručno
            </button>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
