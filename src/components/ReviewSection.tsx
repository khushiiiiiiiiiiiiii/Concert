import React, { useMemo, useState } from 'react';
import {
  Flag,
  MessageSquare,
  Plus,
  ShieldBan,
  Star,
  ThumbsUp,
  Upload,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useScene } from '../context/SceneContext';
import { ReviewRatings, SceneReview, TicketTier } from '../types/scene';
import { compressImageFile } from '../utils/imageCompression';
import { computeReviewSummary } from '../utils/reviewSummary';
import { ReportModal } from './ReportModal';

interface ReviewSectionProps {
  eventId: string;
  eventTitle: string;
  externalComposerOpen?: boolean;
  onCloseExternalComposer?: () => void;
}

const TICKET_TIERS: TicketTier[] = ['GA', 'VIP', 'Fanpit', 'Seating', 'Other'];

const DEFAULT_RATINGS: ReviewRatings = {
  artistPerformance: 5,
  soundQuality: 4,
  crowdExperience: 4,
  organisation: 4,
  entryManagement: 4,
  stageVisibility: 4,
  valueForMoney: 4,
};

const RATING_FIELDS: { key: keyof ReviewRatings; label: string }[] = [
  { key: 'artistPerformance', label: 'Artist performance' },
  { key: 'soundQuality', label: 'Sound quality' },
  { key: 'crowdExperience', label: 'Crowd experience' },
  { key: 'organisation', label: 'Organisation' },
  { key: 'entryManagement', label: 'Entry management' },
  { key: 'stageVisibility', label: 'Stage visibility' },
  { key: 'valueForMoney', label: 'Value for money' },
];

export function ReviewSection({
  eventId,
  eventTitle,
  externalComposerOpen,
  onCloseExternalComposer,
}: ReviewSectionProps) {
  const { firebaseUser, blockUser, openAuthModal } = useAuth();
  const {
    reviews,
    reviewComments,
    likedReviewIds,
    followedUserIds,
    submitReview,
    toggleReviewLike,
    addReviewComment,
    toggleFollowUser,
  } = useScene();

  const [tierFilter, setTierFilter] = useState<TicketTier | 'All'>('All');
  const [sortBy, setSortBy] = useState<'recent' | 'helpful' | 'highest'>('recent');
  const [internalOpen, setInternalOpen] = useState(false);
  const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({});
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [reportTarget, setReportTarget] = useState<SceneReview | null>(null);

  const eventReviews = useMemo(
    () => reviews.filter((r) => r.eventId === eventId),
    [reviews, eventId]
  );

  const existingUserReview = useMemo(
    () =>
      firebaseUser
        ? eventReviews.find((r) => r.userId === firebaseUser.uid)
        : undefined,
    [eventReviews, firebaseUser]
  );

  const summary = useMemo(() => computeReviewSummary(eventReviews), [eventReviews]);

  const filteredReviews = useMemo(() => {
    const base =
      tierFilter === 'All'
        ? eventReviews
        : eventReviews.filter((r) => r.ticketCategory === tierFilter);

    return [...base].sort((a, b) => {
      if (sortBy === 'helpful') return b.helpfulCount - a.helpfulCount;
      if (sortBy === 'highest') return b.overallRating - a.overallRating;
      return b.createdAtMs - a.createdAtMs;
    });
  }, [eventReviews, tierFilter, sortBy]);

  // Composer State
  const composerOpen = Boolean(externalComposerOpen || internalOpen);
  const closeComposer = () => {
    setInternalOpen(false);
    onCloseExternalComposer?.();
  };

  const [ticketCategory, setTicketCategory] = useState<TicketTier>(
    existingUserReview?.ticketCategory || 'GA'
  );
  const [overallRating, setOverallRating] = useState<number>(
    existingUserReview?.overallRating || 5
  );
  const [ratings, setRatings] = useState<ReviewRatings>(
    existingUserReview?.ratings || DEFAULT_RATINGS
  );
  const [comment, setComment] = useState<string>(existingUserReview?.comment || '');
  const [photoUrls, setPhotoUrls] = useState<string[]>(existingUserReview?.photoUrls || []);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const openComposer = () => {
    if (!firebaseUser) {
      openAuthModal();
      return;
    }
    if (existingUserReview) {
      setTicketCategory(existingUserReview.ticketCategory);
      setOverallRating(existingUserReview.overallRating);
      setRatings(existingUserReview.ratings);
      setComment(existingUserReview.comment);
      setPhotoUrls(existingUserReview.photoUrls);
    }
    setInternalOpen(true);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploadingPhoto(true);
    try {
      const compressed = await compressImageFile(file, { maxDimension: 960, maxChars: 170000 });
      setPhotoUrls((prev) => [...prev, compressed.dataUrl].slice(0, 4));
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to process image.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmitting(true);
    try {
      await submitReview({
        eventId,
        ticketCategory,
        overallRating,
        ratings,
        comment,
        photoUrls,
      });
      closeComposer();
    } finally {
      setSubmitting(false);
    }
  };

  const handlePostComment = async (reviewId: string) => {
    const body = commentInputs[reviewId]?.trim();
    if (!body) return;
    await addReviewComment(reviewId, eventId, body);
    setCommentInputs((prev) => ({ ...prev, [reviewId]: '' }));
  };

  return (
    <div className="space-y-8">
      {/* Honest Computed Summary Block */}
      <div className="bg-[#111114] border border-zinc-800 rounded-2xl p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-end gap-4">
            <div className="font-display text-5xl font-extrabold text-white font-mono-tabular leading-none">
              {summary.totalReviews > 0 ? summary.overallAverage.toFixed(1) : '—'}
            </div>
            <div className="pb-1 space-y-1">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-4 h-4 ${
                      star <= Math.round(summary.overallAverage)
                        ? 'text-[#C6FF00] fill-[#C6FF00]'
                        : 'text-zinc-700'
                    }`}
                  />
                ))}
              </div>
              <p className="text-xs text-zinc-400">
                Based on {summary.totalReviews}{' '}
                {summary.totalReviews === 1 ? 'attendee review' : 'attendee reviews'}
              </p>
            </div>
          </div>

          <p className="text-sm text-zinc-300 leading-relaxed">{summary.summarySentence}</p>

          {(summary.mostPraised.length > 0 || summary.commonComplaints.length > 0) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {summary.mostPraised.length > 0 && (
                <div className="bg-zinc-900/70 border border-zinc-800 rounded-xl p-3 space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#C6FF00]">
                    Most Praised
                  </p>
                  <ul className="space-y-1 text-xs text-zinc-200">
                    {summary.mostPraised.map((item) => (
                      <li key={item}>· {item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {summary.commonComplaints.length > 0 && (
                <div className="bg-zinc-900/70 border border-zinc-800 rounded-xl p-3 space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
                    Watch Out For
                  </p>
                  <ul className="space-y-1 text-xs text-zinc-200">
                    {summary.commonComplaints.map((item) => (
                      <li key={item}>· {item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={openComposer}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-black bg-[#C6FF00] rounded-lg hover:bg-[#d8ff4d] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{existingUserReview ? 'Edit Your Review' : 'Write a Review'}</span>
          </button>
        </div>

        {/* 7-Axis Breakdown Bars */}
        <div className="lg:col-span-7 space-y-3 border-t lg:border-t-0 lg:border-l border-zinc-800 pt-5 lg:pt-0 lg:pl-6">
          <p className="text-xs font-semibold text-zinc-300 uppercase tracking-wider">
            Experience Breakdown (7 Axes)
          </p>
          <div className="space-y-2.5">
            {summary.axisScores.map((axis) => (
              <div key={axis.key} className="grid grid-cols-12 items-center gap-3 text-xs">
                <span className="col-span-5 sm:col-span-4 text-zinc-300 truncate">
                  {axis.label}
                </span>
                <div className="col-span-5 sm:col-span-7 h-2 rounded-full bg-zinc-900 overflow-hidden">
                  <div
                    className="h-full bg-[#C6FF00] rounded-full transition-all duration-300"
                    style={{ width: `${(axis.average / 5) * 100}%` }}
                  />
                </div>
                <span className="col-span-2 sm:col-span-1 text-right font-mono-tabular text-zinc-200">
                  {summary.totalReviews > 0 ? axis.average.toFixed(1) : '—'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filters & Sorting */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['All', ...TICKET_TIERS] as const).map((tier) => (
            <button
              key={tier}
              type="button"
              onClick={() => setTierFilter(tier)}
              className={`px-3 py-1.5 text-xs rounded-lg border transition-colors cursor-pointer ${
                tierFilter === tier
                  ? 'bg-[#C6FF00] text-black border-[#C6FF00] font-semibold'
                  : 'bg-[#111114] text-zinc-300 border-zinc-800 hover:border-zinc-700'
              }`}
            >
              {tier}
            </button>
          ))}
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'recent' | 'helpful' | 'highest')}
          aria-label="Sort attendee reviews"
          className="bg-[#111114] border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-[#C6FF00]"
        >
          <option value="recent">Most recent</option>
          <option value="helpful">Most helpful</option>
          <option value="highest">Highest rated</option>
        </select>
      </div>

      {/* Review List */}
      {filteredReviews.length === 0 ? (
        <div className="bg-[#111114] border border-zinc-800 rounded-xl p-8 text-center space-y-3">
          <p className="text-sm text-zinc-300">
            No reviews match the selected filter yet.
          </p>
          <button
            type="button"
            onClick={openComposer}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-black bg-[#C6FF00] rounded-lg hover:bg-[#d8ff4d] cursor-pointer"
          >
            Share your experience
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredReviews.map((review) => {
            const isLiked = likedReviewIds.includes(review.id);
            const isFollowed = followedUserIds.includes(review.userId);
            const commentsForReview = reviewComments.filter((c) => c.reviewId === review.id);
            const commentsOpen = Boolean(expandedComments[review.id]);

            return (
              <article
                key={review.id}
                className="bg-[#111114] border border-zinc-800 rounded-xl p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {review.authorPhoto ? (
                      <img
                        src={review.authorPhoto}
                        alt={review.authorName}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-lg object-cover border border-zinc-800"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-sm font-bold text-[#C6FF00]">
                        {review.authorName.slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-sm text-white">
                          {review.authorName}
                        </span>
                        <span className="text-xs text-zinc-500">·</span>
                        <span className="text-xs text-[#C6FF00] font-medium">
                          {review.ticketCategory}
                        </span>
                        <span className="text-xs text-zinc-500">·</span>
                        <span className="text-xs text-zinc-400">{review.reviewLabel}</span>
                      </div>
                      <p className="text-[11px] text-zinc-500 font-mono-tabular mt-0.5">
                        {new Date(review.createdAtMs).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 bg-zinc-900 border border-zinc-800 px-2.5 py-1 rounded-lg">
                    <Star className="w-3.5 h-3.5 text-[#C6FF00] fill-[#C6FF00]" />
                    <span className="text-xs font-bold text-white font-mono-tabular">
                      {review.overallRating.toFixed(1)}
                    </span>
                  </div>
                </div>

                <p className="text-sm text-zinc-200 leading-relaxed whitespace-pre-line">
                  {review.comment}
                </p>

                {review.photoUrls.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {review.photoUrls.map((url, idx) => (
                      <img
                        key={idx}
                        src={url}
                        alt={`Attendee view ${idx + 1}`}
                        className="w-full h-28 object-cover rounded-lg border border-zinc-800"
                      />
                    ))}
                  </div>
                )}

                {/* Compact 7-axis mini scores */}
                <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] text-zinc-400 pt-2 border-t border-zinc-800/70">
                  <span>Sound {review.ratings.soundQuality}/5</span>
                  <span>Entry {review.ratings.entryManagement}/5</span>
                  <span>Crowd {review.ratings.crowdExperience}/5</span>
                  <span>Visibility {review.ratings.stageVisibility}/5</span>
                  <span>Value {review.ratings.valueForMoney}/5</span>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void toggleReviewLike(review.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg border transition-colors cursor-pointer ${
                        isLiked
                          ? 'bg-[#C6FF00]/15 text-[#C6FF00] border-[#C6FF00]/40'
                          : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-700'
                      }`}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      <span>Helpful ({review.helpfulCount})</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedComments((prev) => ({
                          ...prev,
                          [review.id]: !prev[review.id],
                        }))
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg bg-zinc-900 text-zinc-300 border border-zinc-800 hover:border-zinc-700 cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Replies ({commentsForReview.length})</span>
                    </button>
                  </div>

                  {firebaseUser?.uid !== review.userId && (
                    <div className="flex items-center gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => void toggleFollowUser(review.userId)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-900 cursor-pointer"
                      >
                        {isFollowed ? (
                          <UserCheck className="w-3.5 h-3.5 text-[#C6FF00]" />
                        ) : (
                          <UserPlus className="w-3.5 h-3.5" />
                        )}
                        <span>{isFollowed ? 'Following' : 'Follow'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setReportTarget(review)}
                        aria-label="Report review"
                        className="p-1.5 text-zinc-500 hover:text-red-400 rounded-lg hover:bg-zinc-900 cursor-pointer"
                      >
                        <Flag className="w-3.5 h-3.5" />
                      </button>

                      {firebaseUser && (
                        <button
                          type="button"
                          onClick={() => void blockUser(review.userId)}
                          aria-label="Block user"
                          title="Block user"
                          className="p-1.5 text-zinc-500 hover:text-zinc-200 rounded-lg hover:bg-zinc-900 cursor-pointer"
                        >
                          <ShieldBan className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Threaded Replies */}
                {commentsOpen && (
                  <div className="pt-3 border-t border-zinc-800/80 space-y-3">
                    {commentsForReview.map((c) => (
                      <div key={c.id} className="bg-zinc-900/70 rounded-lg p-3 text-xs space-y-1">
                        <div className="flex items-center justify-between text-zinc-400">
                          <span className="font-semibold text-zinc-200">{c.authorName}</span>
                          <span>
                            {new Date(c.createdAtMs).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                            })}
                          </span>
                        </div>
                        <p className="text-zinc-300">{c.body}</p>
                      </div>
                    ))}

                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={commentInputs[review.id] || ''}
                        onChange={(e) =>
                          setCommentInputs((prev) => ({
                            ...prev,
                            [review.id]: e.target.value,
                          }))
                        }
                        placeholder="Add a reply or follow-up question..."
                        className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#C6FF00]"
                      />
                      <button
                        type="button"
                        onClick={() => void handlePostComment(review.id)}
                        className="px-3.5 py-2 text-xs font-semibold text-black bg-[#C6FF00] rounded-lg hover:bg-[#d8ff4d] cursor-pointer"
                      >
                        Reply
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Write / Edit Review Modal */}
      {composerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-xl bg-[#111114] border border-zinc-800 rounded-2xl p-6 my-8 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-xl font-bold text-white">
                  {existingUserReview ? 'Update Your Review' : 'Write an Attendee Review'}
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">{eventTitle}</p>
              </div>
              <button
                type="button"
                onClick={closeComposer}
                className="p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Ticket Section
                  </label>
                  <select
                    value={ticketCategory}
                    onChange={(e) => setTicketCategory(e.target.value as TicketTier)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#C6FF00]"
                  >
                    {TICKET_TIERS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Overall Rating ({overallRating}/5)
                  </label>
                  <div className="flex items-center gap-2 py-2">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setOverallRating(num)}
                        className="p-1 cursor-pointer"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            num <= overallRating
                              ? 'text-[#C6FF00] fill-[#C6FF00]'
                              : 'text-zinc-700'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 7 Axes Sliders / Buttons */}
              <div className="space-y-3 bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
                <p className="text-xs font-semibold text-white">Rate Each Detail (1–5)</p>
                {RATING_FIELDS.map((field) => (
                  <div
                    key={field.key}
                    className="flex items-center justify-between gap-3 text-xs"
                  >
                    <span className="text-zinc-300">{field.label}</span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() =>
                            setRatings((prev) => ({
                              ...prev,
                              [field.key]: n,
                            }))
                          }
                          className={`w-7 h-7 rounded-md font-mono-tabular font-semibold transition-colors cursor-pointer ${
                            ratings[field.key] === n
                              ? 'bg-[#C6FF00] text-black'
                              : 'bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-white'
                          }`}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Honest Review (sound, queues, crowd, exit strategy)
                </label>
                <textarea
                  rows={4}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="How long did security take? How was the sound in your section? What should future attendees know?"
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#C6FF00]"
                />
              </div>

              {/* Compressed Photo Attachment */}
              <div className="space-y-2">
                <label className="block text-xs font-medium text-zinc-300">
                  Add Photos (up to 4, auto-compressed)
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  {photoUrls.map((url, idx) => (
                    <div key={idx} className="relative w-20 h-20 rounded-lg overflow-hidden border border-zinc-800">
                      <img src={url} alt="Upload preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setPhotoUrls((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="absolute top-1 right-1 bg-black/80 text-white rounded-full p-0.5 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  {photoUrls.length < 4 && (
                    <label className="w-20 h-20 rounded-lg border border-dashed border-zinc-700 hover:border-[#C6FF00] flex flex-col items-center justify-center text-[11px] text-zinc-400 cursor-pointer">
                      <Upload className="w-4 h-4 mb-1" />
                      <span>{uploadingPhoto ? '...' : 'Add'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
                {uploadError && <p className="text-xs text-red-400">{uploadError}</p>}
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeComposer}
                  className="px-4 py-2 text-xs font-medium text-zinc-300 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !comment.trim()}
                  className="px-5 py-2.5 text-xs font-semibold text-black bg-[#C6FF00] rounded-lg hover:bg-[#d8ff4d] disabled:opacity-50 cursor-pointer"
                >
                  {submitting
                    ? 'Publishing...'
                    : existingUserReview
                    ? 'Save Changes'
                    : 'Publish Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {reportTarget && (
        <ReportModal
          targetType="review"
          targetId={reportTarget.id}
          targetLabel={reportTarget.comment}
          onClose={() => setReportTarget(null)}
        />
      )}
    </div>
  );
}
