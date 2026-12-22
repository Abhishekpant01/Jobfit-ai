"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  BarChart3,
  Bot,
  ChevronLeft,
  ChevronRight,
  FileText,
  History,
  LayoutDashboard,
  LogOut,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import ChatSection from "./ChatSection";
import { extractResumeText } from "./resumeText";
import { getSupabaseBrowserClient } from "../lib/supabase/client";

const pages = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "History", icon: History },
];

function renderAnalysisResponse(response) {
  return response
    .replace(/\r\n?/g, "\n")
    .split(/\n{2,}/)
    .filter(Boolean)
    .map((paragraph, index) => {
      const lines = paragraph.split("\n");
      const heading = lines[0].match(
        /^(Overall fit|What is working|What to improve):\s*(.*)$/i,
      );
      if (!heading) return <p key={index}>{paragraph}</p>;

      const content = [heading[2], ...lines.slice(1)].filter(Boolean).join("\n");
      return (
        <section className="analysis-response-section" key={index}>
          <h4>{heading[1]}</h4>
          <p>{content}</p>
        </section>
      );
    });
}

export default function WelcomeSection() {
  const [user, setUser] = useState(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isSignOutModalOpen, setIsSignOutModalOpen] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [authNotice, setAuthNotice] = useState("");
  const [failedAvatarUrl, setFailedAvatarUrl] = useState("");
  const [activePage, setActivePage] = useState("Dashboard");
  const [prompt, setPrompt] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [resumePreviewUrl, setResumePreviewUrl] = useState("");
  const [history, setHistory] = useState([]);
  const [historyNotice, setHistoryNotice] = useState("");
  const [selectedHistory, setSelectedHistory] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisNotice, setAnalysisNotice] = useState("");
  const [signOutError, setSignOutError] = useState("");
  const [showExpectedQuestions, setShowExpectedQuestions] = useState(false);
  const [isSmallScreen, setIsSmallScreen] = useState(false);
  const supabaseRef = useRef(null);
  const historyCarouselRef = useRef(null);
  const userName =
    [
      user?.user_metadata?.full_name,
      user?.user_metadata?.name,
      user?.email?.split("@")[0],
    ].find((name) => typeof name === "string" && name.trim())?.trim() || "Account";
  const isLoggedIn = Boolean(user?.id);
  const userInitial = isLoggedIn ? userName[0].toUpperCase() : "G";
  const userLabel = isLoggedIn ? `Signed in as ${userName}` : "Guest, not signed in";
  const avatarCandidate = user?.user_metadata?.avatar_url || user?.user_metadata?.picture;
  const userAvatarUrl =
    typeof avatarCandidate === "string" &&
    /^https:\/\/(?:[a-z\d-]+\.)*googleusercontent\.com(?:\/|$)/i.test(avatarCandidate)
      ? avatarCandidate
      : "";
  const showUserAvatar = Boolean(userAvatarUrl && failedAvatarUrl !== userAvatarUrl);

  useEffect(() => {
    let isMounted = true;
    let subscription;
    let initializationErrorTimer;

    try {
      const supabase = getSupabaseBrowserClient();
      supabaseRef.current = supabase;
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        if (!isMounted) return;

        const authenticatedUser = session?.user ?? null;
        setUser(authenticatedUser);
        setIsAuthReady(true);
        setAuthNotice("");

        if (authenticatedUser) {
          setIsAuthModalOpen(false);
          fetch("/api/history")
            .then(async (response) => {
              const result = await response.json();
              if (!response.ok) {
                throw new Error(result.error || "Could not load your analysis history.");
              }
              return result;
            })
            .then((result) => {
              if (!isMounted) return;
              if (Array.isArray(result.history)) setHistory(result.history);
              setHistoryNotice(
                result.configured === false
                  ? "MongoDB is not configured; analysis history will not persist across sessions."
                  : "",
              );
            })
            .catch((error) => {
              if (isMounted) {
                setHistoryNotice(
                  error instanceof Error ? error.message : "Could not load your analysis history.",
                );
              }
            });
        } else {
          setHistory([]);
          setHistoryNotice("");
        }
      });
      subscription = data.subscription;
    } catch (error) {
      const notice =
        error instanceof Error ? error.message : "Could not initialize Supabase authentication.";
      initializationErrorTimer = window.setTimeout(() => {
        if (!isMounted) return;
        setAuthNotice(notice);
        setIsAuthReady(true);
      }, 0);
    }

    return () => {
      isMounted = false;
      window.clearTimeout(initializationErrorTimer);
      subscription?.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!isAuthModalOpen && !isSignOutModalOpen) return undefined;

    function closeModalWithEscape(event) {
      if (event.key !== "Escape" || isSigningOut) return;
      setIsAuthModalOpen(false);
      setIsSignOutModalOpen(false);
    }

    window.addEventListener("keydown", closeModalWithEscape);
    return () => window.removeEventListener("keydown", closeModalWithEscape);
  }, [isAuthModalOpen, isSignOutModalOpen, isSigningOut]);

  useEffect(() => {
    const previewUrl = resumePreviewUrl;
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [resumePreviewUrl]);

  useEffect(() => {
    const storageKey = "job-fit-ai-welcome-spoken";
    try {
      if (window.localStorage.getItem(storageKey) === "true") return undefined;
    } catch (error) {
      console.warn("Could not read the Job Fit AI welcome preference:", error);
    }

    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      return undefined;
    }

    let isSpeaking = false;
    function speakWelcome() {
      if (isSpeaking) return;
      isSpeaking = true;

      const utterance = new window.SpeechSynthesisUtterance(
        "Welcome to Job Fit AI. Upload your resume and the job description for the role you want to apply for. Our AI will estimate how well your resume matches the role and share suggestions to improve it.",
      );
      utterance.lang = "en-IN";
      utterance.rate = 0.96;
      utterance.onstart = () => {
        try {
          window.localStorage.setItem(storageKey, "true");
        } catch (error) {
          console.warn("Could not save the Job Fit AI welcome preference:", error);
        }
        window.removeEventListener("pointerdown", speakWelcome);
        window.removeEventListener("keydown", speakWelcome);
      };
      utterance.onerror = () => {
        isSpeaking = false;
      };
      window.speechSynthesis.speak(utterance);
    }

    window.addEventListener("pointerdown", speakWelcome);
    window.addEventListener("keydown", speakWelcome);
    return () => {
      window.removeEventListener("pointerdown", speakWelcome);
      window.removeEventListener("keydown", speakWelcome);
    };
  }, []);

  useEffect(() => {
    if (!selectedHistory) return undefined;

    function closeHistoryWithEscape(event) {
      if (event.key === "Escape") setSelectedHistory(null);
    }

    window.addEventListener("keydown", closeHistoryWithEscape);
    return () => window.removeEventListener("keydown", closeHistoryWithEscape);
  }, [selectedHistory]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 820px)");
    const updateScreenSize = () => setIsSmallScreen(mediaQuery.matches);

    updateScreenSize();
    mediaQuery.addEventListener("change", updateScreenSize);
    return () => mediaQuery.removeEventListener("change", updateScreenSize);
  }, []);

  function openAuthModal() {
    if (supabaseRef.current) setAuthNotice("");
    setIsAuthModalOpen(true);
  }

  function openSignOutModal() {
    setSignOutError("");
    setIsSignOutModalOpen(true);
  }

  function requireSignIn(event) {
    if (isLoggedIn) return;

    event.preventDefault();
    event.stopPropagation();
    if (event.target instanceof HTMLInputElement && event.target.type === "file") {
      event.target.value = "";
    }
    if (!isAuthReady) setAuthNotice("Checking your sign-in status. Please try again in a moment.");
    setIsAuthModalOpen(true);
  }

  async function signInWithGoogle() {
    if (!supabaseRef.current) {
      setAuthNotice("Supabase authentication is not configured. Check your environment variables.");
      return;
    }

    setIsSigningIn(true);
    setAuthNotice("");
    try {
      const { error } = await supabaseRef.current.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: window.location.origin },
      });

      if (error) throw error;
    } catch (error) {
      setAuthNotice(
        error instanceof Error ? error.message : "Google sign-in failed. Please try again.",
      );
      setIsSigningIn(false);
    }
  }

  async function signOut() {
    if (!supabaseRef.current) {
      setSignOutError("Supabase authentication is not available.");
      return;
    }

    setIsSigningOut(true);
    setSignOutError("");
    try {
      const { error } = await supabaseRef.current.auth.signOut();
      if (error) throw error;

      setIsSignOutModalOpen(false);
      setUser(null);
      setActivePage("Dashboard");
      setPrompt("");
      setResumeFile(null);
      setResumePreviewUrl("");
      setAnalysis(null);
      setHistory([]);
      setHistoryNotice("");
      setSelectedHistory(null);
      setAnalysisNotice("");
    } catch (error) {
      setSignOutError(
        error instanceof Error ? error.message : "Sign-out failed. Please try again.",
      );
    } finally {
      setIsSigningOut(false);
    }
  }

  async function createResumeFormData() {
    const formData = new FormData();
    formData.append("jobDescription", prompt.trim());
    formData.append("resumeName", resumeFile.name);

    if (
      resumeFile.type === "application/pdf" ||
      resumeFile.name.toLowerCase().endsWith(".pdf")
    ) {
      formData.append("resumeFile", resumeFile);
    } else {
      const resumeText = await extractResumeText(resumeFile);
      if (!resumeText.trim()) {
        throw new Error("Could not read the resume or job description.");
      }
      formData.append("resumeText", resumeText);
    }

    return formData;
  }

  async function analyzeResume() {
    if (!resumeFile && !prompt.trim()) {
      setAnalysisNotice("Upload a resume and add a job description.");
      return;
    }
    if (!resumeFile) {
      setAnalysisNotice("Upload your resume first.");
      return;
    }
    if (!prompt.trim()) {
      setAnalysisNotice("Add the job description first.");
      return;
    }

    setIsAnalyzing(true);
    setAnalysisNotice("");
    setShowExpectedQuestions(false);
    try {
      const formData = await createResumeFormData();

      const response = await fetch("/api/chat", {
        method: "POST",
        body: formData,
      });
      const analysisResult = await response.json();

      if (!response.ok) {
        throw new Error(analysisResult.error || "Resume analysis failed. Please try again.");
      }
      if (analysisResult.demoMode !== true && analysisResult.geminiConnected !== true) {
        throw new Error("Gemini did not confirm the analysis. Please try again.");
      }

      const result = {
        id: analysisResult.historyEntry?.id || `${Date.now()}-${resumeFile.name}`,
        resumeName: resumeFile.name,
        demoMode: analysisResult.demoMode === true,
        score: analysisResult.score,
        response: analysisResult.response,
        expectedInterviewQuestions: analysisResult.expectedInterviewQuestions || [],
        createdAt: analysisResult.historyEntry?.createdAt || new Date().toISOString(),
      };

      setAnalysis(result);
      setHistory((entries) => [result, ...entries]);
      const historyWarning =
        analysisResult.historySaved === false
          ? analysisResult.demoMode
            ? "Demo analysis is not saved to MongoDB."
            : "MongoDB is not configured or unavailable; this analysis is not saved to your history."
          : "";
      setHistoryNotice(historyWarning);
      setAnalysisNotice(historyWarning);
    } catch (error) {
      setAnalysisNotice(
        error instanceof Error
          ? error.message
          : "Resume analysis failed. Please try again.",
      );
    } finally {
      setIsAnalyzing(false);
    }
  }

  function scrollHistory(direction) {
    const carousel = historyCarouselRef.current;
    if (!carousel) return;
    const cardWidth = carousel.querySelector("li")?.getBoundingClientRect().width ?? 220;
    carousel.scrollBy({ left: direction * (cardWidth + 14), behavior: "smooth" });
  }

  return (
    <section
      className={`career-app${selectedHistory ? " has-history-modal" : ""}${isAuthModalOpen || isSignOutModalOpen ? " has-auth-modal" : ""}${isSmallScreen ? " is-small-screen" : ""}`}
      inert={isAuthModalOpen || isSignOutModalOpen || isSmallScreen}
      aria-hidden={isAuthModalOpen || isSignOutModalOpen || isSmallScreen}
    >
        <aside className="sidebar" id="career-sidebar" aria-label="Career tools">
          <div className="sidebar-header">
            <Link className="brand" href="/" aria-label="Job Fit AI home">
              <Image
                src="/job-fit-ai-logo.png"
                alt="Job Fit AI"
                width={210}
                height={140}
                priority
                unoptimized
                className="brand-logo"
              />
            </Link>
          </div>
          <nav className="tool-navigation" aria-label="Workspace navigation">
            {pages.map(({ label, icon: Icon }) => (
              <button
                className={`tool-link${activePage === label ? " is-active" : ""}`}
                key={label}
                onClick={() => {
                  if (!isLoggedIn) {
                    openAuthModal();
                    return;
                  }
                  setActivePage(label);
                }}
                type="button"
                aria-current={activePage === label ? "page" : undefined}
              >
                <Icon size={18} strokeWidth={1.8} />
                <span>{label}</span>
              </button>
            ))}
          </nav>
          <div className="sidebar-bottom">
            <div className="sidebar-social-links" aria-label="Follow Job Fit AI">
              <span className="sidebar-social-title">Let&apos;s Talk</span>
              <div className="sidebar-social-icons">
              <a href="https://www.linkedin.com/in/abhishek-pant-357975413/" target="_blank" rel="noreferrer" aria-label="LinkedIn" title="LinkedIn">
                <svg className="linkedin-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="2" y="2" width="20" height="20" rx="3" fill="#0A66C2" />
                  <text x="12" y="17.5" fill="#fff" fontFamily="Arial, sans-serif" fontSize="13" fontWeight="700" textAnchor="middle">in</text>
                </svg>
              </a>
              <a href="https://www.instagram.com/webtech_ropar?utm_source=qr&jplx=MTZkcmy4bDFjazg0cA==" target="_blank" rel="noreferrer" aria-label="Instagram" title="Instagram">
                <svg className="instagram-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <defs>
                    <linearGradient id="instagram-gradient" x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#FEDA75" />
                      <stop offset=".25" stopColor="#FA7E1E" />
                      <stop offset=".5" stopColor="#D62976" />
                      <stop offset=".75" stopColor="#962FBF" />
                      <stop offset="1" stopColor="#4F5BD5" />
                    </linearGradient>
                  </defs>
                  <rect x="3" y="3" width="18" height="18" rx="5" fill="url(#instagram-gradient)" />
                  <circle cx="12" cy="12" r="4.2" fill="none" stroke="#fff" strokeWidth="2" />
                  <circle cx="17.25" cy="6.75" r="1.15" fill="#fff" />
                </svg>
              </a>

              <a href="mailto:abhishekpant212@gmail.com?subject=Website%20Inquiry" aria-label="Email" title="Email">
                <svg className="email-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="2" y="4" width="20" height="16" rx="3" fill="#fff" stroke="#6a6a6a" strokeWidth="1.8" />
                  <path d="M3.5 6.5 12 13l8.5-6.5" fill="none" stroke="#d93025" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="m3.8 18.5 5.4-5.2M20.2 18.5l-5.4-5.2" fill="none" stroke="#4285f4" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </a>
              <a href="https://wa.me/6239547147" target="_blank" rel="noreferrer" aria-label="WhatsApp" title="WhatsApp">
                <svg className="whatsapp-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" fill="#25D366" />
                  <path d="M12 5a7 7 0 0 0-6 10.6l-.8 3.2 3.3-.9A7 7 0 1 0 12 5Z" fill="#fff" />
                  <path d="M8.4 7.8h1.7l.9 2.4-1.1 1a7.2 7.2 0 0 0 3 3l1-1.1 2.4.9v1.7c0 .6-.5 1.1-1.1 1.1a8.6 8.6 0 0 1-8-8c0-.6.5-1.1 1.2-1.1Z" fill="#25D366" />
                </svg>
              </a>
              <a href="https://pantorigin.vercel.app" target="_blank" rel="noreferrer" aria-label="Personal Website" title="Personal Website">
              <span className="sidebar-social-personal-icon" role="img" aria-label="P">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" fill="#000" />
                  <text x="12" y="17" fill="#fff" fontFamily="Arial, sans-serif" fontSize="14" fontWeight="700" textAnchor="middle">P</text>
                </svg>
              </span>
              </a>
              </div>
            </div>
            {isLoggedIn ? (
              <button
                className="signout-button"
                type="button"
                onClick={openSignOutModal}
                disabled={isSigningOut}
              >
                <LogOut size={17} strokeWidth={1.8} />
                <span>{isSigningOut ? "Signing out..." : "Sign out"}</span>
              </button>
            ) : (
              <button
                className="signout-button"
                type="button"
                onClick={openAuthModal}
                disabled={isSigningIn}
              >
                <UserRound size={17} strokeWidth={1.8} />
                <span>Sign in </span>
              </button>
            )}
          </div>
        </aside>

      {(activePage === "Dashboard" || activePage === "History") && (
        <div className="dashboard-video-layer" aria-hidden="true">
          <video src="/bg.mp4" autoPlay muted loop playsInline preload="metadata" />
        </div>
      )}
      <main
        className={`workspace${analysis && activePage === "Dashboard" ? " has-analysis" : ""}`}
        onClickCapture={requireSignIn}
        onChangeCapture={requireSignIn}
        onSubmitCapture={requireSignIn}
        onKeyDownCapture={(event) => {
          if (event.key === "Enter" || event.key === " ") requireSignIn(event);
        }}
      >
        {activePage === "Dashboard" && (
          <div className={`welcome-content${analysis ? " is-showing-analysis" : ""}`}>
            {!analysis && (
              <div className="welcome-heading">
                <h1>
                  {isLoggedIn
                    ? `Welcome back, ${userName}`
                    : "See how your resume matches the role"}
                </h1>
                <p>
                  {isLoggedIn
                    ? "Upload your resume, paste a target role, and get an instant match score with clear next steps."
                    : "Upload your resume and a job description to find your strongest matches and what to improve."}
                </p>
                <div className="welcome-trust-row" aria-label="How it works">
                  <span><strong>1.</strong> Upload resume  </span>
                  <span><strong>2.</strong> Paste job description  </span>
                  <span><strong>3.</strong> Get your ATS score</span>
                </div>
              </div>
            )}
            <div className="dashboard-bottom">
              {!analysis && !isAnalyzing ? (
                <div className="career-composer-layout">
                  <section className="career-composer" aria-label="Resume and job description">
                    <label className={`resume-upload-button${resumeFile ? " has-file" : ""}`}>
                      <input
                        type="file"
                        accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                        onChange={(event) => {
                          const selectedFile = event.target.files?.[0] || null;
                          setResumeFile(selectedFile);
                          setResumePreviewUrl(
                            selectedFile &&
                              (selectedFile.type === "application/pdf" ||
                                selectedFile.name.toLowerCase().endsWith(".pdf"))
                              ? URL.createObjectURL(selectedFile)
                              : "",
                          );
                          setAnalysisNotice("");
                        }}
                      />
                      <span className="resume-upload-icon"><FileText size={22} aria-hidden="true" /></span>
                      <span className="resume-upload-copy">
                        <strong>{resumeFile ? resumeFile.name : "Upload resume"}</strong>
                        <span>{resumeFile ? "Click to replace file" : "PDF, DOCX or TXT"}</span>
                      </span>
                    </label>
                    <ChatSection
                      prompt={prompt}
                      onPromptChange={(value) => {
                        setPrompt(value);
                        setAnalysisNotice("");
                      }}
                      onAnalyze={analyzeResume}
                      canAnalyze
                      isAnalyzing={isAnalyzing}
                    />
                  </section>

                  <aside className="ai-analysis-panel" aria-live="polite">
                    <button
                      className="side-analyze-button"
                      type="submit"
                      form="resume-analysis-form"
                      disabled={isAnalyzing}
                      aria-label="Analyze resume for this role"
                    >
                      <BarChart3 size={20} strokeWidth={2} />
                      <span>{isAnalyzing ? "Analyzing..." : "Analyze resume"}</span>
                    </button>
                    <p className="analyze-hint">Click the button below to analyze your resume.</p>
                  </aside>
                </div>
              ) : isAnalyzing ? (
                <section className="analysis-loading" role="status" aria-live="polite">
                  <span className="analysis-loading-orbit" aria-hidden="true">
                    <Sparkles size={24} />
                  </span>
                  <div className="analysis-loading-copy">
                    <small>Resume analysis</small>
                    <h2>Preparing your report</h2>
                    <p>Gemini is checking your resume against the role and preparing your match score and feedback.</p>
                    <div className="analysis-loading-steps">
                      <span>Score overview</span>
                      <span>Role fit</span>
                      <span>Writing feedback</span>
                    </div>
                  </div>
                </section>
              ) : (
                <section className="analysis-results" aria-live="polite">
                  <div className="analysis-results-header">
                    <span className="ai-analysis-icon"><BarChart3 size={21} strokeWidth={1.9} /></span>
                    <div>
                      <small>
                        {analysis.demoMode ? "Demo result · no Gemini request sent" : "AI resume analysis"}
                      </small>
                      <h2>{analysis.resumeName}</h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAnalysis(null);
                        setAnalysisNotice("");
                        setShowExpectedQuestions(false);
                      }}
                    >
                      Analyze another
                    </button>
                  </div>
                  <div className="analysis-results-layout">
                    <div className="analysis-score-column">
                      <div className="analysis-score-overview">
                        <div
                          className="analysis-score-ring"
                          style={{ "--score": analysis.score }}
                          role="img"
                          aria-label={`ATS match score: ${analysis.score} percent`}
                        >
                          <span><strong>{analysis.score}%</strong><small>ATS match</small></span>
                        </div>
                      </div>

                      {resumePreviewUrl && (
                        <aside className="analysis-preview">
                          <div className="analysis-preview-header">
                            <div>
                              <small>Resume preview</small>
                              <strong>{analysis.resumeName}</strong>
                            </div>
                            <a href={resumePreviewUrl} target="_blank" rel="noreferrer">
                              Open PDF
                            </a>
                          </div>
                          <iframe
                            className="analysis-preview-frame"
                            src={resumePreviewUrl}
                            title={`Preview of ${analysis.resumeName}`}
                          />
                        </aside>
                      )}
                    </div>

                    <section className="analysis-overview">
                      <div className="analysis-overview-title">
                        <Sparkles size={17} />
                        <h3>AI response</h3>
                      </div>
                      <div className="analysis-gemini-response">
                        {renderAnalysisResponse(analysis.response)}
                      </div>
                      {analysis.score >= 50 && analysis.expectedInterviewQuestions.length >= 20 && (
                        <>
                          <button
                            className="analysis-questions-button"
                            type="button"
                            aria-expanded={showExpectedQuestions}
                            aria-controls="expected-interview-questions"
                            onClick={() => setShowExpectedQuestions((shown) => !shown)}
                          >
                            <Sparkles size={17} />
                            {showExpectedQuestions
                              ? "Hide expected interview questions"
                              : "Want to see expected interview questions?"}
                          </button>
                          {showExpectedQuestions && (
                            <section
                              className="expected-questions"
                              id="expected-interview-questions"
                              aria-label="Expected interview questions"
                            >
                              <h4>Expected interview questions</h4>
                              <ol>
                                {analysis.expectedInterviewQuestions.map((question, index) => (
                                  <li key={`${index}-${question}`}>{question}</li>
                                ))}
                              </ol>
                            </section>
                          )}
                        </>
                      )}
                    </section>
                  </div>
                </section>
              )}
              {analysisNotice && (
                <div className="analysis-toast" role="alert">
                  {analysisNotice}
                </div>
              )}
            </div>
          </div>
        )}

        {activePage === "History" && (
          <section className="page-panel history-page">
            <div className="history-heading-row">
              <span aria-hidden="true" />
              <div>
                <h1>Your history</h1>
                <p>Your saved ATS checks and AI feedback.</p>
                {historyNotice && <p className="history-notice" role="status">{historyNotice}</p>}
              </div>
              <span aria-hidden="true" />
            </div>
            {history.length ? (
              <div className="history-carousel">
                <button
                  className="history-carousel-control"
                  type="button"
                  aria-label="Show previous history cards"
                  onClick={() => scrollHistory(-1)}
                >
                  <ChevronLeft size={19} />
                </button>
                <ul className="history-list" ref={historyCarouselRef}>
                  {history.map((item) => (
                    <li
                      key={item.id}
                      className="history-card"
                      role="button"
                      tabIndex={0}
                      aria-label={`Open resume analysis history for ${item.resumeName}`}
                      onClick={() => setSelectedHistory(item)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          setSelectedHistory(item);
                        }
                      }}
                    >
                      <div className="history-card-heading">
                        <div>
                          <strong>{item.resumeName}</strong>
                          <span>{new Date(item.createdAt).toLocaleString()}</span>
                        </div>
                        <strong className="history-score">{item.score}%</strong>
                      </div>
                      <div className="history-ai-response">
                        <strong>
                          <Bot size={15} aria-hidden="true" />
                          AI response
                        </strong>
                        <p>{item.response}</p>
                      </div>
                      {item.expectedInterviewQuestions?.length >= 20 && (
                        <span className="history-question-count">
                          {item.expectedInterviewQuestions.length} expected interview questions
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
                <button
                  className="history-carousel-control"
                  type="button"
                  aria-label="Show next history cards"
                  onClick={() => scrollHistory(1)}
                >
                  <ChevronRight size={19} />
                </button>
              </div>
            ) : (
              <div className="history-empty-state" role="status">
                <FileText size={26} aria-hidden="true" />
                <strong>No analysis history yet</strong>
                <p>Upload a resume and analyze a job description to create your first saved result.</p>
              </div>
            )}
          </section>
        )}

      </main>
      {isLoggedIn ? (
        <div className="auth-profile">
          <div
            className="auth-avatar is-logged-in"
            role="img"
            aria-label={userLabel}
            title={userLabel}
          >
            {showUserAvatar ? (
              <Image
                src={userAvatarUrl}
                alt=""
                width={34}
                height={34}
                unoptimized
                referrerPolicy="no-referrer"
                className="auth-avatar-image"
                onError={() => setFailedAvatarUrl(userAvatarUrl)}
              />
            ) : (
              userInitial
            )}
          </div>
          <div className="auth-profile-copy">
            <span className="auth-profile-name">{userName}</span>
            <span className="auth-profile-status">Signed in</span>
          </div>
        </div>
      ) : (
        <button
          className="auth-profile is-guest"
          type="button"
          onClick={openAuthModal}
          aria-label="Sign in"
        >
          <div
            className="auth-avatar is-logged-out"
            role="img"
            aria-label={userLabel}
            title={userLabel}
          >
            {userInitial}
          </div>
          <div className="auth-profile-copy">
            <span className="auth-profile-name">Guest</span>
            <span className="auth-profile-status">Not signed in</span>
          </div>
        </button>
      )}
      {isAuthModalOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="auth-modal-backdrop"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setIsAuthModalOpen(false);
            }}
          >
            <article
              className="auth-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="auth-modal-title"
            >
              <button
                className="auth-modal-close"
                type="button"
                aria-label="Close sign-in dialog"
                onClick={() => setIsAuthModalOpen(false)}
                autoFocus
              >
                <X size={18} />
              </button>
              <h2 id="auth-modal-title">Sign in to continue</h2>
              <p>Sign in to unlock your Job Fit AI workspace.</p>
              <button
                className="auth-google-button"
                type="button"
                onClick={signInWithGoogle}
                disabled={isSigningIn || !isAuthReady}
              >
                <svg viewBox="0 0 48 48" aria-hidden="true">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" transform="translate(0 4)" />
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.42 38.05 46.98 31.9 46.98 24.55Z" />
                  <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.75-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.97-6.19Z" />
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.14 1.44-4.89 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" />
                </svg>
                <span>{isSigningIn ? "Connecting to Google..." : "Continue with Google"}</span>
              </button>
              {!isAuthReady && !authNotice && (
                <p className="auth-modal-status" role="status">Checking your sign-in status...</p>
              )}
              {authNotice && <p className="auth-modal-error" role="alert">{authNotice}</p>}
              <p className="auth-modal-privacy">
                Your resume is sent to the AI provider only when you request an analysis.
              </p>
            </article>
          </div>,
          document.body,
        )}
      {isSignOutModalOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="auth-modal-backdrop"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget && !isSigningOut) {
                setIsSignOutModalOpen(false);
              }
            }}
          >
            <article
              className="auth-modal signout-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="signout-modal-title"
            >
              <button
                className="auth-modal-close"
                type="button"
                aria-label="Close sign-out dialog"
                onClick={() => setIsSignOutModalOpen(false)}
                disabled={isSigningOut}
                autoFocus
              >
                <X size={18} />
              </button>
              <h2 id="signout-modal-title">Sign out?</h2>
              <p>You can sign back in anytime to continue using Job Fit AI.</p>
              {signOutError && <p className="auth-modal-error" role="alert">{signOutError}</p>}
              <div className="signout-modal-actions">
                <button
                  className="signout-cancel-button"
                  type="button"
                  onClick={() => setIsSignOutModalOpen(false)}
                  disabled={isSigningOut}
                >
                  Cancel
                </button>
                <button
                  className="signout-confirm-button"
                  type="button"
                  onClick={signOut}
                  disabled={isSigningOut}
                >
                  {isSigningOut ? "Signing out..." : "Sign out"}
                </button>
              </div>
            </article>
          </div>,
          document.body,
        )}
      {selectedHistory && (
        <div
          className="history-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedHistory(null);
          }}
        >
          <article
            className="history-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="history-modal-title"
          >
            <button
              className="history-modal-close"
              type="button"
              aria-label="Close history details"
              onClick={() => setSelectedHistory(null)}
            >
              <span aria-hidden="true">&times;</span>
            </button>
            <div className="history-modal-heading">
              <div>
                <span>Resume analysis</span>
                <h2 id="history-modal-title">{selectedHistory.resumeName}</h2>
                <p>
                  {selectedHistory.createdAt
                    ? new Date(selectedHistory.createdAt).toLocaleString()
                    : "Saved resume analysis"}
                </p>
              </div>
              <strong className="history-modal-score">{selectedHistory.score}%</strong>
            </div>
            <div className="history-modal-response">
              <strong>
                <Bot size={18} aria-hidden="true" />
                AI response
              </strong>
              <p>{selectedHistory.response}</p>
            </div>
            {selectedHistory.expectedInterviewQuestions?.length >= 20 && (
              <div className="history-modal-response">
                <strong>Expected interview questions</strong>
                <ol>
                  {selectedHistory.expectedInterviewQuestions.map((question, index) => (
                    <li key={`${index}-${question}`}>{question}</li>
                  ))}
                </ol>
              </div>
            )}
          </article>
        </div>
      )}
      {isSmallScreen &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="small-screen-blocker" role="alert" aria-live="assertive">
            <div className="small-screen-blocker-card">
              <FileText size={30} aria-hidden="true" />
              <strong>Job Fit AI needs a bigger screen</strong>
              <p>This feature is only available on a big screen. Open this website on a desktop or laptop.</p>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}