import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { LoginPage } from "@/pages/LoginPage";
import { PrivacyNoticePage } from "@/pages/PrivacyNoticePage";
import { SessionSummaryPage } from "@/pages/SessionSummaryPage";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { useReadingSettings } from "@/hooks/useReadingSettings";
import {
  aceptarAviso,
  EcosApiError,
  isDemoModeEnabled,
  resetDemoState,
  terminarSesion,
  validarEstudiante,
} from "@/lib/ecosApi";
import type { CloseReason, SessionSummary, StudentInfo, StudentSubject } from "@/lib/types";

const WorkspacePage = lazy(() => import("@/pages/WorkspacePage"));

const SESSION_CODE_KEY = "ecos_student_code";

type Screen = "login" | "privacy" | "workspace" | "summary";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Entrar · Ecos" },
      {
        name: "description",
        content:
          "Ecos · Tutor académico te guía con tus materias del colegio para que aprendas por tu cuenta.",
      },
      { property: "og:title", content: "Ecos · Tutor académico" },
      {
        property: "og:description",
        content: "Tu acompañante para aprender con tus materias del colegio.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  const isOnline = useOnlineStatus();
  const { settings, updateSettings, resetSettings } = useReadingSettings();

  const [isDemo, setIsDemo] = useState(false);

  const [screen, setScreen] = useState<Screen>("login");
  const [student, setStudent] = useState<StudentInfo | null>(null);
  const [subjects, setSubjects] = useState<StudentSubject[]>([]);

  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [privacyLoading, setPrivacyLoading] = useState(false);
  const [privacyError, setPrivacyError] = useState<string | null>(null);

  const [summary, setSummary] = useState<SessionSummary | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [closedByInactivity, setClosedByInactivity] = useState(false);
  const [lastCloseArgs, setLastCloseArgs] = useState<{
    chatId: string | null;
    sessionId: string;
    reason: CloseReason;
  } | null>(null);
  const [modeSelectKey, setModeSelectKey] = useState(0);

  useEffect(() => {
    setIsDemo(isDemoModeEnabled());
  }, []);

  // Actualiza el título de la pestaña según la pantalla
  useEffect(() => {
    const titles: Record<Screen, string> = {
      login: "Entrar · Ecos",
      privacy: "Antes de empezar · Ecos",
      workspace: "Chat · Ecos",
      summary: "Resumen · Ecos",
    };
    document.title = titles[screen];
  }, [screen]);

  const handleEnter = useCallback(async (code?: string) => {
    setLoginError(null);
    const studentCode = isDemoModeEnabled() ? "EST-001" : code;
    if (!studentCode) return;
    setLoginLoading(true);
    try {
      const res = await validarEstudiante(studentCode);
      if (!res.valido || !res.estudiante) {
        setLoginError("No encontramos ese código. Revísalo o pregúntale a tu profe.");
        return;
      }
      const schoolSubjects = res.materias?.length
        ? res.materias
        : res.materia
          ? [{ id: res.materia.id, nombre: res.materia.nombre }]
          : [];
      if (!schoolSubjects.length) throw new Error("Missing subjects");
      try {
        window.sessionStorage.setItem(SESSION_CODE_KEY, res.estudiante.codigo);
      } catch {
        /* Private browsing */
      }
      setStudent(res.estudiante);
      setSubjects(schoolSubjects);
      setScreen(res.aviso_aceptado ? "workspace" : "privacy");
    } catch (err) {
      setLoginError(
        err instanceof EcosApiError
          ? err.message
          : "No pudimos conectar con Ecos. Intenta de nuevo.",
      );
    } finally {
      setLoginLoading(false);
    }
  }, []);

  const handleAcceptPrivacy = useCallback(async () => {
    if (!student) return;
    setPrivacyLoading(true);
    setPrivacyError(null);
    try {
      await aceptarAviso(student.codigo);
      setScreen("workspace");
    } catch (err) {
      setPrivacyError(
        err instanceof EcosApiError
          ? err.message
          : "No pudimos conectar con Ecos. Intenta de nuevo.",
      );
    } finally {
      setPrivacyLoading(false);
    }
  }, [student]);

  const runCloseSession = useCallback(
    async (chatId: string | null, sessionId: string, reason: CloseReason) => {
      if (!student) return;
      setLastCloseArgs({ chatId, sessionId, reason });
      setClosedByInactivity(reason === "inactividad");
      setScreen("summary");
      setSummary(null);
      setSummaryLoading(true);
      setSummaryError(null);
      try {
        const res = await terminarSesion({
          codigo: student.codigo,
          chat_id: chatId,
          session_id: sessionId,
          motivo: reason,
        });
        setSummary(res);
      } catch (err) {
        setSummaryError(
          err instanceof EcosApiError
            ? err.message
            : "No pudimos conectar con Ecos. Intenta de nuevo.",
        );
      } finally {
        setSummaryLoading(false);
      }
    },
    [student],
  );

  const handleExit = useCallback(
    async (chatId: string | null, sessionId: string | null) => {
      if (student && sessionId) {
        void terminarSesion({
          codigo: student.codigo,
          chat_id: chatId,
          session_id: sessionId,
          motivo: "salir",
        }).catch(() => {});
      }
      try {
        window.sessionStorage.removeItem(SESSION_CODE_KEY);
      } catch {
        // Ignora errores de almacenamiento
      }
      setStudent(null);
      setSubjects([]);
      setLastCloseArgs(null);
      setPrivacyError(null);
      setSummaryError(null);
      resetDemoState();
      setSummary(null);
      setLoginError(null);
      setScreen("login");
    },
    [student],
  );

  if (screen === "login") {
    return (
      <LoginPage
        isDemo={isDemo}
        isOnline={isOnline}
        isSubmitting={loginLoading}
        serverError={loginError}
        onEnter={(code) => void handleEnter(code)}
      />
    );
  }

  if (screen === "privacy") {
    return (
      <PrivacyNoticePage
        isSubmitting={privacyLoading}
        error={privacyError}
        onAccept={() => void handleAcceptPrivacy()}
        onRetry={() => void handleAcceptPrivacy()}
      />
    );
  }

  if (screen === "summary") {
    return (
      <SessionSummaryPage
        summary={summary}
        isLoading={summaryLoading}
        closedByInactivity={closedByInactivity}
        error={summaryError}
        onRetry={() => {
          if (lastCloseArgs) {
            void runCloseSession(
              lastCloseArgs.chatId,
              lastCloseArgs.sessionId,
              lastCloseArgs.reason,
            );
          }
        }}
        onNewChat={() => {
          setModeSelectKey((k) => k + 1);
          setScreen("workspace");
        }}
        onExit={() => void handleExit(null, null)}
      />
    );
  }

  if (!student || !subjects.length) return null;

  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-background px-4">
          <p className="text-base font-medium text-muted-foreground">
            Abriendo tu espacio de Ecos…
          </p>
        </div>
      }
    >
      <WorkspacePage
        student={student}
        subjects={subjects}
        isDemo={isDemo}
        isOnline={isOnline}
        readingSettings={settings}
        onUpdateReading={updateSettings}
        onResetReading={resetSettings}
        onEndSession={(chatId, sid, reason) => void runCloseSession(chatId, sid, reason)}
        onExit={(chatId, sid) => void handleExit(chatId, sid)}
        initialModeSelectKey={modeSelectKey}
      />
    </Suspense>
  );
}
