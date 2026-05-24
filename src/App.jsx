import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";

import AccountPage from "./pages/AccountPage";
import EditingStudioPage from "./pages/EditingStudioPage";
import PageThree from "./pages/PageThree";
import PageTwo from "./pages/PageTwo";
import SecurityCenterPage from "./pages/SecurityCenterPage";
import SettingsPage from "./pages/SettingsPage";

import AuthenticationFlow from "./components/security/AuthenticationFlow";
import FrontPage from "./components/FrontPage";
import Sidebar from "./components/Sidebar";
import ToastContainer from "./components/ToastContainer";
import WorkspacePage from "./components/WorkspacePage";

import TopBar from "./layouts/TopBar";

import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";
import { useSettingsEffects } from "./hooks/useSettingsEffects";

import { LanguageProvider } from "./contexts/LanguageProvider";
import { SettingsProvider } from "./contexts/SettingsContext";
import { ThemeProvider } from "./contexts/ThemeContext";

import { createRestorePoint } from "./engines/backupEngine";
import { useAppStore } from "./stores/useAppStore";
import { useEditingStore } from "./stores/useEditingStore";
import { useNotificationStore } from "./stores/useNotificationStore";
import { useSecurityStore } from "./stores/useSecurityStore";
    // keep silent to avoid UI disruption
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}) {}

const SettingsBootFallback = ({ children }) => {
  // Minimal wrapper to avoid crash from bad settings
  return children;
};
import {
  clearSettingsHash,
  parseSettingsHash,
  setSettingsHash,
} from "./utils/settingsRoute";

export default function App() {
  const {
    view,
    activeNav,
    workspace,
    sidebarOpen,
    setView,
    setActiveNav,
    setWorkspace,
    clearWorkspace,
    setSidebarOpen,
    toggleSidebar,
    setSettingsSection,
  } = useAppStore();
const passwordEnabled = useSecurityStore((s) => s.passwordEnabled);
const passwordHash = useSecurityStore((s) => s.passwordHash);
const fingerprintEnabled = useSecurityStore((s) => s.fingerprintEnabled);
const faceLockEnabled = useSecurityStore((s) => s.faceLockEnabled);
const getEnabledMethods = useSecurityStore((s) => s.getEnabledMethods);
  
  // Page switching state
  const [currentPage, setCurrentPage] = useState("one"); // "one", "two", or "three"
  
  // Authentication state
  const [requireAuth, setRequireAuth] = useState(false);
  const [authMode, setAuthMode] = useState("authenticate"); // "authenticate", "setup", "confirm"
  const [hasAuthenticated, setHasAuthenticated] = useState(false);

  // Handler to switch to Page Two
  const goToPageTwo = useCallback(() => {
    setCurrentPage("two");
    clearWorkspace();
  }, [clearWorkspace]);

  // Handler to switch to Page Three (Account)
  const goToPageThree = useCallback(() => {
    setCurrentPage("three");
    clearWorkspace();
  }, [clearWorkspace]);

  // Handler to switch to Page One
  const goToPageOne = useCallback(() => {
    setCurrentPage("one");
  }, []);

  // Authentication handlers
  const handleAuthComplete = useCallback(() => {
    setRequireAuth(false);
    setHasAuthenticated(true);
    sessionStorage.setItem('security_authenticated', 'true');
  }, []);

  const handleAuthCancel = useCallback(() => {
    setRequireAuth(false);
    // Navigate back to safe page
    setView("front");
    setActiveNav("programming");
  }, [setView, setActiveNav]);

  const triggerAuthentication = useCallback((mode = "authenticate") => {
    setAuthMode(mode);
    setRequireAuth(true);
  }, []);

  // Hash-driven navigation for reliable sidebar <-> content synchronization.
  // (settings hash is handled separately by utils/settingsRoute.js)
  const viewFromHash = (hash) => {
    const h = (hash ?? window.location.hash ?? "").replace(/^#/, "");
    const match = h.match(/^\/(front|workspace|settings|editing-studio|security|account)$/);
    return match?.[1] ?? null;
  };

  const activeNavFromView = (v) => {
    const map = {
      front: "programming",
      workspace: "workspace",
      settings: "settings",
      "editing-studio": "editing-studio",
      security: "security",
      account: "account",
    };
    return map[v] ?? "programming";
  };

  // Handler to switch pages based on view
  const handleViewChange = useCallback(
    (nextView) => {
      if (nextView === "account") {
        goToPageThree();
      } else if (nextView === "settings" || nextView === "editing-studio" || nextView === "security") {
        goToPageTwo();
      } else {
        goToPageOne();
      }
    },
    [goToPageThree, goToPageTwo, goToPageOne]
  );

  const setAppHashView = (nextView) => {
    const nextHash = `#/${nextView}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
  };

  const layout = useEditingStore((s) => s.layout);
  const settings = useSettingsStore((s) => s.settings);
  const ensureWorkspace = useWorkspaceStore((s) => s.ensureWorkspace);
  const workspaces = useWorkspaceStore((s) => s.workspaces);
  const pushToast = useNotificationStore((s) => s.push);

  useSettingsEffects();

  const [floatingSidebar, setFloatingSidebar] = useState(
    () => window.matchMedia("(max-width: 1023px)").matches
  );
  const [booted, setBooted] = useState(() => !(settings?.general?.startupAnimation ?? true));
  // Check authentication status on mount and trigger if needed
  useEffect(() => {
    const isAuthenticated = sessionStorage.getItem('security_authenticated') === 'true';
    const methods = getEnabledMethods();
    
    if (methods.length === 0) {
      // No security methods enabled, proceed directly
      setHasAuthenticated(true);
    } else if (!isAuthenticated) {
      // Has methods but not authenticated, trigger auth
      triggerAuthentication('authenticate');
    } else {
      setHasAuthenticated(true);
    }
  }, [triggerAuthentication, getEnabledMethods, passwordEnabled, fingerprintEnabled, faceLockEnabled]);

  useEffect(() => {
    if (!(settings?.general?.startupAnimation ?? true)) return;
    const t = setTimeout(() => setBooted(true), 800);
    return () => clearTimeout(t);
  }, [settings?.general?.startupAnimation]);

  useEffect(() => {
    useSettingsStore.getState().hydrate();

    // settings section deep link remains supported
    const hashSection = parseSettingsHash();
    if (hashSection) {
      setSettingsSection(hashSection);
      setView("settings");
      setActiveNav("settings");
    }

    // view deep link
    const initialView = viewFromHash(window.location.hash);
    if (initialView) {
      setView(initialView);
      setActiveNav(activeNavFromView(initialView));
    } else if (!hashSection) {
      // default behavior
      setView("front");
      setActiveNav("programming");
    }

    const mq = window.matchMedia("(max-width: 1023px)");
    const onChange = () => {
      setFloatingSidebar(mq.matches);
      setSidebarOpen(!mq.matches);
    };
    onChange();
    mq.addEventListener("change", onChange);

    const onHashChange = () => {
      const v = viewFromHash(window.location.hash);
      if (v) {
        setView(v);
        setActiveNav(activeNavFromView(v));
      }
    };
    window.addEventListener("hashchange", onHashChange);

    return () => {
      mq.removeEventListener("change", onChange);
      window.removeEventListener("hashchange", onHashChange);
    };
  }, [setSidebarOpen, setView, setActiveNav, setSettingsSection]);

  useEffect(() => {
    if (!settings.backup.autoBackup) return;
    const ms =
      settings.backup.frequency === "Hourly"
        ? 3600_000
        : settings.backup.frequency === "Weekly"
          ? 604800_000
          : 86400_000;
    const id = setInterval(() => {
      createRestorePoint("Auto backup", {
        settings: useSettingsStore.getState().settings,
        workspaces,
      });
      useSettingsStore.setState((s) => ({
        settings: {
          ...s.settings,
          backup: {
            ...s.settings.backup,
            lastBackup: new Date().toLocaleString(),
          },
        },
      }));
      if (settings.notifications.backupAlerts) {
        pushToast({ type: "backup", title: "Auto Backup", message: "Snapshot saved" });
      }
    }, ms);
    return () => clearInterval(id);
  }, [settings.backup.autoBackup, settings.backup.frequency, settings.notifications.backupAlerts, workspaces, pushToast]);

  const openSettings = useCallback(() => {
    setView("settings");
    setActiveNav("settings");
    setAppHashView("settings");
    setSettingsHash(useAppStore.getState().settingsSection || "general");
  }, [setView, setActiveNav]);

  useKeyboardShortcuts({ onOpenSettings: openSettings });

  const openLibraryWorkspace = useCallback(
    (language, library) => {
      const kind = library ? "library" : "database";
      const key = getWorkspaceKey({ language, library, kind });
      ensureWorkspace(key, { language, library, kind });
      setWorkspace({ language, library, kind });
      setActiveNav("workspace");
      setView("workspace");
      if (floatingSidebar) setSidebarOpen(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [ensureWorkspace, setWorkspace, setActiveNav, setView, setSidebarOpen, floatingSidebar]
  );

  const handleGlobalSearch = useCallback(
    (item) => {
      if (!item?.action) return;
      const { action } = item;
      if (action.kind === "library" || action.kind === "database") {
        openLibraryWorkspace(action.language, action.library);
      } else if (action.kind === "workspace-file" && action.meta) {
        openLibraryWorkspace(action.meta.language, action.meta.library);
      }
    },
    [openLibraryWorkspace]
  );

  const closeWorkspace = useCallback(() => {
    clearWorkspace();
    setView("front");
    setActiveNav("programming");
    setAppHashView("front");
  }, [clearWorkspace, setView, setActiveNav]);

  const navigate = useCallback(
    (item) => {
      if (item?.id === "__toggle__") {
        toggleSidebar();
        return;
      }

      // Fallback mapping to guarantee correct view switching even if `item.view`
      // is missing/undefined at runtime.
      const viewById = {
        programming: "front",
        databases: "front",
        storage: "front",
        workspace: "workspace",
        settings: "settings",
        "editing-studio": "editing-studio",
        security: "security",
        account: "account",
      };

      const nextView = item?.view ?? viewById[item?.id];

      // Update view state immediately to trigger re-render
      setView(nextView);
      setActiveNav(item.id);

      // Update URL hash
      setAppHashView(nextView);

      // Switch to appropriate page based on view
      handleViewChange(nextView);

      if (nextView === "front") {
        clearWorkspace();
        if (item.section) {
          setTimeout(() => {
            document.getElementById(item.section)?.scrollIntoView({
              behavior: "smooth",
              block: "start",
            });
          }, 100);
        }
      } else if (nextView === "workspace") {
        if (!workspace) {
          // No workspace selected: keep the established behavior
          setView("front");
          setAppHashView("front");
        }
      } else if (nextView === "settings") {
        clearWorkspace();
        setSettingsHash(useAppStore.getState().settingsSection || "general");
      } else if (nextView === "account") {
        clearWorkspace();
      } else if (nextView === "editing-studio") {
        clearWorkspace();
      } else if (nextView === "security") {
        clearWorkspace();
      } else if (nextView && nextView !== "workspace") {
        clearWorkspace();
      }

      if (floatingSidebar) setSidebarOpen(false);
    },
    [
      toggleSidebar,
      setActiveNav,
      setView,
      clearWorkspace,
      workspace,
      floatingSidebar,
      setSidebarOpen,
    ]
  );

  const goBack = () => {
    clearSettingsHash();
    setView("front");
    setActiveNav("programming");
    clearWorkspace();
    setAppHashView("front");
  };

  return (
    <SettingsProvider>
      <ThemeProvider>
        <LanguageProvider>
          {/* Authentication Flow Overlay - Entry Gate */}
          <AnimatePresence>
            {requireAuth && (
              <AuthenticationFlow
                mode={authMode}
                onComplete={handleAuthComplete}
                onCancel={handleAuthCancel}
              />
            )}
          </AnimatePresence>

          {/* Main App Content - Only shown after authentication */}
          {!requireAuth && (
            <div
              className={`app-root relative min-h-screen overflow-x-hidden text-[#e8f4ff] ${booted ? "app-booted" : "app-booting"}`}
              style={{ background: "var(--dashboard-bg, #050816)" }}
            >
              <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
                <div className="absolute -left-32 top-0 h-[480px] w-[480px] rounded-full bg-[rgba(0,191,255,0.08)] blur-[120px]" />
                <div className="absolute right-0 top-1/3 h-[360px] w-[360px] rounded-full bg-[rgba(0,100,200,0.06)] blur-[100px]" />
              </div>

              {currentPage === "one" && (
                <Sidebar
                  activeNav={activeNav}
                  onNavClick={navigate}
                  open={sidebarOpen}
                  onClose={() => setSidebarOpen(false)}
                  width={layout.sidebarWidth}
                  floating={floatingSidebar}
                />
              )}

              {/* Control Center button to navigate to Page Two */}
              {currentPage === "one" && (
                <div className="absolute right-4 top-4 z-50">
                  <motion.button
                    type="button"
                    onClick={goToPageTwo}
                    className="flex items-center justify-center gap-2 rounded-xl border border-[rgba(0,191,255,0.35)] bg-[rgba(0,191,255,0.06)] px-4 py-2.5 text-sm font-semibold text-[#7de3ff] transition-all"
                    whileHover={{ boxShadow: "0 0 28px rgba(0,191,255,0.35)" }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <span>Control Center</span>
                  </motion.button>
                </div>
              )}

              <main
                className="relative z-10 min-h-screen transition-[padding] duration-300"
                style={{
                  paddingLeft:
                    currentPage === "two" || currentPage === "three"
                      ? 0
                      : sidebarOpen && !floatingSidebar
                      ? layout.sidebarWidth
                      : floatingSidebar
                      ? 16
                      : 56,
                }}
              >
                {currentPage === "two" ? (
                  <PageTwo onBack={goToPageOne} />
                ) : currentPage === "three" ? (
                  <PageThree onBack={goToPageOne} />
                ) : (
                  <div className="mx-auto max-w-[1400px] px-4 py-6 md:px-8 lg:px-10">
                    <TopBar onGlobalNavigate={handleGlobalSearch} />
                    <AnimatePresence mode="wait" initial={false}>
                    {view === "workspace" ? (
                      workspace ? (
                        <WorkspacePage
                          key={`view-workspace-${workspace.language}-${workspace.library}`}
                          workspace={workspace}
                          onBack={closeWorkspace}
                        />
                      ) : (
                        <motion.div
                          key="view-workspace-empty"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.25 }}
                          className="pb-16"
                        >
                          <div className="glass-panel rounded-2xl p-10 text-center">
                            <div className="mx-auto mb-4 h-14 w-14 rounded-2xl border border-[rgba(0,191,255,0.35)] bg-[rgba(0,191,255,0.06)] shadow-[0_0 28px_rgba(0,191,255,0.18)]" />
                            <h2 className="text-2xl font-bold text-white">Workspace</h2>
                            <p className="mt-2 text-sm text-[#8ba4b8]">
                              Workspace tools are not configured yet.
                            </p>
                            <p className="mt-3 text-xs text-[#6d8fa8]">
                              Select a library or database to load your workspace modules.
                            </p>
                          </div>
                        </motion.div>
                      )
                    ) : view === "settings" ? (
                      <SettingsPage key="view-settings" onBack={goBack} />
                    ) : view === "account" ? (
                      <AccountPage key="view-account" onBack={goBack} />
                    ) : view === "editing-studio" ? (
                      <EditingStudioPage key="view-editing-studio" onBack={goBack} />
                    ) : view === "security" ? (
                      <SecurityCenterPage key="view-security" onBack={goBack} />
                    ) : view === "front" ? (
                      <motion.div
                        key="view-front"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, x: -24 }}
                        transition={{ duration: 0.35 }}
                      >
                        <FrontPage
                          onLibraryClick={openLibraryWorkspace}
                          onDatabaseClick={(db) => openLibraryWorkspace(db, "")}
                        />
                      </motion.div>
                    ) : (
                      <motion.div
                        key="view-unknown"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.25 }}
                        className="pb-16"
                      >
                        <div className="glass-panel rounded-2xl p-10 text-center">
                          <h2 className="text-2xl font-bold text-white">Module Unavailable</h2>
                          <p className="mt-2 text-sm text-[#8ba4b8]">
                            This section can't be loaded right now.
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                )}
              </main>

              <ToastContainer />
            </div>
          )}
        </LanguageProvider>
      </ThemeProvider>
    </SettingsProvider>
  );
}

