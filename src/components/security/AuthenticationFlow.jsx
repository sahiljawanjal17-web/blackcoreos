import { AnimatePresence, motion } from "framer-motion";
import { useState, useEffect, useCallback, useMemo } from "react";
import PasswordScreen from "./PasswordScreen";
import FaceLockScreen from "./FaceLockScreen";
import FingerprintScreen from "./FingerprintScreen";
import { useSecurityStore } from "../../stores/useSecurityStore";
import { useSettingsStore } from "../../stores/useSettingsStore";
import { getResolvedAuthChain } from "../../engines/securityPolicy";
import { verifyPassword } from "../../engines/securityEngine";

export default function AuthenticationFlow({ onComplete, onCancel, mode = "authenticate" }) {
  const passwordHash = useSecurityStore((s) => s.passwordHash);
  const allowSkip = useSecurityStore((s) => s.allowSkip);
  const settings = useSettingsStore((s) => s.settings);
  const recordSuccess = useSecurityStore((s) => s.recordSuccess);
  const recordFailedAttempt = useSecurityStore((s) => s.recordFailedAttempt);

  const enabledMethods = useMemo(
    () => getResolvedAuthChain(settings),
    [settings]
  );

  const [currentStep, setCurrentStep] = useState(0);
  const [completedMethods, setCompletedMethods] = useState(new Set());
  const [authError, setAuthError] = useState(null);

  const safeCurrentStep = Math.max(
    0,
    Math.min(currentStep, Math.max(enabledMethods.length - 1, 0))
  );
  const currentScreen = enabledMethods[safeCurrentStep] ?? null;

  useEffect(() => {
    setCurrentStep(0);
    setCompletedMethods(new Set());
    setAuthError(null);
  }, [enabledMethods.join(",")]);

  const handleSkip = useCallback(() => {
    const currentIdx = enabledMethods.indexOf(currentScreen);
    const remainingMethods = enabledMethods.filter((method, idx) => {
      return idx > currentIdx && !completedMethods.has(method);
    });

    if (remainingMethods.length > 0) {
      setCurrentStep(enabledMethods.indexOf(remainingMethods[0]));
    } else {
      onComplete();
    }
  }, [currentScreen, completedMethods, enabledMethods, onComplete]);

  const handleAuthSuccess = useCallback(
    (data) => {
      recordSuccess();
      setCompletedMethods((prev) => new Set([...prev, currentScreen]));
      const remainingMethods = enabledMethods.filter(
        (method) => !completedMethods.has(method) && method !== currentScreen
      );

      if (remainingMethods.length === 0) {
        onComplete(data);
      } else {
        setCurrentStep(enabledMethods.indexOf(remainingMethods[0]));
        setAuthError(null);
      }
    },
    [currentScreen, completedMethods, enabledMethods, onComplete, recordSuccess]
  );

  const handlePasswordSuccess = useCallback(
    async (password) => {
      if (mode === "create") {
        handleAuthSuccess(password);
        return;
      }
      const isValid = await verifyPassword(password, passwordHash);
      if (isValid) {
        handleAuthSuccess(password);
      } else {
        recordFailedAttempt();
        setAuthError("incorrect_password");
      }
    },
    [mode, passwordHash, handleAuthSuccess, recordFailedAttempt]
  );

  const handleCancel = useCallback(() => {
    onCancel();
  }, [onCancel]);

  const getCurrentScreenComponent = () => {
    switch (currentScreen) {
      case "password":
        return (
          <PasswordScreen
            mode={mode === "setup" ? "create" : mode === "confirm" ? "confirm" : "enter"}
            onSkip={allowSkip ? handleSkip : undefined}
            onSuccess={handlePasswordSuccess}
            onCancel={handleCancel}
            authError={authError}
          />
        );
      case "faceLock":
      case "faceUnlock":
        return (
          <FaceLockScreen
            mode={mode === "setup" ? "setup" : "scan"}
            onSkip={allowSkip ? handleSkip : undefined}
            onSuccess={handleAuthSuccess}
            onCancel={handleCancel}
          />
        );
      case "fingerprint":
        return (
          <FingerprintScreen
            mode={mode === "setup" ? "setup" : "scan"}
            onSkip={allowSkip ? handleSkip : undefined}
            onSuccess={handleAuthSuccess}
            onCancel={handleCancel}
          />
        );
      default:
        return null;
    }
  };

  if (enabledMethods.length === 0) {
    return null;
  }

  return (
    <AnimatePresence mode="wait">
      {currentScreen && (
        <motion.div
          key={currentScreen}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          {getCurrentScreenComponent()}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
