import { AnimatePresence, motion } from "framer-motion";
import { useState, useEffect, useCallback, useMemo } from "react";
import PasswordScreen from "./PasswordScreen";
import FaceLockScreen from "./FaceLockScreen";
import FingerprintScreen from "./FingerprintScreen";
import { useSecurityStore } from "../../stores/useSecurityStore";
import { verifyPassword } from "../../engines/securityEngine";

export default function AuthenticationFlow({ onComplete, onCancel, mode = "authenticate" }) {
  // Individual selectors to ensure reactivity to store changes
  const passwordEnabled = useSecurityStore((s) => s.passwordEnabled);
  const passwordHash = useSecurityStore((s) => s.passwordHash);
  const fingerprintEnabled = useSecurityStore((s) => s.fingerprintEnabled);
  const faceLockEnabled = useSecurityStore((s) => s.faceLockEnabled);
  const allowSkip = useSecurityStore((s) => s.allowSkip);
  const getEnabledMethods = useSecurityStore((s) => s.getEnabledMethods);
  const recordSuccess = useSecurityStore((s) => s.recordSuccess);
  const recordFailedAttempt = useSecurityStore((s) => s.recordFailedAttempt);

  const [currentStep, setCurrentStep] = useState(0);
  const [authMethods, setAuthMethods] = useState([]);
  const [completedMethods, setCompletedMethods] = useState(new Set());
  const [currentScreen, setCurrentScreen] = useState(null);
  const [authError, setAuthError] = useState(null);

  // Initialize authentication methods whenever enabled state changes
  useEffect(() => {
    const methods = getEnabledMethods();
    setAuthMethods(methods);
    setCurrentStep(0);
    setCompletedMethods(new Set());
    setAuthError(null);
    // Set initial screen
    if (methods.length > 0) {
      setCurrentScreen(methods[0]);
    } else {
      // No authentication methods enabled, complete immediately
      onComplete();
    }
  }, [passwordEnabled, fingerprintEnabled, faceLockEnabled, getEnabledMethods, onComplete, allowSkip]);

  // Memoize enabled methods
  const enabledMethods = useMemo(() => getEnabledMethods(), [passwordEnabled, fingerprintEnabled, faceLockEnabled, getEnabledMethods]);

  const handleSkip = useCallback(() => {
    const currentIdx = authMethods.indexOf(currentScreen);
    const remainingMethods = authMethods.filter((method, idx) => {
      return idx > currentIdx && !completedMethods.has(method);
    });

    if (remainingMethods.length > 0) {
      const nextMethod = remainingMethods[0];
      setCurrentStep(authMethods.indexOf(nextMethod));
      setCurrentScreen(nextMethod);
    } else {
      // No more methods, complete authentication
      onComplete();
    }
  }, [currentStep, authMethods, currentScreen, completedMethods, onComplete, allowSkip]);

  const handleAuthSuccess = useCallback((data) => {
    recordSuccess();
    setCompletedMethods(prev => new Set([...prev, currentScreen]));
    const remainingMethods = authMethods.filter(method => !completedMethods.has(method) && method !== currentScreen);

    if (remainingMethods.length === 0) {
      onComplete(data);
    } else {
      const nextMethod = remainingMethods[0];
      setCurrentStep(authMethods.indexOf(nextMethod));
      setCurrentScreen(nextMethod);
      setAuthError(null);
    }
  }, [currentScreen, completedMethods, authMethods, onComplete, recordSuccess]);

  const handlePasswordSuccess = useCallback(async (password) => {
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
  }, [mode, passwordHash, handleAuthSuccess, recordFailedAttempt]);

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
