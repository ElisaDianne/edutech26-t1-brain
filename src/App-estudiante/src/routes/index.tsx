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
  terminarSesion,
  validarEstudiante,
} from "@/lib/ecosApi";
import type { CloseReason, SessionSummary, StudentInfo, SubjectInfo } from "@/lib/types";

const WorkspacePage = lazy(() => import("@/pages/WorkspacePage"));

const SESSION_CODE_KEY = "ecos_student_code";
const DEFAULT_MATERIA_ID = "matematica-8vo";

type Screen = "login" | "privacy" | "workspace" | "summary";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Entrar · Ecos" },
      {
        name: "description",
        content:
          "Ecos · Tutor académico te guía paso a paso en Matemática de 8vo EGB para que aprendas por tu cuenta.",
      },
      { property: "og:title", content: "Ecos · Tutor académico" },
      {
        property: "og:description",
        content: "Tu acompañante para aprender Matemática por tu cuenta.",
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

  const [materiaId, setMateriaId] = useState<string>(DEFAULT_MATERIA_ID);
  const [isDemo, setIsDemo] = useState(false);

  const [screen, setScreen] = useState<Screen>("login");
  const [student, setStudent] = useState<StudentInfo | null>(null);
  const [subject, setSubject] = useState<SubjectInfo | null>(null);
  const [materiaInvalida, setMateriaInvalida] = useState(false);

  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [lastTriedCode, setLastTriedCode] = useState<string | null>(null);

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

  // Lee parámetros de la URL en el cliente (sin hydration mismatch)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const demoActive = isDemoModeEnabled();
    const rawMateria = params.get("materia")?.trim() || DEFAULT_MATERIA_ID;
    setIsDemo(demoActive);
    setMateriaId(rawMateria);
    setMateriaInvalida(demoActive && rawMateria !== DEFAULT_MATERIA_ID);
  }, []);

  const handleGoDefaultMateria = useCallback(() => {
    setMateriaId(DEFAULT_MATERIA_ID);
    setMateriaInvalida(false);
    setLoginError(null);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("materia", DEFAULT_MATERIA_ID);
      window.history.replaceState(null, "", url.toString());
    }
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

  const handleValidateCode = useCallback(
    async (code: string) => {
      if (!materiaId) return;
      setLastTriedCode(code);
      setLoginLoading(true);
      setLoginError(null);
      try {
        const res = await validarEstudiante(code, materiaId);
        if (res.materiaInvalida) {
          setMateriaInvalida(true);
          return;
        }
        if (!res.valido || !res.estudiante || !res.materia) {
          setLoginError("No encontramos ese código. Revísalo o pregúntale a tu profe.");
          return;
        }
        try {
          window.sessionStorage.setItem(SESSION_CODE_KEY, res.estudiante.codigo);
        } catch {
          // Ignora si sessionStorage no está disponible
        }
        setStudent(res.estudiante);
        setSubject(res.materia);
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
    },
    [materiaId],
  );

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
        try {
          await terminarSesion({
            codigo: student.codigo,
            chat_id: chatId,
            session_id: sessionId,
            motivo: "salir",
          });
        } catch {
          // Siempre limpia y vuelve a entrada aunque falle la red
        }
      }
      try {
        window.sessionStorage.removeItem(SESSION_CODE_KEY);
      } catch {
        // Ignora errores de almacenamiento
      }
      setStudent(null);
      setSubject(null);
      setSummary(null);
      setLoginError(null);
      setScreen("login");
    },
    [student],
  );

  if (screen === "login") {
    return (
      <LoginPage
        materiaInfo={subject}
        materiaInvalida={materiaInvalida}
        isDemo={isDemo}
        isOnline={isOnline}
        isSubmitting={loginLoading}
        serverError={loginError}
        onSubmitCode={(code) => void handleValidateCode(code)}
        onRetry={() => {
          if (lastTriedCode) void handleValidateCode(lastTriedCode);
        }}
        onGoDefaultMateria={handleGoDefaultMateria}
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

  if (!student || !subject) return null;

  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-background px-4">
          <p className="text-base font-medium text-muted-foreground">Abriendo tu espacio de Ecos…</p>
        </div>
      }
    >
      <WorkspacePage
        student={student}
        subject={subject}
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
