import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import type { StudioState, WeddingWish } from '../types/studio';
import {
  buildFirestoreInvitationPayload,
  buildPublicInviteUrl,
  isValidInviteSlug,
  optimizeStateForMobilePublish,
} from '../utils/publishOptimizer';
import { sanitizeLoadedState } from '../utils/studioLogic';

export interface PublishResult {
  slug: string;
  url: string;
  isPublic: boolean;
  payloadSizeKb: number;
  estimatedTotalKb: number;
  audioTrimmed: boolean;
  isUpdate: boolean;
}

export interface PublishedInvitationRecord {
  slug: string;
  state: StudioState;
  isPublic: boolean;
  payloadSizeKb: number;
  ownerId: string;
}

export interface UserInvitationSummary {
  slug: string;
  groomShort: string;
  brideShort: string;
  payloadSizeKb: number;
  isPublic: boolean;
}

export async function publishInvitation(
  state: StudioState,
  rawSlug: string,
  isPublic = true,
  publicOriginOverride?: string,
): Promise<PublishResult> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('AUTH_REQUIRED');
  }
  const slug = rawSlug.trim();
  if (!isValidInviteSlug(slug)) {
    throw new Error('INVALID_SLUG');
  }

  const { state: optimized, budget, audioTrimmed } = await optimizeStateForMobilePublish(state);
  if (budget.dataPayloadKb > 950) {
    throw new Error('PAYLOAD_TOO_LARGE');
  }

  const docPath = `invitations/${slug}`;
  const ref = doc(db, 'invitations', slug);

  let existingSnap;
  try {
    existingSnap = await getDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }

  const basePayload = buildFirestoreInvitationPayload(
    optimized,
    slug,
    user.uid,
    budget.estimatedTotalKb,
    isPublic,
  );

  if (existingSnap.exists()) {
    const existingData = existingSnap.data();
    if (existingData.ownerId !== user.uid) {
      throw new Error('SLUG_TAKEN');
    }
    const { slug: _s, ownerId: _o, ...updatableFields } = basePayload;
    try {
      await updateDoc(ref, {
        ...updatableFields,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    }
    return {
      slug,
      url: buildPublicInviteUrl(slug, '', publicOriginOverride),
      isPublic: Boolean(isPublic),
      payloadSizeKb: budget.dataPayloadKb,
      estimatedTotalKb: budget.estimatedTotalKb,
      audioTrimmed,
      isUpdate: true,
    };
  }

  try {
    await setDoc(ref, {
      ...basePayload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }

  return {
    slug,
    url: buildPublicInviteUrl(slug, '', publicOriginOverride),
    isPublic: Boolean(isPublic),
    payloadSizeKb: budget.dataPayloadKb,
    estimatedTotalKb: budget.estimatedTotalKb,
    audioTrimmed,
    isUpdate: false,
  };
}

export async function setInvitationVisibility(
  rawSlug: string,
  isPublic: boolean,
): Promise<void> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('AUTH_REQUIRED');
  }
  const slug = rawSlug.trim();
  if (!isValidInviteSlug(slug)) {
    throw new Error('INVALID_SLUG');
  }
  const docPath = `invitations/${slug}`;
  const ref = doc(db, 'invitations', slug);
  try {
    await updateDoc(ref, {
      isPublic: Boolean(isPublic),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function fetchPublishedInvitation(
  rawSlug: string,
): Promise<PublishedInvitationRecord | null> {
  const slug = rawSlug.trim();
  if (!isValidInviteSlug(slug)) return null;

  const docPath = `invitations/${slug}`;
  let snap;
  try {
    snap = await getDoc(doc(db, 'invitations', slug));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }

  if (!snap.exists()) return null;
  const data = snap.data();

  // Fetch guest wishes (scoped to inviteId, sorted client-side to avoid composite index dependency)
  const wishesPath = `invitations/${slug}/wishes`;
  let wishes: WeddingWish[] = [];
  try {
    const q = query(
      collection(db, 'invitations', slug, 'wishes'),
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
    handleFirestoreError(error, OperationType.LIST, wishesPath);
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
    isPublic: data.isPublic !== false,
    payloadSizeKb: Number(data.payloadSizeKb) || 400,
    ownerId: String(data.ownerId || ''),
  };
}

export async function submitGuestWish(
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
    await setDoc(doc(db, 'invitations', slug, 'wishes', wishId), {
      inviteId: slug,
      name: safeName,
      side: safeSide,
      attend: safeAttend,
      msg: safeMsg,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    id: wishId,
    name: safeName,
    side: safeSide,
    attend: safeAttend,
    msg: safeMsg,
  };
}

export async function listUserInvitations(uid: string): Promise<UserInvitationSummary[]> {
  const path = 'invitations';
  try {
    const q = query(collection(db, 'invitations'), where('ownerId', '==', uid), limit(20));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        slug: d.id,
        groomShort: String(data.couple?.groomShort || 'Chú Rể'),
        brideShort: String(data.couple?.brideShort || 'Cô Dâu'),
        payloadSizeKb: Number(data.payloadSizeKb) || 400,
        isPublic: data.isPublic !== false,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
