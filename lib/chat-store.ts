"use client";

import { sanitizeAndInspectMessage, MessageSecurityCheck } from "./chat-security";
import { getApiUrl } from "./api-url";
import { getAuthSession } from "./auth-session";

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderRole: "CUSTOMER" | "VENDOR" | "ADMIN";
  senderName: string;
  text: string;
  rawText?: string;
  hasSensitiveData?: boolean;
  isSuspicious?: boolean;
  suspiciousReasons?: string[];
  createdAt: string;
  timeFormatted: string;
  isComplaint?: boolean;
}

export interface ChatConversation {
  id: string;
  type: "CUSTOMER_VENDOR" | "CUSTOMER_ADMIN_COMPLAINT" | "VENDOR_ADMIN";
  customerName: string;
  customerId: string;
  vendorName: string;
  vendorId?: string;
  product?: {
    id: string;
    name: string;
    sku?: string | null;
    price: number;
    image?: string;
  };
  lastMessageText: string;
  lastMessageTime: string;
  lastMessageAt?: string;
  unreadForVendor: number;
  unreadForAdmin: number;
  unreadForCustomer: number;
  isSuspicious?: boolean;
  suspiciousReasons?: string[];
  messages: ChatMessage[];
}

const STORAGE_KEY = "aladdin_chat_conversations_v1";
const CACHE_OWNER_KEY = "aladdin_chat_cache_owner";
const ADMIN_READ_KEY = "aladdin_chat_admin_reads";
const CUSTOMER_READ_KEY = "aladdin_chat_customer_reads";
const VENDOR_READ_KEY = "aladdin_chat_vendor_reads";

// Track in-flight optimistic messages so concurrent polls don't erase them
const pendingMessages = new Map<string, ChatMessage>();

async function getAuthHeaders(): Promise<{
  headers: Record<string, string>;
  token: string | null;
  userId: string | null;
}> {
  try {
    const {
      data: { session },
    } = await getAuthSession();
    const token = session?.access_token ?? null;
    const userId = session?.user?.id ?? null;
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    return { headers, token, userId };
  } catch {
    return { headers: { "Content-Type": "application/json" }, token: null, userId: null };
  }
}

function ensureCacheOwner(ownerKey: string) {
  if (typeof window === "undefined") return;
  try {
    const current = localStorage.getItem(CACHE_OWNER_KEY);
    if (current && current !== ownerKey) {
      localStorage.removeItem(STORAGE_KEY);
    }
    localStorage.setItem(CACHE_OWNER_KEY, ownerKey);
  } catch {
    // ignore storage errors
  }
}

export function getAdminReadMap(): Record<string, number> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(ADMIN_READ_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function setAdminRead(convId: string, timestamp = Date.now()) {
  if (typeof window === "undefined") return;
  try {
    const map = getAdminReadMap();
    map[convId] = timestamp;
    localStorage.setItem(ADMIN_READ_KEY, JSON.stringify(map));
  } catch {}
}

export function getCustomerReadMap(): Record<string, number> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(CUSTOMER_READ_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function setCustomerRead(convId: string, timestamp = Date.now()) {
  if (typeof window === "undefined") return;
  try {
    const map = getCustomerReadMap();
    map[convId] = timestamp;
    localStorage.setItem(CUSTOMER_READ_KEY, JSON.stringify(map));
  } catch {}
}

export function getVendorReadMap(): Record<string, number> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(VENDOR_READ_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function setVendorRead(convId: string, timestamp = Date.now()) {
  if (typeof window === "undefined") return;
  try {
    const map = getVendorReadMap();
    map[convId] = timestamp;
    localStorage.setItem(VENDOR_READ_KEY, JSON.stringify(map));
  } catch {}
}

export function generateUUID(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function getGuestCustomerId(): string {
  if (typeof window === "undefined") return "guest_user";
  let guestId = localStorage.getItem("aladdin_guest_customer_id");
  if (!guestId) {
    guestId = `guest_${generateUUID().substring(0, 8)}`;
    localStorage.setItem("aladdin_guest_customer_id", guestId);
  }
  return guestId;
}

export function getGuestCustomerName(): string {
  if (typeof window === "undefined") return "ক্রেতা (Customer)";
  let guestName = localStorage.getItem("aladdin_guest_customer_name");
  if (!guestName) {
    guestName = "ক্রেতা (Customer)";
    localStorage.setItem("aladdin_guest_customer_name", guestName);
  }
  return guestName;
}

let chatBroadcast: BroadcastChannel | null = null;
if (typeof window !== "undefined" && typeof BroadcastChannel !== "undefined") {
  try {
    chatBroadcast = new BroadcastChannel("aladdin_b2b_chat_sync");
    chatBroadcast.onmessage = (event) => {
      if (event.data?.type === "CHAT_UPDATE") {
        window.dispatchEvent(new Event("aladdin_chat_update"));
      }
    };
  } catch {
    // BroadcastChannel unsupported or blocked
  }
}

export function notifyChatUpdate(broadcastAcrossTabs = true) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("aladdin_chat_update"));
    if (broadcastAcrossTabs) {
      try {
        chatBroadcast?.postMessage({ type: "CHAT_UPDATE", timestamp: Date.now() });
      } catch {
        // ignore
      }
    }
  }
}

/**
 * Format timestamp in local 12-hour time (e.g. "1:48 PM")
 * Handles ISO strings with or without 'Z' timezone suffix
 */
export function formatChatTime(dateInput?: string | Date | null): string {
  if (!dateInput) return "এইমাত্র";
  try {
    let dateStr = typeof dateInput === "string" ? dateInput.trim() : dateInput.toISOString();
    if (typeof dateInput === "string" && !dateStr.endsWith("Z") && !/[+-]\d{2}(:\d{2})?$/.test(dateStr)) {
      dateStr += "Z";
    }
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) {
      if (typeof dateInput === "string") return dateInput;
      return "এইমাত্র";
    }

    return d.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return "এইমাত্র";
  }
}

/**
 * Format conversation preview timestamp (e.g. "1:48 PM", "Yesterday", "Nov 21")
 */
export function formatConversationTime(dateInput?: string | Date | null): string {
  if (!dateInput) return "এইমাত্র";
  try {
    let dateStr = typeof dateInput === "string" ? dateInput.trim() : dateInput.toISOString();
    if (typeof dateInput === "string" && !dateStr.endsWith("Z") && !/[+-]\d{2}(:\d{2})?$/.test(dateStr)) {
      dateStr += "Z";
    }
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) {
      if (typeof dateInput === "string") return dateInput;
      return "এইমাত্র";
    }

    const now = new Date();
    const isToday =
      d.getDate() === now.getDate() &&
      d.getMonth() === now.getMonth() &&
      d.getFullYear() === now.getFullYear();

    if (isToday) {
      return d.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
    }

    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    const isYesterday =
      d.getDate() === yesterday.getDate() &&
      d.getMonth() === yesterday.getMonth() &&
      d.getFullYear() === yesterday.getFullYear();

    if (isYesterday) {
      return "Yesterday";
    }

    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  } catch {
    return "এইমাত্র";
  }
}

export function mapDbConversationToClient(conv: any): ChatConversation {
  const rawMsgs = Array.isArray(conv.messages)
    ? conv.messages
    : Array.isArray(conv.chat_messages)
    ? conv.chat_messages
    : [];

  const msgs: ChatMessage[] = rawMsgs
    .map((m: any) => ({
      id: m.id,
      conversationId: m.conversationId,
      senderRole: m.senderRole,
      senderName: m.senderName,
      text: m.text,
      rawText: m.rawText || undefined,
      hasSensitiveData: Boolean(m.hasSensitiveData),
      isSuspicious: Boolean(m.isSuspicious),
      suspiciousReasons: Array.isArray(m.suspiciousReasons) ? m.suspiciousReasons : [],
      createdAt: m.createdAt,
      timeFormatted: formatChatTime(m.createdAt),
      isComplaint: Boolean(m.isComplaint),
    }))
    .sort((a: ChatMessage, b: ChatMessage) => {
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });

  const lastMsg = msgs.length > 0 ? msgs[msgs.length - 1] : null;
  const lastMsgTime = lastMsg ? new Date(lastMsg.createdAt).getTime() : 0;

  const adminReads = getAdminReadMap();
  const lastAdminReadAt = adminReads[conv.id] || 0;

  const customerReads = getCustomerReadMap();
  const lastCustomerReadAt = customerReads[conv.id] || 0;

  const vendorReads = getVendorReadMap();
  const lastVendorReadAt = vendorReads[conv.id] || 0;

  let unreadForAdmin = 0;
  let unreadForCustomer = 0;
  let unreadForVendor = 0;

  if (lastMsg) {
    if (lastMsg.senderRole === "CUSTOMER") {
      if (lastMsgTime > lastVendorReadAt) {
        unreadForVendor = 1;
      }
      if (
        lastMsgTime > lastAdminReadAt &&
        (conv.type === "CUSTOMER_ADMIN_COMPLAINT" || conv.hasSuspiciousActivity)
      ) {
        unreadForAdmin = 1;
      }
    } else if (lastMsg.senderRole === "VENDOR") {
      if (lastMsgTime > lastCustomerReadAt) {
        unreadForCustomer = 1;
      }
      if (
        lastMsgTime > lastAdminReadAt &&
        (conv.type === "CUSTOMER_ADMIN_COMPLAINT" || conv.hasSuspiciousActivity)
      ) {
        unreadForAdmin = 1;
      }
    } else if (lastMsg.senderRole === "ADMIN") {
      if (lastMsgTime > lastCustomerReadAt) {
        unreadForCustomer = 1;
      }
      if (lastMsgTime > lastVendorReadAt && conv.type !== "CUSTOMER_ADMIN_COMPLAINT") {
        unreadForVendor = 1;
      }
    }
  } else if (conv.hasSuspiciousActivity && !lastAdminReadAt) {
    unreadForAdmin = 1;
  }

  const allReasons = Array.from(
    new Set(msgs.flatMap((m) => (Array.isArray(m.suspiciousReasons) ? m.suspiciousReasons : [])))
  );

  return {
    id: conv.id,
    type: conv.type,
    customerId: conv.customerId || "customer",
    customerName: conv.customerName || "Customer",
    vendorId: conv.vendorId || undefined,
    vendorName: conv.vendorName || "Vendor",
    product: conv.productTitle
      ? {
          id: conv.productId || "",
          name: conv.productTitle,
          sku: conv.productSku || undefined,
          price: conv.productPrice ? parseFloat(conv.productPrice) : 0,
          image: conv.productImage || undefined,
        }
      : undefined,
    lastMessageText: lastMsg ? lastMsg.text : "কোনো বার্তা নেই",
    lastMessageTime: lastMsg ? formatConversationTime(lastMsg.createdAt) : "এইমাত্র",
    lastMessageAt: lastMsg ? lastMsg.createdAt : conv.lastMessageAt || conv.createdAt,
    unreadForVendor,
    unreadForAdmin,
    unreadForCustomer,
    isSuspicious: Boolean(conv.hasSuspiciousActivity || allReasons.length > 0),
    suspiciousReasons: allReasons,
    messages: msgs,
  };
}

export function getStoredConversations(): ChatConversation[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const realOnly = parsed.filter(
        (c) => c && c.id && !c.id.startsWith("conv_seed_")
      );
      if (realOnly.length !== parsed.length) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(realOnly));
      }
      return realOnly;
    }
    return [];
  } catch {
    return [];
  }
}

export function saveStoredConversations(
  convs: ChatConversation[],
  broadcastAcrossTabs = true
) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(convs));
    notifyChatUpdate(broadcastAcrossTabs);
  } catch (err) {
    console.error("Failed to save chat store:", err);
  }
}

export function mergeConversations(
  localConvs: ChatConversation[],
  dbConvs: ChatConversation[]
): ChatConversation[] {
  const map = new Map<string, ChatConversation>();
  const adminReads = getAdminReadMap();
  const customerReads = getCustomerReadMap();
  const vendorReads = getVendorReadMap();

  for (const c of dbConvs) {
    map.set(c.id, { ...c, messages: [...c.messages] });
  }

  // Only keep local conversations/messages that are actively pending send to server
  for (const loc of localConvs) {
    const locPending = loc.messages.filter((m) => pendingMessages.has(m.id));
    if (locPending.length === 0) continue;

    if (map.has(loc.id)) {
      const existing = map.get(loc.id)!;
      const msgMap = new Map<string, ChatMessage>();
      for (const m of existing.messages) {
        msgMap.set(m.id, m);
      }
      for (const m of locPending) {
        if (!msgMap.has(m.id)) {
          msgMap.set(m.id, m);
        }
      }
      const combinedMsgs = Array.from(msgMap.values()).sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
      existing.messages = combinedMsgs;
      const last = combinedMsgs[combinedMsgs.length - 1];
      if (last) {
        existing.lastMessageText = last.text;
        existing.lastMessageTime = formatConversationTime(last.createdAt);
        existing.lastMessageAt = last.createdAt;
      }

      const lastMsgTime = last ? new Date(last.createdAt).getTime() : 0;
      if (last?.senderRole === "ADMIN" || (adminReads[existing.id] || 0) >= lastMsgTime) {
        existing.unreadForAdmin = 0;
      }
      if (last?.senderRole === "CUSTOMER" || (customerReads[existing.id] || 0) >= lastMsgTime) {
        existing.unreadForCustomer = 0;
      }
      if (last?.senderRole === "VENDOR" || (vendorReads[existing.id] || 0) >= lastMsgTime) {
        existing.unreadForVendor = 0;
      }
    } else {
      map.set(loc.id, loc);
    }
  }

  return Array.from(map.values()).sort((a, b) => {
    const tA = a.lastMessageAt
      ? new Date(a.lastMessageAt).getTime()
      : a.messages.length > 0
      ? new Date(a.messages[a.messages.length - 1].createdAt).getTime()
      : 0;
    const tB = b.lastMessageAt
      ? new Date(b.lastMessageAt).getTime()
      : b.messages.length > 0
      ? new Date(b.messages[b.messages.length - 1].createdAt).getTime()
      : 0;
    return tB - tA;
  });
}

/**
 * Fetch live conversations from backend PostgreSQL API (/api/chat/conversations)
 */
export async function fetchLiveConversations(params?: {
  role?: "CUSTOMER" | "VENDOR" | "ADMIN";
  userId?: string;
  vendorId?: string;
  customerName?: string;
  storeName?: string;
  filter?: "ALL" | "SUSPICIOUS" | "COMPLAINT" | "VENDOR";
}): Promise<ChatConversation[]> {
  try {
    const { headers, token, userId } = await getAuthHeaders();
    if (!token || !userId) {
      return [];
    }

    const ownerKey = `${userId}:${params?.role || "AUTO"}`;
    ensureCacheOwner(ownerKey);

    const search = new URLSearchParams();
    if (params?.role) search.set("role", params.role);
    if (params?.filter && params.filter !== "ALL") search.set("filter", params.filter);

    const res = await fetch(
      `${getApiUrl()}/api/chat/conversations${search.toString() ? `?${search.toString()}` : ""}`,
      {
        method: "GET",
        headers,
        cache: "no-store",
      }
    );

    if (!res.ok) {
      console.warn("Chat API fetch failed:", res.status, res.statusText);
      return getStoredConversations();
    }

    const payload = await res.json();
    if (payload?.success && Array.isArray(payload.data)) {
      const mapped = payload.data.map((conv: any) => mapDbConversationToClient(conv));
      // Do NOT keep stale localStorage conversations from other users/filters;
      // only preserve in-flight pending messages.
      const merged =
        params?.filter && params.filter !== "ALL"
          ? mapped
          : mergeConversations(getStoredConversations(), mapped);

      if (!params?.filter || params.filter === "ALL") {
        saveStoredConversations(merged, false);
      }
      return merged;
    }
  } catch (err) {
    console.warn("Backend chat fetch error, using cache:", err);
  }

  return getStoredConversations();
}

async function postMessageToBackend(params: {
  conversationId: string;
  messageId: string;
  senderRole: "CUSTOMER" | "VENDOR" | "ADMIN";
  senderName: string;
  text: string;
  productContext?: ChatConversation["product"] & { vendorName?: string; vendorId?: string };
  isComplaint?: boolean;
}): Promise<{ ok: boolean; conversation?: ChatConversation; error?: string }> {
  const { headers, token } = await getAuthHeaders();
  if (!token) {
    return { ok: false, error: "মেসেজ পাঠাতে সাইন ইন প্রয়োজন।" };
  }

  try {
    const res = await fetch(`${getApiUrl()}/api/chat/messages`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        conversationId: params.conversationId,
        messageId: params.messageId,
        senderRole: params.senderRole,
        senderName: params.senderName,
        customerName: params.senderRole === "CUSTOMER" ? params.senderName : undefined,
        text: params.text,
        isComplaint: Boolean(params.isComplaint),
        type: params.isComplaint ? "CUSTOMER_ADMIN_COMPLAINT" : "CUSTOMER_VENDOR",
        productId: params.productContext?.id || undefined,
        productTitle: params.productContext?.name || undefined,
        productSku: params.productContext?.sku || undefined,
        productPrice:
          params.productContext?.price !== undefined ? params.productContext.price : undefined,
        productImage: params.productContext?.image || undefined,
        vendorId: params.productContext?.vendorId || undefined,
        vendorName: params.productContext?.vendorName || undefined,
      }),
    });

    const payload = await res.json().catch(() => null);
    if (!res.ok || !payload?.success) {
      return {
        ok: false,
        error: payload?.message || payload?.error || `Failed (${res.status})`,
      };
    }

    const mappedConv = payload.conversation
      ? mapDbConversationToClient(payload.conversation)
      : undefined;

    return { ok: true, conversation: mappedConv };
  } catch (err: any) {
    return {
      ok: false,
      error: err?.message || "Network error while sending message",
    };
  }
}

function applyOptimisticMessage({
  conversationId,
  senderRole,
  senderName,
  senderId,
  text,
  productContext,
  isComplaint = false,
}: {
  conversationId?: string;
  senderRole: "CUSTOMER" | "VENDOR" | "ADMIN";
  senderName: string;
  senderId?: string;
  text: string;
  productContext?: ChatConversation["product"] & { vendorName?: string; vendorId?: string };
  isComplaint?: boolean;
}) {
  const securityResult = sanitizeAndInspectMessage(text);
  const convs = getStoredConversations();
  const now = new Date();
  const timeFormatted = formatChatTime(now);

  let targetConv = convs.find((c) => {
    if (conversationId && c.id === conversationId) {
      return true;
    }
    if (c.type !== (isComplaint ? "CUSTOMER_ADMIN_COMPLAINT" : "CUSTOMER_VENDOR")) {
      return false;
    }
    if (senderRole === "CUSTOMER" && productContext?.id && c.product?.id === productContext.id) {
      if (senderId && c.customerId === senderId) return true;
    }
    if (senderRole === "CUSTOMER" && productContext?.sku && c.product?.sku === productContext.sku) {
      if (senderId && c.customerId === senderId) return true;
    }
    return false;
  });

  const newMsgId = generateUUID();

  if (targetConv) {
    const newMsg: ChatMessage = {
      id: newMsgId,
      conversationId: targetConv.id,
      senderRole,
      senderName,
      text: securityResult.filteredText,
      rawText: securityResult.hasSensitiveData ? securityResult.originalText : undefined,
      hasSensitiveData: securityResult.hasSensitiveData,
      isSuspicious: securityResult.isSuspicious,
      suspiciousReasons: securityResult.suspiciousReasons,
      createdAt: now.toISOString(),
      timeFormatted,
      isComplaint,
    };

    pendingMessages.set(newMsgId, newMsg);
    targetConv.messages.push(newMsg);
    targetConv.lastMessageText = newMsg.text;
    targetConv.lastMessageTime = timeFormatted;
    targetConv.lastMessageAt = now.toISOString();
    if (securityResult.isSuspicious) {
      targetConv.isSuspicious = true;
      targetConv.suspiciousReasons = Array.from(
        new Set([...(targetConv.suspiciousReasons || []), ...securityResult.suspiciousReasons])
      );
    }
    if (senderRole === "CUSTOMER") {
      targetConv.unreadForVendor = (targetConv.unreadForVendor || 0) + 1;
      targetConv.unreadForAdmin = (targetConv.unreadForAdmin || 0) + (isComplaint ? 1 : 0);
      targetConv.unreadForCustomer = 0;
      setCustomerRead(targetConv.id, now.getTime());
    } else if (senderRole === "VENDOR") {
      targetConv.unreadForCustomer = (targetConv.unreadForCustomer || 0) + 1;
      targetConv.unreadForAdmin = (targetConv.unreadForAdmin || 0) + (isComplaint ? 1 : 0);
      targetConv.unreadForVendor = 0;
      setVendorRead(targetConv.id, now.getTime());
    } else if (senderRole === "ADMIN") {
      targetConv.unreadForCustomer = (targetConv.unreadForCustomer || 0) + 1;
      targetConv.unreadForVendor = (targetConv.unreadForVendor || 0) + 1;
      targetConv.unreadForAdmin = 0;
      setAdminRead(targetConv.id, now.getTime());
    }
  } else {
    const newConvId =
      conversationId && conversationId.includes("-") && conversationId.length > 25
        ? conversationId
        : generateUUID();

    const newMsg: ChatMessage = {
      id: newMsgId,
      conversationId: newConvId,
      senderRole,
      senderName,
      text: securityResult.filteredText,
      rawText: securityResult.hasSensitiveData ? securityResult.originalText : undefined,
      hasSensitiveData: securityResult.hasSensitiveData,
      isSuspicious: securityResult.isSuspicious,
      suspiciousReasons: securityResult.suspiciousReasons,
      createdAt: now.toISOString(),
      timeFormatted,
      isComplaint,
    };

    pendingMessages.set(newMsgId, newMsg);

    targetConv = {
      id: newConvId,
      type: isComplaint ? "CUSTOMER_ADMIN_COMPLAINT" : "CUSTOMER_VENDOR",
      customerName: senderName || "ক্রেতা",
      customerId: senderId || getGuestCustomerId(),
      vendorName: productContext?.vendorName || "ভেন্ডর",
      vendorId: productContext?.vendorId || undefined,
      product: productContext
        ? {
            id: productContext.id,
            name: productContext.name,
            sku: productContext.sku,
            price: productContext.price,
            image: productContext.image,
          }
        : undefined,
      lastMessageText: newMsg.text,
      lastMessageTime: timeFormatted,
      lastMessageAt: now.toISOString(),
      unreadForVendor: senderRole === "CUSTOMER" ? 1 : 0,
      unreadForAdmin: isComplaint || securityResult.isSuspicious ? 1 : 0,
      unreadForCustomer: senderRole === "VENDOR" || senderRole === "ADMIN" ? 1 : 0,
      isSuspicious: securityResult.isSuspicious,
      suspiciousReasons: securityResult.suspiciousReasons,
      messages: [newMsg],
    };

    if (senderRole === "CUSTOMER") setCustomerRead(newConvId, now.getTime());
    if (senderRole === "VENDOR") setVendorRead(newConvId, now.getTime());
    if (senderRole === "ADMIN") setAdminRead(newConvId, now.getTime());

    convs.unshift(targetConv);
  }

  saveStoredConversations(convs, true);
  return { targetConv, newMsgId, securityResult };
}

function reconcileAfterBackendSend(
  convId: string,
  newMsgId: string,
  result: { ok: boolean; conversation?: ChatConversation; error?: string }
) {
  pendingMessages.delete(newMsgId);
  const latestConvs = getStoredConversations();

  if (result.ok && result.conversation) {
    const serverConv = result.conversation;
    const filtered = latestConvs.filter(
      (c) => c.id !== convId && c.id !== serverConv.id
    );
    const merged = [serverConv, ...filtered].sort((a, b) => {
      const tA = a.lastMessageAt ? new Date(a.lastMessageAt).getTime() : 0;
      const tB = b.lastMessageAt ? new Date(b.lastMessageAt).getTime() : 0;
      return tB - tA;
    });
    saveStoredConversations(merged, true);
  } else if (!result.ok) {
    console.error("Failed to save chat message to backend:", result.error);
    // Remove failed optimistic message so UI doesn't lie about delivery
    const cleaned = latestConvs
      .map((c) => {
        if (c.id !== convId) return c;
        const msgs = c.messages.filter((m) => m.id !== newMsgId);
        if (msgs.length === 0) return null;
        const last = msgs[msgs.length - 1];
        return {
          ...c,
          messages: msgs,
          lastMessageText: last.text,
          lastMessageTime: formatConversationTime(last.createdAt),
          lastMessageAt: last.createdAt,
        };
      })
      .filter(Boolean) as ChatConversation[];
    saveStoredConversations(cleaned, true);
  }
}

/**
 * Send a message with optimistic UI + backend PostgreSQL persistence (fire-and-forget)
 */
export function sendChatMessage(params: {
  conversationId?: string;
  senderRole: "CUSTOMER" | "VENDOR" | "ADMIN";
  senderName: string;
  senderId?: string;
  text: string;
  productContext?: ChatConversation["product"] & { vendorName?: string; vendorId?: string };
  isComplaint?: boolean;
}): { conversation: ChatConversation; securityResult: MessageSecurityCheck } {
  const { targetConv, newMsgId, securityResult } = applyOptimisticMessage(params);

  if (typeof window !== "undefined") {
    void postMessageToBackend({
      conversationId: targetConv.id,
      messageId: newMsgId,
      senderRole: params.senderRole,
      senderName: params.senderName,
      text: params.text,
      productContext: params.productContext,
      isComplaint: params.isComplaint,
    }).then((result) => reconcileAfterBackendSend(targetConv.id, newMsgId, result));
  }

  return { conversation: targetConv, securityResult };
}

/**
 * Send a message and await backend PostgreSQL confirmation
 */
export async function sendChatMessageAsync(params: {
  conversationId?: string;
  senderRole: "CUSTOMER" | "VENDOR" | "ADMIN";
  senderName: string;
  senderId?: string;
  text: string;
  productContext?: ChatConversation["product"] & { vendorName?: string; vendorId?: string };
  isComplaint?: boolean;
}): Promise<{
  ok: boolean;
  conversation: ChatConversation;
  securityResult: MessageSecurityCheck;
  error?: string;
}> {
  const { targetConv, newMsgId, securityResult } = applyOptimisticMessage(params);

  const result = await postMessageToBackend({
    conversationId: targetConv.id,
    messageId: newMsgId,
    senderRole: params.senderRole,
    senderName: params.senderName,
    text: params.text,
    productContext: params.productContext,
    isComplaint: params.isComplaint,
  });

  reconcileAfterBackendSend(targetConv.id, newMsgId, result);

  return {
    ok: result.ok,
    conversation: result.conversation || targetConv,
    securityResult,
    error: result.error,
  };
}

/**
 * Send Admin Official Warning via backend API
 */
export async function sendAdminWarningAction({
  conversationId,
  warningText,
}: {
  conversationId: string;
  warningText: string;
}) {
  const { headers, token } = await getAuthHeaders();
  if (!token) {
    throw new Error("Authentication required");
  }

  const res = await fetch(`${getApiUrl()}/api/chat/admin-warning`, {
    method: "POST",
    headers,
    body: JSON.stringify({ conversationId, warningText }),
  });

  const payload = await res.json().catch(() => null);
  if (!res.ok || !payload?.success) {
    throw new Error(payload?.message || "Failed to send admin warning");
  }

  await fetchLiveConversations({ role: "ADMIN" });
  notifyChatUpdate(true);
}

/**
 * Find existing conversation for product & customer
 */
export function findConversationForProduct(params: {
  productId?: string;
  productSku?: string | null;
  productName?: string;
  customerId?: string;
  customerName?: string;
  isComplaint?: boolean;
}): ChatConversation | undefined {
  const convs = getStoredConversations();

  return convs.find((c) => {
    if (params.isComplaint && c.type !== "CUSTOMER_ADMIN_COMPLAINT") return false;
    if (!params.isComplaint && c.type !== "CUSTOMER_VENDOR") return false;

    const matchesProduct =
      (params.productId && c.product?.id === params.productId) ||
      (params.productSku && c.product?.sku && c.product.sku === params.productSku) ||
      (params.productName &&
        c.product?.name &&
        c.product.name.trim().toLowerCase() === params.productName.trim().toLowerCase());

    if (!matchesProduct) return false;

    if (params.customerId && c.customerId && c.customerId === params.customerId) {
      return true;
    }

    if (params.customerName && c.customerName) {
      const pName = params.customerName.trim().toLowerCase();
      const cName = c.customerName.trim().toLowerCase();
      if (pName === cName) return true;
    }

    return false;
  });
}

async function markReadOnBackend(conversationId: string, role: "CUSTOMER" | "VENDOR" | "ADMIN") {
  if (typeof window === "undefined") return;
  try {
    const { headers, token } = await getAuthHeaders();
    if (!token) return;
    await fetch(`${getApiUrl()}/api/chat/conversations/${conversationId}/read`, {
      method: "POST",
      headers,
      body: JSON.stringify({ role }),
    });
  } catch {
    // non-blocking
  }
}

/**
 * Mark conversation as read for customer
 */
export function markConversationAsReadForCustomer(conversationId: string) {
  setCustomerRead(conversationId, Date.now());
  const convs = getStoredConversations();
  const target = convs.find((c) => c.id === conversationId);
  if (target) {
    target.unreadForCustomer = 0;
    saveStoredConversations(convs, false);
  }
  void markReadOnBackend(conversationId, "CUSTOMER");
}

/**
 * Calculate total unread messages for customer
 */
export function getCustomerUnreadCount(userId?: string, customerName?: string): number {
  const convs = getStoredConversations();
  const customerReads = getCustomerReadMap();
  return convs.reduce((sum, c) => {
    const isMine =
      !userId && !customerName
        ? true
        : (userId && c.customerId === userId) ||
          (customerName && c.customerName.toLowerCase() === customerName.toLowerCase());

    if (isMine) {
      const lastMsg = c.messages.length > 0 ? c.messages[c.messages.length - 1] : null;
      const lastMsgTime = lastMsg ? new Date(lastMsg.createdAt).getTime() : 0;
      const readAt = customerReads[c.id] || 0;
      if (readAt >= lastMsgTime || (lastMsg && lastMsg.senderRole === "CUSTOMER")) {
        return sum;
      }
      return sum + (c.unreadForCustomer || 0);
    }
    return sum;
  }, 0);
}

/**
 * Calculate total unread messages for vendor
 */
export function getVendorUnreadCount(
  vendorId?: string,
  storeName?: string,
  userId?: string
): number {
  const convs = getStoredConversations();
  const vendorReads = getVendorReadMap();
  const cleanStore = (storeName || "").trim().toLowerCase();

  return convs.reduce((sum, c) => {
    if (c.type !== "CUSTOMER_VENDOR") return sum;

    let isMine = false;
    if (!vendorId && !storeName && !userId) {
      isMine = true;
    } else {
      if (vendorId && c.vendorId && c.vendorId === vendorId) isMine = true;
      if (userId && c.vendorId && c.vendorId === userId) isMine = true;
      if (cleanStore && cleanStore !== "আমার স্টোর" && c.vendorName) {
        const cStore = c.vendorName.trim().toLowerCase();
        if (cStore === cleanStore || cStore.includes(cleanStore) || cleanStore.includes(cStore)) {
          isMine = true;
        }
      }
    }

    if (isMine) {
      const lastMsg = c.messages.length > 0 ? c.messages[c.messages.length - 1] : null;
      const lastMsgTime = lastMsg ? new Date(lastMsg.createdAt).getTime() : 0;
      const readAt = vendorReads[c.id] || 0;
      if (readAt >= lastMsgTime || (lastMsg && lastMsg.senderRole === "VENDOR")) {
        return sum;
      }
      return sum + (c.unreadForVendor || 0);
    }
    return sum;
  }, 0);
}

/**
 * Mark conversation as read for vendor
 */
export function markConversationAsReadForVendor(conversationId: string) {
  setVendorRead(conversationId, Date.now());
  const convs = getStoredConversations();
  const target = convs.find((c) => c.id === conversationId);
  if (target) {
    target.unreadForVendor = 0;
    saveStoredConversations(convs, false);
  }
  void markReadOnBackend(conversationId, "VENDOR");
}

/**
 * Calculate total unread complaints/flagged chats for admin
 */
export function getAdminUnreadCount(): number {
  const convs = getStoredConversations();
  const adminReads = getAdminReadMap();
  return convs.reduce((sum, c) => {
    const lastMsg = c.messages.length > 0 ? c.messages[c.messages.length - 1] : null;
    const lastMsgTime = lastMsg ? new Date(lastMsg.createdAt).getTime() : 0;
    const readAt = adminReads[c.id] || 0;
    if (readAt >= lastMsgTime || (lastMsg && lastMsg.senderRole === "ADMIN")) {
      return sum;
    }
    return sum + (c.unreadForAdmin || 0);
  }, 0);
}

/**
 * Mark conversation as read for admin
 */
export function markConversationAsReadForAdmin(conversationId: string) {
  setAdminRead(conversationId, Date.now());
  const convs = getStoredConversations();
  const target = convs.find((c) => c.id === conversationId);
  if (target) {
    target.unreadForAdmin = 0;
    saveStoredConversations(convs, false);
  }
  void markReadOnBackend(conversationId, "ADMIN");
}
