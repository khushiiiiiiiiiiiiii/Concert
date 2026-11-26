import React, { useMemo, useState } from 'react';
import { Camera, Flag, Heart, Upload, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useScene } from '../context/SceneContext';
import { PhotoCategory, ScenePhoto } from '../types/scene';
import { compressImageFile } from '../utils/imageCompression';
import { ReportModal } from './ReportModal';

interface PhotoGallerySectionProps {
  eventId: string;
  eventTitle: string;
}

const PHOTO_CATEGORIES: PhotoCategory[] = ['GA', 'VIP', 'Fanpit', 'Stage', 'Crowd', 'Outfits'];

export function PhotoGallerySection({ eventId, eventTitle }: PhotoGallerySectionProps) {
  const { firebaseUser, openAuthModal } = useAuth();
  const { photos, likedPhotoIds, togglePhotoLike, uploadEventPhoto } = useScene();

  const [categoryFilter, setCategoryFilter] = useState<PhotoCategory | 'All'>('All');
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<ScenePhoto | null>(null);
  const [reportTarget, setReportTarget] = useState<ScenePhoto | null>(null);

  const [uploadCategory, setUploadCategory] = useState<PhotoCategory>('Crowd');
  const [uploadCaption, setUploadCaption] = useState('');
  const [uploadDataUrl, setUploadDataUrl] = useState('');
  const [processing, setProcessing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const eventPhotos = useMemo(() => {
    const base = photos.filter((p) => p.eventId === eventId);
    if (categoryFilter === 'All') return base;
    return base.filter((p) => p.category === categoryFilter);
  }, [photos, eventId, categoryFilter]);

  const handleOpenUpload = () => {
    if (!firebaseUser) {
      openAuthModal();
      return;
    }
    setUploadModalOpen(true);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setProcessing(true);
    try {
      const compressed = await compressImageFile(file, { maxDimension: 960, maxChars: 185000 });
      setUploadDataUrl(compressed.dataUrl);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to compress photo.');
    } finally {
      setProcessing(false);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadDataUrl) return;
    setSubmitting(true);
    try {
      await uploadEventPhoto({
        eventId,
        category: uploadCategory,
        imageUrl: uploadDataUrl,
        caption: uploadCaption,
      });
      setUploadDataUrl('');
      setUploadCaption('');
      setUploadModalOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {(['All', ...PHOTO_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 text-xs rounded-lg border transition-colors cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-[#C6FF00] text-black border-[#C6FF00] font-semibold'
                  : 'bg-[#111114] text-zinc-300 border-zinc-800 hover:border-zinc-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleOpenUpload}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-black bg-[#C6FF00] rounded-lg hover:bg-[#d8ff4d] transition-colors shrink-0 cursor-pointer"
        >
          <Camera className="w-4 h-4" />
          <span>Upload Photo</span>
        </button>
      </div>

      {eventPhotos.length === 0 ? (
        <div className="bg-[#111114] border border-zinc-800 rounded-xl p-8 text-center space-y-3">
          <p className="text-sm text-zinc-300">No photos in this category yet.</p>
          <button
            type="button"
            onClick={handleOpenUpload}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-black bg-[#C6FF00] rounded-lg hover:bg-[#d8ff4d] cursor-pointer"
          >
            Be the first to share a crowd view
          </button>
        </div>
      ) : (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
          {eventPhotos.map((photo) => {
            const isLiked = likedPhotoIds.includes(photo.id);
            return (
              <figure
                key={photo.id}
                className="break-inside-avoid bg-[#111114] border border-zinc-800 rounded-xl overflow-hidden group"
              >
                <button
                  type="button"
                  onClick={() => setLightboxPhoto(photo)}
                  className="block w-full overflow-hidden cursor-pointer"
                >
                  <img
                    src={photo.imageUrl}
                    alt={photo.caption || photo.category}
                    className="w-full h-auto object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  />
                </button>
                <figcaption className="p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-zinc-400">
                    <span className="font-semibold text-[#C6FF00]">{photo.category}</span>
                    <span>by {photo.authorName}</span>
                  </div>
                  {photo.caption && (
                    <p className="text-xs text-zinc-200 leading-relaxed">{photo.caption}</p>
                  )}
                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={() => void togglePhotoLike(photo.id)}
                      className={`inline-flex items-center gap-1.5 text-xs cursor-pointer ${
                        isLiked ? 'text-[#C6FF00]' : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} />
                      <span className="font-mono-tabular">{photo.likesCount}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setReportTarget(photo)}
                      aria-label="Report photo"
                      className="text-zinc-500 hover:text-red-400 p-1 cursor-pointer"
                    >
                      <Flag className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </figcaption>
              </figure>
            );
          })}
        </div>
      )}

      {/* Upload Photo Modal */}
      {uploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#111114] border border-zinc-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-white">Upload Crowd Photo</h3>
                <p className="text-xs text-zinc-400 mt-0.5 line-clamp-1">{eventTitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setUploadModalOpen(false)}
                className="p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Photo Category
                </label>
                <select
                  value={uploadCategory}
                  onChange={(e) => setUploadCategory(e.target.value as PhotoCategory)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#C6FF00]"
                >
                  {PHOTO_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Select Image (auto-compressed for fast load)
                </label>
                {uploadDataUrl ? (
                  <div className="relative rounded-xl overflow-hidden border border-zinc-800">
                    <img
                      src={uploadDataUrl}
                      alt="Upload preview"
                      className="w-full max-h-56 object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setUploadDataUrl('')}
                      className="absolute top-2 right-2 bg-black/80 text-white p-1.5 rounded-lg cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center h-36 rounded-xl border border-dashed border-zinc-700 hover:border-[#C6FF00] bg-zinc-900/50 cursor-pointer text-xs text-zinc-400">
                    <Upload className="w-6 h-6 mb-2 text-[#C6FF00]" />
                    <span>{processing ? 'Compressing image...' : 'Tap to choose photo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                )}
                {errorMsg && <p className="text-xs text-red-400 mt-1.5">{errorMsg}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Caption (e.g. sightline notes or vibe)
                </label>
                <input
                  type="text"
                  value={uploadCaption}
                  onChange={(e) => setUploadCaption(e.target.value)}
                  placeholder="View from GA center-left near sound tower"
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#C6FF00]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setUploadModalOpen(false)}
                  className="px-4 py-2 text-xs text-zinc-300 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !uploadDataUrl}
                  className="px-5 py-2 text-xs font-semibold text-black bg-[#C6FF00] rounded-lg hover:bg-[#d8ff4d] disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Uploading...' : 'Publish Photo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lightbox */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="max-w-3xl w-full bg-[#111114] border border-zinc-800 rounded-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative">
              <img
                src={lightboxPhoto.imageUrl}
                alt={lightboxPhoto.caption}
                className="w-full max-h-[75vh] object-contain bg-black"
              />
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                className="absolute top-3 right-3 bg-black/80 text-white p-2 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 flex items-center justify-between gap-4 text-xs">
              <div>
                <span className="text-[#C6FF00] font-semibold">{lightboxPhoto.category}</span>
                <span className="text-zinc-500 mx-2">·</span>
                <span className="text-zinc-300">{lightboxPhoto.authorName}</span>
                {lightboxPhoto.caption && (
                  <p className="text-zinc-200 mt-1">{lightboxPhoto.caption}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {reportTarget && (
        <ReportModal
          targetType="photo"
          targetId={reportTarget.id}
          targetLabel={reportTarget.caption || reportTarget.category}
          onClose={() => setReportTarget(null)}
        />
      )}
    </div>
  );
}
