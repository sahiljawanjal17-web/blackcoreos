import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useSecurityStore = create(
  persist(
    (set, get) => ({
      // Authentication methods
      passwordEnabled: false,
      fingerprintEnabled: false,
      faceLockEnabled: false,
      
      // Password data
      passwordHash: "",
      passwordType: "string", // string, numeric, symbol, mixed
      
      // Biometric data
      fingerprintData: null,
      faceData: null,
      
      // Recovery
      recoveryCodes: [],
      recoveryEmail: "",
      
      // Session settings
      sessionTimeout: "30 minutes",
      autoLock: true,
      trustedDevices: [],
      
      // Authentication flow settings
      allowSkip: true,
      requireAuthentication: false,
      
      // Authentication flow state
      currentAuthStep: 0, // 0: password, 1: face lock, 2: fingerprint
      authMethods: [], // Array of enabled methods in order
      
      // Security analytics
      failedAttempts: 0,
      recentActivity: [],
      
      // Privacy settings
      hiddenOwnerMode: false,
      stealthMode: false,
      hiddenEditingControls: false,
      hiddenAdminTools: false,
      hiddenTripleDotMenus: false,
      privateWorkspaceMode: false,
      secureViewingMode: false,
      hiddenStorageProtection: false,
      
      // Enable/disable password
      setPasswordEnabled: (enabled) => set({ passwordEnabled: enabled }),
      
      // Set password hash
      setPasswordHash: (hash) => set({ passwordHash: hash }),
      
      // Set password type
      setPasswordType: (type) => set({ passwordType: type }),
      
      // Enable/disable fingerprint
      setFingerprintEnabled: (enabled) => set({ fingerprintEnabled: enabled }),
      
      // Set fingerprint data
      setFingerprintData: (data) => set({ fingerprintData: data }),
      
      // Enable/disable face lock
      setFaceLockEnabled: (enabled) => set({ faceLockEnabled: enabled }),
      
      // Set face data
      setFaceData: (data) => set({ faceData: data }),
      
      // Set recovery codes
      setRecoveryCodes: (codes) => set({ recoveryCodes: codes }),
      
      // Set recovery email
      setRecoveryEmail: (email) => set({ recoveryEmail: email }),
      
      // Set session timeout
      setSessionTimeout: (timeout) => set({ sessionTimeout: timeout }),
      
      // Set auto lock
      setAutoLock: (enabled) => set({ autoLock: enabled }),
      
      // Set allow skip
      setAllowSkip: (allowed) => set({ allowSkip: allowed }),
      
      // Set require authentication
      setRequireAuthentication: (required) => set({ requireAuthentication: required }),
      
      // Add trusted device
      addTrustedDevice: (device) => set((state) => ({
        trustedDevices: [...state.trustedDevices, device]
      })),
      
      // Remove trusted device
      removeTrustedDevice: (deviceId) => set((state) => ({
        trustedDevices: state.trustedDevices.filter(d => d.id !== deviceId)
      })),
      
      // Set authentication methods order
      setAuthMethods: (methods) => set({ authMethods: methods }),
      
      // Reset authentication flow
      resetAuthFlow: () => set({ currentAuthStep: 0 }),
      
      // Next authentication step
      nextAuthStep: () => set((state) => ({
        currentAuthStep: (state.currentAuthStep + 1) % state.authMethods.length
      })),
      
      // Record failed attempt
      recordFailedAttempt: () => set((state) => ({
        failedAttempts: state.failedAttempts + 1,
        recentActivity: [
          ...state.recentActivity,
          {
            type: "failed_attempt",
            timestamp: Date.now(),
            method: state.authMethods[state.currentAuthStep]
          }
        ].slice(-50)
      })),
      
      // Record successful authentication
      recordSuccess: () => set((state) => ({
        failedAttempts: 0,
        recentActivity: [
          ...state.recentActivity,
          {
            type: "success",
            timestamp: Date.now(),
            method: state.authMethods[state.currentAuthStep]
          }
        ].slice(-50)
      })),
      
      // Privacy settings
      setHiddenOwnerMode: (enabled) => set({ hiddenOwnerMode: enabled }),
      setStealthMode: (enabled) => set({ stealthMode: enabled }),
      setHiddenEditingControls: (enabled) => set({ hiddenEditingControls: enabled }),
      setHiddenAdminTools: (enabled) => set({ hiddenAdminTools: enabled }),
      setHiddenTripleDotMenus: (enabled) => set({ hiddenTripleDotMenus: enabled }),
      setPrivateWorkspaceMode: (enabled) => set({ privateWorkspaceMode: enabled }),
      setSecureViewingMode: (enabled) => set({ secureViewingMode: enabled }),
      setHiddenStorageProtection: (enabled) => set({ hiddenStorageProtection: enabled }),
      
      // Get enabled authentication methods
      getEnabledMethods: () => {
        const state = get();
        const methods = [];
        if (state.passwordEnabled) methods.push("password");
        if (state.faceLockEnabled) methods.push("faceLock");
        if (state.fingerprintEnabled) methods.push("fingerprint");
        return methods;
      },
      
      // Clear all security data
      clearSecurityData: () => set({
        passwordHash: "",
        fingerprintData: null,
        faceData: null,
        recoveryCodes: [],
        failedAttempts: 0,
        recentActivity: []
      })
    }),
    { name: "devcloud-security" }
  )
);
