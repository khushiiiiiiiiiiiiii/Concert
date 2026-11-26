import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrors';
import {
  SEED_EVENTS,
  SEED_GUIDES,
  SEED_PHOTOS,
  SEED_POSTS,
  SEED_REVIEWS,
  SEED_VENUES,
} from '../data/seedData';
import {
  CommunityPost,
  ContentReport,
  EventAttendee,
  IndianCity,
  PhotoCategory,
  PostComment,
  PromoterRequest,
  ReviewComment,
  ReviewRatings,
  SceneEvent,
  SceneGuide,
  ScenePhoto,
  SceneReview,
  SceneVenue,
  TicketTier,
  VerificationStatus,
} from '../types/scene';
import { useAuth } from './AuthContext';

interface SceneContextValue {
  selectedCity: IndianCity;
  setSelectedCity: (city: IndianCity) => void;
  recentSearches: string[];
  addRecentSearch: (term: string) => void;
  clearRecentSearches: () => void;

  events: SceneEvent[];
  allEvents: SceneEvent[];
  venues: SceneVenue[];
  guides: SceneGuide[];
  reviews: SceneReview[];
  reviewComments: ReviewComment[];
  photos: ScenePhoto[];
  posts: CommunityPost[];
  postComments: PostComment[];
  attending: EventAttendee[];
  savedEventIds: string[];
  likedReviewIds: string[];
  likedPhotoIds: string[];
  followedUserIds: string[];
  reports: ContentReport[];
  promoterRequests: PromoterRequest[];
  subscribedEventIds: string[];
  readNotificationIds: string[];
  notificationsEnabled: boolean;

  toggleSubscribeEvent: (eventId: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (ids: string[]) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  toggleSaveEvent: (eventId: string) => Promise<void>;
  toggleAttending: (eventId: string, ticketTier: TicketTier) => Promise<void>;
  submitReview: (input: {
    eventId: string;
    ticketCategory: TicketTier;
    overallRating: number;
    ratings: ReviewRatings;
    comment: string;
    photoUrls: string[];
  }) => Promise<void>;
  toggleReviewLike: (reviewId: string) => Promise<void>;
  addReviewComment: (reviewId: string, eventId: string, body: string) => Promise<void>;
  uploadEventPhoto: (input: {
    eventId: string;
    category: PhotoCategory;
    imageUrl: string;
    caption: string;
  }) => Promise<void>;
  togglePhotoLike: (photoId: string) => Promise<void>;
  createCommunityPost: (input: {
    eventId?: string;
    city: string;
    postType: 'Discussion' | 'Question' | 'Meetup';
    title: string;
    body: string;
  }) => Promise<void>;
  addPostComment: (postId: string, body: string) => Promise<void>;
  toggleFollowUser: (targetUserId: string) => Promise<void>;
  submitReport: (input: {
    targetType: 'review' | 'photo' | 'post' | 'user';
    targetId: string;
    reason: string;
    details?: string;
  }) => Promise<void>;
  submitPromoterRequest: (input: {
    organiserName: string;
    contactEmail: string;
    eventName: string;
    city: string;
    packageType: 'Featured Placement' | 'Sponsored Card' | 'Verified Venue Audit' | 'Full Campaign';
    message: string;
  }) => Promise<void>;
  trackEventClick: (eventId: string, kind: 'view' | 'ticket') => void;

  // Admin actions
  saveEventAdmin: (event: SceneEvent) => Promise<void>;
  deleteEventAdmin: (eventId: string) => Promise<void>;
  updateEventVerificationAdmin: (eventId: string, status: VerificationStatus) => Promise<void>;
  seedDemoEventsToFirestore: () => Promise<number>;
  resolveReportAdmin: (reportId: string, status: 'open' | 'reviewed' | 'resolved') => Promise<void>;
  deleteContentAdmin: (collectionName: 'reviews' | 'photos' | 'posts', docId: string) => Promise<void>;
  updatePromoterStatusAdmin: (requestId: string, status: 'pending' | 'contacted' | 'closed') => Promise<void>;
}

const SceneContext = createContext<SceneContextValue | undefined>(undefined);

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number') return val;
  return Date.now();
}

export function SceneProvider({ children }: { children: React.ReactNode }) {
  const { firebaseUser, profile, isAdmin, openAuthModal } = useAuth();

  const [selectedCity, setSelectedCityState] = useState<IndianCity>(() => {
    try {
      const saved = localStorage.getItem('scene_selected_city');
      return (saved as IndianCity) || 'Delhi NCR';
    } catch {
      return 'Delhi NCR';
    }
  });

  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('scene_recent_searches');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [fsEvents, setFsEvents] = useState<SceneEvent[]>([]);
  const [fsVenues, setFsVenues] = useState<SceneVenue[]>([]);
  const [fsGuides, setFsGuides] = useState<SceneGuide[]>([]);
  const [fsReviews, setFsReviews] = useState<SceneReview[]>([]);
  const [fsReviewComments, setFsReviewComments] = useState<ReviewComment[]>([]);
  const [fsPhotos, setFsPhotos] = useState<ScenePhoto[]>([]);
  const [fsPosts, setFsPosts] = useState<CommunityPost[]>([]);
  const [fsPostComments, setFsPostComments] = useState<PostComment[]>([]);
  const [fsAttending, setFsAttending] = useState<EventAttendee[]>([]);
  const [reviewLikesDocs, setReviewLikesDocs] = useState<{ id: string; reviewId: string; userId: string }[]>([]);
  const [photoLikesDocs, setPhotoLikesDocs] = useState<{ id: string; photoId: string; userId: string }[]>([]);
  const [followsDocs, setFollowsDocs] = useState<{ id: string; followerId: string; targetUserId: string }[]>([]);
  const [savedDocs, setSavedDocs] = useState<{ id: string; eventId: string; userId: string }[]>([]);
  const [reports, setReports] = useState<ContentReport[]>([]);
  const [promoterRequests, setPromoterRequests] = useState<PromoterRequest[]>([]);
  const [localMetrics, setLocalMetrics] = useState<Record<string, { views: number; clicks: number }>>({});

  const [subscribedEventIds, setSubscribedEventIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('giggrid_subscribed_events');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [readNotificationIds, setReadNotificationIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('giggrid_read_notifications');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [notificationsEnabled, setNotificationsEnabledState] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem('giggrid_notifications_enabled');
      return raw === null ? true : raw === 'true';
    } catch {
      return true;
    }
  });

  const toggleSubscribeEvent = useCallback((eventId: string) => {
    setSubscribedEventIds((prev) => {
      const next = prev.includes(eventId)
        ? prev.filter((id) => id !== eventId)
        : [...prev, eventId];
      try {
        localStorage.setItem('giggrid_subscribed_events', JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setReadNotificationIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id].slice(-60);
      try {
        localStorage.setItem('giggrid_read_notifications', JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const markAllNotificationsRead = useCallback((ids: string[]) => {
    setReadNotificationIds((prev) => {
      const merged = Array.from(new Set([...prev, ...ids])).slice(-80);
      try {
        localStorage.setItem('giggrid_read_notifications', JSON.stringify(merged));
      } catch {
        // Ignore storage errors
      }
      return merged;
    });
  }, []);

  const setNotificationsEnabled = useCallback((enabled: boolean) => {
    setNotificationsEnabledState(enabled);
    try {
      localStorage.setItem('giggrid_notifications_enabled', String(enabled));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setSelectedCity = useCallback((city: IndianCity) => {
    setSelectedCityState(city);
    try {
      localStorage.setItem('scene_selected_city', city);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const addRecentSearch = useCallback((term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches((prev) => {
      const next = [clean, ...prev.filter((t) => t.toLowerCase() !== clean.toLowerCase())].slice(0, 6);
      try {
        localStorage.setItem('scene_recent_searches', JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
    try {
      localStorage.removeItem('scene_recent_searches');
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Public Firestore listeners
  useEffect(() => {
    const unsubs: (() => void)[] = [];

    unsubs.push(
      onSnapshot(
        collection(db, 'events'),
        (snap) => {
          const items: SceneEvent[] = snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              slug: data.slug,
              title: data.title,
              artists: Array.isArray(data.artists) ? data.artists : [],
              date: data.date,
              time: data.time,
              endTime: data.endTime || '',
              venueId: data.venueId || '',
              venueName: data.venueName,
              city: data.city,
              category: data.category,
              eventType: data.eventType || 'Live Event',
              priceMin: Number(data.priceMin ?? 0),
              priceMax: Number(data.priceMax ?? 0),
              isFree: Boolean(data.isFree),
              ageRestriction: data.ageRestriction || '18+',
              description: data.description || '',
              posterUrl: data.posterUrl || SEED_EVENTS[0].posterUrl,
              ticketUrl: data.ticketUrl || '',
              ticketProvider: data.ticketProvider || 'Official Ticketing Partner',
              affiliateTag: data.affiliateTag || '',
              officialUrl: data.officialUrl || '',
              verificationStatus: data.verificationStatus || 'Not verified',
              isFeatured: Boolean(data.isFeatured),
              isSponsored: Boolean(data.isSponsored),
              isTrending: Boolean(data.isTrending),
              isSoldOut: Boolean(data.isSoldOut),
              isDemoData: Boolean(data.isDemoData),
              stageLayout: data.stageLayout || SEED_EVENTS[0].stageLayout,
              metroInfo: data.metroInfo || SEED_EVENTS[0].metroInfo,
              venueDetails: data.venueDetails || SEED_EVENTS[0].venueDetails,
              faqs: Array.isArray(data.faqs) ? data.faqs : [],
              viewCount: Number(data.viewCount ?? 0),
              ticketClickCount: Number(data.ticketClickCount ?? 0),
              savedCount: Number(data.savedCount ?? 0),
              createdBy: data.createdBy || 'admin',
            };
          });
          setFsEvents(items);
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'events')
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'venues'),
        (snap) => {
          setFsVenues(
            snap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<SceneVenue, 'id'>),
            }))
          );
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'venues')
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'guides'),
        (snap) => {
          setFsGuides(
            snap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<SceneGuide, 'id'>),
            }))
          );
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'guides')
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'reviews'),
        (snap) => {
          setFsReviews(
            snap.docs.map((d) => {
              const data = d.data();
              return {
                id: d.id,
                eventId: data.eventId,
                userId: data.userId,
                authorName: data.authorName,
                authorPhoto: data.authorPhoto || '',
                ticketCategory: data.ticketCategory,
                overallRating: Number(data.overallRating),
                ratings: data.ratings,
                comment: data.comment || '',
                photoUrls: Array.isArray(data.photoUrls) ? data.photoUrls : [],
                reviewLabel: data.reviewLabel || 'New review',
                helpfulCount: Number(data.helpfulCount ?? 0),
                createdAtMs: toMillis(data.createdAt),
              };
            })
          );
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'reviews')
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'reviewComments'),
        (snap) => {
          setFsReviewComments(
            snap.docs.map((d) => {
              const data = d.data();
              return {
                id: d.id,
                reviewId: data.reviewId,
                eventId: data.eventId,
                userId: data.userId,
                authorName: data.authorName,
                body: data.body,
                createdAtMs: toMillis(data.createdAt),
              };
            })
          );
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'reviewComments')
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'photos'),
        (snap) => {
          setFsPhotos(
            snap.docs.map((d) => {
              const data = d.data();
              return {
                id: d.id,
                eventId: data.eventId,
                userId: data.userId,
                authorName: data.authorName,
                category: data.category,
                imageUrl: data.imageUrl,
                caption: data.caption || '',
                likesCount: Number(data.likesCount ?? 0),
                createdAtMs: toMillis(data.createdAt),
              };
            })
          );
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'photos')
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'posts'),
        (snap) => {
          setFsPosts(
            snap.docs.map((d) => {
              const data = d.data();
              return {
                id: d.id,
                userId: data.userId,
                authorName: data.authorName,
                authorPhoto: data.authorPhoto || '',
                eventId: data.eventId || '',
                city: data.city || 'Delhi NCR',
                postType: data.postType || 'Discussion',
                title: data.title,
                body: data.body,
                createdAtMs: toMillis(data.createdAt),
              };
            })
          );
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'posts')
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'postComments'),
        (snap) => {
          setFsPostComments(
            snap.docs.map((d) => {
              const data = d.data();
              return {
                id: d.id,
                postId: data.postId,
                userId: data.userId,
                authorName: data.authorName,
                body: data.body,
                createdAtMs: toMillis(data.createdAt),
              };
            })
          );
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'postComments')
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'attending'),
        (snap) => {
          setFsAttending(
            snap.docs.map((d) => {
              const data = d.data();
              return {
                id: d.id,
                eventId: data.eventId,
                userId: data.userId,
                displayName: data.displayName,
                photoURL: data.photoURL || '',
                ticketTier: data.ticketTier,
                createdAtMs: toMillis(data.createdAt),
              };
            })
          );
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'attending')
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'reviewLikes'),
        (snap) => {
          setReviewLikesDocs(
            snap.docs.map((d) => ({
              id: d.id,
              reviewId: d.data().reviewId,
              userId: d.data().userId,
            }))
          );
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'reviewLikes')
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'photoLikes'),
        (snap) => {
          setPhotoLikesDocs(
            snap.docs.map((d) => ({
              id: d.id,
              photoId: d.data().photoId,
              userId: d.data().userId,
            }))
          );
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'photoLikes')
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'follows'),
        (snap) => {
          setFollowsDocs(
            snap.docs.map((d) => ({
              id: d.id,
              followerId: d.data().followerId,
              targetUserId: d.data().targetUserId,
            }))
          );
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'follows')
      )
    );

    return () => unsubs.forEach((u) => u());
  }, []);

  // Auth-gated private user & admin listeners
  useEffect(() => {
    if (!firebaseUser) {
      setSavedDocs([]);
      setReports([]);
      setPromoterRequests([]);
      return;
    }

    const unsubs: (() => void)[] = [];

    const savedQuery = query(
      collection(db, 'savedEvents'),
      where('userId', '==', firebaseUser.uid)
    );
    unsubs.push(
      onSnapshot(
        savedQuery,
        (snap) => {
          setSavedDocs(
            snap.docs.map((d) => ({
              id: d.id,
              eventId: d.data().eventId,
              userId: d.data().userId,
            }))
          );
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'savedEvents')
      )
    );

    const reportsQuery = isAdmin
      ? collection(db, 'reports')
      : query(collection(db, 'reports'), where('reporterId', '==', firebaseUser.uid));
    unsubs.push(
      onSnapshot(
        reportsQuery,
        (snap) => {
          setReports(
            snap.docs.map((d) => {
              const data = d.data();
              return {
                id: d.id,
                reporterId: data.reporterId,
                targetType: data.targetType,
                targetId: data.targetId,
                reason: data.reason,
                details: data.details || '',
                status: data.status || 'open',
                createdAtMs: toMillis(data.createdAt),
              };
            })
          );
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'reports')
      )
    );

    const promoterQuery = isAdmin
      ? collection(db, 'promoterRequests')
      : query(collection(db, 'promoterRequests'), where('userId', '==', firebaseUser.uid));
    unsubs.push(
      onSnapshot(
        promoterQuery,
        (snap) => {
          setPromoterRequests(
            snap.docs.map((d) => {
              const data = d.data();
              return {
                id: d.id,
                userId: data.userId,
                organiserName: data.organiserName,
                contactEmail: data.contactEmail,
                eventName: data.eventName,
                city: data.city,
                packageType: data.packageType,
                message: data.message || '',
                status: data.status || 'pending',
                createdAtMs: toMillis(data.createdAt),
              };
            })
          );
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'promoterRequests')
      )
    );

    return () => unsubs.forEach((u) => u());
  }, [firebaseUser, isAdmin]);

  // Merge Firestore live documents with curated confirmed baseline (Firestore overrides by id)
  const allEvents = useMemo(() => {
    const byId: Record<string, SceneEvent> = {};
    for (const ev of SEED_EVENTS) byId[ev.id] = ev;
    for (const ev of fsEvents) byId[ev.id] = ev;
    return Object.values(byId).map((ev) => ({
      ...ev,
      viewCount: ev.viewCount + (localMetrics[ev.id]?.views || 0),
      ticketClickCount: ev.ticketClickCount + (localMetrics[ev.id]?.clicks || 0),
    }));
  }, [fsEvents, localMetrics]);

  // Only expose officially confirmed / approved shows on public feeds
  const events = useMemo(
    () => allEvents.filter((ev) => ev.verificationStatus === 'Officially confirmed'),
    [allEvents]
  );

  const venues = useMemo(() => {
    const byId: Record<string, SceneVenue> = {};
    for (const v of SEED_VENUES) byId[v.id] = v;
    for (const v of fsVenues) byId[v.id] = v;
    return Object.values(byId);
  }, [fsVenues]);

  const guides = useMemo(() => {
    const byId: Record<string, SceneGuide> = {};
    for (const g of SEED_GUIDES) byId[g.id] = g;
    for (const g of fsGuides) byId[g.id] = g;
    return Object.values(byId);
  }, [fsGuides]);

  const blockedSet = useMemo(() => {
    const set: Record<string, boolean> = {};
    for (const id of profile?.blockedUserIds || []) set[id] = true;
    return set;
  }, [profile]);

  const reviews = useMemo(() => {
    const byId: Record<string, SceneReview> = {};
    for (const r of SEED_REVIEWS) byId[r.id] = r;
    for (const r of fsReviews) byId[r.id] = r;

    const likesByReview: Record<string, number> = {};
    for (const l of reviewLikesDocs) {
      likesByReview[l.reviewId] = (likesByReview[l.reviewId] || 0) + 1;
    }

    return Object.values(byId)
      .filter((r) => !blockedSet[r.userId])
      .map((r) => ({
        ...r,
        helpfulCount: r.helpfulCount + (likesByReview[r.id] || 0),
      }))
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  }, [fsReviews, reviewLikesDocs, blockedSet]);

  const photos = useMemo(() => {
    const byId: Record<string, ScenePhoto> = {};
    for (const p of SEED_PHOTOS) byId[p.id] = p;
    for (const p of fsPhotos) byId[p.id] = p;

    const likesByPhoto: Record<string, number> = {};
    for (const l of photoLikesDocs) {
      likesByPhoto[l.photoId] = (likesByPhoto[l.photoId] || 0) + 1;
    }

    return Object.values(byId)
      .filter((p) => !blockedSet[p.userId])
      .map((p) => ({
        ...p,
        likesCount: p.likesCount + (likesByPhoto[p.id] || 0),
      }))
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  }, [fsPhotos, photoLikesDocs, blockedSet]);

  const posts = useMemo(() => {
    const byId: Record<string, CommunityPost> = {};
    for (const p of SEED_POSTS) byId[p.id] = p;
    for (const p of fsPosts) byId[p.id] = p;
    return Object.values(byId)
      .filter((p) => !blockedSet[p.userId])
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  }, [fsPosts, blockedSet]);

  const savedEventIds = useMemo(() => savedDocs.map((d) => d.eventId), [savedDocs]);

  const likedReviewIds = useMemo(
    () =>
      firebaseUser
        ? reviewLikesDocs.filter((l) => l.userId === firebaseUser.uid).map((l) => l.reviewId)
        : [],
    [firebaseUser, reviewLikesDocs]
  );

  const likedPhotoIds = useMemo(
    () =>
      firebaseUser
        ? photoLikesDocs.filter((l) => l.userId === firebaseUser.uid).map((l) => l.photoId)
        : [],
    [firebaseUser, photoLikesDocs]
  );

  const followedUserIds = useMemo(
    () =>
      firebaseUser
        ? followsDocs.filter((f) => f.followerId === firebaseUser.uid).map((f) => f.targetUserId)
        : [],
    [firebaseUser, followsDocs]
  );

  const requireSignedIn = useCallback(() => {
    if (!firebaseUser) {
      openAuthModal();
      return false;
    }
    return true;
  }, [firebaseUser, openAuthModal]);

  const toggleSaveEvent = useCallback(
    async (eventId: string) => {
      if (!requireSignedIn() || !firebaseUser) return;
      const saveId = `${firebaseUser.uid}_${eventId}`;
      const ref = doc(db, 'savedEvents', saveId);
      try {
        if (savedEventIds.includes(eventId)) {
          await deleteDoc(ref);
        } else {
          await setDoc(ref, {
            eventId,
            userId: firebaseUser.uid,
            createdAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `savedEvents/${saveId}`);
      }
    },
    [firebaseUser, requireSignedIn, savedEventIds]
  );

  const toggleAttending = useCallback(
    async (eventId: string, ticketTier: TicketTier) => {
      if (!requireSignedIn() || !firebaseUser || !profile) return;
      const attendId = `${firebaseUser.uid}_${eventId}`;
      const ref = doc(db, 'attending', attendId);
      const already = fsAttending.some(
        (a) => a.eventId === eventId && a.userId === firebaseUser.uid
      );
      try {
        if (already) {
          await deleteDoc(ref);
        } else {
          await setDoc(ref, {
            eventId,
            userId: firebaseUser.uid,
            displayName: profile.displayName.slice(0, 80),
            photoURL: profile.photoURL || '',
            ticketTier,
            createdAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `attending/${attendId}`);
      }
    },
    [firebaseUser, profile, fsAttending, requireSignedIn]
  );

  const submitReview = useCallback(
    async (input: {
      eventId: string;
      ticketCategory: TicketTier;
      overallRating: number;
      ratings: ReviewRatings;
      comment: string;
      photoUrls: string[];
    }) => {
      if (!requireSignedIn() || !firebaseUser || !profile) return;
      const reviewId = `${firebaseUser.uid}_${input.eventId}`;
      const ref = doc(db, 'reviews', reviewId);
      const existsAlready = fsReviews.some((r) => r.id === reviewId);

      try {
        if (existsAlready) {
          await updateDoc(ref, {
            ticketCategory: input.ticketCategory,
            overallRating: input.overallRating,
            ratings: input.ratings,
            comment: input.comment.trim().slice(0, 2000),
            photoUrls: input.photoUrls.slice(0, 4),
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            eventId: input.eventId,
            userId: firebaseUser.uid,
            authorName: profile.displayName.slice(0, 80),
            authorPhoto: profile.photoURL || '',
            ticketCategory: input.ticketCategory,
            overallRating: input.overallRating,
            ratings: input.ratings,
            comment: input.comment.trim().slice(0, 2000),
            photoUrls: input.photoUrls.slice(0, 4),
            reviewLabel: 'New review',
            helpfulCount: 0,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `reviews/${reviewId}`);
      }
    },
    [firebaseUser, profile, fsReviews, requireSignedIn]
  );

  const toggleReviewLike = useCallback(
    async (reviewId: string) => {
      if (!requireSignedIn() || !firebaseUser) return;
      const likeId = `${firebaseUser.uid}_${reviewId}`;
      const ref = doc(db, 'reviewLikes', likeId);
      try {
        if (likedReviewIds.includes(reviewId)) {
          await deleteDoc(ref);
        } else {
          await setDoc(ref, {
            reviewId,
            userId: firebaseUser.uid,
            createdAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `reviewLikes/${likeId}`);
      }
    },
    [firebaseUser, likedReviewIds, requireSignedIn]
  );

  const addReviewComment = useCallback(
    async (reviewId: string, eventId: string, body: string) => {
      if (!requireSignedIn() || !firebaseUser || !profile) return;
      const clean = body.trim().slice(0, 600);
      if (!clean) return;
      try {
        await addDoc(collection(db, 'reviewComments'), {
          reviewId,
          eventId,
          userId: firebaseUser.uid,
          authorName: profile.displayName.slice(0, 80),
          body: clean,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, 'reviewComments');
      }
    },
    [firebaseUser, profile, requireSignedIn]
  );

  const uploadEventPhoto = useCallback(
    async (input: {
      eventId: string;
      category: PhotoCategory;
      imageUrl: string;
      caption: string;
    }) => {
      if (!requireSignedIn() || !firebaseUser || !profile) return;
      try {
        await addDoc(collection(db, 'photos'), {
          eventId: input.eventId,
          userId: firebaseUser.uid,
          authorName: profile.displayName.slice(0, 80),
          category: input.category,
          imageUrl: input.imageUrl,
          caption: input.caption.trim().slice(0, 240),
          likesCount: 0,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, 'photos');
      }
    },
    [firebaseUser, profile, requireSignedIn]
  );

  const togglePhotoLike = useCallback(
    async (photoId: string) => {
      if (!requireSignedIn() || !firebaseUser) return;
      const likeId = `${firebaseUser.uid}_${photoId}`;
      const ref = doc(db, 'photoLikes', likeId);
      try {
        if (likedPhotoIds.includes(photoId)) {
          await deleteDoc(ref);
        } else {
          await setDoc(ref, {
            photoId,
            userId: firebaseUser.uid,
            createdAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `photoLikes/${likeId}`);
      }
    },
    [firebaseUser, likedPhotoIds, requireSignedIn]
  );

  const createCommunityPost = useCallback(
    async (input: {
      eventId?: string;
      city: string;
      postType: 'Discussion' | 'Question' | 'Meetup';
      title: string;
      body: string;
    }) => {
      if (!requireSignedIn() || !firebaseUser || !profile) return;
      try {
        await addDoc(collection(db, 'posts'), {
          userId: firebaseUser.uid,
          authorName: profile.displayName.slice(0, 80),
          authorPhoto: profile.photoURL || '',
          eventId: input.eventId || '',
          city: input.city.slice(0, 80),
          postType: input.postType,
          title: input.title.trim().slice(0, 160),
          body: input.body.trim().slice(0, 2000),
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, 'posts');
      }
    },
    [firebaseUser, profile, requireSignedIn]
  );

  const addPostComment = useCallback(
    async (postId: string, body: string) => {
      if (!requireSignedIn() || !firebaseUser || !profile) return;
      const clean = body.trim().slice(0, 1000);
      if (!clean) return;
      try {
        await addDoc(collection(db, 'postComments'), {
          postId,
          userId: firebaseUser.uid,
          authorName: profile.displayName.slice(0, 80),
          body: clean,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, 'postComments');
      }
    },
    [firebaseUser, profile, requireSignedIn]
  );

  const toggleFollowUser = useCallback(
    async (targetUserId: string) => {
      if (!requireSignedIn() || !firebaseUser) return;
      if (targetUserId === firebaseUser.uid) return;
      const followId = `${firebaseUser.uid}_${targetUserId}`;
      const ref = doc(db, 'follows', followId);
      try {
        if (followedUserIds.includes(targetUserId)) {
          await deleteDoc(ref);
        } else {
          await setDoc(ref, {
            followerId: firebaseUser.uid,
            targetUserId,
            createdAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `follows/${followId}`);
      }
    },
    [firebaseUser, followedUserIds, requireSignedIn]
  );

  const submitReport = useCallback(
    async (input: {
      targetType: 'review' | 'photo' | 'post' | 'user';
      targetId: string;
      reason: string;
      details?: string;
    }) => {
      if (!requireSignedIn() || !firebaseUser) return;
      try {
        await addDoc(collection(db, 'reports'), {
          reporterId: firebaseUser.uid,
          targetType: input.targetType,
          targetId: input.targetId,
          reason: input.reason.trim().slice(0, 120),
          details: (input.details || '').trim().slice(0, 600),
          status: 'open',
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, 'reports');
      }
    },
    [firebaseUser, requireSignedIn]
  );

  const submitPromoterRequest = useCallback(
    async (input: {
      organiserName: string;
      contactEmail: string;
      eventName: string;
      city: string;
      packageType: 'Featured Placement' | 'Sponsored Card' | 'Verified Venue Audit' | 'Full Campaign';
      message: string;
    }) => {
      if (!requireSignedIn() || !firebaseUser) return;
      try {
        await addDoc(collection(db, 'promoterRequests'), {
          userId: firebaseUser.uid,
          organiserName: input.organiserName.trim().slice(0, 120),
          contactEmail: input.contactEmail.trim().slice(0, 254),
          eventName: input.eventName.trim().slice(0, 160),
          city: input.city.trim().slice(0, 80),
          packageType: input.packageType,
          message: input.message.trim().slice(0, 1500),
          status: 'pending',
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, 'promoterRequests');
      }
    },
    [firebaseUser, requireSignedIn]
  );

  const trackEventClick = useCallback((eventId: string, kind: 'view' | 'ticket') => {
    setLocalMetrics((prev) => {
      const curr = prev[eventId] || { views: 0, clicks: 0 };
      return {
        ...prev,
        [eventId]: {
          views: curr.views + (kind === 'view' ? 1 : 0),
          clicks: curr.clicks + (kind === 'ticket' ? 1 : 0),
        },
      };
    });
  }, []);

  // Admin operations
  const saveEventAdmin = useCallback(
    async (event: SceneEvent) => {
      if (!firebaseUser || !isAdmin) throw new Error('Admin access required.');
      const ref = doc(db, 'events', event.id);
      const existsInFs = fsEvents.some((e) => e.id === event.id);
      try {
        const payload = {
          slug: event.slug,
          title: event.title.slice(0, 160),
          artists: event.artists.slice(0, 20),
          date: event.date,
          time: event.time,
          endTime: event.endTime || '',
          venueId: event.venueId || '',
          venueName: event.venueName.slice(0, 140),
          city: event.city,
          category: event.category,
          eventType: event.eventType || 'Live Event',
          priceMin: Number(event.priceMin || 0),
          priceMax: Number(event.priceMax || 0),
          isFree: Boolean(event.isFree),
          ageRestriction: event.ageRestriction || '18+',
          description: event.description.slice(0, 4000),
          posterUrl: event.posterUrl,
          ticketUrl: event.ticketUrl,
          ticketProvider: event.ticketProvider,
          affiliateTag: event.affiliateTag || '',
          officialUrl: event.officialUrl || '',
          verificationStatus: event.verificationStatus,
          isFeatured: Boolean(event.isFeatured),
          isSponsored: Boolean(event.isSponsored),
          isTrending: Boolean(event.isTrending),
          isSoldOut: Boolean(event.isSoldOut),
          isDemoData: Boolean(event.isDemoData),
          stageLayout: event.stageLayout,
          metroInfo: event.metroInfo,
          venueDetails: event.venueDetails,
          faqs: event.faqs.slice(0, 15),
          viewCount: event.viewCount,
          ticketClickCount: event.ticketClickCount,
          savedCount: event.savedCount,
          createdBy: existsInFs ? event.createdBy : firebaseUser.uid,
          updatedAt: serverTimestamp(),
        };

        if (existsInFs) {
          await updateDoc(ref, payload);
        } else {
          await setDoc(ref, {
            ...payload,
            createdAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `events/${event.id}`);
      }
    },
    [firebaseUser, isAdmin, fsEvents]
  );

  const deleteEventAdmin = useCallback(
    async (eventId: string) => {
      if (!firebaseUser || !isAdmin) throw new Error('Admin access required.');
      try {
        await deleteDoc(doc(db, 'events', eventId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `events/${eventId}`);
      }
    },
    [firebaseUser, isAdmin]
  );

  const updateEventVerificationAdmin = useCallback(
    async (eventId: string, status: VerificationStatus) => {
      const target = allEvents.find((e) => e.id === eventId);
      if (!target) return;
      await saveEventAdmin({
        ...target,
        verificationStatus: status,
      });
    },
    [allEvents, saveEventAdmin]
  );

  const seedDemoEventsToFirestore = useCallback(async () => {
    if (!firebaseUser || !isAdmin) throw new Error('Admin access required.');
    let count = 0;
    for (const ev of SEED_EVENTS) {
      await saveEventAdmin({ ...ev, createdBy: firebaseUser.uid });
      count += 1;
    }
    for (const v of SEED_VENUES) {
      try {
        await setDoc(doc(db, 'venues', v.id), {
          slug: v.slug,
          name: v.name,
          city: v.city,
          address: v.address,
          capacity: v.capacity,
          metroInfo: v.metroInfo,
          venueDetails: v.venueDetails,
          stageLayout: v.stageLayout,
          verificationStatus: v.verificationStatus,
          isDemoData: v.isDemoData,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `venues/${v.id}`);
      }
    }
    return count;
  }, [firebaseUser, isAdmin, saveEventAdmin]);

  const resolveReportAdmin = useCallback(
    async (reportId: string, status: 'open' | 'reviewed' | 'resolved') => {
      if (!firebaseUser || !isAdmin) return;
      try {
        await updateDoc(doc(db, 'reports', reportId), { status });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `reports/${reportId}`);
      }
    },
    [firebaseUser, isAdmin]
  );

  const deleteContentAdmin = useCallback(
    async (collectionName: 'reviews' | 'photos' | 'posts', docId: string) => {
      if (!firebaseUser || !isAdmin) return;
      try {
        await deleteDoc(doc(db, collectionName, docId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `${collectionName}/${docId}`);
      }
    },
    [firebaseUser, isAdmin]
  );

  const updatePromoterStatusAdmin = useCallback(
    async (requestId: string, status: 'pending' | 'contacted' | 'closed') => {
      if (!firebaseUser || !isAdmin) return;
      try {
        await updateDoc(doc(db, 'promoterRequests', requestId), { status });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `promoterRequests/${requestId}`);
      }
    },
    [firebaseUser, isAdmin]
  );

  return (
    <SceneContext.Provider
      value={{
        selectedCity,
        setSelectedCity,
        recentSearches,
        addRecentSearch,
        clearRecentSearches,
        events,
        allEvents,
        venues,
        guides,
        reviews,
        reviewComments: fsReviewComments,
        photos,
        posts,
        postComments: fsPostComments,
        attending: fsAttending,
        savedEventIds,
        likedReviewIds,
        likedPhotoIds,
        followedUserIds,
        reports,
        promoterRequests,
        subscribedEventIds,
        readNotificationIds,
        notificationsEnabled,
        toggleSubscribeEvent,
        markNotificationRead,
        markAllNotificationsRead,
        setNotificationsEnabled,
        toggleSaveEvent,
        toggleAttending,
        submitReview,
        toggleReviewLike,
        addReviewComment,
        uploadEventPhoto,
        togglePhotoLike,
        createCommunityPost,
        addPostComment,
        toggleFollowUser,
        submitReport,
        submitPromoterRequest,
        trackEventClick,
        saveEventAdmin,
        deleteEventAdmin,
        updateEventVerificationAdmin,
        seedDemoEventsToFirestore,
        resolveReportAdmin,
        deleteContentAdmin,
        updatePromoterStatusAdmin,
      }}
    >
      {children}
    </SceneContext.Provider>
  );
}

export function useScene() {
  const ctx = useContext(SceneContext);
  if (!ctx) {
    throw new Error('useScene must be used inside SceneProvider');
  }
  return ctx;
}
