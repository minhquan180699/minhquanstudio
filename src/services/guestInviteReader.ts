import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
  type Timestamp,
} from 'firebase/firestore/lite';
import firebaseConfig from '../../firebase-applet-config.json';
import type { StudioState, WeddingWish } from '../types/studio';
import { isValidInviteSlug } from '../utils/publishOptimizer';
import { sanitizeLoadedState } from '../utils/studioLogic';

const guestApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const guestDb = getFirestore(guestApp, firebaseConfig.firestoreDatabaseId);

function logGuestFirestoreError(error: unknown, operationType: string, path: string): never {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: { userId: null, email: null, emailVerified: null },
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

function isPermissionDeniedError(error: unknown): boolean {
  const code = (error as { code?: string })?.code || '';
  const msg = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
  return code === 'permission-denied' || msg.includes('permission') || msg.includes('insufficient');
}

export async function fetchGuestInvitationLite(
  rawSlug: string,
): Promise<{ slug: string; state: StudioState; payloadSizeKb: number } | null> {
  const slug = rawSlug.trim();
  if (!isValidInviteSlug(slug)) return null;

  const docPath = `invitations/${slug}`;
  let snap;
  try {
    snap = await getDoc(doc(guestDb, 'invitations', slug));
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      throw new Error('INVITE_PRIVATE');
    }
    logGuestFirestoreError(error, 'get', docPath);
  }

  if (!snap.exists()) return null;
  const data = snap.data();
  if (data.isPublic === false) {
    throw new Error('INVITE_PRIVATE');
  }

  const wishesPath = `invitations/${slug}/wishes`;
  let wishes: WeddingWish[] = [];
  try {
    const q = query(
      collection(guestDb, 'invitations', slug, 'wishes'),
      where('inviteId', '==', slug),
      limit(50),
    );
    const wishSnap = await getDocs(q);
    const rows = wishSnap.docs.map((d) => {
      const wd = d.data();
      const ts = wd.createdAt as Timestamp | undefined;
      return {
        id: d.id,
        name: String(wd.name || 'Khách quý'),
        side: String(wd.side || 'khách nhà trai'),
        attend: String(wd.attend || 'Hân hạnh tham dự'),
        msg: String(wd.msg || ''),
        createdMs: ts && typeof ts.toMillis === 'function' ? ts.toMillis() : 0,
      };
    });
    rows.sort((a, b) => b.createdMs - a.createdMs);
    wishes = rows.map(({ createdMs: _c, ...item }) => item);
  } catch (error) {
    logGuestFirestoreError(error, 'list', wishesPath);
  }

  const reconstructed = sanitizeLoadedState({
    settings: data.settings,
    theme: data.theme,
    typography: data.typography,
    sections: data.sections,
    couple: data.couple,
    schedule: data.schedule,
    media: data.media,
    gift: data.gift,
    rsvp: {
      note: typeof data.rsvpNote === 'string' ? data.rsvpNote : undefined,
      wishes,
    },
    layers: data.layers,
    customLayers: data.customLayers,
  });

  return {
    slug,
    state: reconstructed,
    payloadSizeKb: Number(data.payloadSizeKb) || 400,
  };
}

export async function submitGuestWishLite(
  rawSlug: string,
  input: { name: string; side: string; attend: string; msg: string },
): Promise<WeddingWish> {
  const slug = rawSlug.trim();
  const wishId = `w_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `invitations/${slug}/wishes/${wishId}`;

  const safeSide = input.side === 'khách nhà gái' ? 'khách nhà gái' : 'khách nhà trai';
  const safeAttend =
    input.attend === 'Xin phép vắng mặt' || input.attend === 'Rất tiếc, mình bận'
      ? 'Xin phép vắng mặt'
      : 'Hân hạnh tham dự';
  const safeName = input.name.trim().slice(0, 80);
  const safeMsg = input.msg.trim().slice(0, 400);

  try {
    await setDoc(doc(guestDb, 'invitations', slug, 'wishes', wishId), {
      inviteId: slug,
      name: safeName,
      side: safeSide,
      attend: safeAttend,
      msg: safeMsg,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    logGuestFirestoreError(error, 'create', path);
  }

  return {
    id: wishId,
    name: safeName,
    side: safeSide,
    attend: safeAttend,
    msg: safeMsg,
  };
}
