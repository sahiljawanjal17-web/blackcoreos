import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  appendSecurityLog,
  recordFailedAuth,
  recordSuccessfulAuth,
} from "../engines/securityArchitecture";

export const useSecurityStore = create(
  persist(
    (set, get) => ({
      passwordEnabled: false,
      fingerprintEnabled: false,
      faceLockEnabled: false,
      passwordHash: "",
      passwordType: "string",
      fingerprintData: null,
      faceData: null,
      recoveryCodes: [],
      recoveryEmail: "",
      sessionTimeout: "30 minutes",
      autoLock: true,
      trustedDevices: [],
      allowSkip: false,
      requireAuthentication: false,
      currentAuthStep: 0,
      authMethods: [],
      failedAttempts: 0,
      lockoutUntil: null,
      securityEventLog: [],
      recentActivity: [],
      encryptionStatus: { label: "Disabled", level: 0 },
      hiddenOwnerMode: false,
      stealthMode: false,
      hiddenEditingControls: false,
      hiddenAdminTools: false,
      hiddenTripleDotMenus: false,
      privateWorkspaceMode: false,
      secureViewingMode: false,
      hiddenStorageProtection: false,

      setPasswordEnabled: (enabled) => set({ passwordEnabled: enabled }),
      setPasswordHash: (hash) => set({ passwordHash: hash }),
      setPasswordType: (type) => set({ passwordType: type }),
      setFingerprintEnabled: (enabled) => set({ fingerprintEnabled: enabled }),
      setFingerprintData: (data) => set({ fingerprintData: data }),
      setFaceLockEnabled: (enabled) => set({ faceLockEnabled: enabled }),
      setFaceData: (data) => set({ faceData: data }),
      setRecoveryCodes: (codes) => set({ recoveryCodes: codes }),
      setRecoveryEmail: (email) => set({ recoveryEmail: email }),
      setSessionTimeout: (timeout) => set({ sessionTimeout: timeout }),
      setAutoLock: (enabled) => set({ autoLock: enabled }),
      setAllowSkip: (allowed) => set({ allowSkip: allowed }),
      setRequireAuthentication: (required) => set({ requireAuthentication: required }),

      addTrustedDevice: (device) =>
        set((state) => ({
          trustedDevices: [...state.trustedDevices, device],
        })),

      removeTrustedDevice: (deviceId) => {
        set((state) => ({
          trustedDevices: state.trustedDevices.filter((d) => d.id !== deviceId),
        }));
        appendSecurityLog({
          type: "info",
          method: "device",
          message: "Trusted device revoked",
        });
      },

      setAuthMethods: (methods) => set({ authMethods: methods }),
      resetAuthFlow: () => set({ currentAuthStep: 0 }),
      nextAuthStep: () =>
        set((state) => ({
          currentAuthStep: (state.currentAuthStep + 1) % Math.max(state.authMethods.length, 1),
        })),

      recordFailedAttempt: () => {
        recordFailedAuth(get().authMethods[get().currentAuthStep] ?? "password");
      },

      recordSuccess: () => {
        recordSuccessfulAuth(get().authMethods[get().currentAuthStep] ?? "password");
      },

      setHiddenOwnerMode: (enabled) => set({ hiddenOwnerMode: enabled }),
      setStealthMode: (enabled) => set({ stealthMode: enabled }),
      setHiddenEditingControls: (enabled) => set({ hiddenEditingControls: enabled }),
      setHiddenAdminTools: (enabled) => set({ hiddenAdminTools: enabled }),
      setHiddenTripleDotMenus: (enabled) => set({ hiddenTripleDotMenus: enabled }),
      setPrivateWorkspaceMode: (enabled) => set({ privateWorkspaceMode: enabled }),
      setSecureViewingMode: (enabled) => set({ secureViewingMode: enabled }),
      setHiddenStorageProtection: (enabled) => set({ hiddenStorageProtection: enabled }),

      getEnabledMethods: () => {
        const state = get();
        return state.authMethods?.length
          ? state.authMethods
          : [
              state.fingerprintEnabled && "fingerprint",
              state.faceLockEnabled && "faceLock",
              state.passwordEnabled && "password",
            ].filter(Boolean);
      },

      clearSecurityData: () => {
        set({
          passwordHash: "",
          fingerprintData: null,
          faceData: null,
          recoveryCodes: [],
          failedAttempts: 0,
          lockoutUntil: null,
          recentActivity: [],
          securityEventLog: [],
        });
        appendSecurityLog({ type: "info", message: "Security data cleared" });
      },
    }),
    {
      name: "devcloud-security",
      partialize: (s) => ({
        passwordEnabled: s.passwordEnabled,
        fingerprintEnabled: s.fingerprintEnabled,
        faceLockEnabled: s.faceLockEnabled,
        passwordHash: s.passwordHash,
        fingerprintData: s.fingerprintData,
        faceData: s.faceData,
        recoveryCodes: s.recoveryCodes,
        recoveryEmail: s.recoveryEmail,
        sessionTimeout: s.sessionTimeout,
        autoLock: s.autoLock,
        trustedDevices: s.trustedDevices,
        allowSkip: s.allowSkip,
        requireAuthentication: s.requireAuthentication,
        failedAttempts: s.failedAttempts,
        lockoutUntil: s.lockoutUntil,
        securityEventLog: s.securityEventLog,
        recentActivity: s.recentActivity,
      }),
    }
  )
);
