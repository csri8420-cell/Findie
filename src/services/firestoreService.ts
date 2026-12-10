import {
  User,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  deleteDoc,
  where,
  limit,
  writeBatch,
  Timestamp,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  AppNotification,
  ClaimRequest,
  ItemPrivateContact,
  ItemStatus,
  LostFoundItem,
} from '../types';

function createValidId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 120);
}

function clampStr(val: string | undefined, max: number): string {
  return (val || '').trim().slice(0, max);
}

function toMillis(ts: unknown): number {
  if (ts instanceof Timestamp) {
    return ts.toMillis();
  }
  if (typeof ts === 'number') {
    return ts;
  }
  return Date.now();
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'near', 'from', 'that', 'this', 'your',
  'have', 'found', 'lost', 'item', 'campus', 'hall', 'room', 'floor',
  'inside', 'outside', 'around', 'left', 'very', 'small', 'large',
]);

function extractKeywords(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !STOP_WORDS.has(w))
  );
}

export function computeItemMatchScore(
  foundItem: Pick<LostFoundItem, 'title' | 'description' | 'category' | 'campusZone' | 'location'>,
  lostItem: Pick<LostFoundItem, 'title' | 'description' | 'category' | 'campusZone' | 'location'>
): number {
  let score = 0;

  if (foundItem.category === lostItem.category) {
    score += 45;
  }
  if (foundItem.campusZone === lostItem.campusZone) {
    score += 20;
  }

  const foundWords = extractKeywords(`${foundItem.title} ${foundItem.description} ${foundItem.location}`);
  const lostWords = extractKeywords(`${lostItem.title} ${lostItem.description} ${lostItem.location}`);

  let overlap = 0;
  foundWords.forEach((word) => {
    if (lostWords.has(word)) {
      overlap += 1;
    }
  });

  if (overlap > 0) {
    score += Math.min(34, overlap * 11);
  }

  return Math.min(99, score);
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  await upsertUserProfile(result.user);
  return result.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export async function upsertUserProfile(user: User): Promise<void> {
  if (!user?.uid) return;
  const userRef = doc(db, 'users', user.uid);
  const path = `users/${user.uid}`;

  try {
    const snap = await getDoc(userRef);
    const displayName = clampStr(user.displayName || user.email?.split('@')[0] || 'Campus Student', 100) || 'Campus Student';
    const email = clampStr(user.email || 'student@university.edu', 150);
    const photoURL = user.photoURL ? clampStr(user.photoURL, 500) : undefined;

    if (!snap.exists()) {
      const payload: Record<string, unknown> = {
        uid: user.uid,
        displayName,
        email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (photoURL) payload.photoURL = photoURL;
      await setDoc(userRef, payload);
    } else {
      const updatePayload: Record<string, unknown> = {
        displayName,
        updatedAt: serverTimestamp(),
      };
      if (photoURL) updatePayload.photoURL = photoURL;
      await updateDoc(userRef, updatePayload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribePublicItems(
  onItems: (items: LostFoundItem[]) => void
): () => void {
  const path = 'items';
  const q = query(
    collection(db, path),
    where('isPublic', '==', true),
    limit(50)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const parsed: LostFoundItem[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id),
          ownerId: String(data.ownerId || ''),
          reporterName: String(data.reporterName || 'Campus Reporter'),
          departmentOrDorm: data.departmentOrDorm ? String(data.departmentOrDorm) : undefined,
          isPublic: Boolean(data.isPublic),
          isDemoPreview: false,
          type: data.type === 'found' ? 'found' : 'lost',
          title: String(data.title || ''),
          category: data.category,
          description: String(data.description || ''),
          date: String(data.date || ''),
          time: data.time ? String(data.time) : undefined,
          location: String(data.location || ''),
          campusZone: data.campusZone,
          imageUrl: String(data.imageUrl || ''),
          status: (data.status as ItemStatus) || 'active',
          currentHoldingLocation: data.currentHoldingLocation ? String(data.currentHoldingLocation) : undefined,
          verificationQuestion: data.verificationQuestion ? String(data.verificationQuestion) : undefined,
          rewardBounty: data.rewardBounty ? String(data.rewardBounty) : undefined,
          contact: {
            name: String(data.reporterName || 'Campus Reporter'),
            email: '',
            departmentOrDorm: data.departmentOrDorm ? String(data.departmentOrDorm) : undefined,
            preferredContact: 'email',
          },
          createdAt: toMillis(data.createdAt),
          updatedAt: toMillis(data.updatedAt),
        };
      });

      parsed.sort((a, b) => b.createdAt - a.createdAt);
      onItems(parsed);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function fetchOwnerPrivateContact(
  itemId: string
): Promise<ItemPrivateContact | null> {
  const path = `items/${itemId}/private/contact`;
  try {
    const snap = await getDoc(doc(db, 'items', itemId, 'private', 'contact'));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      ownerId: String(data.ownerId || ''),
      email: String(data.email || ''),
      phone: data.phone ? String(data.phone) : undefined,
      studentId: data.studentId ? String(data.studentId) : undefined,
      preferredContact: data.preferredContact || 'email',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createItemReport(
  user: User,
  itemData: Omit<LostFoundItem, 'id' | 'createdAt' | 'status'>,
  existingItems: LostFoundItem[]
): Promise<{ itemId: string; matchedOwnersCount: number }> {
  const itemId = createValidId('item');
  const reporterName = clampStr(itemData.contact.name || user.displayName || 'Student', 100) || 'Student';
  const title = clampStr(itemData.title, 140);
  const description = clampStr(itemData.description, 1500);
  const location = clampStr(itemData.location, 200);
  const date = clampStr(itemData.date, 20);
  const imageUrl = clampStr(itemData.imageUrl, 250000);

  const publicDoc: Record<string, unknown> = {
    id: itemId,
    ownerId: user.uid,
    type: itemData.type,
    title,
    category: itemData.category,
    description,
    date,
    location,
    campusZone: itemData.campusZone,
    imageUrl,
    status: 'active',
    reporterName,
    isPublic: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (itemData.time && clampStr(itemData.time, 20)) {
    publicDoc.time = clampStr(itemData.time, 20);
  }
  if (itemData.contact.departmentOrDorm && clampStr(itemData.contact.departmentOrDorm, 120)) {
    publicDoc.departmentOrDorm = clampStr(itemData.contact.departmentOrDorm, 120);
  }
  if (itemData.currentHoldingLocation && clampStr(itemData.currentHoldingLocation, 250)) {
    publicDoc.currentHoldingLocation = clampStr(itemData.currentHoldingLocation, 250);
  }
  if (itemData.verificationQuestion && clampStr(itemData.verificationQuestion, 250)) {
    publicDoc.verificationQuestion = clampStr(itemData.verificationQuestion, 250);
  }
  if (itemData.rewardBounty && clampStr(itemData.rewardBounty, 100)) {
    publicDoc.rewardBounty = clampStr(itemData.rewardBounty, 100);
  }

  const privateDoc: Record<string, unknown> = {
    ownerId: user.uid,
    email: clampStr(itemData.contact.email || user.email || 'student@university.edu', 150),
    preferredContact: itemData.contact.preferredContact || 'email',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (itemData.contact.phone && clampStr(itemData.contact.phone, 30)) {
    privateDoc.phone = clampStr(itemData.contact.phone, 30);
  }
  if (itemData.contact.studentId && clampStr(itemData.contact.studentId, 50)) {
    privateDoc.studentId = clampStr(itemData.contact.studentId, 50);
  }

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'items', itemId), publicDoc);
    batch.set(doc(db, 'items', itemId, 'private', 'contact'), privateDoc);
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `items/${itemId}`);
  }

  let matchedOwnersCount = 0;

  // Smart real-time match notification when a FOUND item matches existing LOST items
  if (itemData.type === 'found') {
    const candidates = existingItems
      .filter(
        (lost) =>
          !lost.isDemoPreview &&
          lost.type === 'lost' &&
          lost.status === 'active' &&
          lost.ownerId &&
          lost.ownerId !== user.uid
      )
      .map((lost) => ({
        lost,
        score: computeItemMatchScore(itemData, lost),
      }))
      .filter((entry) => entry.score >= 45)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    if (candidates.length > 0) {
      try {
        const notifyBatch = writeBatch(db);
        for (const { lost, score } of candidates) {
          const notifId = createValidId('notif');
          const notifPayload: Record<string, unknown> = {
            id: notifId,
            recipientId: lost.ownerId!,
            senderId: user.uid,
            senderName: reporterName,
            type: 'potential_match',
            title: clampStr(`Possible Match (${score}%): "${title}" Found!`, 160),
            message: clampStr(
              `${reporterName} just reported a found ${itemData.category} item near ${location} (${itemData.campusZone}) that closely matches your lost "${lost.title}".`,
              1000
            ),
            itemId: lost.id,
            relatedItemId: itemId,
            matchScore: score,
            read: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          if (itemData.currentHoldingLocation) {
            notifPayload.holdingLocation = clampStr(itemData.currentHoldingLocation, 250);
          }
          if (itemData.contact.email) {
            notifPayload.senderContactNote = clampStr(itemData.contact.email, 200);
          }
          notifyBatch.set(doc(db, 'notifications', notifId), notifPayload);
          matchedOwnersCount += 1;
        }
        await notifyBatch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, 'notifications');
      }
    }
  }

  return { itemId, matchedOwnersCount };
}

export async function sendFoundAlertNotification(
  user: User,
  lostItem: LostFoundItem,
  holdingLocation: string,
  messageText: string,
  senderContactNote?: string
): Promise<void> {
  if (!lostItem.ownerId || lostItem.isDemoPreview) {
    throw new Error('Cannot notify demo preview item owner. Publish or sync to cloud first.');
  }

  const notifId = createValidId('notif');
  const senderName = clampStr(user.displayName || user.email?.split('@')[0] || 'Campus Finder', 100) || 'Campus Finder';
  const payload: Record<string, unknown> = {
    id: notifId,
    recipientId: lostItem.ownerId,
    senderId: user.uid,
    senderName,
    type: 'item_found_alert',
    title: clampStr(`Good News! Someone found "${lostItem.title}"`, 160),
    message: clampStr(messageText, 1000),
    itemId: lostItem.id,
    holdingLocation: clampStr(holdingLocation, 250),
    read: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const contactNote = clampStr(senderContactNote || user.email || '', 200);
  if (contactNote) {
    payload.senderContactNote = contactNote;
  }

  try {
    await setDoc(doc(db, 'notifications', notifId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `notifications/${notifId}`);
  }
}

export async function sendMessageNotification(
  user: User,
  targetItem: LostFoundItem,
  senderDisplayName: string,
  senderContactEmail: string,
  messageText: string
): Promise<void> {
  if (!targetItem.ownerId || targetItem.isDemoPreview) {
    throw new Error('Cannot send cloud notification to a demo preview listing.');
  }

  const notifId = createValidId('notif');
  const payload: Record<string, unknown> = {
    id: notifId,
    recipientId: targetItem.ownerId,
    senderId: user.uid,
    senderName: clampStr(senderDisplayName || user.displayName || 'Campus Student', 100) || 'Campus Student',
    type: 'message_received',
    title: clampStr(`New Message about "${targetItem.title}"`, 160),
    message: clampStr(messageText, 1000),
    itemId: targetItem.id,
    read: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (senderContactEmail.trim()) {
    payload.senderContactNote = clampStr(senderContactEmail, 200);
  }

  try {
    await setDoc(doc(db, 'notifications', notifId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `notifications/${notifId}`);
  }
}

export async function submitClaimToFirestore(
  user: User,
  targetItem: LostFoundItem,
  claimInput: Omit<ClaimRequest, 'id' | 'timestamp'>
): Promise<void> {
  if (!targetItem.ownerId || targetItem.isDemoPreview) {
    throw new Error('Cannot submit a cloud claim on a demo preview listing.');
  }

  const claimId = createValidId('claim');
  const notifId = createValidId('notif');
  const claimantName = clampStr(claimInput.claimantName || user.displayName || 'Student', 100) || 'Student';
  const contactSummary = clampStr(
    claimInput.claimantPhone
      ? `${claimInput.claimantEmail} · ${claimInput.claimantPhone}`
      : claimInput.claimantEmail,
    150
  );

  const claimPayload: Record<string, unknown> = {
    id: claimId,
    itemId: targetItem.id,
    itemOwnerId: targetItem.ownerId,
    claimantId: user.uid,
    claimantName,
    claimantContact: contactSummary,
    proofDetails: clampStr(claimInput.proofDetails, 1000),
    status: 'pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const notifPayload: Record<string, unknown> = {
    id: notifId,
    recipientId: targetItem.ownerId,
    senderId: user.uid,
    senderName: claimantName,
    type: 'claim_received',
    title: clampStr(`Ownership Claim Submitted for "${targetItem.title}"`, 160),
    message: clampStr(
      `${claimantName} submitted verification details: "${claimInput.proofDetails}". Open the item details to approve or decline.`,
      1000
    ),
    itemId: targetItem.id,
    senderContactNote: contactSummary,
    read: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'claims', claimId), claimPayload);
    batch.set(doc(db, 'notifications', notifId), notifPayload);
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `claims/${claimId}`);
  }
}

export async function updateItemStatusInFirestore(
  itemId: string,
  newStatus: ItemStatus
): Promise<void> {
  const path = `items/${itemId}`;
  try {
    await updateDoc(doc(db, 'items', itemId), {
      status: newStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteItemFromFirestore(itemId: string): Promise<void> {
  const path = `items/${itemId}`;
  try {
    const contactRef = doc(db, 'items', itemId, 'private', 'contact');
    try {
      await deleteDoc(contactRef);
    } catch {
      // Ignore if private contact did not exist
    }
    await deleteDoc(doc(db, 'items', itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeNotifications(
  uid: string,
  onNotifications: (notifications: AppNotification[]) => void
): () => void {
  const path = 'notifications';
  const q = query(
    collection(db, path),
    where('recipientId', '==', uid),
    limit(30)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const list: AppNotification[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id),
          recipientId: String(data.recipientId || ''),
          senderId: String(data.senderId || ''),
          senderName: String(data.senderName || 'FindIE Member'),
          type: data.type,
          title: String(data.title || 'FindIE Alert'),
          message: String(data.message || ''),
          itemId: String(data.itemId || ''),
          relatedItemId: data.relatedItemId ? String(data.relatedItemId) : undefined,
          matchScore: typeof data.matchScore === 'number' ? data.matchScore : undefined,
          holdingLocation: data.holdingLocation ? String(data.holdingLocation) : undefined,
          senderContactNote: data.senderContactNote ? String(data.senderContactNote) : undefined,
          read: Boolean(data.read),
          createdAt: toMillis(data.createdAt),
          updatedAt: toMillis(data.updatedAt),
        };
      });

      list.sort((a, b) => b.createdAt - a.createdAt);
      onNotifications(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function markNotificationRead(notificationId: string): Promise<void> {
  const path = `notifications/${notificationId}`;
  try {
    await updateDoc(doc(db, 'notifications', notificationId), {
      read: true,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function markAllNotificationsRead(notifications: AppNotification[]): Promise<void> {
  const unread = notifications.filter((n) => !n.read);
  if (unread.length === 0) return;

  try {
    const batch = writeBatch(db);
    unread.forEach((n) => {
      batch.update(doc(db, 'notifications', n.id), {
        read: true,
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, 'notifications');
  }
}

export async function deleteNotificationFromFirestore(notificationId: string): Promise<void> {
  const path = `notifications/${notificationId}`;
  try {
    await deleteDoc(doc(db, 'notifications', notificationId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeUserClaims(
  uid: string,
  onClaims: (claims: ClaimRequest[]) => void
): () => void {
  let ownerClaims: ClaimRequest[] = [];
  let claimantClaims: ClaimRequest[] = [];

  const emitMerged = () => {
    const map = new Map<string, ClaimRequest>();
    [...ownerClaims, ...claimantClaims].forEach((c) => map.set(c.id, c));
    const merged = Array.from(map.values()).sort((a, b) => b.timestamp - a.timestamp);
    onClaims(merged);
  };

  const parseDoc = (d: { id: string; data: () => Record<string, unknown> }): ClaimRequest => {
    const data = d.data();
    const contactStr = String(data.claimantContact || '');
    const [emailPart, phonePart] = contactStr.split(' · ');
    return {
      id: String(data.id || d.id),
      itemId: String(data.itemId || ''),
      itemOwnerId: String(data.itemOwnerId || ''),
      claimantId: String(data.claimantId || ''),
      claimantName: String(data.claimantName || ''),
      claimantEmail: emailPart || contactStr,
      claimantPhone: phonePart || '',
      proofDetails: String(data.proofDetails || ''),
      status: (data.status as ClaimRequest['status']) || 'pending',
      timestamp: toMillis(data.createdAt),
    };
  };

  const ownerQuery = query(
    collection(db, 'claims'),
    where('itemOwnerId', '==', uid),
    limit(30)
  );
  const claimantQuery = query(
    collection(db, 'claims'),
    where('claimantId', '==', uid),
    limit(30)
  );

  const unsubOwner = onSnapshot(
    ownerQuery,
    (snap) => {
      ownerClaims = snap.docs.map((d) => parseDoc(d));
      emitMerged();
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'claims');
    }
  );

  const unsubClaimant = onSnapshot(
    claimantQuery,
    (snap) => {
      claimantClaims = snap.docs.map((d) => parseDoc(d));
      emitMerged();
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'claims');
    }
  );

  return () => {
    unsubOwner();
    unsubClaimant();
  };
}

export async function updateClaimDecision(
  claim: ClaimRequest,
  decision: 'approved' | 'declined',
  item: LostFoundItem,
  ownerDisplayName: string
): Promise<void> {
  if (!claim.claimantId || !claim.itemOwnerId) return;

  const notifId = createValidId('notif');
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'claims', claim.id), {
      status: decision,
      updatedAt: serverTimestamp(),
    });

    if (decision === 'approved' && item.status !== 'returned') {
      batch.update(doc(db, 'items', item.id), {
        status: 'claimed',
        updatedAt: serverTimestamp(),
      });
    }

    const notifData: Record<string, unknown> = {
      id: notifId,
      recipientId: claim.claimantId,
      senderId: claim.itemOwnerId,
      senderName: clampStr(ownerDisplayName || 'Item Reporter', 100) || 'Item Reporter',
      type: 'status_update',
      title: clampStr(
        decision === 'approved'
          ? `Claim Approved for "${item.title}"!`
          : `Claim Update for "${item.title}"`,
        160
      ),
      message: clampStr(
        decision === 'approved'
          ? `Great news! ${ownerDisplayName} approved your ownership claim for "${item.title}". Arrange safe pickup at: ${item.currentHoldingLocation || item.location}.`
          : `${ownerDisplayName} declined the ownership claim for "${item.title}" because the verification details did not match.`,
        1000
      ),
      itemId: item.id,
      read: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (item.currentHoldingLocation) {
      notifData.holdingLocation = clampStr(item.currentHoldingLocation, 250);
    }

    batch.set(doc(db, 'notifications', notifId), notifData);

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `claims/${claim.id}`);
  }
}

export async function seedDemoItemsToCloud(
  user: User,
  samples: LostFoundItem[]
): Promise<number> {
  const subset = samples.slice(0, 9);
  const batch = writeBatch(db);
  const suffix = `${user.uid.slice(0, 6)}_${Date.now().toString(36)}`;

  subset.forEach((sample) => {
    const itemId = `${sample.id}_${suffix}`.replace(/[^a-zA-Z0-9_\-]/g, '_');
    const publicDoc: Record<string, unknown> = {
      id: itemId,
      ownerId: user.uid,
      type: sample.type,
      title: clampStr(sample.title, 140),
      category: sample.category,
      description: clampStr(sample.description, 1500),
      date: clampStr(sample.date, 20),
      location: clampStr(sample.location, 200),
      campusZone: sample.campusZone,
      imageUrl: clampStr(sample.imageUrl, 250000),
      status: sample.status === 'returned' ? 'returned' : 'active',
      reporterName: clampStr(sample.contact.name, 100),
      isPublic: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (sample.time) publicDoc.time = clampStr(sample.time, 20);
    if (sample.contact.departmentOrDorm) {
      publicDoc.departmentOrDorm = clampStr(sample.contact.departmentOrDorm, 120);
    }
    if (sample.currentHoldingLocation) {
      publicDoc.currentHoldingLocation = clampStr(sample.currentHoldingLocation, 250);
    }
    if (sample.verificationQuestion) {
      publicDoc.verificationQuestion = clampStr(sample.verificationQuestion, 250);
    }
    if (sample.rewardBounty) {
      publicDoc.rewardBounty = clampStr(sample.rewardBounty, 100);
    }

    const privateDoc: Record<string, unknown> = {
      ownerId: user.uid,
      email: clampStr(sample.contact.email || user.email || 'demo@university.edu', 150),
      preferredContact: sample.contact.preferredContact || 'email',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (sample.contact.phone) privateDoc.phone = clampStr(sample.contact.phone, 30);
    if (sample.contact.studentId) privateDoc.studentId = clampStr(sample.contact.studentId, 50);

    batch.set(doc(db, 'items', itemId), publicDoc);
    batch.set(doc(db, 'items', itemId, 'private', 'contact'), privateDoc);
  });

  try {
    await batch.commit();
    return subset.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'items');
  }
}
