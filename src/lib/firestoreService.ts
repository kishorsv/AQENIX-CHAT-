import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  deleteDoc,
  query,
  orderBy,
  onSnapshot,
  type Unsubscribe,
} from "firebase/firestore";
import { firestore, auth } from "./firebase";
import { Message, Chat } from "../types";

export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

/**
 * Standardized error handler conforming to FirestoreErrorInfo specification
 */
export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const currentAuthUser = auth.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: currentAuthUser?.uid || null,
      email: currentAuthUser?.email || null,
      emailVerified: currentAuthUser?.emailVerified || false,
      isAnonymous: currentAuthUser?.isAnonymous || false,
      tenantId: currentAuthUser?.tenantId || null,
      providerInfo:
        currentAuthUser?.providerData?.map((p) => ({
          providerId: p.providerId,
          email: p.email,
        })) || [],
    },
  };

  console.error("Firestore Error:", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export interface FirestoreUserProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  bio?: string;
  role: "user" | "admin";
  createdAt: string;
  updatedAt: string;
}

export interface FirestoreConversation {
  id: string;
  ownerId: string;
  title: string;
  type: "ai_chat" | "one-to-one" | "group";
  pinned: boolean;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface FirestoreMessage {
  id: string;
  conversationId: string;
  senderId: string;
  role: "user" | "assistant" | "system";
  text: string;
  type: "text" | "image" | "audio" | "video" | "document" | "location";
  mediaUrl?: string;
  fileName?: string;
  fileSize?: string;
  starred: boolean;
  createdAt: string;
}

/**
 * Validates that Firebase Auth has an active authenticated user whose UID matches the target userId.
 */
function isAuthorizedForUser(userId: string): boolean {
  return Boolean(userId && auth.currentUser && auth.currentUser.uid === userId);
}

/**
 * Persist or update user profile in Firestore
 */
export async function syncUserProfileToFirestore(
  userId: string,
  profile: Partial<FirestoreUserProfile> & { name: string; email: string }
): Promise<void> {
  if (!isAuthorizedForUser(userId)) {
    return;
  }

  const path = `users/${userId}`;
  try {
    const userRef = doc(firestore, "users", userId);
    await setDoc(
      userRef,
      {
        id: userId,
        name: profile.name,
        email: profile.email,
        avatarUrl: profile.avatarUrl || "",
        bio: profile.bio || "AYQENIX Communicator",
        role: profile.role || "user",
        updatedAt: new Date().toISOString(),
        ...(profile.createdAt ? { createdAt: profile.createdAt } : { createdAt: new Date().toISOString() }),
      },
      { merge: true }
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

/**
 * Fetch user profile from Firestore
 */
export async function getUserProfileFromFirestore(userId: string): Promise<FirestoreUserProfile | null> {
  if (!isAuthorizedForUser(userId)) {
    return null;
  }

  const path = `users/${userId}`;
  try {
    const userRef = doc(firestore, "users", userId);
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      return snap.data() as FirestoreUserProfile;
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
  return null;
}

/**
 * Save or update conversation in Firestore
 */
export async function saveConversationToFirestore(
  userId: string,
  chat: {
    id: string;
    title?: string;
    name?: string;
    type?: string;
    pinned?: boolean;
    archived?: boolean;
    createdAt?: string;
  }
): Promise<void> {
  if (!isAuthorizedForUser(userId) || !chat.id) {
    return;
  }

  const path = `users/${userId}/conversations/${chat.id}`;
  try {
    const convRef = doc(firestore, "users", userId, "conversations", chat.id);
    await setDoc(
      convRef,
      {
        id: chat.id,
        ownerId: userId,
        title: chat.title || chat.name || "AI Conversation",
        type: chat.type || "ai_chat",
        pinned: Boolean(chat.pinned),
        archived: Boolean(chat.archived),
        updatedAt: new Date().toISOString(),
        createdAt: chat.createdAt || new Date().toISOString(),
      },
      { merge: true }
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

/**
 * Delete a conversation from Firestore
 */
export async function deleteConversationFromFirestore(userId: string, convId: string): Promise<void> {
  if (!isAuthorizedForUser(userId) || !convId) {
    return;
  }

  const path = `users/${userId}/conversations/${convId}`;
  try {
    const convRef = doc(firestore, "users", userId, "conversations", convId);
    await deleteDoc(convRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

/**
 * Load all conversations for an authenticated user from Firestore
 */
export async function loadConversationsFromFirestore(userId: string): Promise<Chat[]> {
  if (!isAuthorizedForUser(userId)) {
    return [];
  }

  const path = `users/${userId}/conversations`;
  try {
    const convCol = collection(firestore, "users", userId, "conversations");
    const q = query(convCol, orderBy("updatedAt", "desc"));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as FirestoreConversation;
      return {
        id: data.id || d.id,
        name: data.title || "Conversation",
        title: data.title || "Conversation",
        type: data.type || "ai_chat",
        pinned: data.pinned || false,
        archived: data.archived || false,
        participants: [userId, "user-gemini"],
        admins: [userId],
        createdAt: data.createdAt || new Date().toISOString(),
        updatedAt: data.updatedAt || new Date().toISOString(),
        unreadCount: { [userId]: 0 },
        typingUsers: [],
      } as Chat;
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

/**
 * Save an individual message to Firestore subcollection
 */
export async function saveMessageToFirestore(
  userId: string,
  convId: string,
  msg: Message
): Promise<void> {
  if (!isAuthorizedForUser(userId) || !convId || !msg.id) {
    return;
  }

  const path = `users/${userId}/conversations/${convId}/messages/${msg.id}`;
  try {
    const msgRef = doc(firestore, "users", userId, "conversations", convId, "messages", msg.id);
    await setDoc(
      msgRef,
      {
        id: msg.id,
        conversationId: convId,
        senderId: msg.senderId || userId,
        role: msg.role || (msg.senderId === "user-gemini" ? "assistant" : "user"),
        text: msg.text || "",
        type: msg.type || "text",
        mediaUrl: msg.mediaUrl || "",
        fileName: msg.fileName || "",
        fileSize: msg.fileSize || "",
        starred: Boolean(msg.starred),
        createdAt: msg.timestamp || new Date().toISOString(),
      },
      { merge: true }
    );

    // Also update parent conversation's updatedAt timestamp and lastMessage
    const convRef = doc(firestore, "users", userId, "conversations", convId);
    await setDoc(
      convRef,
      {
        updatedAt: new Date().toISOString(),
        lastMessage: {
          text: msg.text?.substring(0, 80) || "",
          timestamp: msg.timestamp || new Date().toISOString(),
          senderId: msg.senderId,
        },
      },
      { merge: true }
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

/**
 * Load all messages for a conversation from Firestore
 */
export async function loadMessagesFromFirestore(userId: string, convId: string): Promise<Message[]> {
  if (!isAuthorizedForUser(userId) || !convId) {
    return [];
  }

  const path = `users/${userId}/conversations/${convId}/messages`;
  try {
    const msgCol = collection(firestore, "users", userId, "conversations", convId, "messages");
    const q = query(msgCol, orderBy("createdAt", "asc"));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as FirestoreMessage;
      return {
        id: data.id || d.id,
        chatId: convId,
        senderId: data.senderId,
        role: data.role || "user",
        text: data.text,
        type: data.type || "text",
        mediaUrl: data.mediaUrl,
        fileName: data.fileName,
        fileSize: data.fileSize,
        timestamp: data.createdAt,
        status: "read",
        starred: data.starred || false,
        pinned: false,
        edited: false,
        reactions: [],
      } as Message;
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

/**
 * Subscribe to realtime updates for a conversation's messages
 */
export function subscribeToFirestoreMessages(
  userId: string,
  convId: string,
  callback: (messages: Message[]) => void
): Unsubscribe | null {
  if (!isAuthorizedForUser(userId) || !convId) {
    return null;
  }

  const path = `users/${userId}/conversations/${convId}/messages`;
  try {
    const msgCol = collection(firestore, "users", userId, "conversations", convId, "messages");
    const q = query(msgCol, orderBy("createdAt", "asc"));
    return onSnapshot(
      q,
      (snap) => {
        const msgs = snap.docs.map((d) => {
          const data = d.data() as FirestoreMessage;
          return {
            id: data.id || d.id,
            chatId: convId,
            senderId: data.senderId,
            role: data.role || "user",
            text: data.text,
            type: data.type || "text",
            mediaUrl: data.mediaUrl,
            fileName: data.fileName,
            fileSize: data.fileSize,
            timestamp: data.createdAt,
            status: "read",
            starred: data.starred || false,
            pinned: false,
            edited: false,
            reactions: [],
          } as Message;
        });
        callback(msgs);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, path);
      }
    );
  } catch (e) {
    handleFirestoreError(e, OperationType.LIST, path);
  }
}
