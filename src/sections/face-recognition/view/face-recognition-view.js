import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
// @mui
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import { alpha, useTheme } from '@mui/material/styles';
// components
import Iconify from 'src/components/iconify';
import { useSettingsContext } from 'src/components/settings';
import { paths } from 'src/routes/paths';
import { faceLogin } from 'src/api/patients';
import { useNavigate } from 'react-router';

import useFaceDetection from './use-face-detection';

// ----------------------------------------------------------------------

const TARGET_IMAGES = 10;
const API_BASE = (process.env.REACT_APP_DOC_EXTRACTION_API || '').replace(/\/$/, '');

// WebSocket must use the same host + path prefix as REST (e.g. /register-id).
const _apiUrl = new URL(API_BASE || '/register-id', window.location.origin);
const _pathPrefix = (_apiUrl.pathname || '').replace(/\/$/, '');
const _wsHost = `${_apiUrl.protocol === 'https:' ? 'wss:' : 'ws:'}//${_apiUrl.host}${_pathPrefix}`;
/** Default: …/register-id/api/ws/face/dataset/{id} — some servers mount WS without /api (see env below). */
const WS_BASE_WITH_API = `${_wsHost}/api`;
/**
 * @param {string} faceId
 * @returns {string}
 */
function buildFaceDatasetWebSocketUrl(faceId) {
  const template = process.env.REACT_APP_FACE_DATASET_WS_URL_TEMPLATE;
  if (template && template.includes('{faceId}')) {
    return template.replace(/\{faceId\}/g, faceId);
  }
  // Set REACT_APP_FACE_WS_USE_API_PREFIX=false if your server uses …/register-id/ws/face/... (no /api).
  if (process.env.REACT_APP_FACE_WS_USE_API_PREFIX === 'false') {
    return `${_wsHost}/ws/face/dataset/${faceId}`;
  }
  return `${WS_BASE_WITH_API}/ws/face/dataset/${faceId}`;
}

export default function FaceRecognitionView() {
  const theme = useTheme();
  const settings = useSettingsContext();
  const navigate = useNavigate();

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const wsRef = useRef(null);

  const sendingRef = useRef(false);
  const completedRef = useRef(false);
  const faceIdRef = useRef(null);

  const { faceBox, cameraError } = useFaceDetection(videoRef);

  const [status, setStatus] = useState("Ready");
  const [count, setCount] = useState(0);
  const [capturing, setCapturing] = useState(false);
  const [done, setDone] = useState(false);
  const [alreadyRegistered, setAlreadyRegistered] = useState(false);

  // ==================================================
  // CAPTURE SINGLE FRAME (FOR REGISTER)
  // ==================================================
  const captureFrameBlob = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return Promise.resolve(null);
    
    const ctx = canvas.getContext("2d");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);

    return new Promise((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.85)
    );
  };

  // ==================================================
  // SEND FRAME TO WS
  // ==================================================
  const sendFrame = () => {
    if (
      sendingRef.current ||
      done ||
      !faceBox ||
      !wsRef.current ||
      wsRef.current.readyState !== WebSocket.OPEN
    ) {
      return;
    }

    if (!videoRef.current || !canvasRef.current) return;

    sendingRef.current = true;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);

    const base64 = canvas
      .toDataURL("image/jpeg", 0.8)
      .split(",")[1];

    wsRef.current.send(base64);
  };

  // Cleanup WebSocket on unmount
  useEffect(() => {
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  // ==================================================
  // START CAPTURE (REGISTER FIRST)
  // ==================================================
  const startCapture = async () => {
    console.warn("Starting capture...");
    if (capturing || done || alreadyRegistered || cameraError) return;

    setStatus("Checking face…");
    setCount(0);
    sendingRef.current = false;
    completedRef.current = false;

    try {
      // 🔥 ALWAYS REGISTER
      const imageBlob = await captureFrameBlob();
      if (!imageBlob) return;

      const formData = new FormData();
      formData.append("image", imageBlob);

      const res = await axios.post(
        `${API_BASE}/api/face/register`,
        formData
      );

      if (res.data.clear_image) {
        sessionStorage.setItem('FACE_REGISTRATION_IMAGE', res.data.clear_image);
      }

      // -------------------------------
      // 🚫 FACE ALREADY EXISTS -> LOGIN
      // -------------------------------
      if (res.data.status === "already_registered") {
        const existingFaceId = res.data.face_id;
        faceIdRef.current = existingFaceId;
        setAlreadyRegistered(true);
        setStatus("Face recognized! Logging in...");
        
        try {
            const loginRes = await faceLogin(existingFaceId);
            if (loginRes.patient && loginRes.patient._id) {
                const p = loginRes.patient;
                const token = loginRes.patientToken;
                sessionStorage.setItem("patientToken", token || p._id);
                
                // Map to Card View format
                const patientForCard = {
                    name: p.fullName,
                    insuredId: p.insuredId,
                    policyNumber: p.policyNumber,
                    dobShort: p.dateOfBirth, // Assumes string format matches or is displayable
                    dobLong: p.dateOfBirth,
                    memberSince: p.memberSince,
                    coverageType: p.insuranceType,
                    coverageLimitShort: p.coverageLimit,
                    email: p.email,
                    contact: p.contactNumber,
                    address: p.address,
                    validUntil: p.validUntil,
                    annualLimit: p.annualLimit || 0,
                    _id: p._id,
                    fullName: p.fullName,
                    dateOfBirth: p.dateOfBirth,
                    insuranceType: p.insuranceType,
                    coverageLimit: p.coverageLimit,
                };

                navigate(paths.dashboard.claim.patientCardGenerated, {
                    state: { patient: patientForCard },
                }); 
            }
        } catch (loginErr) {
            console.error(loginErr);
            // Case: Face exists in Python DB but not in Mongo DB
            setStatus("Face found but User not linked");
            // Allow them to register using this face ID
            // We keep faceIdRef.current set, so they can click "Start Registration" (which we might want to rename/behavior change)
            // Actually, we should probably allow them to "Continue to Registration" directly
            setAlreadyRegistered(false); // Enable the button again? 
            // Better: Change the button state/text to "Continue to Registration"
            // We can do this by setting a special flag or just letting them proceed as if it was a new face?
            // If we set 'done' to true, the button becomes "Done" -> handleDone -> Registers
            setDone(true); 
        }
        return; 
      }

      // -------------------------------
      // ✅ NEW FACE
      // -------------------------------
      const faceId = res.data.face_id;
      faceIdRef.current = faceId;

      // -------------------------------
      // OPEN WEBSOCKET
      // -------------------------------
      const wsUrl = buildFaceDatasetWebSocketUrl(faceId);
      if (process.env.NODE_ENV === 'development') {
        // eslint-disable-next-line no-console
        console.info('[Face WS] connecting', wsUrl);
      }

      wsRef.current = new WebSocket(wsUrl);

      wsRef.current.onopen = () => {
        setCapturing(true);
        setStatus("Align your face");
      };

      wsRef.current.onmessage = (event) => {
        sendingRef.current = false;
        let data;
        try {
          data = JSON.parse(event.data);
        } catch {
          // eslint-disable-next-line no-console
          console.warn('[Face WS] non-JSON frame (ignored):', String(event.data).slice(0, 120));
          return;
        }

        if (typeof data.count === "number") {
          setCount(data.count);
        }

        if (data.done) {
          completedRef.current = true;
          setDone(true);
          setCapturing(false);
          setStatus("Dataset completed");
          wsRef.current.close();
        }
      };

      wsRef.current.onerror = () => {
        if (completedRef.current) return;
        // eslint-disable-next-line no-console
        console.error('[Face WS] error — URL was:', wsUrl);
        setStatus("WebSocket error — see browser console");
        stopCapture();
      };

      wsRef.current.onclose = (ev) => {
        if (completedRef.current) return;
        setCapturing(false);
        // 1000 = normal; 1005 = no status; browser often uses 1006 on failed upgrade
        if (ev.code && ev.code !== 1000 && ev.code !== 1005) {
          setStatus(
            `WebSocket closed (${ev.code}${ev.reason ? `: ${ev.reason}` : ''}) — check URL / proxy`
          );
        }
      };

    } catch (err) {
      setStatus("Registration failed");
      console.error(err);
    }
  };

  const handleDone = () => {
    // If we have a faceId from either registration or login-failure, use it
    if (faceIdRef.current) {
        sessionStorage.setItem('FACE_REGISTRATION_ID', faceIdRef.current);
        navigate(paths.dashboard.claim.patientRegistration);
    }
  };

  // ==================================================
  // AUTO SEND FRAMES
  // ==================================================
  useEffect(() => {
    if (
      capturing &&
      faceBox &&
      wsRef.current &&
      wsRef.current.readyState === WebSocket.OPEN &&
      !sendingRef.current &&
      !done
    ) {
      sendFrame();
    }
  }, [faceBox, capturing, done]);

  // ==================================================
  // STOP CAPTURE
  // ==================================================
  const stopCapture = () => {
    setCapturing(false);
    sendingRef.current = false;

    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
  };

  // ==================================================
  // RETAKE
  // ==================================================
  const retake = async () => {
    stopCapture();
    completedRef.current = false;

    if (!faceIdRef.current) return;

    try {
        await axios.post(`${API_BASE}/api/face/retake`, {
            face_id: faceIdRef.current,
        });

        setCount(0);
        setDone(false);
        setAlreadyRegistered(false);
        setStatus("Retake started. Ready.");
    } catch (error) {
        console.error("Retake failed", error);
        setStatus("Retake failed");
    }
  };

  return (
    <Container maxWidth={settings.themeStretch ? false : 'md'}>
      <Stack spacing={3} sx={{ pb: 3 }}>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="h3">Face Recognition Enrollment</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>
            Please position your face to register
          </Typography>
        </Box>

        <Card sx={{ p: { xs: 2, sm: 3 }, borderRadius: 2 }}>
          <Stack spacing={2.5}>
            <Box
              sx={{
                position: 'relative',
                borderRadius: 2,
                overflow: 'hidden',
                bgcolor: '#000',
                height: { xs: 360, sm: 480 },
                mx: 'auto',
                width: '100%',
                maxWidth: 640
              }}
            >
              <Box
                component="video"
                ref={videoRef}
                muted
                playsInline
                autoPlay
                sx={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transform: 'scaleX(-1)', // Mirror effect
                }}
              />
              
              {/* Hidden Canvas for processing */}
              <canvas ref={canvasRef} style={{ display: 'none' }} />

              {/* Bounding Box Overlay */}
              {faceBox && (
                <Box
                  sx={{
                    position: 'absolute',
                    left: `${faceBox.xCenter * 100}%`,
                    top: `${faceBox.yCenter * 100}%`,
                    width: `${faceBox.width * 100}%`,
                    height: `${faceBox.height * 100}%`,
                    transform: 'translate(-50%, -50%)',
                    border: '3px solid',
                    borderColor: '#00ff88',
                    borderRadius: 1.5,
                    pointerEvents: 'none',
                    zIndex: 9
                  }}
                />
              )}

              {/* Status Overlay */}
             <Box
                  sx={{
                    position: 'absolute',
                    top: 16,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    bgcolor: alpha(theme.palette.common.black, 0.6),
                    color: 'common.white',
                    px: 2,
                    py: 1,
                    borderRadius: 2,
                    zIndex: 10,
                    whiteSpace: 'nowrap'
                  }}
                >
               <Typography variant="subtitle2">{status}</Typography>
             </Box>
            </Box>

            {/* Progress Bar */}
            <Box sx={{ width: '100%', display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box sx={{ flexGrow: 1 }}>
                     <LinearProgress 
                        variant="determinate" 
                        value={(count / TARGET_IMAGES) * 100} 
                        sx={{ 
                            height: 10, 
                            borderRadius: 1,
                            backgroundColor: alpha(theme.palette.grey[500], 0.16),
                            '& .MuiLinearProgress-bar': {
                                borderRadius: 1,
                                backgroundImage: `linear-gradient(90deg, ${theme.palette.success.main}, ${theme.palette.primary.main})`
                            }
                        }}
                     />
                </Box>
                <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'bold' }}>
                    {count}/{TARGET_IMAGES}
                </Typography>
            </Box>

            <Stack direction="row" spacing={2} justifyContent="center">
                <Button
                    variant="contained"
                    size="large"
                    onClick={done || status === "Face found but User not linked" ? handleDone : (capturing ? stopCapture : startCapture)}
                    disabled={Boolean(cameraError) || (alreadyRegistered && status !== "Face found but User not linked")}
                    startIcon={<Iconify icon={status === "Face found but User not linked" ? "eva:person-add-fill" : (done ? "eva:checkmark-circle-2-fill" : capturing ? "eva:pause-circle-fill" : "eva:play-circle-fill")} />}
                    sx={{
                        minWidth: 120,
                        ...(capturing ? {
                            bgcolor: 'warning.main',
                            '&:hover': { bgcolor: 'warning.dark' }
                        } : {
                           backgroundImage: `linear-gradient(90deg, ${theme.palette.success.main}, ${theme.palette.primary.main})`,
                        })
                    }}
                >
                    {status === "Face found but User not linked" ? "Verify & Register" : alreadyRegistered ? "Face Exists" : done ? "Done" : capturing ? "Stop" : "Start Registration"}
                </Button>

                <Button
                    variant="outlined"
                    size="large"
                    color="error"
                    onClick={retake}
                    disabled={Boolean(cameraError)}
                    startIcon={<Iconify icon="eva:refresh-fill" />}
                >
                    Retake
                </Button>
            </Stack>
            {cameraError && (
              <Typography variant="body2" color="error.main" sx={{ textAlign: 'center' }}>
                {cameraError}
              </Typography>
            )}
            
          </Stack>
        </Card>
      </Stack>
    </Container>
  );
}
