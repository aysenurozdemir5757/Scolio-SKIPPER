import { useRef, useEffect, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import * as posenet from '@tensorflow-models/posenet';
import * as tf from '@tensorflow/tfjs';
import '@tensorflow/tfjs-backend-webgl';
import '@tensorflow/tfjs-backend-cpu';
import { Exercise } from '../types';
import { PoseGuide } from './PoseGuide';

interface Position {
  x: number;
  y: number;
}

interface PoseCameraProps {
  exercise: Exercise;
  onValidated: () => void;
}

function drawKeypoints(keypoints: posenet.Keypoint[], ctx: CanvasRenderingContext2D) {
  keypoints.forEach(keypoint => {
    if (keypoint.score > 0.5) {
      const { x, y } = keypoint.position;
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, 2 * Math.PI);
      ctx.fillStyle = 'aqua';
      ctx.fill();
    }
  });
}

function drawSkeleton(adjacentKeyPoints: [posenet.Keypoint, posenet.Keypoint][], ctx: CanvasRenderingContext2D) {
  adjacentKeyPoints.forEach(([start, end]) => {
    if (start.score > 0.5 && end.score > 0.5) {
      ctx.beginPath();
      ctx.moveTo(start.position.x, start.position.y);
      ctx.lineTo(end.position.x, end.position.y);
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'aqua';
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

export function PoseCamera({ exercise, onValidated }: PoseCameraProps) {
  const webcamRef = useRef<Webcam>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [net, setNet] = useState<posenet.PoseNet | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [correctPoseCount, setCorrectPoseCount] = useState(0);
  const [feedback, setFeedback] = useState<string>('');
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const requestRef = useRef<number>();

  const videoConstraints = {
    width: 640,
    height: 480,
    facingMode: 'user',
  };

  const loadPoseNet = useCallback(async () => {
    try {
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
        inputResolution: { width: 640, height: 480 },
        multiplier: 0.75,
      });
      setNet(loadedNet);
    } catch (error) {
      console.error('PoseNet loading error:', error);
      setFeedback('Model yüklenirken bir hata oluştu');
    }
  }, []);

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

    // Clear canvas and draw video frame
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Draw pose
    drawKeypoints(pose.keypoints, ctx);
    const adjacentKeyPoints = posenet.getAdjacentKeyPoints(pose.keypoints, 0.5) as [posenet.Keypoint, posenet.Keypoint][];
    drawSkeleton(adjacentKeyPoints, ctx);

    if (isAnalyzing) {
      const isCorrectPose = validatePose(pose);
      setFeedback(getFeedback(pose));
      
      if (isCorrectPose) {
        setCorrectPoseCount(prev => {
          if (prev + 1 >= 30) { // Hold correct pose for ~1 second (30 frames)
            onValidated();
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
  }, [net, isAnalyzing, onValidated, validatePose, getFeedback]);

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

  return (
    <div>
      <PoseGuide exercise={exercise} />
      
      <div className="relative">
        {hasPermission === false && (
          <div className="bg-red-50 p-4 rounded-lg mb-4">
            <p className="text-red-600">
              Kamera izni gerekli. Lütfen tarayıcı ayarlarından kamera iznini etkinleştirin.
            </p>
          </div>
        )}

        {hasPermission === null && (
          <div className="bg-yellow-50 p-4 rounded-lg mb-4">
            <p className="text-yellow-600">
              Kamera izni bekleniyor...
            </p>
          </div>
        )}

        <div className="relative w-[640px] h-[480px]">
          <Webcam
            ref={webcamRef}
            audio={false}
            width={640}
            height={480}
            videoConstraints={videoConstraints}
            className="absolute top-0 left-0 z-10"
            mirrored={true}
            muted={true}
            playsInline={true}
            onUserMedia={() => {
              streamRef.current = webcamRef.current?.stream ?? null;
              setHasPermission(true);
            }}
            onUserMediaError={(err) => {
              console.error('Webcam error:', err);
              streamRef.current = null;
              setHasPermission(false);
              setFeedback('Kamera erişiminde hata oluştu');
            }}
          />
          <canvas
            ref={canvasRef}
            width={640}
            height={480}
            className="absolute top-0 left-0 z-20"
          />
        </div>

        <div className="mt-4 space-y-2">
          <div className="flex justify-between items-center">
            <div>
              <div className="text-blue-600">
                {correctPoseCount > 0 ? (
                  <div className="flex items-center">
                    <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-green-500 transition-all duration-300"
                        style={{ width: `${Math.floor(correctPoseCount / 30 * 100)}%` }}
                      />
                    </div>
                    <span className="ml-2">
                      {Math.floor(correctPoseCount / 30 * 100)}%
                    </span>
                  </div>
                ) : (
                  <span>{feedback}</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 
