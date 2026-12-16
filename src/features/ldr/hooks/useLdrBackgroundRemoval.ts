"use client";

import { useEffect, useState } from "react";

const visionTasksVersion = "1.2.3";
const outputFrameRate = 15;
const visionWasmUrl = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${visionTasksVersion}/wasm`;
const selfieModelUrl =
  "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/1/selfie_segmenter.tflite";

type BackgroundRemovalState = {
  enabled: boolean;
  loading: boolean;
  error: string | null;
  stream: MediaStream | null;
  setEnabled: (enabled: boolean) => void;
};

export function useLdrBackgroundRemoval(
  sourceStream: MediaStream | null
): BackgroundRemovalState {
  const [enabled, setEnabled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [processedStream, setProcessedStream] = useState<MediaStream | null>(
    null
  );

  useEffect(() => {
    if (!sourceStream || !enabled) {
      setProcessedStream(null);
      setLoading(false);
      return;
    }

    let active = true;
    let animationFrame = 0;
    let segmenter: import("@mediapipe/tasks-vision").ImageSegmenter | null =
      null;
    let canvasStream: MediaStream | null = null;
    let frameVideo: HTMLVideoElement | null = null;
    let failed = false;
    let processingFrame = false;
    let lastProcessedAt = 0;

    const fail = (reason: unknown) => {
      if (!active || failed) return;
      failed = true;
      setError(
        reason instanceof Error
          ? `Penghapus latar tidak tersedia: ${reason.message}`
          : "Penghapus latar tidak tersedia. Coba lagi atau gunakan kamera biasa."
      );
      setLoading(false);
      setEnabled(false);
    };

    setError(null);
    setLoading(true);

    void (async () => {
      const { FilesetResolver, ImageSegmenter } = await import(
        "@mediapipe/tasks-vision"
      );
      const vision = await FilesetResolver.forVisionTasks(visionWasmUrl);
      segmenter = await ImageSegmenter.createFromOptions(vision, {
        baseOptions: { modelAssetPath: selfieModelUrl },
        runningMode: "VIDEO",
        outputConfidenceMasks: true,
      });

      if (!active) {
        segmenter.close();
        return;
      }

      const personIndex = segmenter
        .getLabels()
        .findIndex((label) => /person|human|selfie/i.test(label));
      if (personIndex < 0) {
        throw new Error("Model segmentasi tidak menyediakan label manusia.");
      }

      frameVideo = document.createElement("video");
      frameVideo.muted = true;
      frameVideo.playsInline = true;
      frameVideo.srcObject = sourceStream;
      await frameVideo.play();
      if (!active) {
        segmenter.close();
        return;
      }
      if (!frameVideo.videoWidth || !frameVideo.videoHeight) {
        throw new Error("Ukuran gambar kamera belum tersedia.");
      }

      const outputCanvas = document.createElement("canvas");
      const subjectCanvas = document.createElement("canvas");
      const maskCanvas = document.createElement("canvas");
      outputCanvas.width = subjectCanvas.width = 640;
      outputCanvas.height = subjectCanvas.height = 360;

      const outputContext = outputCanvas.getContext("2d");
      const subjectContext = subjectCanvas.getContext("2d");
      const maskContext = maskCanvas.getContext("2d");
      if (!outputContext || !subjectContext || !maskContext) {
        throw new Error("Canvas tidak didukung oleh browser ini.");
      }

      const background = outputContext.createLinearGradient(0, 0, 640, 360);
      background.addColorStop(0, "#f7e5df");
      background.addColorStop(1, "#e4dff1");
      outputContext.fillStyle = background;
      outputContext.fillRect(0, 0, 640, 360);

      canvasStream = outputCanvas.captureStream(outputFrameRate);
      const processed = new MediaStream([
        ...canvasStream.getVideoTracks(),
        ...sourceStream.getAudioTracks(),
      ]);
      setProcessedStream(processed);
      setLoading(false);

      let maskPixels: ImageData | null = null;
      let maskWidth = 0;
      let maskHeight = 0;
      const minimumFrameInterval = 1000 / outputFrameRate;

      const render = (timestamp: number) => {
        if (!active || failed || !segmenter || !frameVideo) return;
        const currentVideo = frameVideo;
        if (
          !processingFrame &&
          timestamp - lastProcessedAt >= minimumFrameInterval &&
          currentVideo.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA
        ) {
          processingFrame = true;
          lastProcessedAt = timestamp;
          try {
            segmenter.segmentForVideo(
              currentVideo,
              timestamp,
              (result) => {
                if (!active || failed) {
                  result.close();
                  processingFrame = false;
                  return;
                }

                try {
                  const personMask = result.confidenceMasks?.[personIndex];
                  if (!personMask) {
                    throw new Error("Mask wajah tidak dapat dibuat.");
                  }
                  const confidence = personMask.getAsFloat32Array();
                  if (
                    maskCanvas.width !== personMask.width ||
                    maskCanvas.height !== personMask.height ||
                    !maskPixels
                  ) {
                    maskCanvas.width = personMask.width;
                    maskCanvas.height = personMask.height;
                    maskWidth = personMask.width;
                    maskHeight = personMask.height;
                    maskPixels = maskContext.createImageData(
                      personMask.width,
                      personMask.height
                    );
                  }

                  if (maskWidth !== personMask.width || maskHeight !== personMask.height) {
                    throw new Error("Ukuran mask kamera berubah secara tidak terduga.");
                  }
                  for (let index = 0; index < confidence.length; index += 1) {
                    const value = Math.max(
                      0,
                      Math.min(1, (confidence[index] - 0.18) / 0.55)
                    );
                    const alpha = Math.round(value * value * (3 - 2 * value) * 255);
                    const offset = index * 4;
                    maskPixels.data[offset] = 255;
                    maskPixels.data[offset + 1] = 255;
                    maskPixels.data[offset + 2] = 255;
                    maskPixels.data[offset + 3] = alpha;
                  }
                  maskContext.putImageData(maskPixels, 0, 0);

                  const scale = Math.min(
                    640 / currentVideo.videoWidth,
                    360 / currentVideo.videoHeight
                  );
                  const drawWidth = currentVideo.videoWidth * scale;
                  const drawHeight = currentVideo.videoHeight * scale;
                  const drawX = (640 - drawWidth) / 2;
                  const drawY = (360 - drawHeight) / 2;

                  subjectContext.clearRect(0, 0, 640, 360);
                  subjectContext.drawImage(
                    currentVideo,
                    drawX,
                    drawY,
                    drawWidth,
                    drawHeight
                  );
                  subjectContext.globalCompositeOperation = "destination-in";
                  subjectContext.filter = "blur(1px)";
                  subjectContext.drawImage(
                    maskCanvas,
                    drawX,
                    drawY,
                    drawWidth,
                    drawHeight
                  );
                  subjectContext.filter = "none";
                  subjectContext.globalCompositeOperation = "source-over";

                  outputContext.fillStyle = background;
                  outputContext.fillRect(0, 0, 640, 360);
                  outputContext.drawImage(subjectCanvas, 0, 0);
                } catch (reason) {
                  fail(reason);
                } finally {
                  result.close();
                  processingFrame = false;
                }
              }
            );
          } catch (reason) {
            processingFrame = false;
            fail(reason);
          }
        }
        animationFrame = window.requestAnimationFrame(render);
      };

      animationFrame = window.requestAnimationFrame(render);
    })().catch(fail);

    return () => {
      active = false;
      window.cancelAnimationFrame(animationFrame);
      segmenter?.close();
      canvasStream?.getTracks().forEach((track) => track.stop());
      if (frameVideo) {
        frameVideo.pause();
        frameVideo.srcObject = null;
      }
    };
  }, [enabled, sourceStream]);

  return {
    enabled,
    loading,
    error,
    stream: enabled ? processedStream ?? sourceStream : sourceStream,
    setEnabled: (nextEnabled) => {
      setError(null);
      setEnabled(nextEnabled);
    },
  };
}
