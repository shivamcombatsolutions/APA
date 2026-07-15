import { useEffect, useState } from "react";
import { FaceDetection } from "@mediapipe/face_detection";

export default function useFaceDetection(videoRef) {
  const [faceBox, setFaceBox] = useState(null);
  const [cameraError, setCameraError] = useState(null);

  useEffect(() => {
    if (!videoRef.current) return;

    let stream;
    let rafId;
    let isMounted = true;

    const faceDetection = new FaceDetection({
      locateFile: file =>
        `https://cdn.jsdelivr.net/npm/@mediapipe/face_detection/${file}`,
    });

    faceDetection.setOptions({
      model: "short",
      minDetectionConfidence: 0.6,
    });

    faceDetection.onResults(results => {
      if (results.detections.length === 1) {
        setFaceBox(results.detections[0].boundingBox);
      } else {
        setFaceBox(null);
      }
    });

    const runDetectionLoop = async () => {
      if (!isMounted) return;
      if (videoRef.current && videoRef.current.readyState >= 2) {
        await faceDetection.send({ image: videoRef.current });
      }
      rafId = window.requestAnimationFrame(runDetectionLoop);
    };

    navigator.mediaDevices
      .getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" },
        audio: false,
      })
      .then((mediaStream) => {
        if (!isMounted) {
          mediaStream.getTracks().forEach((track) => track.stop());
          return;
        }

        stream = mediaStream;
        videoRef.current.srcObject = mediaStream;

        const onLoadedMetadata = () => {
          if (!isMounted) return;
          videoRef.current.play().catch(() => {});
          setCameraError(null);
          rafId = window.requestAnimationFrame(runDetectionLoop);
        };

        videoRef.current.onloadedmetadata = onLoadedMetadata;
      })
      .catch((error) => {
        if (!isMounted) return;

        const deniedError =
          error?.name === "NotAllowedError" || error?.message?.toLowerCase()?.includes("permission");
        setFaceBox(null);
        setCameraError(
          deniedError
            ? "Camera permission denied. Please allow camera access in Chrome and refresh this page."
            : "Unable to access camera. Please check your camera connection and browser settings."
        );
      });

    return () => {
      isMounted = false;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (videoRef.current) {
        videoRef.current.onloadedmetadata = null;
        videoRef.current.srcObject = null;
      }
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
      faceDetection.close();
    };
  }, [videoRef]);

  return { faceBox, cameraError };
}
