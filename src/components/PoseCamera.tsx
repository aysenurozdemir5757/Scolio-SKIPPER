import { useRef, useEffect, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import * as posenet from '@tensorflow-models/posenet';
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

export function PoseCamera({ exercise, onValidated }: PoseCameraProps) {
  const webcamRef = useRef<Webcam>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [net, setNet] = useState<posenet.PoseNet | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [correctPoseCount, setCorrectPoseCount] = useState(0);
  const [feedback, setFeedback] = useState<string>('');
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const requestRef = useRef<number>();

  const videoConstraints = {
    width: 640,
    height: 480,
    facingMode: "user",
  };

  useEffect(() => {
    // Check for camera permission
    navigator.mediaDevices.getUserMedia({ video: true })
      .then(() => {
        setHasPermission(true);
        loadPoseNet();
      })
      .catch((err) => {
        console.error('Camera permission error:', err);
        setHasPermission(false);
        setFeedback('Lütfen kamera izni verin');
      });

    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, []);

  const loadPoseNet = async () => {
    try {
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
  };

  const drawKeypoints = (keypoints: posenet.Keypoint[], ctx: CanvasRenderingContext2D) => {
    keypoints.forEach(keypoint => {
      if (keypoint.score > 0.5) {
        const { x, y } = keypoint.position;
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, 2 * Math.PI);
        ctx.fillStyle = 'aqua';
        ctx.fill();
      }
    });
  };

  const drawSkeleton = (_keypoints: posenet.Keypoint[], adjacentKeyPoints: [posenet.Keypoint, posenet.Keypoint][], ctx: CanvasRenderingContext2D) => {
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
  };

  const calculateAngle = (p1: Position, p2: Position, p3: Position): number => {
    const radians = Math.atan2(p3.y - p2.y, p3.x - p2.x) -
                   Math.atan2(p1.y - p2.y, p1.x - p2.x);
    let angle = Math.abs(radians * 180.0 / Math.PI);
    if (angle > 180.0) {
      angle = 360 - angle;
    }
    return angle;
  };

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

    // Check if required keypoints are detected with high confidence
    const requiredKeypoints = [leftShoulder, rightShoulder, leftElbow, rightElbow, 
                             leftHip, rightHip, leftKnee, rightKnee, leftAnkle, rightAnkle];
    if (requiredKeypoints.some(kp => !kp || kp.score < 0.5)) {
      return false;
    }

    // At this point, we know all keypoints exist and have high confidence
    const points = {
      leftShoulder: leftShoulder!.position,
      rightShoulder: rightShoulder!.position,
      leftElbow: leftElbow!.position,
      rightElbow: rightElbow!.position,
      leftHip: leftHip!.position,
      rightHip: rightHip!.position,
      leftKnee: leftKnee!.position,
      rightKnee: rightKnee!.position,
      leftAnkle: leftAnkle!.position,
      rightAnkle: rightAnkle!.position,
    };

    switch (exercise.name) {
      case 'Omuz Stretch': {
        const leftArmAngle = calculateAngle(
          points.leftElbow,
          points.leftShoulder,
          { x: points.leftShoulder.x + 100, y: points.leftShoulder.y }
        );
        const rightArmAngle = calculateAngle(
          points.rightElbow,
          points.rightShoulder,
          { x: points.rightShoulder.x + 100, y: points.rightShoulder.y }
        );
        return Math.abs(90 - leftArmAngle) < 15 && Math.abs(90 - rightArmAngle) < 15;
      }

      case 'Hamstring Stretch': {
        const leftLegAngle = calculateAngle(
          points.leftHip,
          points.leftKnee,
          points.leftAnkle
        );
        const rightLegAngle = calculateAngle(
          points.rightHip,
          points.rightKnee,
          points.rightAnkle
        );
        return leftLegAngle > 160 || rightLegAngle > 160;
      }

      case 'Quadriceps Stretch': {
        const leftLegAngle = calculateAngle(
          points.leftHip,
          points.leftKnee,
          points.leftAnkle
        );
        const rightLegAngle = calculateAngle(
          points.rightHip,
          points.rightKnee,
          points.rightAnkle
        );
        return leftLegAngle < 60 || rightLegAngle < 60;
      }

      case 'Triceps Stretch': {
        const leftArmAngle = calculateAngle(
          points.leftShoulder,
          points.leftElbow,
          { x: points.leftElbow.x, y: points.leftElbow.y - 100 }
        );
        const rightArmAngle = calculateAngle(
          points.rightShoulder,
          points.rightElbow,
          { x: points.rightElbow.x, y: points.rightElbow.y - 100 }
        );
        return leftArmAngle < 45 || rightArmAngle < 45;
      }

      case 'Butterfly Stretch': {
        const kneeWidth = Math.abs(points.leftKnee.x - points.rightKnee.x);
        const ankleWidth = Math.abs(points.leftAnkle.x - points.rightAnkle.x);
        return kneeWidth > 1.5 * ankleWidth;
      }

      case 'Çapraz Germe': {
        const leftArmToRightShoulder = Math.abs(
          points.leftElbow.x - points.rightShoulder.x
        );
        const rightArmToLeftShoulder = Math.abs(
          points.rightElbow.x - points.leftShoulder.x
        );
        return leftArmToRightShoulder < 50 || rightArmToLeftShoulder < 50;
      }

      case 'Yan Germe': {
        const leftLean = Math.abs(
          points.leftShoulder.x - points.leftHip.x
        );
        const rightLean = Math.abs(
          points.rightShoulder.x - points.rightHip.x
        );
        return leftLean > 100 || rightLean > 100;
      }

      default:
        return false;
    }
  }, [exercise.name]);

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

    // Check visibility
    const missingPoints = [];
    if (!leftShoulder?.score || leftShoulder.score < 0.5) missingPoints.push('sol omuz');
    if (!rightShoulder?.score || rightShoulder.score < 0.5) missingPoints.push('sağ omuz');
    if (!leftElbow?.score || leftElbow.score < 0.5) missingPoints.push('sol dirsek');
    if (!rightElbow?.score || rightElbow.score < 0.5) missingPoints.push('sağ dirsek');
    if (!leftHip?.score || leftHip.score < 0.5) missingPoints.push('sol kalça');
    if (!rightHip?.score || rightHip.score < 0.5) missingPoints.push('sağ kalça');
    if (!leftKnee?.score || leftKnee.score < 0.5) missingPoints.push('sol diz');
    if (!rightKnee?.score || rightKnee.score < 0.5) missingPoints.push('sağ diz');
    if (!leftAnkle?.score || leftAnkle.score < 0.5) missingPoints.push('sol ayak bileği');
    if (!rightAnkle?.score || rightAnkle.score < 0.5) missingPoints.push('sağ ayak bileği');

    if (missingPoints.length > 0) {
      return `Lütfen ${missingPoints.join(', ')} bölgelerinin kameraya görünür olduğundan emin olun.`;
    }

    // All points are visible, give exercise-specific feedback
    switch (exercise.name) {
      case 'Omuz Stretch': {
        const leftArmAngle = calculateAngle(
          leftElbow!.position,
          leftShoulder!.position,
          { x: leftShoulder!.position.x + 100, y: leftShoulder!.position.y }
        );
        const rightArmAngle = calculateAngle(
          rightElbow!.position,
          rightShoulder!.position,
          { x: rightShoulder!.position.x + 100, y: rightShoulder!.position.y }
        );
        
        if (Math.abs(90 - leftArmAngle) > 15) {
          return 'Sol kolunuzu omuz hizasında tutun';
        }
        if (Math.abs(90 - rightArmAngle) > 15) {
          return 'Sağ kolunuzu omuz hizasında tutun';
        }
        return 'Mükemmel! Pozisyonu koruyun';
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
        const leftLean = Math.abs(
          leftShoulder!.position.x - leftHip!.position.x
        );
        const rightLean = Math.abs(
          rightShoulder!.position.x - rightHip!.position.x
        );
        
        if (leftLean <= 100 && rightLean <= 100) {
          return 'Vücudunuzu yana doğru daha fazla eğin';
        }
        return 'İyi! Pozisyonu koruyun';
      }

      default:
        return 'Pozisyonu kontrol edin';
    }
  }, [exercise.name]);

  const detectPose = useCallback(async () => {
    if (!net || !webcamRef.current || !canvasRef.current) return;

    const video = webcamRef.current.video;
    if (!video || video.readyState !== 4) return;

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
    drawSkeleton(pose.keypoints, adjacentKeyPoints, ctx);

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
    if (net) {
      detectPose();
    }
    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [net, detectPose]);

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
            onUserMediaError={(err) => {
              console.error('Webcam error:', err);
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