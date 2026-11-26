import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Flag,
  MessageSquare,
  Plus,
  ShieldBan,
  Star,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { ReportModal } from '../components/ReportModal';
import { SeoHead } from '../components/SeoHead';
import { useAuth } from '../context/AuthContext';
import { useScene } from '../context/SceneContext';
import { INDIAN_CITIES } from '../data/seedData';
import { CommunityPost } from '../types/scene';

export function CommunityPage() {
  const { firebaseUser, blockUser, openAuthModal } = useAuth();
  const {
    posts,
    postComments,
    reviews,
    events,
    selectedCity,
    followedUserIds,
    createCommunityPost,
    addPostComment,
    toggleFollowUser,
  } = useScene();

  const [cityFilter, setCityFilter] = useState<string>('All');
  const [typeFilter, setTypeFilter] = useState<'All' | 'Discussion' | 'Question' | 'Meetup'>('All');
  const [composerOpen, setComposerOpen] = useState(false);
  const [expandedPostIds, setExpandedPostIds] = useState<Record<string, boolean>>({});
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [reportTarget, setReportTarget] = useState<CommunityPost | null>(null);

  const [postType, setPostType] = useState<'Discussion' | 'Question' | 'Meetup'>('Discussion');
  const [postCity, setPostCity] = useState<string>(selectedCity);
  const [postEventId, setPostEventId] = useState<string>('');
  const [postTitle, setPostTitle] = useState('');
  const [postBody, setPostBody] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const filteredPosts = useMemo(() => {
    return posts.filter((p) => {
      if (cityFilter !== 'All' && p.city !== cityFilter) return false;
      if (typeFilter !== 'All' && p.postType !== typeFilter) return false;
      return true;
    });
  }, [posts, cityFilter, typeFilter]);

  const handleOpenComposer = () => {
    if (!firebaseUser) {
      openAuthModal();
      return;
    }
    setComposerOpen(true);
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!postTitle.trim() || !postBody.trim()) return;
    setSubmitting(true);
    try {
      await createCommunityPost({
        eventId: postEventId || undefined,
        city: postCity,
        postType,
        title: postTitle,
        body: postBody,
      });
      setPostTitle('');
      setPostBody('');
      setPostEventId('');
      setComposerOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReply = async (postId: string) => {
    const text = replyDrafts[postId]?.trim();
    if (!text) return;
    await addPostComment(postId, text);
    setReplyDrafts((prev) => ({ ...prev, [postId]: '' }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <SeoHead
        title="GIG GRID Community — Solo Meetups, Gate Updates & Attendee Q&A"
        description="Connect with concertgoers across Delhi NCR, Mumbai, Bangalore, and Goa. Ask questions, join solo-attendee groups, and read real post-show reviews."
      />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#C6FF00]">
            The Crowd Knows Best
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white mt-1">
            GIG GRID Community
          </h1>
          <p className="text-sm text-zinc-400 mt-1 max-w-2xl">
            Coordinate metro meetups, ask about security checks, and share honest post-show notes.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenComposer}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold text-black bg-[#C6FF00] rounded-lg hover:bg-[#d8ff4d] shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Thread</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['All', 'Discussion', 'Question', 'Meetup'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`px-3.5 py-1.5 text-xs rounded-lg border transition-colors cursor-pointer ${
                typeFilter === t
                  ? 'bg-[#C6FF00] text-black border-[#C6FF00] font-semibold'
                  : 'bg-[#111114] text-zinc-300 border-zinc-800 hover:border-zinc-700'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <select
          aria-label="Filter community posts by city"
          value={cityFilter}
          onChange={(e) => setCityFilter(e.target.value)}
          className="bg-[#111114] border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-[#C6FF00]"
        >
          <option value="All">All Cities</option>
          {INDIAN_CITIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Threads Feed */}
        <div className="lg:col-span-8 space-y-4">
          {filteredPosts.length === 0 ? (
            <div className="bg-[#111114] border border-zinc-800 rounded-xl p-8 text-center space-y-3">
              <p className="text-sm text-zinc-300">No threads match these filters yet.</p>
              <button
                type="button"
                onClick={handleOpenComposer}
                className="px-4 py-2 text-xs font-semibold text-black bg-[#C6FF00] rounded-lg cursor-pointer"
              >
                Start a Conversation
              </button>
            </div>
          ) : (
            filteredPosts.map((post) => {
              const linkedEvent = post.eventId
                ? events.find((e) => e.id === post.eventId)
                : undefined;
              const replies = postComments.filter((c) => c.postId === post.id);
              const isExpanded = Boolean(expandedPostIds[post.id]);
              const isFollowed = followedUserIds.includes(post.userId);

              return (
                <article
                  key={post.id}
                  className="bg-[#111114] border border-zinc-800 rounded-xl p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-[#C6FF00]">{post.postType}</span>
                      <span className="text-zinc-600">·</span>
                      <span className="text-zinc-300">{post.city}</span>
                      {linkedEvent && (
                        <>
                          <span className="text-zinc-600">·</span>
                          <Link
                            to={`/events/${linkedEvent.slug}`}
                            className="text-zinc-300 underline decoration-zinc-700 hover:text-white"
                          >
                            {linkedEvent.title}
                          </Link>
                        </>
                      )}
                    </div>
                    <span className="text-zinc-500 font-mono-tabular">
                      {new Date(post.createdAtMs).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </span>
                  </div>

                  <h2 className="font-display text-lg font-bold text-white">{post.title}</h2>
                  <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-line">
                    {post.body}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-zinc-800/80 text-xs">
                    <div className="flex items-center gap-3">
                      <span className="text-zinc-400">by {post.authorName}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedPostIds((prev) => ({
                            ...prev,
                            [post.id]: !prev[post.id],
                          }))
                        }
                        className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-[#C6FF00] cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Replies ({replies.length})</span>
                      </button>
                    </div>

                    {firebaseUser?.uid !== post.userId && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void toggleFollowUser(post.userId)}
                          className="inline-flex items-center gap-1 text-zinc-400 hover:text-white cursor-pointer"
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
                          onClick={() => setReportTarget(post)}
                          aria-label="Report post"
                          className="p-1 text-zinc-500 hover:text-red-400 cursor-pointer"
                        >
                          <Flag className="w-3.5 h-3.5" />
                        </button>
                        {firebaseUser && (
                          <button
                            type="button"
                            onClick={() => void blockUser(post.userId)}
                            aria-label="Block user"
                            className="p-1 text-zinc-500 hover:text-zinc-200 cursor-pointer"
                          >
                            <ShieldBan className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {isExpanded && (
                    <div className="pt-3 border-t border-zinc-800 space-y-3">
                      {replies.map((r) => (
                        <div key={r.id} className="bg-zinc-900/70 rounded-lg p-3 text-xs space-y-1">
                          <div className="flex justify-between text-zinc-400">
                            <span className="font-semibold text-zinc-200">{r.authorName}</span>
                            <span>
                              {new Date(r.createdAtMs).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                              })}
                            </span>
                          </div>
                          <p className="text-zinc-300">{r.body}</p>
                        </div>
                      ))}

                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={replyDrafts[post.id] || ''}
                          onChange={(e) =>
                            setReplyDrafts((prev) => ({
                              ...prev,
                              [post.id]: e.target.value,
                            }))
                          }
                          placeholder="Write a helpful reply..."
                          className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#C6FF00]"
                        />
                        <button
                          type="button"
                          onClick={() => void handleReply(post.id)}
                          className="px-3.5 py-2 text-xs font-semibold text-black bg-[#C6FF00] rounded-lg hover:bg-[#d8ff4d] cursor-pointer"
                        >
                          Reply
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>

        {/* Recent Attendee Reviews Sidebar */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-[#111114] border border-zinc-800 rounded-xl p-5 space-y-4">
            <h3 className="font-display text-base font-bold text-white">
              Latest Event Reviews
            </h3>
            <div className="space-y-4">
              {reviews.slice(0, 4).map((rev) => {
                const ev = events.find((e) => e.id === rev.eventId);
                return (
                  <Link
                    key={rev.id}
                    to={ev ? `/events/${ev.slug}#reviews` : '/discover'}
                    className="block pb-3 border-b border-zinc-800/80 last:border-0 last:pb-0 group"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#C6FF00] font-medium truncate">
                        {ev?.title || 'Live Event'}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono-tabular text-white shrink-0">
                        <Star className="w-3 h-3 text-[#C6FF00] fill-[#C6FF00]" />
                        {rev.overallRating.toFixed(1)}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 line-clamp-2 mt-1 group-hover:text-zinc-200">
                      “{rev.comment}”
                    </p>
                  </Link>
                );
              })}
            </div>
          </div>
        </aside>
      </div>

      {/* Create Post Modal */}
      {composerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-[#111114] border border-zinc-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-white">Start a Thread</h2>
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePost} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Type</label>
                  <select
                    value={postType}
                    onChange={(e) =>
                      setPostType(e.target.value as 'Discussion' | 'Question' | 'Meetup')
                    }
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white"
                  >
                    <option value="Discussion">Discussion</option>
                    <option value="Question">Question</option>
                    <option value="Meetup">Meetup</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">City</label>
                  <select
                    value={postCity}
                    onChange={(e) => setPostCity(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white"
                  >
                    {INDIAN_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Related Event (optional)
                </label>
                <select
                  value={postEventId}
                  onChange={(e) => setPostEventId(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white"
                >
                  <option value="">General City Thread</option>
                  {events.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.title} ({ev.city})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  placeholder="e.g., Solo meetup at Govindpuri Metro Gate 2?"
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Message</label>
                <textarea
                  rows={4}
                  required
                  value={postBody}
                  onChange={(e) => setPostBody(e.target.value)}
                  placeholder="Share details, questions, or tips for other attendees..."
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setComposerOpen(false)}
                  className="px-4 py-2 text-xs text-zinc-300 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 text-xs font-semibold text-black bg-[#C6FF00] rounded-lg hover:bg-[#d8ff4d] disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Posting...' : 'Publish Thread'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {reportTarget && (
        <ReportModal
          targetType="post"
          targetId={reportTarget.id}
          targetLabel={reportTarget.title}
          onClose={() => setReportTarget(null)}
        />
      )}
    </div>
  );
}
