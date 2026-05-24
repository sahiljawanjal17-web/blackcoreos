import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useCallback, useRef } from "react";
import { HiOutlineEye, HiOutlineEyeSlash, HiArrowRight, HiXMark } from "react-icons/hi2";

export default function PasswordScreen({ onSkip, onSuccess, onCancel, mode = "enter", authError }) {
  const [password, setPassword] = useState("");
  const [isVisible, setIsVisible] = useState(false);
  const [passwordType, setPasswordType] = useState("string");
  const [strength, setStrength] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const inputRef = useRef(null);
  const [localError, setLocalError] = useState(null);

  // Detect password type dynamically
  useEffect(() => {
    if (!password) {
      setPasswordType("string");
      return;
    }

    const hasLetters = /[a-zA-Z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSymbols = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    if (hasLetters && hasNumbers && hasSymbols) {
      setPasswordType("mixed");
    } else if (hasLetters && hasSymbols) {
      setPasswordType("symbol");
    } else if (hasNumbers && hasSymbols) {
      setPasswordType("symbol");
    } else if (hasNumbers) {
      setPasswordType("numeric");
    } else if (hasSymbols) {
      setPasswordType("symbol");
    } else {
      setPasswordType("string");
    }
  }, [password]);

  // Calculate password strength
  useEffect(() => {
    if (!password) {
      setStrength(0);
      return;
    }

    let score = 0;
    if (password.length >= 8) score += 25;
    if (password.length >= 12) score += 25;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 15;
    if (/\d/.test(password)) score += 15;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score += 20;

    setStrength(Math.min(score, 100));
  }, [password]);

  // Get color based on character type
  const getCharacterColor = (char) => {
    if (/[a-zA-Z]/.test(char)) {
      return "#00d4ff"; // cyan/blue for strings/letters
    } else if (/\d/.test(char)) {
      return "#ffd700"; // yellow/orange for integers/numbers
    } else {
      return "#ff00ff"; // purple/pink for symbols/special characters
    }
  };

  // Get overall theme color based on password type
  const getTypeColor = () => {
    switch (passwordType) {
      case "numeric": return "#ffd700"; // yellow/orange
      case "symbol": return "#ff00ff"; // purple/pink
      case "mixed": return "#39ff14"; // green for mixed
      default: return "#00d4ff"; // cyan/blue for strings
    }
  };

  // Get strength color
  const getStrengthColor = () => {
    if (strength < 30) return "#ff3b5c";
    if (strength < 60) return "#fbbf24";
    if (strength < 80) return "#39ff14";
    return "#00ff88";
  };

  // Holographic keyboard keys
  const keyboardRows = [
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
    ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
    ["Z", "X", "C", "V", "B", "N", "M"],
    ["!", "@", "#", "$", "%", "&", "*", "?"],
    ["SPACE"]
  ];

  const handleKeyPress = (key) => {
    const charToAdd = key === "SPACE" ? " " : key;
    setPassword(prev => prev + charToAdd);
    setIsTyping(true);
    setTimeout(() => setIsTyping(false), 100);
    // Keep input focused after virtual key press
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleBackspace = () => {
    setPassword(prev => prev.slice(0, -1));
    setIsTyping(true);
    setTimeout(() => setIsTyping(false), 100);
    // Keep input focused after backspace
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleClear = () => {
    setPassword("");
  };

  const handleSubmit = () => {
    if (password.length >= 4) {
      onSuccess(password);
    }
  };

  // Handle physical keyboard input
  const handleInputChange = (e) => {
    const value = e.target.value;
    setPassword(value);
    setIsTyping(true);
    setTimeout(() => setIsTyping(false), 100);
  };

  // Handle physical keyboard keys (Enter, Backspace, etc.)
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    } else if (e.key === 'Backspace') {
      setIsTyping(true);
      setTimeout(() => setIsTyping(false), 100);
    }
  };

  // Keep input focused
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  // Handle auth error from parent
  useEffect(() => {
    if (authError) {
      setLocalError(authError);
      setPassword("");
      // Clear error after 3 seconds
      const timeout = setTimeout(() => {
        setLocalError(null);
      }, 3000);
      return () => clearTimeout(timeout);
    }
  }, [authError]);

  const typeColor = getTypeColor();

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
      {/* Enhanced scan line effect with neon green */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        animate={{
          backgroundPosition: ["0% 0%", "0% 100%", "0% 0%"]
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "linear"
        }}
        style={{
          background: "linear-gradient(180deg, transparent 0%, rgba(57,255,20,0.08) 50%, transparent 100%)",
          backgroundSize: "100% 200%"
        }}
      />

      {/* Holographic grid overlay with neon green */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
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
            linear-gradient(rgba(57,255,20,0.15) 1px, transparent 1px),
            linear-gradient(90deg, rgba(57,255,20,0.15) 1px, transparent 1px)
          `,
          backgroundSize: "60px 60px"
        }}
      />

      {/* Enhanced particle effects with neon green */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[...Array(30)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1.5 h-1.5 rounded-full"
            style={{
              background: "#39ff14",
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              boxShadow: `0 0 10px #39ff14, 0 0 20px #39ff1460`
            }}
            animate={{
              opacity: [0, 1, 0],
              scale: [0, 1.5, 0],
              y: [0, -150, -300]
            }}
            transition={{
              duration: 4 + Math.random() * 3,
              repeat: Infinity,
              delay: Math.random() * 3,
              ease: "easeInOut"
            }}
          />
        ))}
      </div>

      {/* Neon flicker effect */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        animate={{
          opacity: [0, 0.03, 0]
        }}
        transition={{
          duration: 0.1,
          repeat: Infinity,
          repeatDelay: 5,
          ease: "linear"
        }}
        style={{
          background: "radial-gradient(ellipse at center, rgba(57,255,20,0.1) 0%, transparent 70%)"
        }}
      />

      <div className="relative w-full max-w-2xl p-8">
        {/* Futuristic frame with neon green theme */}
        <motion.div
          className="relative rounded-3xl border-2 p-8 backdrop-blur-xl"
          style={{
            borderColor: "rgba(57,255,20,0.6)",
            background: "linear-gradient(135deg, rgba(57,255,20,0.12) 0%, rgba(10,15,30,0.97) 100%)",
            boxShadow: "0 0 80px rgba(57,255,20,0.3), inset 0 0 80px rgba(57,255,20,0.08), 0 0 120px rgba(57,255,20,0.15)"
          }}
          animate={{
            boxShadow: [
              "0 0 80px rgba(57,255,20,0.3), inset 0 0 80px rgba(57,255,20,0.08), 0 0 120px rgba(57,255,20,0.15)",
              "0 0 100px rgba(57,255,20,0.4), inset 0 0 100px rgba(57,255,20,0.1), 0 0 150px rgba(57,255,20,0.2)",
              "0 0 80px rgba(57,255,20,0.3), inset 0 0 80px rgba(57,255,20,0.08), 0 0 120px rgba(57,255,20,0.15)"
            ]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          {/* Enhanced corner accents with neon green glow */}
          {[
            { top: 0, left: 0, rotate: 0 },
            { top: 0, right: 0, rotate: 90 },
            { bottom: 0, left: 0, rotate: -90 },
            { bottom: 0, right: 0, rotate: 180 }
          ].map((pos, i) => (
            <motion.div
              key={i}
              className="absolute w-12 h-12"
              style={{
                ...pos,
                borderStyle: "solid",
                borderWidth: "0 0 4px 4px",
                borderColor: "#39ff14",
                filter: "drop-shadow(0 0 10px #39ff14)"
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

          {/* Additional HUD lines with neon green */}
          <motion.div
            className="absolute top-4 left-4 right-4 h-px"
            style={{
              background: "linear-gradient(90deg, transparent, rgba(57,255,20,0.5), transparent)",
              boxShadow: "0 0 15px #39ff14"
            }}
            animate={{
              opacity: [0.3, 0.7, 0.3]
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
              background: "linear-gradient(90deg, transparent, rgba(57,255,20,0.5), transparent)",
              boxShadow: "0 0 15px #39ff14"
            }}
            animate={{
              opacity: [0.3, 0.7, 0.3]
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1
            }}
          />

          {/* Header with neon green theme */}
          <div className="mb-8 text-center">
            <motion.h1
              className="text-4xl font-bold text-white mb-3 tracking-wider"
              style={{
                textShadow: "0 0 40px #39ff14, 0 0 80px #39ff1460",
                letterSpacing: "0.1em"
              }}
              animate={{
                textShadow: [
                  "0 0 40px #39ff14, 0 0 80px #39ff1460",
                  "0 0 60px #39ff14, 0 0 120px #39ff1480",
                  "0 0 40px #39ff14, 0 0 80px #39ff1460"
                ]
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              {mode === "enter" ? "ENTER PASSWORD" : mode === "create" ? "CREATE PASSWORD" : "CONFIRM PASSWORD"}
            </motion.h1>
            <motion.p
              className="text-sm text-gray-400 tracking-wide"
              style={{
                textShadow: "0 0 10px rgba(57,255,20,0.3)"
              }}
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              {mode === "enter" ? "Secure authentication required" : mode === "create" ? "Set your secure password" : "Re-enter your password"}
            </motion.p>
            
            {/* Error message display */}
            <AnimatePresence>
              {localError && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="mt-3 inline-flex items-center gap-2 rounded-lg border border-[rgba(255,59,92,0.5)] bg-[rgba(255,59,92,0.15)] px-4 py-2"
                  style={{
                    boxShadow: "0 0 20px rgba(255,59,92,0.3)"
                  }}
                >
                  <span className="text-sm font-semibold text-[#ff3b5c]">
                    {localError === "incorrect_password" ? "Incorrect password. Please try again." : "Authentication failed."}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Enhanced password input display with neon green theme */}
          <div className="mb-6">
            <motion.div
              className="relative overflow-hidden rounded-2xl border-2 p-6"
              style={{
                borderColor: "rgba(57,255,20,0.7)",
                background: "linear-gradient(135deg, rgba(57,255,20,0.15) 0%, rgba(0,0,0,0.85) 100%)",
                boxShadow: "0 0 50px rgba(57,255,20,0.3), inset 0 0 25px rgba(57,255,20,0.12)"
              }}
              animate={{
                boxShadow: isTyping
                  ? "0 0 70px rgba(57,255,20,0.5), inset 0 0 35px rgba(57,255,20,0.2)"
                  : "0 0 50px rgba(57,255,20,0.3), inset 0 0 25px rgba(57,255,20,0.12)"
              }}
              transition={{ duration: 0.2 }}
              onClick={() => inputRef.current?.focus()}
            >
              {/* Hidden input for keyboard sync */}
              <input
                ref={inputRef}
                type="text"
                value={password}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                className="absolute opacity-0"
                style={{
                  position: 'absolute',
                  opacity: 0,
                  pointerEvents: 'auto',
                  width: '1px',
                  height: '1px',
                  padding: 0,
                  margin: 0,
                  border: 'none'
                }}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck="false"
              />

              {/* Scan line inside input with neon green */}
              <motion.div
                className="absolute inset-0 pointer-events-none"
                animate={{
                  backgroundPosition: ["0% 0%", "0% 100%", "0% 0%"]
                }}
                transition={{
                  duration: 2.5,
                  repeat: Infinity,
                  ease: "linear"
                }}
                style={{
                  background: "linear-gradient(180deg, transparent 0%, rgba(57,255,20,0.08) 50%, transparent 100%)",
                  backgroundSize: "100% 200%"
                }}
              />

              {/* Glowing text with character color system */}
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <motion.div
                    className="text-3xl font-mono tracking-wider flex gap-1"
                    animate={{
                      textShadow: isTyping
                        ? [`0 0 20px rgba(57,255,20,0.5)`, `0 0 40px rgba(57,255,20,0.8)`, `0 0 20px rgba(57,255,20,0.5)`]
                        : [`0 0 20px rgba(57,255,20,0.5)`]
                    }}
                    transition={{
                      duration: 0.3,
                      repeat: isTyping ? Infinity : 0,
                      ease: "easeInOut"
                    }}
                  >
                    {isVisible ? (
                      password.split('').map((char, index) => (
                        <motion.span
                          key={index}
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.05 }}
                          style={{
                            color: getCharacterColor(char),
                            textShadow: `0 0 20px ${getCharacterColor(char)}, 0 0 40px ${getCharacterColor(char)}60`
                          }}
                        >
                          {char}
                        </motion.span>
                      ))
                    ) : (
                      password.split('').map((_, index) => (
                        <motion.span
                          key={index}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: index * 0.03 }}
                          style={{
                            color: "#39ff14",
                            textShadow: `0 0 15px #39ff14, 0 0 30px #39ff1460`
                          }}
                        >
                          •
                        </motion.span>
                      ))
                    )}
                    {!password && (
                      <motion.span
                        className="text-gray-600"
                        animate={{ opacity: [0.3, 0.6, 0.3] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      >
                        ••••••••
                      </motion.span>
                    )}
                    {/* Animated caret */}
                    {isVisible && password.length > 0 && (
                      <motion.span
                        className="w-0.5 h-6 bg-[#39ff14]"
                        animate={{
                          opacity: [1, 0, 1],
                          textShadow: [`0 0 10px #39ff14`, `0 0 20px #39ff14`, `0 0 10px #39ff14`]
                        }}
                        transition={{
                          duration: 0.8,
                          repeat: Infinity,
                          ease: "easeInOut"
                        }}
                        style={{
                          boxShadow: `0 0 10px #39ff14, 0 0 20px #39ff14`
                        }}
                      />
                    )}
                  </motion.div>
                </div>

                {/* Visibility toggle with neon green theme */}
                <motion.button
                  type="button"
                  onClick={() => setIsVisible(!isVisible)}
                  className="ml-4 p-3 rounded-xl transition-all"
                  style={{
                    color: "#39ff14",
                    background: "rgba(57,255,20,0.15)",
                    border: "1px solid rgba(57,255,20,0.3)",
                    boxShadow: "0 0 15px rgba(57,255,20,0.2)"
                  }}
                  whileHover={{ 
                    scale: 1.1, 
                    background: "rgba(57,255,20,0.25)",
                    border: "1px solid rgba(57,255,20,0.5)",
                    boxShadow: "0 0 25px rgba(57,255,20,0.3)"
                  }}
                  whileTap={{ scale: 0.95 }}
                >
                  {isVisible ? <HiOutlineEyeSlash size={24} style={{ textShadow: "0 0 10px #39ff14" }} /> : <HiOutlineEye size={24} style={{ textShadow: "0 0 10px #39ff14" }} />}
                </motion.button>

                {/* Clear button */}
                {password.length > 0 && (
                  <motion.button
                    type="button"
                    onClick={handleClear}
                    className="ml-2 p-3 rounded-xl transition-all"
                    style={{
                      color: "#ff3b5c",
                      background: "rgba(255,59,92,0.15)",
                      border: "1px solid rgba(255,59,92,0.3)",
                      boxShadow: "0 0 15px rgba(255,59,92,0.2)"
                    }}
                    whileHover={{ 
                      scale: 1.1, 
                      background: "rgba(255,59,92,0.25)",
                      border: "1px solid rgba(255,59,92,0.5)",
                      boxShadow: "0 0 25px rgba(255,59,92,0.3)"
                    }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <HiXMark size={24} style={{ textShadow: "0 0 10px #ff3b5c" }} />
                  </motion.button>
                )}
              </div>

              {/* Password type indicator with neon green theme */}
              <AnimatePresence>
                {password.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="mt-3 flex items-center gap-2"
                  >
                    <div
                      className="px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider"
                      style={{
                        color: "#39ff14",
                        background: "rgba(57,255,20,0.15)",
                        border: "1px solid rgba(57,255,20,0.4)",
                        boxShadow: "0 0 15px rgba(57,255,20,0.2)",
                        textShadow: "0 0 10px #39ff14"
                      }}
                    >
                      {passwordType}
                    </div>
                    <div className="text-xs text-gray-400" style={{ textShadow: "0 0 5px rgba(57,255,20,0.3)" }}>
                      {password.length} characters
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Password strength meter with neon green theme */}
            {mode !== "enter" && password.length > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="mt-4"
              >
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-gray-400" style={{ textShadow: "0 0 5px rgba(57,255,20,0.3)" }}>Password Strength</span>
                  <span
                    className="font-bold"
                    style={{ 
                      color: getStrengthColor(),
                      textShadow: `0 0 10px ${getStrengthColor()}`
                    }}
                  >
                    {strength < 30 ? "Weak" : strength < 60 ? "Fair" : strength < 80 ? "Good" : "Strong"}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-gray-900 overflow-hidden" style={{ boxShadow: "0 0 10px rgba(57,255,20,0.2)" }}>
                  <motion.div
                    className="h-full rounded-full"
                    style={{
                      background: `linear-gradient(90deg, ${getStrengthColor()}, ${getStrengthColor()}80)`,
                      boxShadow: `0 0 15px ${getStrengthColor()}`,
                      width: `${strength}%`
                    }}
                    initial={{ width: 0 }}
                    animate={{ width: `${strength}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </motion.div>
            )}
          </div>

          {/* Enhanced holographic keyboard with character colors */}
          <div className="space-y-2">
            {keyboardRows.map((row, rowIndex) => (
              <div key={rowIndex} className="flex justify-center gap-2">
                {row.map((key) => {
                  const keyColor = key === "SPACE" ? "#39ff14" : getCharacterColor(key);
                  const isSpace = key === "SPACE";
                  return (
                    <motion.button
                      key={key}
                      type="button"
                      onClick={() => handleKeyPress(key)}
                      className={`relative h-14 rounded-2xl font-mono font-bold text-white transition-all ${isSpace ? 'w-64' : 'w-14'}`}
                      style={{
                        background: `linear-gradient(135deg, ${keyColor}20 0%, ${keyColor}10 100%)`,
                        border: `2px solid ${keyColor}60`,
                        boxShadow: `0 0 25px ${keyColor}30, inset 0 0 15px ${keyColor}15`
                      }}
                      whileHover={{
                        scale: 1.15,
                        background: `linear-gradient(135deg, ${keyColor}40 0%, ${keyColor}25 100%)`,
                        border: `2px solid ${keyColor}80`,
                        boxShadow: `0 0 45px ${keyColor}50, inset 0 0 25px ${keyColor}25`
                      }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <motion.span
                        style={{
                          color: keyColor,
                          textShadow: `0 0 15px ${keyColor}, 0 0 30px ${keyColor}60`
                        }}
                        animate={{
                          textShadow: [
                            `0 0 15px ${keyColor}, 0 0 30px ${keyColor}60`,
                            `0 0 25px ${keyColor}, 0 0 50px ${keyColor}80`,
                            `0 0 15px ${keyColor}, 0 0 30px ${keyColor}60`
                          ]
                        }}
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          ease: "easeInOut"
                        }}
                      >
                        {isSpace ? "␣" : key}
                      </motion.span>
                    </motion.button>
                  );
                })}
              </div>
            ))}

            {/* Special keys row with enhanced buttons */}
            <div className="flex justify-center gap-3 mt-4">
              <motion.button
                type="button"
                onClick={handleBackspace}
                className="h-14 px-8 rounded-2xl font-bold text-white transition-all"
                style={{
                  background: `linear-gradient(135deg, rgba(255,59,92,0.25) 0%, rgba(255,59,92,0.12) 100%)`,
                  border: `2px solid rgba(255,59,92,0.5)`,
                  boxShadow: `0 0 20px rgba(255,59,92,0.25), inset 0 0 12px rgba(255,59,92,0.12)`
                }}
                whileHover={{
                  scale: 1.1,
                  background: `linear-gradient(135deg, rgba(255,59,92,0.4) 0%, rgba(255,59,92,0.25) 100%)`,
                  border: `2px solid rgba(255,59,92,0.7)`,
                  boxShadow: `0 0 35px rgba(255,59,92,0.4), inset 0 0 20px rgba(255,59,92,0.2)`
                }}
                whileTap={{ scale: 0.9 }}
              >
                <motion.span
                  style={{
                    color: "#ff3b5c",
                    textShadow: `0 0 15px #ff3b5c, 0 0 30px #ff3b5c60`
                  }}
                  animate={{
                    textShadow: [
                      `0 0 15px #ff3b5c, 0 0 30px #ff3b5c60`,
                      `0 0 25px #ff3b5c, 0 0 50px #ff3b5c80`,
                      `0 0 15px #ff3b5c, 0 0 30px #ff3b5c60`
                    ]
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                >
                  ←
                </motion.span>
              </motion.button>

              <motion.button
                type="button"
                onClick={handleSubmit}
                disabled={password.length < 4}
                className="h-14 px-10 rounded-2xl font-bold text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                style={{
                  background: `linear-gradient(135deg, rgba(57,255,20,0.3) 0%, rgba(57,255,20,0.15) 100%)`,
                  border: `2px solid rgba(57,255,20,0.6)`,
                  boxShadow: `0 0 30px rgba(57,255,20,0.35), inset 0 0 15px rgba(57,255,20,0.15)`
                }}
                whileHover={{
                  scale: 1.1,
                  background: `linear-gradient(135deg, rgba(57,255,20,0.5) 0%, rgba(57,255,20,0.3) 100%)`,
                  border: `2px solid rgba(57,255,20,0.8)`,
                  boxShadow: `0 0 50px rgba(57,255,20,0.5), inset 0 0 25px rgba(57,255,20,0.25)`
                }}
                whileTap={{ scale: 0.9 }}
              >
                <div className="flex items-center gap-2">
                  <motion.span
                    style={{
                      color: "#39ff14",
                      textShadow: `0 0 20px #39ff14, 0 0 40px #39ff1460`
                    }}
                    animate={{
                      textShadow: [
                        `0 0 20px #39ff14, 0 0 40px #39ff1460`,
                        `0 0 35px #39ff14, 0 0 70px #39ff1480`,
                        `0 0 20px #39ff14, 0 0 40px #39ff1460`
                      ]
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  >
                    {mode === "enter" ? "UNLOCK" : mode === "create" ? "SET PASSWORD" : "CONFIRM"}
                  </motion.span>
                  <HiArrowRight size={24} style={{ color: "#39ff14", textShadow: `0 0 15px #39ff14` }} />
                </div>
              </motion.button>

              {mode === "enter" && (
                <motion.button
                  type="button"
                  onClick={onSkip}
                  className="h-14 px-8 rounded-2xl font-bold text-gray-400 transition-all"
                  style={{
                    background: `linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 100%)`,
                    border: `2px solid rgba(255,255,255,0.15)`,
                    boxShadow: `0 0 15px rgba(255,255,255,0.1)`
                  }}
                  whileHover={{
                    scale: 1.1,
                    background: `linear-gradient(135deg, rgba(0,212,255,0.15) 0%, rgba(0,212,255,0.08) 100%)`,
                    border: `2px solid rgba(0,212,255,0.4)`,
                    boxShadow: `0 0 25px rgba(0,212,255,0.2)`,
                    color: "#00d4ff"
                  }}
                  whileTap={{ scale: 0.9 }}
                >
                  <motion.span
                    animate={{
                      textShadow: [
                        `0 0 10px rgba(0,212,255,0.3)`,
                        `0 0 20px rgba(0,212,255,0.5)`,
                        `0 0 10px rgba(0,212,255,0.3)`
                      ]
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  >
                    SKIP
                  </motion.span>
                </motion.button>
              )}

              {mode !== "enter" && (
                <motion.button
                  type="button"
                  onClick={onCancel}
                  className="h-14 px-8 rounded-2xl font-bold text-gray-400 transition-all"
                  style={{
                    background: `linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 100%)`,
                    border: `2px solid rgba(255,255,255,0.15)`,
                    boxShadow: `0 0 15px rgba(255,255,255,0.1)`
                  }}
                  whileHover={{
                    scale: 1.1,
                    background: `linear-gradient(135deg, rgba(255,59,92,0.15) 0%, rgba(255,59,92,0.08) 100%)`,
                    border: `2px solid rgba(255,59,92,0.4)`,
                    boxShadow: `0 0 25px rgba(255,59,92,0.2)`,
                    color: "#ff3b5c"
                  }}
                  whileTap={{ scale: 0.9 }}
                >
                  <motion.span
                    animate={{
                      textShadow: [
                        `0 0 10px rgba(255,59,92,0.3)`,
                        `0 0 20px rgba(255,59,92,0.5)`,
                        `0 0 10px rgba(255,59,92,0.3)`
                      ]
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  >
                    CANCEL
                  </motion.span>
                </motion.button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
