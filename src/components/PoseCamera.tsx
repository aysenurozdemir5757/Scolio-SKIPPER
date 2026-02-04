import { useRef, useEffect, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import * as posenet from '@tensorflow-models/posenet';
import * as tf from '@tensorflow/tfjs';
import '@tensorflow/tfjs-backend-webgl';
import '@tensorflow/tfjs-backend-cpu';
import { Exercise } from '../types';
import { PoseGuide } from './PoseGuide';
import {
  Camera,
  CameraOff,
  Loader2,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Info,
  Sparkles
} from 'lucide-react';

interface Position {
  x: number;
  y: number;
}

interface PoseCameraProps {
  exercise: Exercise;
  onValidated: () => void;
}

// Feedback status type for visual styling
type FeedbackStatus = 'success' | 'warning' | 'error' | 'info';

// Dynamic skeleton colors based on pose correctness
const SKELETON_COLORS = {
  correct: '#10B981', // success green
  incorrect: '#F59E0B', // warning amber
  error: '#EF4444', // error red
  default: '#0891B2', // primary teal
};

function drawKeypoints(
  keypoints: posenet.Keypoint[],
  ctx: CanvasRenderingContext2D,
  isCorrect: boolean,
  hasRequiredPoints: boolean
) {
  const color = !hasRequiredPoints
    ? SKELETON_COLORS.error
    : isCorrect
      ? SKELETON_COLORS.correct
      : SKELETON_COLORS.incorrect;

  keypoints.forEach(keypoint => {
    if (keypoint.score > 0.5) {
      const { x, y } = keypoint.position;

      // Outer glow effect
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, 2 * Math.PI);
      ctx.fillStyle = `${color}33`; // 20% opacity
      ctx.fill();

      // Inner point
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, 2 * Math.PI);
      ctx.fillStyle = color;
      ctx.fill();

      // Center highlight
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, 2 * Math.PI);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
    }
  });
}

function drawSkeleton(
  adjacentKeyPoints: [posenet.Keypoint, posenet.Keypoint][],
  ctx: CanvasRenderingContext2D,
  isCorrect: boolean,
  hasRequiredPoints: boolean
) {
  const color = !hasRequiredPoints
    ? SKELETON_COLORS.error
    : isCorrect
      ? SKELETON_COLORS.correct
      : SKELETON_COLORS.incorrect;

  adjacentKeyPoints.forEach(([start, end]) => {
    if (start.score > 0.5 && end.score > 0.5) {
      // Shadow/glow effect
      ctx.beginPath();
      ctx.moveTo(start.position.x, start.position.y);
      ctx.lineTo(end.position.x, end.position.y);
      ctx.lineWidth = 8;
      ctx.strokeStyle = `${color}44`; // 27% opacity
      ctx.lineCap = 'round';
      ctx.stroke();

      // Main line
      ctx.beginPath();
      ctx.moveTo(start.position.x, start.position.y);
      ctx.lineTo(end.position.x, end.position.y);
      ctx.lineWidth = 4;
      ctx.strokeStyle = color;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  });
}

function calculateAngle(p1: Position, p2: Position, p3: Position): number {
  const radians =
    Math.atan2(p3.y - p2.y, p3.x - p2.x) - Math.atan2(p1.y - p2.y, p1.x - p2.x);
  let angle = Math.abs((radians * 180.0) / Math.PI);
  if (angle > 180.0) {
    angle = 360 - angle;
  }
  return angle;
}

function getMidpoint(a: Position, b: Position): Position {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

// Circular Progress Ring Component
function CircularProgress({ progress, size = 80, strokeWidth = 6 }: { progress: number; size?: number; strokeWidth?: number }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90" width={size} height={size}>
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          className="text-primary-200"
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          className={progress >= 100 ? 'text-success-500' : 'text-primary-500'}
          style={{
            strokeDasharray: circumference,
            strokeDashoffset: offset,
            transition: 'stroke-dashoffset 0.2s ease-out',
          }}
        />
      </svg>
      {/* Center text */}
      <div className="absolute inset-0 flex items-center justify-center">
        <span className={`text-lg font-bold ${progress >= 100 ? 'text-success-600' : 'text-primary-700'}`}>
          {Math.round(progress)}%
        </span>
      </div>
    </div>
  );
}

// Success Celebration Component
function SuccessCelebration({ show }: { show: boolean }) {
  if (!show) return null;

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-success-500/20 backdrop-blur-sm animate-fade-in">
      <div className="text-center animate-scale-in">
        <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-success-500 flex items-center justify-center shadow-lg">
          <Sparkles className="w-12 h-12 text-white" />
        </div>
        <h3 className="text-2xl font-bold text-success-700 mb-2">Mükemmel!</h3>
        <p className="text-success-600">Egzersiz başarıyla tamamlandı</p>
      </div>
    </div>
  );
}

export function PoseCamera({ exercise, onValidated }: PoseCameraProps) {
  const webcamRef = useRef<Webcam>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [net, setNet] = useState<posenet.PoseNet | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [correctPoseCount, setCorrectPoseCount] = useState(0);
  const [feedback, setFeedback] = useState<string>('');
  const [feedbackStatus, setFeedbackStatus] = useState<FeedbackStatus>('info');
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [modelLoading, setModelLoading] = useState(true);
  const [showCelebration, setShowCelebration] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [isCorrectPose, setIsCorrectPose] = useState(false);
  const [hasRequiredPoints, setHasRequiredPoints] = useState(true);
  const [dimensions, setDimensions] = useState({ width: 640, height: 480 });
  const requestRef = useRef<number>();

  // Responsive dimensions based on container
  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const containerWidth = containerRef.current.offsetWidth;
        const maxWidth = Math.min(containerWidth, 640);
        const height = Math.round(maxWidth * 0.75); // 4:3 aspect ratio
        setDimensions({ width: maxWidth, height });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  const videoConstraints = {
    width: dimensions.width,
    height: dimensions.height,
    facingMode: 'user',
  };

  const loadPoseNet = useCallback(async () => {
    try {
      setModelLoading(true);
      setFeedback('AI modeli yükleniyor...');
      setFeedbackStatus('info');

      let backendReady = false;
      for (const backend of ['webgl', 'cpu'] as const) {
        try {
          const ok = await tf.setBackend(backend);
          await tf.ready();
          if (ok) {
            backendReady = true;
            break;
          }
        } catch {
          // try next backend
        }
      }
      if (!backendReady) {
        throw new Error('No TFJS backend available');
      }

      const loadedNet = await posenet.load({
        architecture: 'MobileNetV1',
        outputStride: 16,
        inputResolution: { width: dimensions.width, height: dimensions.height },
        multiplier: 0.75,
      });
      setNet(loadedNet);
      setFeedback('Model hazır! Kamerayı başlatın.');
      setFeedbackStatus('success');
      setModelLoading(false);
    } catch (error) {
      console.error('PoseNet loading error:', error);
      setFeedback('Model yüklenirken bir hata oluştu');
      setFeedbackStatus('error');
      setModelLoading(false);
    }
  }, [dimensions.width, dimensions.height]);

  useEffect(() => {
    loadPoseNet();

    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
      const stream = streamRef.current;
      if (stream) {
        for (const track of stream.getTracks()) track.stop();
      }
    };
  }, [loadPoseNet]);

  const getRequiredParts = useCallback((): string[] => {
    switch (exercise.name) {
      case 'Omuz Stretch':
        return ['leftShoulder', 'rightShoulder', 'leftElbow', 'rightElbow', 'leftWrist', 'rightWrist'];
      case 'Yan Germe':
        return ['leftShoulder', 'rightShoulder', 'leftHip', 'rightHip'];
      case 'Hamstring Stretch':
      case 'Quadriceps Stretch':
      case 'Butterfly Stretch':
        return ['leftHip', 'rightHip', 'leftKnee', 'rightKnee', 'leftAnkle', 'rightAnkle'];
      case 'Triceps Stretch':
      case 'Çapraz Germe':
        return ['leftShoulder', 'rightShoulder', 'leftElbow', 'rightElbow'];
      default:
        return ['leftShoulder', 'rightShoulder', 'leftHip', 'rightHip'];
    }
  }, [exercise.name]);

  const validatePose = useCallback((pose: posenet.Pose): boolean => {
    const keypoints = pose.keypoints;
    const findKeypoint = (name: string) => keypoints.find(kp => kp.part === name);

    // Common keypoints
    const leftShoulder = findKeypoint('leftShoulder');
    const rightShoulder = findKeypoint('rightShoulder');
    const leftElbow = findKeypoint('leftElbow');
    const rightElbow = findKeypoint('rightElbow');
    const leftHip = findKeypoint('leftHip');
    const rightHip = findKeypoint('rightHip');
    const leftKnee = findKeypoint('leftKnee');
    const rightKnee = findKeypoint('rightKnee');
    const leftAnkle = findKeypoint('leftAnkle');
    const rightAnkle = findKeypoint('rightAnkle');
    const leftWrist = findKeypoint('leftWrist');
    const rightWrist = findKeypoint('rightWrist');

    // Check if required keypoints are detected with high confidence
    const requiredParts = getRequiredParts();
    const partToKeypoint: Record<string, posenet.Keypoint | undefined> = {
      leftShoulder,
      rightShoulder,
      leftElbow,
      rightElbow,
      leftHip,
      rightHip,
      leftKnee,
      rightKnee,
      leftAnkle,
      rightAnkle,
      leftWrist,
      rightWrist,
    };
    for (const part of requiredParts) {
      const kp = partToKeypoint[part];
      if (!kp || kp.score < 0.5) return false;
    }

    // At this point, we know all keypoints exist and have high confidence
    const points = {
      leftShoulder: leftShoulder?.position,
      rightShoulder: rightShoulder?.position,
      leftElbow: leftElbow?.position,
      rightElbow: rightElbow?.position,
      leftHip: leftHip?.position,
      rightHip: rightHip?.position,
      leftKnee: leftKnee?.position,
      rightKnee: rightKnee?.position,
      leftAnkle: leftAnkle?.position,
      rightAnkle: rightAnkle?.position,
      leftWrist: leftWrist?.position,
      rightWrist: rightWrist?.position,
    };

    switch (exercise.name) {
      case 'Omuz Stretch': {
        // Python logic (adapted): shoulder angle + elbow angle ranges
        // Shoulder angle at right shoulder: leftShoulder -> rightShoulder -> rightElbow
        // Elbow angle at right elbow: rightShoulder -> rightElbow -> rightWrist
        const rightShoulderAngle = calculateAngle(
          points.leftShoulder!,
          points.rightShoulder!,
          points.rightElbow!
        );
        const rightElbowAngle = calculateAngle(
          points.rightShoulder!,
          points.rightElbow!,
          points.rightWrist!
        );

        const leftShoulderAngle = calculateAngle(
          points.rightShoulder!,
          points.leftShoulder!,
          points.leftElbow!
        );
        const leftElbowAngle = calculateAngle(
          points.leftShoulder!,
          points.leftElbow!,
          points.leftWrist!
        );

        const rightOk = rightShoulderAngle >= 45 && rightShoulderAngle <= 90 && rightElbowAngle >= 120 && rightElbowAngle <= 150;
        const leftOk = leftShoulderAngle >= 45 && leftShoulderAngle <= 90 && leftElbowAngle >= 120 && leftElbowAngle <= 150;

        // Accept either side meeting the criteria
        return rightOk || leftOk;
      }

      case 'Hamstring Stretch': {
        const leftLegAngle = calculateAngle(
          points.leftHip!,
          points.leftKnee!,
          points.leftAnkle!
        );
        const rightLegAngle = calculateAngle(
          points.rightHip!,
          points.rightKnee!,
          points.rightAnkle!
        );
        return leftLegAngle > 160 || rightLegAngle > 160;
      }

      case 'Quadriceps Stretch': {
        const leftLegAngle = calculateAngle(
          points.leftHip!,
          points.leftKnee!,
          points.leftAnkle!
        );
        const rightLegAngle = calculateAngle(
          points.rightHip!,
          points.rightKnee!,
          points.rightAnkle!
        );
        return leftLegAngle < 60 || rightLegAngle < 60;
      }

      case 'Triceps Stretch': {
        const leftElbowPos = points.leftElbow!;
        const leftShoulderPos = points.leftShoulder!;
        const rightElbowPos = points.rightElbow!;
        const rightShoulderPos = points.rightShoulder!;

        const leftArmAngle = calculateAngle(
          leftShoulderPos,
          leftElbowPos,
          { x: leftElbowPos.x, y: leftElbowPos.y - 100 }
        );
        const rightArmAngle = calculateAngle(
          rightShoulderPos,
          rightElbowPos,
          { x: rightElbowPos.x, y: rightElbowPos.y - 100 }
        );
        return leftArmAngle < 45 || rightArmAngle < 45;
      }

      case 'Butterfly Stretch': {
        const leftKneePos = points.leftKnee!;
        const rightKneePos = points.rightKnee!;
        const leftAnklePos = points.leftAnkle!;
        const rightAnklePos = points.rightAnkle!;

        const kneeWidth = Math.abs(leftKneePos.x - rightKneePos.x);
        const ankleWidth = Math.abs(leftAnklePos.x - rightAnklePos.x);
        return kneeWidth > 1.5 * ankleWidth;
      }

      case 'Çapraz Germe': {
        const leftElbowPos = points.leftElbow!;
        const rightElbowPos = points.rightElbow!;
        const leftShoulderPos = points.leftShoulder!;
        const rightShoulderPos = points.rightShoulder!;

        const leftArmToRightShoulder = Math.abs(
          leftElbowPos.x - rightShoulderPos.x
        );
        const rightArmToLeftShoulder = Math.abs(
          rightElbowPos.x - leftShoulderPos.x
        );
        return leftArmToRightShoulder < 50 || rightArmToLeftShoulder < 50;
      }

      case 'Yan Germe': {
        // Python logic (adapted): spine tilt angle between mid-shoulder and mid-hip vs vertical,
        // and direction check (right lean).
        const midShoulder = getMidpoint(points.leftShoulder!, points.rightShoulder!);
        const midHip = getMidpoint(points.leftHip!, points.rightHip!);

        const verticalPoint: Position = { x: midHip.x, y: 0 };
        const spineAngle = calculateAngle(midShoulder, midHip, verticalPoint);
        const actualTilt = Math.abs(spineAngle);

        const minOffsetPx = 15; // matches Python's +15px threshold at 640x480
        const isCorrectAngle = actualTilt >= 13 && actualTilt <= 37;
        const isRightLean = midShoulder.x > midHip.x + minOffsetPx;

        return isCorrectAngle && isRightLean;
      }

      default:
        return false;
    }
  }, [exercise.name, getRequiredParts]);

  const getFeedback = useCallback((pose: posenet.Pose): string => {
    const keypoints = pose.keypoints;
    const findKeypoint = (name: string) => keypoints.find(kp => kp.part === name);

    // Common keypoints
    const leftShoulder = findKeypoint('leftShoulder');
    const rightShoulder = findKeypoint('rightShoulder');
    const leftElbow = findKeypoint('leftElbow');
    const rightElbow = findKeypoint('rightElbow');
    const leftHip = findKeypoint('leftHip');
    const rightHip = findKeypoint('rightHip');
    const leftKnee = findKeypoint('leftKnee');
    const rightKnee = findKeypoint('rightKnee');
    const leftAnkle = findKeypoint('leftAnkle');
    const rightAnkle = findKeypoint('rightAnkle');
    const leftWrist = findKeypoint('leftWrist');
    const rightWrist = findKeypoint('rightWrist');

    // Check visibility
    const missingPoints = [];
    const requiredParts = getRequiredParts();
    const partToLabel: Record<string, string> = {
      leftShoulder: 'sol omuz',
      rightShoulder: 'sağ omuz',
      leftElbow: 'sol dirsek',
      rightElbow: 'sağ dirsek',
      leftHip: 'sol kalça',
      rightHip: 'sağ kalça',
      leftKnee: 'sol diz',
      rightKnee: 'sağ diz',
      leftAnkle: 'sol ayak bileği',
      rightAnkle: 'sağ ayak bileği',
      leftWrist: 'sol bilek',
      rightWrist: 'sağ bilek',
    };
    const partToKeypoint: Record<string, posenet.Keypoint | undefined> = {
      leftShoulder,
      rightShoulder,
      leftElbow,
      rightElbow,
      leftHip,
      rightHip,
      leftKnee,
      rightKnee,
      leftAnkle,
      rightAnkle,
      leftWrist,
      rightWrist,
    };
    for (const part of requiredParts) {
      const kp = partToKeypoint[part];
      if (!kp?.score || kp.score < 0.5) missingPoints.push(partToLabel[part] ?? part);
    }

    if (missingPoints.length > 0) {
      return `Lütfen ${missingPoints.join(', ')} bölgelerinin kameraya görünür olduğundan emin olun.`;
    }

    // All points are visible, give exercise-specific feedback
    switch (exercise.name) {
      case 'Omuz Stretch': {
        const rightWrist = findKeypoint('rightWrist');
        const leftWrist = findKeypoint('leftWrist');
        if (!rightWrist?.score || rightWrist.score < 0.5 || !leftWrist?.score || leftWrist.score < 0.5) {
          return 'Lütfen bileklerinizin kameraya görünür olduğundan emin olun.';
        }

        const rightShoulderAngle = calculateAngle(
          leftShoulder!.position,
          rightShoulder!.position,
          rightElbow!.position
        );
        const rightElbowAngle = calculateAngle(
          rightShoulder!.position,
          rightElbow!.position,
          rightWrist.position
        );

        const leftShoulderAngle = calculateAngle(
          rightShoulder!.position,
          leftShoulder!.position,
          leftElbow!.position
        );
        const leftElbowAngle = calculateAngle(
          leftShoulder!.position,
          leftElbow!.position,
          leftWrist.position
        );

        const rightOk = rightShoulderAngle >= 45 && rightShoulderAngle <= 90 && rightElbowAngle >= 120 && rightElbowAngle <= 150;
        const leftOk = leftShoulderAngle >= 45 && leftShoulderAngle <= 90 && leftElbowAngle >= 120 && leftElbowAngle <= 150;

        if (rightOk || leftOk) {
          return 'Doğru pozisyon! Koruyun.';
        }

        // Prefer giving guidance for the more-visible side
        const rightVisibility = (rightShoulder?.score ?? 0) + (rightElbow?.score ?? 0) + (rightWrist?.score ?? 0);
        const leftVisibility = (leftShoulder?.score ?? 0) + (leftElbow?.score ?? 0) + (leftWrist?.score ?? 0);
        const useRight = rightVisibility >= leftVisibility;

        const shoulderAngle = useRight ? rightShoulderAngle : leftShoulderAngle;
        const elbowAngle = useRight ? rightElbowAngle : leftElbowAngle;

        const parts: string[] = [];
        if (shoulderAngle < 45) parts.push('omzunuzu biraz daha açın');
        if (shoulderAngle > 90) parts.push('omzunuzu biraz daha kapatın');
        if (elbowAngle < 120) parts.push('dirseğinizi biraz daha açın');
        if (elbowAngle > 150) parts.push('dirseğinizi biraz daha bükün');

        return parts.length > 0 ? `Düzeltme: ${parts.join(', ')}.` : 'Pozisyonu ayarlayın.';
      }

      case 'Hamstring Stretch': {
        const leftLegAngle = calculateAngle(
          leftHip!.position,
          leftKnee!.position,
          leftAnkle!.position
        );
        const rightLegAngle = calculateAngle(
          rightHip!.position,
          rightKnee!.position,
          rightAnkle!.position
        );
        
        if (leftLegAngle < 160 && rightLegAngle < 160) {
          return 'Bacağınızı daha düz tutun';
        }
        return 'İyi! Pozisyonu koruyun';
      }

      case 'Quadriceps Stretch': {
        const leftLegAngle = calculateAngle(
          leftHip!.position,
          leftKnee!.position,
          leftAnkle!.position
        );
        const rightLegAngle = calculateAngle(
          rightHip!.position,
          rightKnee!.position,
          rightAnkle!.position
        );
        
        if (leftLegAngle > 60 && rightLegAngle > 60) {
          return 'Bacağınızı daha fazla bükün';
        }
        return 'İyi! Pozisyonu koruyun';
      }

      case 'Triceps Stretch': {
        const leftArmAngle = calculateAngle(
          leftShoulder!.position,
          leftElbow!.position,
          { x: leftElbow!.position.x, y: leftElbow!.position.y - 100 }
        );
        const rightArmAngle = calculateAngle(
          rightShoulder!.position,
          rightElbow!.position,
          { x: rightElbow!.position.x, y: rightElbow!.position.y - 100 }
        );
        
        if (leftArmAngle > 45 && rightArmAngle > 45) {
          return 'Kolunuzu başınızın arkasına doğru daha fazla bükün';
        }
        return 'İyi! Pozisyonu koruyun';
      }

      case 'Butterfly Stretch': {
        const kneeWidth = Math.abs(leftKnee!.position.x - rightKnee!.position.x);
        const ankleWidth = Math.abs(leftAnkle!.position.x - rightAnkle!.position.x);
        
        if (kneeWidth <= 1.5 * ankleWidth) {
          return 'Dizlerinizi daha fazla açın';
        }
        return 'İyi! Pozisyonu koruyun';
      }

      case 'Çapraz Germe': {
        const leftArmToRightShoulder = Math.abs(
          leftElbow!.position.x - rightShoulder!.position.x
        );
        const rightArmToLeftShoulder = Math.abs(
          rightElbow!.position.x - leftShoulder!.position.x
        );
        
        if (leftArmToRightShoulder >= 50 && rightArmToLeftShoulder >= 50) {
          return 'Kolunuzu karşı tarafa doğru daha fazla uzatın';
        }
        return 'İyi! Pozisyonu koruyun';
      }

      case 'Yan Germe': {
        const midShoulder = getMidpoint(leftShoulder!.position, rightShoulder!.position);
        const midHip = getMidpoint(leftHip!.position, rightHip!.position);
        const verticalPoint: Position = { x: midHip.x, y: 0 };

        const spineAngle = calculateAngle(midShoulder, midHip, verticalPoint);
        const actualTilt = Math.abs(spineAngle);

        const minOffsetPx = 15;
        const isCorrectAngle = actualTilt >= 13 && actualTilt <= 37;
        const isRightLean = midShoulder.x > midHip.x + minOffsetPx;

        if (isCorrectAngle && isRightLean) {
          return `Doğru Pozisyon! (${Math.round(actualTilt)}°)`;
        }
        if (!isRightLean && actualTilt > 10) {
          return `Yanlış yön: Sağa eğilin. (${Math.round(actualTilt)}°)`;
        }
        return `Hizalanmayı düzeltin. (${Math.round(actualTilt)}°)`;
      }

      default:
        return 'Pozisyonu kontrol edin';
    }
  }, [exercise.name, getRequiredParts]);

  const detectPose = useCallback(async () => {
    if (!net || !webcamRef.current || !canvasRef.current) {
      requestRef.current = requestAnimationFrame(detectPose);
      return;
    }

    const video = webcamRef.current.video;
    if (!video || video.readyState < 2) {
      requestRef.current = requestAnimationFrame(detectPose);
      return;
    }

    const pose = await net.estimateSinglePose(video);

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Check if required keypoints are detected
    const requiredParts = getRequiredParts();
    const partToKeypoint: Record<string, posenet.Keypoint | undefined> = {};
    for (const kp of pose.keypoints) {
      partToKeypoint[kp.part] = kp;
    }
    const hasAllRequired = requiredParts.every(part => {
      const kp = partToKeypoint[part];
      return kp && kp.score > 0.5;
    });
    setHasRequiredPoints(hasAllRequired);

    // Clear canvas and draw video frame
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Check pose correctness for drawing
    const poseCorrect = validatePose(pose);
    setIsCorrectPose(poseCorrect);

    // Draw pose with dynamic colors
    drawKeypoints(pose.keypoints, ctx, poseCorrect, hasAllRequired);
    const adjacentKeyPoints = posenet.getAdjacentKeyPoints(pose.keypoints, 0.5) as [posenet.Keypoint, posenet.Keypoint][];
    drawSkeleton(adjacentKeyPoints, ctx, poseCorrect, hasAllRequired);

    if (isAnalyzing) {
      const feedbackText = getFeedback(pose);
      setFeedback(feedbackText);

      // Set feedback status based on pose state
      if (!hasAllRequired) {
        setFeedbackStatus('error');
      } else if (poseCorrect) {
        setFeedbackStatus('success');
        // Update step progress
        setCurrentStep(prev => Math.min(prev + 1, 2));
      } else {
        setFeedbackStatus('warning');
      }

      if (poseCorrect) {
        setCorrectPoseCount(prev => {
          if (prev + 1 >= 30) { // Hold correct pose for ~1 second (30 frames)
            setShowCelebration(true);
            setTimeout(() => {
              setShowCelebration(false);
              onValidated();
            }, 2000);
            setIsAnalyzing(false);
            return 0;
          }
          return prev + 1;
        });
      } else {
        setCorrectPoseCount(0);
      }
    }

    requestRef.current = requestAnimationFrame(detectPose);
  }, [net, isAnalyzing, onValidated, validatePose, getFeedback, getRequiredParts]);

  useEffect(() => {
    if (net && hasPermission !== false) {
      detectPose();
    }
    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [net, hasPermission, detectPose]);

  useEffect(() => {
    if (net && hasPermission) setIsAnalyzing(true);
  }, [net, hasPermission]);

  // Feedback card styles based on status
  const getFeedbackStyles = () => {
    switch (feedbackStatus) {
      case 'success':
        return {
          bg: 'bg-success-50 border-success-200',
          icon: <CheckCircle className="w-5 h-5 text-success-500" />,
          text: 'text-success-700',
        };
      case 'warning':
        return {
          bg: 'bg-warning-50 border-warning-200',
          icon: <AlertTriangle className="w-5 h-5 text-warning-500" />,
          text: 'text-warning-700',
        };
      case 'error':
        return {
          bg: 'bg-error-50 border-error-200',
          icon: <XCircle className="w-5 h-5 text-error-500" />,
          text: 'text-error-700',
        };
      default:
        return {
          bg: 'bg-primary-50 border-primary-200',
          icon: <Info className="w-5 h-5 text-primary-500" />,
          text: 'text-primary-700',
        };
    }
  };

  const feedbackStyles = getFeedbackStyles();

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Camera Container - Takes all available space */}
      <div ref={containerRef} className="flex-1 flex flex-col min-h-0 relative">
        {/* Loading State */}
        {modelLoading && (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center p-4">
              <div className="w-14 h-14 mx-auto mb-3 rounded-xl bg-white/90 flex items-center justify-center shadow-card">
                <Loader2 className="w-7 h-7 text-primary-500 animate-spin" />
              </div>
              <h3 className="text-base font-semibold text-primary-900 mb-1">AI Modeli Yükleniyor</h3>
              <p className="text-xs text-primary-600">Lütfen bekleyin...</p>
            </div>
          </div>
        )}

        {/* Permission Denied State */}
        {!modelLoading && hasPermission === false && (
          <div className="flex-1 flex items-center justify-center p-4">
            <div className="text-center max-w-xs">
              <div className="w-14 h-14 mx-auto mb-3 rounded-xl bg-error-100 flex items-center justify-center">
                <CameraOff className="w-7 h-7 text-error-500" />
              </div>
              <h3 className="text-base font-semibold text-error-700 mb-1">Kamera İzni Gerekli</h3>
              <p className="text-xs text-error-600 mb-3">
                Lütfen tarayıcı ayarlarından kamera iznini etkinleştirin.
              </p>
              <button
                onClick={() => window.location.reload()}
                className="btn-primary text-sm py-2 px-4"
              >
                <Camera className="w-4 h-4" />
                <span>Tekrar Dene</span>
              </button>
            </div>
          </div>
        )}

        {/* Permission Pending State */}
        {!modelLoading && hasPermission === null && (
          <div className="flex-1 flex items-center justify-center p-4">
            <div className="text-center">
              <div className="w-14 h-14 mx-auto mb-3 rounded-xl bg-warning-100 flex items-center justify-center animate-pulse">
                <Camera className="w-7 h-7 text-warning-500" />
              </div>
              <h3 className="text-base font-semibold text-warning-700 mb-1">Kamera İzni Bekleniyor</h3>
              <p className="text-xs text-warning-600">Lütfen kamera iznini onaylayın...</p>
            </div>
          </div>
        )}

        {/* Camera View */}
        {!modelLoading && (
          <div className="flex-1 flex flex-col min-h-0">
            <div
              className="relative flex-1 rounded-xl overflow-hidden bg-primary-900"
              style={{ minHeight: 0 }}
            >
              <Webcam
                ref={webcamRef}
                audio={false}
                width={dimensions.width}
                height={dimensions.height}
                videoConstraints={videoConstraints}
                className="absolute inset-0 z-10 w-full h-full object-cover"
                mirrored={true}
                muted={true}
                playsInline={true}
                onUserMedia={() => {
                  streamRef.current = webcamRef.current?.stream ?? null;
                  setHasPermission(true);
                  setFeedback('Egzersiz pozisyonunu alın');
                  setFeedbackStatus('info');
                }}
                onUserMediaError={(err) => {
                  console.error('Webcam error:', err);
                  streamRef.current = null;
                  setHasPermission(false);
                  setFeedback('Kamera erişiminde hata oluştu');
                  setFeedbackStatus('error');
                }}
              />
              <canvas
                ref={canvasRef}
                width={dimensions.width}
                height={dimensions.height}
                className="absolute inset-0 z-20 w-full h-full"
              />

              {/* Success Celebration Overlay */}
              <SuccessCelebration show={showCelebration} />

              {/* Progress Ring Overlay - Larger and centered when close */}
              {correctPoseCount > 0 && !showCelebration && (
                <div className="absolute top-3 right-3 z-30 animate-scale-in">
                  <CircularProgress
                    progress={Math.floor(correctPoseCount / 30 * 100)}
                    size={60}
                    strokeWidth={4}
                  />
                </div>
              )}

              {/* Corner Status Badge */}
              {hasPermission && !showCelebration && (
                <div className="absolute top-3 left-3 z-30">
                  <div className={`px-2.5 py-1 rounded-full text-xs font-medium flex items-center gap-1 shadow-lg ${
                    isCorrectPose
                      ? 'bg-success-500 text-white'
                      : hasRequiredPoints
                        ? 'bg-warning-500 text-white'
                        : 'bg-error-500 text-white'
                  }`}>
                    {isCorrectPose ? (
                      <>
                        <CheckCircle className="w-3 h-3" />
                        <span>Doğru</span>
                      </>
                    ) : hasRequiredPoints ? (
                      <>
                        <AlertTriangle className="w-3 h-3" />
                        <span>Ayarlayın</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3 h-3" />
                        <span>Görünür Olun</span>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Bottom Feedback Overlay - Inside camera */}
              {hasPermission && feedback && !showCelebration && (
                <div className="absolute bottom-0 left-0 right-0 z-30 p-3">
                  <div className={`p-3 rounded-xl border backdrop-blur-sm flex items-center gap-2 ${feedbackStyles.bg} bg-opacity-95`}>
                    <span className="flex-shrink-0">{feedbackStyles.icon}</span>
                    <p className={`text-sm font-medium ${feedbackStyles.text}`}>{feedback}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Compact Exercise Guide - Below camera */}
      {hasPermission && !showCelebration && (
        <div className="flex-shrink-0 mt-3">
          <PoseGuide exercise={exercise} currentStep={currentStep} isCorrect={isCorrectPose && correctPoseCount > 10} />
        </div>
      )}
    </div>
  );
} 
