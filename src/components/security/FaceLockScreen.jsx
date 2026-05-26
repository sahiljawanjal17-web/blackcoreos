import { AnimatePresence, motion } from "framer-motion";
import { useState, useEffect } from "react";
import { HiOutlineFaceSmile } from "react-icons/hi2";

export default function FaceLockScreen({ onSkip, onSuccess, onCancel, mode = "scan" }) {
  const [scanProgress, setScanProgress] = useState(0);
  const [scanStatus, setScanStatus] = useState("initializing"); // initializing, scanning, detected, aligned, verified, failed
  const [faceDetected, setFaceDetected] = useState(false);
  const [faceAligned, setFaceAligned] = useState(false);
  const [particles] = useState(() =>
    Array.from({ length: 15 }, (_, i) => ({
      id: i,
      left: `${((i * 13) % 100) + 1}%`,
      top: `${((i * 19) % 100) + 1}%`,
      duration: 4 + ((i % 3) + 1),
      delay: (i % 3) * 1,
    }))
  );

  useEffect(() => {
    // Simulate face scanning process
    const scanSequence = async () => {
      setScanStatus("initializing");
      await new Promise(r => setTimeout(r, 800));
      
      setScanStatus("scanning");
      setScanProgress(0);
      
      // Simulate scan progress
      for (let i = 0; i <= 100; i += 2) {
        setScanProgress(i);
        await new Promise(r => setTimeout(r, 30));
        
        // Face detection simulation
        if (i === 30) {
          setFaceDetected(true);
          setScanStatus("detected");
        }
        
        // Face alignment simulation
        if (i === 60) {
          setFaceAligned(true);
          setScanStatus("aligned");
        }
      }
      
      // Final verification
      setScanStatus("verified");
      await new Promise(r => setTimeout(r, 500));
      onSuccess();
    };

    scanSequence();
  }, [onSuccess]);

  const handleRetry = () => {
    setScanProgress(0);
    setScanStatus("scanning");
    setFaceDetected(false);
    setFaceAligned(false);
  };

  const handleSkip = () => {
    onSkip();
  };

  const getStatusColor = () => {
    switch (scanStatus) {
      case "initializing": return "#00d4ff";
      case "scanning": return "#00d4ff";
      case "detected": return "#39ff14";
      case "aligned": return "#39ff14";
      case "verified": return "#00ff88";
      case "failed": return "#ff3b5c";
      default: return "#00d4ff";
    }
  };

  const statusColor = getStatusColor();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black"
      style={{
        background: "radial-gradient(ellipse at center, #0a0f1e 0%, #000000 100%)"
      }}
    >
      {/* Enhanced scan line effect */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        animate={{
          backgroundPosition: ["0% 0%", "0% 100%", "0% 0%"]
        }}
        transition={{
          duration: 5,
          repeat: Infinity,
          ease: "linear"
        }}
        style={{
          background: "linear-gradient(180deg, transparent 0%, rgba(0,212,255,0.06) 50%, transparent 100%)",
          backgroundSize: "100% 200%"
        }}
      />

      {/* Biometric HUD grid overlay */}
      <motion.div
        className="absolute inset-0 pointer-events-none opacity-15"
        animate={{
          opacity: [0.1, 0.2, 0.1]
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        style={{
          backgroundImage: `
            linear-gradient(rgba(0,212,255,0.15) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,212,255,0.15) 1px, transparent 1px)
          `,
          backgroundSize: "60px 60px"
        }}
      />

      {/* Particle effects */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {particles.map((particle) => (
          <motion.div
            key={particle.id}
            className="absolute w-1 h-1 rounded-full"
            style={{
              background: statusColor,
              left: particle.left,
              top: particle.top
            }}
            animate={{
              opacity: [0, 1, 0],
              scale: [0, 1, 0],
              y: [0, -80, -160]
            }}
            transition={{
              duration: particle.duration,
              repeat: Infinity,
              delay: particle.delay,
              ease: "easeInOut"
            }}
          />
        ))}
      </div>

      <div className="relative w-full max-w-2xl p-8">
        {/* Enhanced futuristic frame */}
        <motion.div
          className="relative rounded-3xl border-2 p-8 backdrop-blur-xl"
          style={{
            borderColor: `${statusColor}60`,
            background: `linear-gradient(135deg, ${statusColor}12 0%, rgba(10,15,30,0.97) 100%)`,
            boxShadow: `0 0 80px ${statusColor}30, inset 0 0 80px ${statusColor}08, 0 0 120px ${statusColor}15`
          }}
          animate={{
            boxShadow: [
              `0 0 80px ${statusColor}30, inset 0 0 80px ${statusColor}08, 0 0 120px ${statusColor}15`,
              `0 0 100px ${statusColor}40, inset 0 0 100px ${statusColor}10, 0 0 150px ${statusColor}20`,
              `0 0 80px ${statusColor}30, inset 0 0 80px ${statusColor}08, 0 0 120px ${statusColor}15`
            ]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          {/* Enhanced corner accents with glow */}
          {[
            { top: 0, left: 0, rotate: 0 },
            { top: 0, right: 0, rotate: 90 },
            { bottom: 0, left: 0, rotate: -90 },
            { bottom: 0, right: 0, rotate: 180 }
          ].map((pos, i) => (
            <motion.div
              key={i}
              className="absolute w-10 h-10"
              style={{
                ...pos,
                borderStyle: "solid",
                borderWidth: "0 0 4px 4px",
                borderColor: statusColor,
                filter: `drop-shadow(0 0 8px ${statusColor})`
              }}
              animate={{
                opacity: [0.7, 1, 0.7]
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut",
                delay: i * 0.2
              }}
            />
          ))}

          {/* Biometric HUD lines */}
          <motion.div
            className="absolute top-4 left-4 right-4 h-px"
            style={{
              background: `linear-gradient(90deg, transparent, ${statusColor}40, transparent)`,
              boxShadow: `0 0 10px ${statusColor}`
            }}
            animate={{
              opacity: [0.3, 0.6, 0.3]
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          <motion.div
            className="absolute bottom-4 left-4 right-4 h-px"
            style={{
              background: `linear-gradient(90deg, transparent, ${statusColor}40, transparent)`,
              boxShadow: `0 0 10px ${statusColor}`
            }}
            animate={{
              opacity: [0.3, 0.6, 0.3]
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1
            }}
          />

          {/* Header */}
          <div className="mb-8 text-center">
            <motion.h1
              className="text-3xl font-bold text-white mb-2"
              style={{
                textShadow: `0 0 30px ${statusColor}`
              }}
              animate={{
                textShadow: [
                  `0 0 30px ${statusColor}`,
                  `0 0 50px ${statusColor}`,
                  `0 0 30px ${statusColor}`
                ]
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              {mode === "scan" ? "FACE LOCK" : mode === "setup" ? "SET UP FACE LOCK" : "VERIFY FACE"}
            </motion.h1>
            <motion.p
              className="text-sm text-gray-400"
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              {mode === "scan" ? "Biometric authentication required" : mode === "setup" ? "Position your face in the frame" : "Verify your identity"}
            </motion.p>
          </div>

          {/* Enhanced face scanner */}
          <div className="relative flex justify-center mb-8">
            <div className="relative w-72 h-72">
              {/* Outer scan ring with enhanced glow */}
              <motion.div
                className="absolute inset-0 rounded-full border-2"
                style={{
                  borderColor: statusColor,
                  boxShadow: `0 0 40px ${statusColor}50, 0 0 80px ${statusColor}30`
                }}
                animate={{
                  rotate: 360,
                  scale: [1, 1.08, 1],
                  boxShadow: [
                    `0 0 40px ${statusColor}50, 0 0 80px ${statusColor}30`,
                    `0 0 60px ${statusColor}70, 0 0 100px ${statusColor}50`,
                    `0 0 40px ${statusColor}50, 0 0 80px ${statusColor}30`
                  ]
                }}
                transition={{
                  rotate: { duration: 8, repeat: Infinity, ease: "linear" },
                  scale: { duration: 2, repeat: Infinity, ease: "easeInOut" },
                  boxShadow: { duration: 2, repeat: Infinity, ease: "easeInOut" }
                }}
              />

              {/* Middle scan ring with enhanced glow */}
              <motion.div
                className="absolute inset-6 rounded-full border"
                style={{
                  borderColor: `${statusColor}90`,
                  boxShadow: `0 0 30px ${statusColor}40, 0 0 60px ${statusColor}25`
                }}
                animate={{
                  rotate: -360,
                  scale: [1, 1.05, 1],
                  boxShadow: [
                    `0 0 30px ${statusColor}40, 0 0 60px ${statusColor}25`,
                    `0 0 45px ${statusColor}60, 0 0 80px ${statusColor}40`,
                    `0 0 30px ${statusColor}40, 0 0 60px ${statusColor}25`
                  ]
                }}
                transition={{
                  rotate: { duration: 6, repeat: Infinity, ease: "linear" },
                  scale: { duration: 2, repeat: Infinity, ease: "easeInOut", delay: 0.5 },
                  boxShadow: { duration: 2, repeat: Infinity, ease: "easeInOut", delay: 0.5 }
                }}
              />

              {/* Inner scan ring with enhanced glow */}
              <motion.div
                className="absolute inset-12 rounded-full border"
                style={{
                  borderColor: `${statusColor}70`,
                  boxShadow: `0 0 20px ${statusColor}30, 0 0 40px ${statusColor}20`
                }}
                animate={{
                  rotate: 360,
                  scale: [1, 1.03, 1],
                  boxShadow: [
                    `0 0 20px ${statusColor}30, 0 0 40px ${statusColor}20`,
                    `0 0 30px ${statusColor}50, 0 0 60px ${statusColor}35`,
                    `0 0 20px ${statusColor}30, 0 0 40px ${statusColor}20`
                  ]
                }}
                transition={{
                  rotate: { duration: 4, repeat: Infinity, ease: "linear" },
                  scale: { duration: 2, repeat: Infinity, ease: "easeInOut", delay: 1 },
                  boxShadow: { duration: 2, repeat: Infinity, ease: "easeInOut", delay: 1 }
                }}
              />

              {/* Face placeholder */}
              <div className="absolute inset-12 flex items-center justify-center">
                <motion.div
                  className="relative"
                  animate={{
                    scale: faceDetected ? [1, 1.1, 1] : 1
                  }}
                  transition={{
                    duration: 0.5,
                    repeat: faceDetected ? Infinity : 0,
                    ease: "easeInOut"
                  }}
                >
                  <HiOutlineFaceSmile
                    size={80}
                    style={{
                      color: faceDetected ? statusColor : "#4a5568"
                    }}
                  />
                  
                  {/* Detection points */}
                  <AnimatePresence>
                    {faceDetected && (
                      <>
                        {[
                          { top: -20, left: -30 },
                          { top: -20, right: -30 },
                          { bottom: -20, left: -30 },
                          { bottom: -20, right: -30 },
                          { top: 0, left: -40 },
                          { top: 0, right: -40 }
                        ].map((pos, i) => (
                          <motion.div
                            key={i}
                            className="absolute w-2 h-2 rounded-full"
                            style={{
                              ...pos,
                              background: statusColor,
                              boxShadow: `0 0 10px ${statusColor}`
                            }}
                            initial={{ opacity: 0, scale: 0 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.1 }}
                          />
                        ))}
                      </>
                    )}
                  </AnimatePresence>
                </motion.div>
              </div>

              {/* Enhanced scan line */}
              <motion.div
                className="absolute inset-0 rounded-full overflow-hidden"
                style={{
                  border: `2px solid ${statusColor}40`
                }}
              >
                <motion.div
                  className="absolute left-0 right-0 h-1"
                  style={{
                    background: `linear-gradient(90deg, transparent, ${statusColor}, transparent)`,
                    boxShadow: `0 0 30px ${statusColor}, 0 0 60px ${statusColor}50`
                  }}
                  animate={{
                    top: ["0%", "100%", "0%"]
                  }}
                  transition={{
                    duration: 2.5,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                />
              </motion.div>

              {/* Enhanced scanner pulse */}
              <motion.div
                className="absolute inset-0 rounded-full"
                style={{
                  border: `2px solid ${statusColor}30`,
                  boxShadow: `0 0 50px ${statusColor}30, 0 0 100px ${statusColor}20`
                }}
                animate={{
                  scale: [1, 1.3, 1],
                  opacity: [0.5, 0, 0.5]
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />

              {/* Status indicator */}
              <div className="absolute -bottom-12 left-0 right-0 text-center">
                <motion.div
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full"
                  style={{
                    background: `${statusColor}15`,
                    border: `1px solid ${statusColor}40`
                  }}
                  animate={{
                    boxShadow: [
                      `0 0 20px ${statusColor}20`,
                      `0 0 30px ${statusColor}30`,
                      `0 0 20px ${statusColor}20`
                    ]
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                >
                  <motion.div
                    className="w-2 h-2 rounded-full"
                    style={{
                      background: statusColor,
                      boxShadow: `0 0 10px ${statusColor}`
                    }}
                    animate={{
                      scale: [1, 1.5, 1],
                      opacity: [0.7, 1, 0.7]
                    }}
                    transition={{
                      duration: 1,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  />
                  <span
                    className="text-xs font-semibold uppercase tracking-wider"
                    style={{ color: statusColor }}
                  >
                    {scanStatus}
                  </span>
                </motion.div>
              </div>
            </div>
          </div>

          {/* Scan progress */}
          <div className="mb-6">
            <div className="flex justify-between text-xs mb-2">
              <span className="text-gray-400">Scan Progress</span>
              <span
                className="font-semibold"
                style={{ color: statusColor }}
              >
                {Math.round(scanProgress)}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-gray-900 overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{
                  background: `linear-gradient(90deg, ${statusColor}, ${statusColor}80)`,
                  boxShadow: `0 0 20px ${statusColor}40`
                }}
                initial={{ width: 0 }}
                animate={{ width: `${scanProgress}%` }}
                transition={{ duration: 0.1 }}
              />
            </div>
          </div>

          {/* Status messages */}
          <div className="mb-6 text-center space-y-2">
            <AnimatePresence>
              {faceDetected && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="text-sm font-semibold"
                  style={{ color: "#39ff14" }}
                >
                  ✓ FACE DETECTED
                </motion.div>
              )}
            </AnimatePresence>
            <AnimatePresence>
              {faceAligned && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="text-sm font-semibold"
                  style={{ color: "#39ff14" }}
                >
                  ✓ FACE ALIGNED
                </motion.div>
              )}
            </AnimatePresence>
            <AnimatePresence>
              {scanStatus === "verified" && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-lg font-bold"
                  style={{ color: "#00ff88", textShadow: "0 0 20px rgba(0,255,136,0.5)" }}
                >
                  ✓ FACE VERIFIED
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Action buttons */}
          <div className="flex justify-center gap-4">
            {mode === "scan" && (
              <motion.button
                type="button"
                onClick={handleSkip}
                className="h-12 px-6 rounded-xl font-semibold text-gray-400 transition-all"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.1)"
                }}
                whileHover={{
                  scale: 1.05,
                  background: "rgba(255,255,255,0.1)",
                  color: "#7de3ff"
                }}
                whileTap={{ scale: 0.95 }}
              >
                SKIP
              </motion.button>
            )}

            {scanStatus === "failed" && (
              <motion.button
                type="button"
                onClick={handleRetry}
                className="h-12 px-6 rounded-xl font-semibold text-white transition-all"
                style={{
                  background: `linear-gradient(135deg, ${statusColor}40 0%, ${statusColor}25 100%)`,
                  border: `1px solid ${statusColor}60`,
                  boxShadow: `0 0 25px ${statusColor}30`
                }}
                whileHover={{
                  scale: 1.05,
                  background: `linear-gradient(135deg, ${statusColor}60 0%, ${statusColor}40 100%)`,
                  boxShadow: `0 0 35px ${statusColor}40`
                }}
                whileTap={{ scale: 0.95 }}
              >
                RETRY SCAN
              </motion.button>
            )}

            {mode !== "scan" && (
              <motion.button
                type="button"
                onClick={onCancel}
                className="h-12 px-6 rounded-xl font-semibold text-gray-400 transition-all"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.1)"
                }}
                whileHover={{
                  scale: 1.05,
                  background: "rgba(255,255,255,0.1)",
                  color: "#ff3b5c"
                }}
                whileTap={{ scale: 0.95 }}
              >
                CANCEL
              </motion.button>
            )}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
