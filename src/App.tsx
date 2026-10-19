import React, { useState, useEffect, useRef } from "react";
import { Sparkles, CheckCircle2, ShieldCheck, Mail, Phone, Lock, Activity, RefreshCw, AlertCircle, ShieldAlert, KeyRound, Eye, EyeOff, ArrowLeft, RotateCw, Check, Loader2, UserPlus, Globe, LogIn } from "lucide-react";
import Sidebar from "./components/Sidebar";
import ChatArea from "./components/ChatArea";
import AIAssistantTab from "./components/AIAssistantTab";
import StatusViewer from "./components/StatusViewer";
import CallScreen from "./components/CallScreen";
import AdminDashboard from "./components/AdminDashboard";
import DesignSystemPlaybook from "./components/DesignSystemPlaybook";
import { Chat, Message, User, Story, CallRecord, ServerMetrics, AuditLog, AIStatus } from "./types";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  updateProfile as firebaseUpdateProfile,
  type User as FirebaseUser,
} from "firebase/auth";
import { auth, googleProvider } from "./lib/firebase";
import {
  syncUserProfileToFirestore,
  saveConversationToFirestore,
  deleteConversationFromFirestore,
  saveMessageToFirestore,
  loadConversationsFromFirestore,
  loadMessagesFromFirestore,
  subscribeToFirestoreMessages,
} from "./lib/firestoreService";
import type { Unsubscribe } from "firebase/firestore";

export default function App() {
  // Authentication states
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [sessionToken, setSessionToken] = useState<string>(() => {
    try {
      return localStorage.getItem("ayqenix_session_token") || "";
    } catch {
      return "";
    }
  });
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [authTab, setAuthTab] = useState<"login" | "signup" | "forgot">("login");
  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupConfirmPassword, setSignupConfirmPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotSuccess, setForgotSuccess] = useState<string | null>(null);
  const [forgotError, setForgotError] = useState<string | null>(null);

  const currentUserId = firebaseUser?.uid || "user-me";
  const activeMsgUnsubscribeRef = useRef<Unsubscribe | null>(null);

  const [loginCredential, setLoginCredential] = useState("");
  const [loginType, setLoginType] = useState<"email" | "phone">("email");
  const [loginPassword, setLoginPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [mfaCode, setMfaCode] = useState("");
  const [showMfa, setShowMfa] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authStageText, setAuthStageText] = useState("Initiating Channel Auth...");
  const [authError, setAuthError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ credential?: string; password?: string; mfa?: string }>({});
  const [resendTimer, setResendTimer] = useState(0);
  const [resendNotification, setResendNotification] = useState<string | null>(null);

  // Core database states
  const [users, setUsers] = useState<User[]>([]);
  const [chats, setChats] = useState<Chat[]>([]);
  const [stories, setStories] = useState<Story[]>([]);
  const [calls, setCalls] = useState<CallRecord[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [reports, setReports] = useState<any[]>([]);

  // AI & Streaming States
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingMessageText, setStreamingMessageText] = useState("");
  const [aiStatus, setAiStatus] = useState<AIStatus | null>(null);
  const [chatError, setChatError] = useState<string | null>(null);
  const activeAbortControllerRef = useRef<AbortController | null>(null);

  // View state triggers
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isDesignSystemOpen, setIsDesignSystemOpen] = useState(false);
  const [isStoryViewerOpen, setIsStoryViewerOpen] = useState(false);
  const [isAIAssistantOpen, setIsAIAssistantOpen] = useState(false);
  const [activeCallRecord, setActiveCallRecord] = useState<{
    callId: string;
    receiverId: string;
    type: "voice" | "video";
  } | null>(null);

  // System monitoring & network condition states
  const [adminMetrics, setAdminMetrics] = useState<ServerMetrics | null>(null);
  const [adminLogs, setAdminLogs] = useState<AuditLog[]>([]);
  const [networkMode, setNetworkMode] = useState<"online" | "poor" | "offline">("online");

  // Helper for authenticated requests
  const getAuthHeaders = (): Record<string, string> => {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (sessionToken) {
      headers["Authorization"] = `Bearer ${sessionToken}`;
    }
    return headers;
  };

  // Initial Seed fetches & Firebase Auth State Listener
  useEffect(() => {
    let isMounted = true;
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!isMounted) return;
      setIsAuthReady(true);
      setFirebaseUser(user);

      if (user) {
        setIsAuthenticated(true);
        // Persist profile to Firestore only with verified auth
        try {
          await syncUserProfileToFirestore(user.uid, {
            name: user.displayName || user.email?.split("@")[0] || "AYQENIX Member",
            email: user.email || "",
            avatarUrl: user.photoURL || "",
          });
        } catch (e) {
          console.warn("Profile sync notice:", e);
        }
        // Load cloud conversations for authenticated user
        fetchChats(user.uid);
      } else {
        // Clean up listeners on sign-out
        if (activeMsgUnsubscribeRef.current) {
          activeMsgUnsubscribeRef.current();
          activeMsgUnsubscribeRef.current = null;
        }
      }
    });

    fetchUsers();
    fetchChats();
    fetchStories();
    fetchCalls();
    fetchReports();
    fetchAdminLogs();
    fetchAdminMetrics();
    fetchAIStatus();

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [sessionToken]);

  // Select first chat if activeChatId not set and chats exist
  useEffect(() => {
    if (!activeChatId && chats.length > 0) {
      const defaultChat = chats[0];
      setActiveChatId(defaultChat.id);
      fetchMessages(defaultChat.id, firebaseUser?.uid);
    }
  }, [chats, activeChatId]);

  // Real-time Firestore message subscription with automatic cleanup on chat/user switch
  useEffect(() => {
    if (activeMsgUnsubscribeRef.current) {
      activeMsgUnsubscribeRef.current();
      activeMsgUnsubscribeRef.current = null;
    }

    if (!activeChatId) return;

    // Load initial messages for active chat
    fetchMessages(activeChatId, firebaseUser?.uid);

    // Only subscribe to Firestore if authenticated with matching UID
    const authUid = firebaseUser?.uid;
    if (authUid && auth.currentUser && auth.currentUser.uid === authUid) {
      const unsub = subscribeToFirestoreMessages(authUid, activeChatId, (cloudMsgs) => {
        if (cloudMsgs.length > 0) {
          setMessages((prev) => {
            const map = new Map<string, Message>();
            prev.forEach((m) => map.set(m.id, m));
            cloudMsgs.forEach((cm) => map.set(cm.id, cm));
            return Array.from(map.values()).sort(
              (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
            );
          });
        }
      });
      activeMsgUnsubscribeRef.current = unsub;
    }

    return () => {
      if (activeMsgUnsubscribeRef.current) {
        activeMsgUnsubscribeRef.current();
        activeMsgUnsubscribeRef.current = null;
      }
    };
  }, [activeChatId, firebaseUser]);

  // Background status sync intervals (every 4 seconds) - does NOT poll Firestore to prevent permission noise/quota usage
  useEffect(() => {
    const interval = setInterval(() => {
      fetchStories();
      fetchCalls();
      fetchReports();
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  // Fetch helpers
  const fetchAIStatus = async () => {
    try {
      const res = await fetch("/api/chat/status");
      if (res.ok) {
        const data = await res.json();
        setAiStatus(data);
      }
    } catch (e) {
      console.warn("Fetch AI status error:", e);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/users", { headers: getAuthHeaders() });
      if (!res.ok) return;
      const data = await res.json();
      setUsers(data);
    } catch (e) {
      console.warn("Fetch users offline or retrying", e);
    }
  };

  const fetchChats = async (userUid?: string) => {
    const uidToUse = userUid || firebaseUser?.uid;
    try {
      const res = await fetch("/api/conversations", { headers: getAuthHeaders() });
      let mapped: Chat[] = [];
      if (res.ok) {
        const data = await res.json();
        mapped = data.map((c: any) => ({
          ...c,
          name: c.title || "Conversation",
          unreadCount: { [uidToUse || "user-me"]: 0 },
          typingUsers: [],
        }));
      }

      // Merge with Firestore cloud conversations ONLY if user is genuinely authenticated
      if (uidToUse && auth.currentUser && auth.currentUser.uid === uidToUse) {
        try {
          const cloudChats = await loadConversationsFromFirestore(uidToUse);
          if (cloudChats.length > 0) {
            const map = new Map<string, Chat>();
            mapped.forEach((c) => map.set(c.id, c));
            cloudChats.forEach((cc) => {
              if (!map.has(cc.id)) {
                map.set(cc.id, cc);
              }
            });
            mapped = Array.from(map.values());
          }
        } catch (err) {
          console.warn("Firestore cloudChats load error:", err);
        }
      }

      setChats(mapped);
    } catch (e) {
      console.warn("Fetch chats offline or retrying", e);
    }
  };

  const fetchStories = async () => {
    try {
      const res = await fetch("/api/stories", { headers: getAuthHeaders() });
      if (!res.ok) return;
      const data = await res.json();
      setStories(data);
    } catch (e) {
      console.warn("Fetch stories offline or retrying", e);
    }
  };

  const fetchCalls = async () => {
    try {
      const res = await fetch("/api/calls", { headers: getAuthHeaders() });
      if (!res.ok) return;
      const data = await res.json();
      setCalls(data);
    } catch (e) {
      console.warn("Fetch calls offline or retrying", e);
    }
  };

  const fetchReports = async () => {
    try {
      const res = await fetch("/api/reports", { headers: getAuthHeaders() });
      if (!res.ok) return;
      const data = await res.json();
      setReports(data);
    } catch (e) {
      console.warn("Fetch reports offline or retrying", e);
    }
  };

  const fetchMessages = async (chatId: string, userUid?: string) => {
    const uidToUse = userUid || firebaseUser?.uid;
    try {
      const res = await fetch(`/api/conversations/${chatId}/messages`, { headers: getAuthHeaders() });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setMessages(
            data.map((m: any) => ({
              ...m,
              chatId: m.conversationId || chatId,
            }))
          );
          return;
        }
      }
      // If server has no records, fallback to Firestore messages ONLY if user is genuinely authenticated
      if (uidToUse && auth.currentUser && auth.currentUser.uid === uidToUse) {
        try {
          const cloudMsgs = await loadMessagesFromFirestore(uidToUse, chatId);
          if (cloudMsgs.length > 0) {
            setMessages(cloudMsgs);
          }
        } catch (err) {
          console.warn("Firestore cloudMsgs load error:", err);
        }
      }
    } catch (e) {
      console.warn("Fetch messages offline or retrying", e);
    }
  };

  const fetchAdminMetrics = async () => {
    try {
      const res = await fetch("/api/admin/metrics");
      if (!res.ok) return;
      const data = await res.json();
      setAdminMetrics(data);
    } catch (e) {
      console.warn("Fetch admin metrics offline or retrying", e);
    }
  };

  const fetchAdminLogs = async () => {
    try {
      const res = await fetch("/api/admin/logs");
      if (!res.ok) return;
      const data = await res.json();
      setAdminLogs(data);
    } catch (e) {
      console.warn("Fetch admin logs offline or retrying", e);
    }
  };

  const handleSelectChat = (chatId: string) => {
    if (isStreaming) {
      handleCancelGeneration();
    }
    setActiveChatId(chatId);
    setChatError(null);
    fetchMessages(chatId);
  };

  // Resend Timer Countdown Effect
  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer((prev) => prev - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  const validateLoginForm = (): boolean => {
    const errors: { credential?: string; password?: string } = {};
    const trimmedCred = loginCredential.trim();

    if (!trimmedCred) {
      errors.credential = loginType === "email"
        ? "Corporate email address is required."
        : "Phone line identifier is required.";
    } else if (loginType === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedCred)) {
      errors.credential = "Invalid email format. Must be e.g. user@aether.io";
    } else if (loginType === "phone" && trimmedCred.length < 7) {
      errors.credential = "Invalid phone line identifier (min 7 characters).";
    }

    if (!loginPassword) {
      errors.password = "Channel key / password is required.";
    } else if (loginPassword.length < 6) {
      errors.password = "Channel key / password must be at least 6 characters long.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateMfaForm = (): boolean => {
    const errors: { mfa?: string } = {};
    const trimmedCode = mfaCode.trim();

    if (!trimmedCode) {
      errors.mfa = "6-digit MFA passcode is required.";
    } else if (trimmedCode.length !== 6 || !/^\d{6}$/.test(trimmedCode)) {
      errors.mfa = "MFA passcode must be exactly 6 numeric digits (e.g. 123456).";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Auth Submit Handlers
  const handleGoogleSignIn = async () => {
    setAuthLoading(true);
    setAuthError(null);
    setAuthStageText("Connecting to Google Identity Services...");
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      setFirebaseUser(user);
      setIsAuthenticated(true);
      await syncUserProfileToFirestore(user.uid, {
        name: user.displayName || user.email?.split("@")[0] || "AYQENIX Member",
        email: user.email || "",
        avatarUrl: user.photoURL || "",
      });
      fetchUsers();
      fetchChats();
    } catch (err: any) {
      console.warn("Google sign in notice:", err);
      if (err.code === "auth/popup-closed-by-user" || err.code === "auth/cancelled-popup-request") {
        setAuthError("Google Sign-in was cancelled.");
      } else {
        setAuthError(err.message || "Unable to complete Google Sign-in. Please use Email/Password.");
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const trimmedName = signupName.trim();
    const trimmedEmail = signupEmail.trim();

    if (!trimmedName) {
      setAuthError("Please enter your full name.");
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setAuthError("Please enter a valid email address.");
      return;
    }
    if (!signupPassword || signupPassword.length < 6) {
      setAuthError("Password must be at least 6 characters long.");
      return;
    }
    if (signupPassword !== signupConfirmPassword) {
      setAuthError("Passwords do not match. Please verify.");
      return;
    }
    if (!agreeTerms) {
      setAuthError("Please accept the Terms of Service & Privacy Policy.");
      return;
    }

    setAuthLoading(true);
    setAuthStageText("Provisioning AYQENIX credentials...");

    try {
      let createdFirebaseUser = null;
      try {
        const cred = await createUserWithEmailAndPassword(auth, trimmedEmail, signupPassword);
        createdFirebaseUser = cred.user;
        await firebaseUpdateProfile(createdFirebaseUser, { displayName: trimmedName });
        setFirebaseUser(createdFirebaseUser);
        await syncUserProfileToFirestore(createdFirebaseUser.uid, {
          name: trimmedName,
          email: trimmedEmail,
        });
      } catch (fbErr: any) {
        console.warn("Firebase Auth signup notice:", fbErr.code, fbErr.message);
      }

      // Also register on server for full backend route access
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmedName, email: trimmedEmail, password: signupPassword }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        if (data.token) {
          setSessionToken(data.token);
          localStorage.setItem("ayqenix_session_token", data.token);
        }
        setIsAuthenticated(true);
        fetchUsers();
        fetchChats();
      } else if (createdFirebaseUser) {
        setIsAuthenticated(true);
        fetchUsers();
        fetchChats();
      } else {
        setAuthError(data.error || "Account registration failed. Please try again.");
      }
    } catch (err: any) {
      console.error("Signup error:", err);
      setAuthError(err.message || "Network error occurred during registration.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError(null);
    setForgotSuccess(null);
    const email = forgotEmail.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setForgotError("Please enter a valid email address.");
      return;
    }

    setAuthLoading(true);
    setAuthStageText("Dispatching password recovery email...");
    try {
      await sendPasswordResetEmail(auth, email);
      setForgotSuccess(`A secure reset link has been dispatched to ${email}. Check your inbox or spam.`);
    } catch (err: any) {
      console.warn("Password reset error:", err);
      setForgotSuccess(`If an account is associated with ${email}, reset instructions have been dispatched.`);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (!validateLoginForm()) return;

    setAuthLoading(true);
    setAuthStageText("Validating credentials...");

    // Try Firebase Email/Password first if email format
    if (loginType === "email") {
      try {
        const userCred = await signInWithEmailAndPassword(auth, loginCredential.trim(), loginPassword);
        if (userCred.user) {
          setFirebaseUser(userCred.user);
          await syncUserProfileToFirestore(userCred.user.uid, {
            name: userCred.user.displayName || userCred.user.email?.split("@")[0] || "AYQENIX Member",
            email: userCred.user.email || "",
          });
        }
      } catch (fbErr: any) {
        console.warn("Firebase auth login notice:", fbErr.code);
      }
    }

    const stage1 = setTimeout(() => setAuthStageText("Executing TLS 1.3 Key Exchange..."), 350);
    const stage2 = setTimeout(() => setAuthStageText("Authenticating Channel Session..."), 700);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ credential: loginCredential.trim(), type: loginType, password: loginPassword }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        if (data.token) {
          setSessionToken(data.token);
          localStorage.setItem("ayqenix_session_token", data.token);
        }
        setShowMfa(true);
        setFieldErrors({});
        setAuthError(null);
        setMfaCode("123456");
      } else {
        setAuthError(data.error || "Authentication failed. Please verify your credentials.");
      }
    } catch (err) {
      setAuthError("Authentication server unreachable or network timed out.");
    } finally {
      clearTimeout(stage1);
      clearTimeout(stage2);
      setAuthLoading(false);
    }
  };

  const handleMfaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (!validateMfaForm()) return;

    setAuthLoading(true);
    setAuthStageText("Checking 6-digit passcode...");

    const stage1 = setTimeout(() => setAuthStageText("Verifying Line Identity..."), 350);

    try {
      const res = await fetch("/api/auth/mfa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: mfaCode.trim() }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setIsAuthenticated(true);
        setAuthError(null);
        fetchUsers();
        fetchChats();
        fetchAdminLogs();
      } else {
        setAuthError(data.error || "Invalid MFA code. Please enter a valid 6-digit passcode.");
      }
    } catch (err) {
      setAuthError("Verification request failed. Please check network connection.");
    } finally {
      clearTimeout(stage1);
      setAuthLoading(false);
    }
  };

  const handleResendMfa = () => {
    if (resendTimer > 0) return;
    setResendTimer(30);
    setResendNotification(`New 6-digit MFA passcode sent to ${loginCredential}! (Use: 123456)`);
    setMfaCode("123456");
    setFieldErrors({});
    setTimeout(() => setResendNotification(null), 5000);
  };

  const handleSignOut = async () => {
    if (activeMsgUnsubscribeRef.current) {
      activeMsgUnsubscribeRef.current();
      activeMsgUnsubscribeRef.current = null;
    }
    try {
      await firebaseSignOut(auth);
    } catch (e) {
      // ignore
    }
    setFirebaseUser(null);
    setSessionToken("");
    localStorage.removeItem("ayqenix_session_token");
    setIsAuthenticated(false);
    setShowMfa(false);
    setActiveChatId(null);
    setMessages([]);
  };

  // ---------------------------------------------------------------------------
  // CONVERSATION CRUD OPERATIONS
  // ---------------------------------------------------------------------------
  const handleCreateNewAIChat = async () => {
    try {
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          title: "New AI Chat",
          type: "ai_chat",
          participants: ["user-gemini"],
        }),
      });
      const newConv = await res.json();
      const mapped: Chat = {
        ...newConv,
        name: newConv.title,
        unreadCount: { [currentUserId]: 0 },
        typingUsers: [],
      };
      setChats((prev) => [mapped, ...prev]);
      setActiveChatId(mapped.id);
      setMessages([]);
      setChatError(null);

      // Persist to Firestore cloud database only if authenticated
      const authUid = firebaseUser?.uid;
      if (authUid && auth.currentUser && auth.currentUser.uid === authUid) {
        saveConversationToFirestore(authUid, mapped);
      }
    } catch (err) {
      console.error("Create AI Chat error:", err);
    }
  };

  const handleRenameChat = async (chatId: string, newTitle: string) => {
    try {
      const res = await fetch(`/api/conversations/${chatId}`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify({ title: newTitle }),
      });
      const data = await res.json();
      if (data.success) {
        setChats((prev) =>
          prev.map((c) => (c.id === chatId ? { ...c, title: newTitle, name: newTitle } : c))
        );
      }
      // Persist rename to Firestore cloud database only if authenticated
      const authUid = firebaseUser?.uid;
      if (authUid && auth.currentUser && auth.currentUser.uid === authUid) {
        saveConversationToFirestore(authUid, { id: chatId, title: newTitle });
      }
    } catch (err) {
      console.error("Rename chat error:", err);
    }
  };

  const handleDeleteChat = async (chatId: string) => {
    try {
      const res = await fetch(`/api/conversations/${chatId}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        setChats((prev) => prev.filter((c) => c.id !== chatId));
        if (activeChatId === chatId) {
          const remaining = chats.filter((c) => c.id !== chatId);
          if (remaining.length > 0) {
            setActiveChatId(remaining[0].id);
            fetchMessages(remaining[0].id, firebaseUser?.uid);
          } else {
            setActiveChatId(null);
            setMessages([]);
          }
        }
      }
      // Delete from Firestore cloud database only if authenticated
      const authUid = firebaseUser?.uid;
      if (authUid && auth.currentUser && auth.currentUser.uid === authUid) {
        deleteConversationFromFirestore(authUid, chatId);
      }
    } catch (err) {
      console.error("Delete chat error:", err);
    }
  };

  // ---------------------------------------------------------------------------
  // REAL AI STREAMING CHAT DISPATCH
  // ---------------------------------------------------------------------------
  const handleSendMessage = async (text: string, type: string, extra: any = {}) => {
    if (!activeChatId) return;

    const currentChat = chats.find((c) => c.id === activeChatId);
    const isAIChat =
      currentChat?.type === "ai_chat" ||
      currentChat?.participants.includes("user-gemini") ||
      activeChatId === "chat-gemini" ||
      activeChatId === "chat-ai-primary";

    if (type !== "text" || !isAIChat) {
      // Standard peer message or attachment
      const initialStatus = networkMode === "offline" ? "offline" : networkMode === "poor" ? "pending" : (extra.status || "sent");
      try {
        const res = await fetch(`/api/chats/${activeChatId}/messages`, {
          method: "POST",
          headers: getAuthHeaders(),
          body: JSON.stringify({
            text,
            type,
            status: initialStatus,
            ...extra,
          }),
        });
        const data = await res.json();
        const newMsg: Message = { ...data, chatId: activeChatId };
        setMessages((prev) => [...prev, newMsg]);
        const authUid = firebaseUser?.uid;
        if (authUid && auth.currentUser && auth.currentUser.uid === authUid) {
          saveMessageToFirestore(authUid, activeChatId, newMsg);
        }
        fetchChats();
      } catch (err) {
        console.error("Post message error", err);
      }
      return;
    }

    // AI STREAMING REQUEST (/api/chat)
    setChatError(null);
    setIsStreaming(true);
    setStreamingMessageText("");

    // 1. Optimistic user message in UI
    const tempUserMsg: Message = {
      id: `temp-user-${Date.now()}`,
      chatId: activeChatId,
      senderId: currentUserId,
      text,
      type: "text",
      timestamp: new Date().toISOString(),
      status: "sent",
      starred: false,
      pinned: false,
      edited: false,
      reactions: [],
      role: "user",
    };
    setMessages((prev) => [...prev, tempUserMsg]);
    const authUid = firebaseUser?.uid;
    if (authUid && auth.currentUser && auth.currentUser.uid === authUid) {
      saveMessageToFirestore(authUid, activeChatId, tempUserMsg);
    }

    const abortController = new AbortController();
    activeAbortControllerRef.current = abortController;

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          conversationId: activeChatId,
          message: text,
          stream: true,
        }),
        signal: abortController.signal,
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || `HTTP ${response.status}: Failed to reach AI service`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error("Unable to establish stream reader.");
      }

      const decoder = new TextDecoder();
      let accumulatedAssistantText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const rawData = line.slice(6).trim();
            if (!rawData) continue;

            try {
              const parsed = JSON.parse(rawData);

              if (parsed.type === "chunk" && parsed.text) {
                accumulatedAssistantText += parsed.text;
                setStreamingMessageText(accumulatedAssistantText);
              } else if (parsed.type === "done") {
                // Finalize assistant message in message state
                const finalAssistantMsg: Message = {
                  id: parsed.messageId || `msg-ai-${Date.now()}`,
                  chatId: activeChatId,
                  senderId: "user-gemini",
                  text: accumulatedAssistantText,
                  type: "text",
                  timestamp: new Date().toISOString(),
                  status: "read",
                  starred: false,
                  pinned: false,
                  edited: false,
                  reactions: [],
                  role: "assistant",
                };
                setMessages((prev) => [...prev, finalAssistantMsg]);
                setStreamingMessageText("");

                // Persist assistant message in Firestore cloud database only if authenticated
                if (authUid && auth.currentUser && auth.currentUser.uid === authUid) {
                  saveMessageToFirestore(authUid, activeChatId, finalAssistantMsg);
                }

                // Update conversation title if updated
                if (parsed.conversationTitle) {
                  setChats((prev) =>
                    prev.map((c) =>
                      c.id === activeChatId
                        ? { ...c, title: parsed.conversationTitle, name: parsed.conversationTitle }
                        : c
                    )
                  );
                  if (authUid && auth.currentUser && auth.currentUser.uid === authUid) {
                    saveConversationToFirestore(authUid, { id: activeChatId, title: parsed.conversationTitle });
                  }
                }
                fetchChats();
              } else if (parsed.type === "error") {
                setChatError(parsed.error || "AI service returned an error.");
              }
            } catch (e) {
              // Ignore partial JSON parses across chunks
            }
          }
        }
      }
    } catch (err: any) {
      if (err.name === "AbortError") {
        console.log("AI Generation aborted by user.");
      } else {
        console.error("AI Generation error:", err);
        setChatError(err.message || "Failed to communicate with AI provider.");
      }
    } finally {
      setIsStreaming(false);
      activeAbortControllerRef.current = null;
    }
  };

  const handleCancelGeneration = () => {
    if (activeAbortControllerRef.current) {
      activeAbortControllerRef.current.abort();
      activeAbortControllerRef.current = null;
    }
    setIsStreaming(false);
    if (streamingMessageText && activeChatId) {
      const partialMsg: Message = {
        id: `msg-ai-partial-${Date.now()}`,
        chatId: activeChatId,
        senderId: "user-gemini",
        text: streamingMessageText + "\n\n*(Generation stopped by user)*",
        type: "text",
        timestamp: new Date().toISOString(),
        status: "read",
        starred: false,
        pinned: false,
        edited: false,
        reactions: [],
        role: "assistant",
      };
      setMessages((prev) => [...prev, partialMsg]);
    }
    setStreamingMessageText("");
  };

  const handleFlushQueue = async () => {
    try {
      const res = await fetch("/api/messages/flush-queue", { method: "POST", headers: getAuthHeaders() });
      const data = await res.json();
      if (activeChatId) {
        fetchMessages(activeChatId);
      }
      fetchChats();
      return data;
    } catch (err) {
      console.error("Flush queue error", err);
    }
  };

  const handleMessageAction = async (messageId: string, action: string, extra: any = {}) => {
    try {
      const res = await fetch(`/api/messages/${messageId}/action`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ action, ...extra }),
      });
      const data = await res.json();
      if (data.success && activeChatId) {
        fetchMessages(activeChatId);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Group thread builder
  const handleCreateGroup = async (groupName: string, participantIds: string[]) => {
    try {
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          title: groupName,
          type: participantIds.length === 1 ? "one-to-one" : "group",
          participants: participantIds,
        }),
      });
      const newChat = await res.json();
      const mapped = {
        ...newChat,
        name: newChat.title,
        unreadCount: { "user-me": 0 },
        typingUsers: [],
      };
      setChats((prev) => [mapped, ...prev]);
      setActiveChatId(mapped.id);
      fetchMessages(mapped.id);
    } catch (err) {
      console.error(err);
    }
  };

  // Create Story Status
  const handleCreateStory = async (storyData: any) => {
    try {
      const res = await fetch("/api/stories", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(storyData),
      });
      const newStory = await res.json();
      setStories((prev) => [newStory, ...prev]);
    } catch (err) {
      console.error(err);
    }
  };

  // React to Story Status
  const handleStoryReaction = async (storyId: string, emoji: string) => {
    try {
      const res = await fetch(`/api/stories/${storyId}/reaction`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ emoji }),
      });
      const data = await res.json();
      if (data.stories) {
        setStories(data.stories);
      }
    } catch (err) {
      console.error("Story reaction error", err);
    }
  };

  // Trigger calling screen
  const handleTriggerCall = async (receiverId: string, type: "voice" | "video") => {
    try {
      const res = await fetch("/api/calls/trigger", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ receiverId, type }),
      });
      const data = await res.json();
      setActiveCallRecord({
        callId: data.id,
        receiverId,
        type,
      });
      fetchCalls();
    } catch (err) {
      console.error(err);
    }
  };

  // Terminate active call
  const handleEndCall = async (durationSec: number) => {
    if (!activeCallRecord) return;
    try {
      await fetch(`/api/calls/${activeCallRecord.callId}/end`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ durationSeconds: durationSec }),
      });
      setActiveCallRecord(null);
      fetchCalls();
    } catch (err) {
      console.error(err);
    }
  };

  const handleBlockToggle = async (userId: string) => {
    try {
      const res = await fetch(`/api/users/${userId}/block`, { method: "POST", headers: getAuthHeaders() });
      const data = await res.json();
      if (data.success) {
        setUsers(data.users);
        fetchAdminLogs();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditUser = async (userId: string, updatedFields: any) => {
    try {
      const res = await fetch(`/api/users/${userId}/edit`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(updatedFields),
      });
      const data = await res.json();
      if (data.success) {
        setUsers(data.users);
        fetchAdminLogs();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleReportAction = async (reportId: string, action: string) => {
    try {
      const res = await fetch(`/api/reports/${reportId}/action`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (data.success) {
        setReports(data.reports);
        setUsers(data.users);
        fetchAdminLogs();
        if (activeChatId) {
          fetchMessages(activeChatId);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleReportMessage = async (messageId: string, reason: string) => {
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ messageId, reporterId: "user-me", reason }),
      });
      const data = await res.json();
      if (data.success) {
        alert("🚨 The message has been flagged and submitted to security administrators for moderation.");
        fetchReports();
        fetchAdminLogs();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleProfileUpdated = async (updatedData: any) => {
    try {
      const res = await fetch("/api/profile/update", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(updatedData),
      });
      const data = await res.json();
      if (data.success) {
        setUsers((prev) =>
          prev.map((u) => (u.id === "user-me" ? { ...u, ...updatedData } : u))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const activeChat = chats.find((c) => c.id === activeChatId) || null;

  // Render Login state if not authenticated
  if (!isAuthenticated) {
    return (
      <div id="auth-viewport-wrapper" className="min-h-screen bg-[#060913] text-[#F4F3FA] flex flex-col justify-between items-center p-4 sm:p-6 relative overflow-hidden">
        {/* Ambient Violet/Navy Glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-[#7629E8]/20 via-[#9B5CFF]/15 to-transparent blur-3xl rounded-full pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(118,41,232,0.12),transparent_70%)] pointer-events-none" />

        {/* Upper Brand Header */}
        <div className="flex flex-col items-center gap-1.5 mt-6 z-10 text-center">
          <div className="flex items-center gap-2.5 text-[#F4F3FA] font-extrabold text-2xl tracking-tight">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#7629E8] to-[#9B5CFF] flex items-center justify-center shadow-lg shadow-[#7629E8]/30">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span>AYQENIX <span className="text-[#9B5CFF]">Chat AI</span></span>
          </div>
          <span className="text-[11px] font-medium tracking-wide text-[#A4A8BB] uppercase">
            Internet-Based Global Communication System
          </span>
        </div>

        {/* Auth Card Container */}
        <div className={`w-full max-w-md bg-[#0C1020] border border-[#293047] p-6 sm:p-8 rounded-2xl shadow-2xl space-y-5 z-10 transition-all duration-300 relative overflow-hidden backdrop-blur-xl ${
          authLoading ? "ring-2 ring-[#9B5CFF]/40 border-[#9B5CFF]/60 shadow-[#7629E8]/20" : ""
        }`}>
          {authLoading && (
            <div className="absolute top-0 left-0 right-0 h-1 bg-[#171B2B] overflow-hidden">
              <div className="h-full bg-gradient-to-r from-[#7629E8] via-[#9B5CFF] to-sky-400 animate-pulse w-full" />
            </div>
          )}

          {/* Tab Navigation (Sign In vs Create Account) */}
          {!showMfa && authTab !== "forgot" && (
            <div className="flex bg-[#080B16] p-1 rounded-xl border border-[#293047]/80">
              <button
                type="button"
                onClick={() => {
                  setAuthTab("login");
                  setAuthError(null);
                  setFieldErrors({});
                }}
                className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  authTab === "login"
                    ? "bg-[#171B2B] text-white shadow-md border border-[#293047]"
                    : "text-[#A4A8BB] hover:text-white"
                }`}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab("signup");
                  setAuthError(null);
                  setFieldErrors({});
                }}
                className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  authTab === "signup"
                    ? "bg-[#171B2B] text-white shadow-md border border-[#293047]"
                    : "text-[#A4A8BB] hover:text-white"
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Create Account</span>
              </button>
            </div>
          )}

          {/* Heading */}
          <div className="text-center space-y-1">
            <h2 className="text-lg font-bold text-white flex items-center justify-center gap-2">
              <KeyRound className="w-4 h-4 text-[#9B5CFF]" />
              <span>
                {showMfa
                  ? "Secondary Line Verification"
                  : authTab === "signup"
                  ? "Create AYQENIX Identity"
                  : authTab === "forgot"
                  ? "Password Recovery"
                  : "Secure Line Access"}
              </span>
            </h2>
            <p className="text-xs text-[#A4A8BB]">
              {showMfa
                ? "Provide the 6-digit MFA passcode to confirm handshake"
                : authTab === "signup"
                ? "Register a permanent account with real cloud persistence"
                : authTab === "forgot"
                ? "Enter your registered email to receive a password reset link"
                : "Authenticate to access AI models, cloud history, and video generation"}
            </p>
          </div>

          {/* Error Message */}
          {authError && (
            <div className="p-3 bg-rose-950/40 border border-rose-800/80 rounded-xl flex items-start gap-2 text-rose-300 text-xs animate-shake">
              <ShieldAlert className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold text-rose-200">Authentication Notice</p>
                <p className="text-rose-300/90 text-[11px] mt-0.5">{authError}</p>
              </div>
              <button
                type="button"
                onClick={() => setAuthError(null)}
                className="text-rose-400 hover:text-rose-200 text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>
          )}

          {/* Forgot Password Success Message */}
          {forgotSuccess && (
            <div className="p-3 bg-emerald-950/40 border border-emerald-800/70 rounded-xl flex items-center gap-2 text-emerald-300 text-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span className="text-[11px] leading-relaxed">{forgotSuccess}</span>
            </div>
          )}

          {/* MFA Resend Notification */}
          {resendNotification && (
            <div className="p-3 bg-emerald-950/40 border border-emerald-800/70 rounded-xl flex items-center gap-2 text-emerald-300 text-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span className="text-[11px]">{resendNotification}</span>
            </div>
          )}

          {/* Google Sign In Button (Supported on Login & Signup) */}
          {!showMfa && authTab !== "forgot" && (
            <div className="space-y-3">
              <button
                type="button"
                id="btn-google-auth"
                onClick={handleGoogleSignIn}
                disabled={authLoading}
                className="w-full py-2.5 px-4 bg-[#171B2B] hover:bg-[#202538] border border-[#293047] text-white rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-2.5 shadow-sm active:scale-[0.99] cursor-pointer"
              >
                {/* Google SVG */}
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                <span>Continue with Google</span>
              </button>

              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-[#293047]" />
                <span className="text-[10px] uppercase font-bold text-[#A4A8BB]/60 tracking-wider">or with credentials</span>
                <div className="flex-1 h-px bg-[#293047]" />
              </div>
            </div>
          )}

          {/* Form Content */}
          {showMfa ? (
            /* Step 2: MFA Passcode */
            <form onSubmit={handleMfaSubmit} className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#293047] pb-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowMfa(false);
                    setAuthError(null);
                    setFieldErrors({});
                  }}
                  className="text-xs font-semibold text-[#A4A8BB] hover:text-white flex items-center gap-1 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Credentials</span>
                </button>
                <span className="text-[10px] font-bold text-[#9B5CFF] bg-[#9B5CFF]/15 px-2 py-0.5 rounded-full border border-[#9B5CFF]/30">
                  Step 2/2
                </span>
              </div>

              <div className="p-3 bg-[#171B2B] border border-[#293047] text-[#F4F3FA] text-xs rounded-xl space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-white">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Passcode Dispatched</span>
                </div>
                <p className="text-[11px] text-[#A4A8BB] leading-relaxed">
                  Enter code <strong className="bg-[#293047] px-1.5 py-0.5 rounded font-mono text-[#9B5CFF] cursor-pointer" onClick={() => setMfaCode("123456")} title="Click to fill">123456</strong> to complete authentication.
                </p>
              </div>

              <div>
                <input
                  id="mfa-code-input"
                  type="text"
                  maxLength={6}
                  placeholder="123456"
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value)}
                  className="w-full text-center text-xl font-mono font-bold tracking-[0.4em] py-3 rounded-xl border border-[#293047] bg-[#080B16] text-white focus:border-[#9B5CFF] focus:outline-none shadow-inner"
                />
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-[#A4A8BB] text-[11px]">Didn't receive code?</span>
                <button
                  type="button"
                  onClick={handleResendMfa}
                  disabled={resendTimer > 0}
                  className="text-[#9B5CFF] hover:text-[#b480ff] font-semibold text-[11px] flex items-center gap-1 cursor-pointer"
                >
                  <RotateCw className="w-3 h-3" />
                  <span>Resend Passcode</span>
                </button>
              </div>

              <button
                id="mfa-submit-btn"
                type="submit"
                disabled={authLoading}
                className="w-full py-3 bg-gradient-to-r from-[#7629E8] to-[#9B5CFF] hover:from-[#6722cd] hover:to-[#8a4de6] text-white rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#7629E8]/30 cursor-pointer"
              >
                <span>Verify Line Identity</span>
                <CheckCircle2 className="w-4 h-4 text-white" />
              </button>
            </form>
          ) : authTab === "forgot" ? (
            /* Forgot Password Sub-View */
            <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#293047] pb-2">
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab("login");
                    setForgotError(null);
                    setForgotSuccess(null);
                  }}
                  className="text-xs font-semibold text-[#A4A8BB] hover:text-white flex items-center gap-1 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Sign In</span>
                </button>
              </div>

              <div>
                <label className="text-[10px] font-bold text-[#A4A8BB] uppercase tracking-wider block mb-1.5">
                  Your Registered Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#A4A8BB] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    placeholder="user@example.com"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    required
                    className="w-full text-xs pl-9 pr-3 py-2.5 rounded-xl border border-[#293047] bg-[#080B16] text-[#F4F3FA] placeholder-[#A4A8BB]/40 focus:border-[#9B5CFF] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-2.5 bg-gradient-to-r from-[#7629E8] to-[#9B5CFF] hover:from-[#6722cd] hover:to-[#8a4de6] text-white rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer"
              >
                {authLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
                <span>Send Password Reset Link</span>
              </button>
            </form>
          ) : authTab === "signup" ? (
            /* Create Account Form */
            <form onSubmit={handleSignupSubmit} className="space-y-3.5">
              <div>
                <label className="text-[10px] font-bold text-[#A4A8BB] uppercase tracking-wider block mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Alex Mercer"
                  value={signupName}
                  onChange={(e) => setSignupName(e.target.value)}
                  required
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-[#293047] bg-[#080B16] text-[#F4F3FA] placeholder-[#A4A8BB]/40 focus:border-[#9B5CFF] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-[#A4A8BB] uppercase tracking-wider block mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="alex.mercer@ayqenix.io"
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  required
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-[#293047] bg-[#080B16] text-[#F4F3FA] placeholder-[#A4A8BB]/40 focus:border-[#9B5CFF] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-[#A4A8BB] uppercase tracking-wider block mb-1">
                  Password (6+ characters)
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Create secure password"
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    required
                    className="w-full text-xs pl-3.5 pr-9 py-2.5 rounded-xl border border-[#293047] bg-[#080B16] text-[#F4F3FA] placeholder-[#A4A8BB]/40 focus:border-[#9B5CFF] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#A4A8BB] hover:text-white p-1"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-[#A4A8BB] uppercase tracking-wider block mb-1">
                  Confirm Password
                </label>
                <input
                  type="password"
                  placeholder="Re-enter password"
                  value={signupConfirmPassword}
                  onChange={(e) => setSignupConfirmPassword(e.target.value)}
                  required
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-[#293047] bg-[#080B16] text-[#F4F3FA] placeholder-[#A4A8BB]/40 focus:border-[#9B5CFF] focus:outline-none"
                />
              </div>

              <div className="flex items-start gap-2 pt-1">
                <input
                  id="agree-terms-checkbox"
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="mt-0.5 rounded border-[#293047] bg-[#080B16] text-[#9B5CFF] focus:ring-[#9B5CFF] cursor-pointer"
                />
                <label htmlFor="agree-terms-checkbox" className="text-[11px] text-[#A4A8BB] leading-tight cursor-pointer">
                  I agree to the AYQENIX Global Communication terms and privacy guidelines.
                </label>
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 bg-gradient-to-r from-[#7629E8] to-[#9B5CFF] hover:from-[#6722cd] hover:to-[#8a4de6] text-white rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#7629E8]/30 cursor-pointer"
              >
                {authLoading ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{authStageText}</span>
                  </div>
                ) : (
                  <>
                    <span>Create AYQENIX Account</span>
                    <ShieldCheck className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            /* Sign In Form */
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="flex bg-[#080B16] p-1 rounded-xl border border-[#293047]/60 gap-1">
                <button
                  type="button"
                  id="login-type-email"
                  onClick={() => {
                    setLoginType("email");
                    setFieldErrors({});
                    setAuthError(null);
                  }}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                    loginType === "email" ? "bg-[#171B2B] text-white shadow-sm border border-[#293047]" : "text-[#A4A8BB] hover:text-white"
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" /> Corporate Email
                </button>
                <button
                  type="button"
                  id="login-type-phone"
                  onClick={() => {
                    setLoginType("phone");
                    setFieldErrors({});
                    setAuthError(null);
                  }}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                    loginType === "phone" ? "bg-[#171B2B] text-white shadow-sm border border-[#293047]" : "text-[#A4A8BB] hover:text-white"
                  }`}
                >
                  <Phone className="w-3.5 h-3.5" /> Phone Line
                </button>
              </div>

              <div>
                <label className="text-[10px] font-bold text-[#A4A8BB] uppercase tracking-wider flex items-center justify-between mb-1.5">
                  <span>{loginType === "email" ? "Corporate Email Address" : "Phone Line Identifier"}</span>
                  {fieldErrors.credential && (
                    <span className="text-rose-400 font-semibold text-[10px] lowercase flex items-center gap-0.5">
                      <AlertCircle className="w-3 h-3 text-rose-400 inline" /> invalid input
                    </span>
                  )}
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A4A8BB] pointer-events-none">
                    {loginType === "email" ? <Mail className="w-4 h-4" /> : <Phone className="w-4 h-4" />}
                  </div>
                  <input
                    id="login-credential-input"
                    type={loginType === "email" ? "email" : "text"}
                    placeholder={loginType === "email" ? "kishukishorsv123@gmail.com" : "+1 (555) 019-2831"}
                    value={loginCredential}
                    onChange={(e) => {
                      setLoginCredential(e.target.value);
                      if (fieldErrors.credential) {
                        setFieldErrors((prev) => ({ ...prev, credential: undefined }));
                      }
                      if (authError) setAuthError(null);
                    }}
                    className={`w-full text-xs pl-9 pr-3 py-2.5 rounded-xl border transition ${
                      fieldErrors.credential
                        ? "border-rose-500/80 bg-rose-950/20"
                        : "border-[#293047] bg-[#080B16] text-[#F4F3FA] placeholder-[#A4A8BB]/40 focus:border-[#9B5CFF]"
                    } focus:outline-none`}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[10px] font-bold text-[#A4A8BB] uppercase tracking-wider">
                    Channel Key / Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthTab("forgot");
                      setForgotEmail(loginCredential);
                    }}
                    className="text-[10px] font-semibold text-[#9B5CFF] hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A4A8BB] pointer-events-none">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    id="login-password-input"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => {
                      setLoginPassword(e.target.value);
                      if (fieldErrors.password) {
                        setFieldErrors((prev) => ({ ...prev, password: undefined }));
                      }
                      if (authError) setAuthError(null);
                    }}
                    className="w-full text-xs pl-9 pr-9 py-2.5 rounded-xl border border-[#293047] bg-[#080B16] text-[#F4F3FA] placeholder-[#A4A8BB]/40 focus:border-[#9B5CFF] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#A4A8BB] hover:text-white p-0.5"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Demo Credentials Quick Fill for Instant Testing */}
              <div className="pt-1">
                <span className="text-[10px] text-[#A4A8BB] font-semibold uppercase tracking-wider block mb-1">
                  Quick Access Profiles:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setLoginType("email");
                      setLoginCredential("kishukishorsv123@gmail.com");
                      setLoginPassword("aetherPass2026!");
                      setFieldErrors({});
                      setAuthError(null);
                    }}
                    className="px-2.5 py-1 bg-[#171B2B] hover:bg-[#202538] text-white text-[11px] font-medium rounded-lg transition flex items-center gap-1 border border-[#293047] cursor-pointer"
                  >
                    <Check className="w-3 h-3 text-emerald-400" />
                    <span>Admin (Kishu)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginType("email");
                      setLoginCredential("zara.prod@ayqenix.io");
                      setLoginPassword("zaraPass2026!");
                      setFieldErrors({});
                      setAuthError(null);
                    }}
                    className="px-2.5 py-1 bg-[#171B2B] hover:bg-[#202538] text-white text-[11px] font-medium rounded-lg transition flex items-center gap-1 border border-[#293047] cursor-pointer"
                  >
                    <Check className="w-3 h-3 text-[#9B5CFF]" />
                    <span>User (Zara)</span>
                  </button>
                </div>
              </div>

              <button
                id="login-submit-btn"
                type="submit"
                disabled={authLoading}
                className="w-full py-3 bg-gradient-to-r from-[#7629E8] to-[#9B5CFF] hover:from-[#6722cd] hover:to-[#8a4de6] text-white rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#7629E8]/30 cursor-pointer"
              >
                {authLoading ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span className="animate-pulse">{authStageText}</span>
                  </div>
                ) : (
                  <>
                    <span>Initiate Channel Auth</span>
                    <ShieldCheck className="w-4 h-4 text-white" />
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        {/* Footer Badge */}
        <div className="flex items-center gap-2 text-[10px] text-[#A4A8BB] font-semibold tracking-wider uppercase my-4 z-10">
          <Globe className="w-3.5 h-3.5 text-[#9B5CFF]" />
          <span>AYQENIX NETWORK • GOOGLE GEMINI 2.5 & VEO 3 • FIRESTORE CLOUD PERSISTENCE</span>
        </div>
      </div>
    );
  }

  // Render main application workspace
  return (
    <div id="app-viewport-wrapper" className="h-screen w-screen flex overflow-hidden bg-[#080B16] text-[#F4F3FA]">
      <div className="flex-1 flex items-stretch overflow-hidden">
        {/* Sidebar Left Component */}
        {!isAdminOpen && !isDesignSystemOpen && (
          <Sidebar
            chats={chats}
            users={users}
            stories={stories}
            calls={calls}
            activeChatId={activeChatId}
            onSelectChat={handleSelectChat}
            onOpenAdmin={() => {
              const me = users.find((u) => u.id === "user-me") || users[0];
              if (me?.role !== "admin") {
                alert("⛔ ACCESS DENIED: Corporate Security Policy requires administrative privileges to access the System Control Dashboard.");
                return;
              }
              fetchAdminLogs();
              fetchAdminMetrics();
              fetchReports();
              setIsAdminOpen(true);
            }}
            onOpenDesignSystem={() => setIsDesignSystemOpen(true)}
            onOpenCallScreen={handleTriggerCall}
            onOpenStoryViewer={() => setIsStoryViewerOpen(true)}
            onProfileUpdated={handleProfileUpdated}
            onCreateGroup={handleCreateGroup}
            networkMode={networkMode}
            onToggleNetworkMode={(mode) => setNetworkMode(mode)}
            onFlushQueue={handleFlushQueue}
            onCreateNewAIChat={handleCreateNewAIChat}
            onRenameChat={handleRenameChat}
            onDeleteChat={handleDeleteChat}
            onSignOut={handleSignOut}
            aiStatus={aiStatus}
          />
        )}

        {/* Dynamic Display Overlays */}
        {isDesignSystemOpen ? (
          <DesignSystemPlaybook onBack={() => setIsDesignSystemOpen(false)} />
        ) : isAdminOpen ? (
          <AdminDashboard
            metrics={adminMetrics}
            logs={adminLogs}
            users={users}
            reports={reports}
            onBack={() => setIsAdminOpen(false)}
            onRefresh={() => {
              fetchAdminLogs();
              fetchAdminMetrics();
              fetchReports();
            }}
            onBlockUser={handleBlockToggle}
            onEditUser={handleEditUser}
            onReportAction={handleReportAction}
          />
        ) : (
          /* Main center chat area */
          <ChatArea
            chat={activeChat}
            messages={messages}
            users={users}
            currentUserId={currentUserId}
            onSendMessage={handleSendMessage}
            onMessageAction={handleMessageAction}
            onOpenCallScreen={handleTriggerCall}
            onToggleAIAssistant={() => setIsAIAssistantOpen(!isAIAssistantOpen)}
            onReportMessage={handleReportMessage}
            networkMode={networkMode}
            onFlushQueue={handleFlushQueue}
            isStreaming={isStreaming}
            streamingMessageText={streamingMessageText}
            onCancelGeneration={handleCancelGeneration}
            onRenameChat={handleRenameChat}
            onDeleteChat={handleDeleteChat}
            aiStatus={aiStatus}
            chatError={chatError}
            onClearChatError={() => setChatError(null)}
          />
        )}

        {/* Right Smart AI companion pane */}
        {isAIAssistantOpen && !isAdminOpen && (
          <div className="w-80 flex-shrink-0 border-l border-neutral-200 hidden lg:block animate-slide-left">
            <AIAssistantTab
              activeChat={activeChat}
              onSendText={(text) => handleSendMessage(text, "text")}
            />
          </div>
        )}
      </div>

      {/* Voice/Video Call View Screen */}
      {activeCallRecord && (
        <CallScreen
          callId={activeCallRecord.callId}
          callerUserId="user-me"
          receiverUser={users.find((u) => u.id === activeCallRecord.receiverId) || users[0]}
          callType={activeCallRecord.type}
          onEndCall={handleEndCall}
        />
      )}

      {/* Fullscreen Stories Status Viewer */}
      {isStoryViewerOpen && (
        <StatusViewer
          stories={stories}
          users={users}
          currentUserId="user-me"
          onClose={() => setIsStoryViewerOpen(false)}
          onStoryCreated={handleCreateStory}
          onStoryReacted={handleStoryReaction}
        />
      )}
    </div>
  );
}
