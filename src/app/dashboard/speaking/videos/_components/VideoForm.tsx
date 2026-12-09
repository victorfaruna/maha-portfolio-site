'use client';

import { useState, useActionState } from 'react';
import Link from 'next/link';
import { DashboardPageHeader } from '../../../_components/DashboardPageHeader';
import styles from '../../../dashboard.module.css';

import { createSpeakingItem, updateSpeakingItem } from '@/app/actions/speaking';
import type { SpeakingItem } from '@/lib/supabase/types';
import { extractYouTubeId, getSpeakingVideoId, getYouTubeThumbnail } from '@/lib/youtube';

const MAX_DESCRIPTION_LENGTH = 120;

interface VideoFormProps {
  item?: SpeakingItem;
}

export function VideoForm({ item }: VideoFormProps) {
  const isEditing = Boolean(item && item.id && !item.id.startsWith('static-'));

  const actionFn = isEditing
    ? updateSpeakingItem.bind(null, item!.id, 'video')
    : createSpeakingItem.bind(null, 'video');

  const [state, formAction, pending] = useActionState(actionFn, undefined);

  // Form input states for live preview & character counter
  const [videoInput, setVideoInput] = useState(getSpeakingVideoId({ link: item?.link, videoId: item?.video_id }) || '');
  const [description, setDescription] = useState(item?.description || '');
  const [title, setTitle] = useState(item?.title || '');
  const [outlet, setOutlet] = useState(item?.outlet || '');

  const extractedId = extractYouTubeId(videoInput);
  const descCount = description.length;
  const isOverLimit = descCount > MAX_DESCRIPTION_LENGTH;

  return (
    <main className={styles.formPage}>
      {/* Back button */}
      <Link
        href="/dashboard/speaking/videos"
        className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gray-500 hover:text-gray-900 mb-6 transition-colors"
      >

        Back to Videos
      </Link>

      <DashboardPageHeader eyebrow="Speaking & media" title={isEditing ? 'Edit video' : 'Add a video'} description="Share a talk, interview, or conversation in your Watch & Listen collection." />
      <div className={styles.formPanel}>
        {/* Error alert */}
        {state?.error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-sm text-red-700 flex items-center gap-2">

            <span>{state.error}</span>
          </div>
        )}

        <form action={formAction} className="space-y-6">
          {item?.video_id && <input type="hidden" name="existing_video_id" value={item.video_id} />}

          {/* YouTube URL input */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-2">
              YouTube Video URL or Video ID <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                name="video_input"
                value={videoInput}
                onChange={(e) => setVideoInput(e.target.value)}
                placeholder="Paste a YouTube link or video ID"
                required
                className="w-full px-3.5 py-2.5 text-sm border border-gray-300 focus:outline-none focus:border-[#0B1F4D] pr-10"
              />

            </div>
            <p className="text-[11px] text-gray-400 mt-1">
              Paste the full YouTube URL or just the 11-character video ID.
            </p>

            {/* Live YouTube Preview */}
            {extractedId && (
              <div className="mt-3 p-3 bg-slate-50 border border-slate-200 rounded flex items-center gap-4">
                <div className="relative w-24 h-14 bg-black rounded overflow-hidden shrink-0">
                  <img
                    src={getYouTubeThumbnail(extractedId)!}
                    alt="Thumbnail preview"
                    className="w-full h-full object-cover"
                  />

                </div>
                <div className="text-xs">
                  <span className="inline-block px-2 py-0.5 bg-green-100 text-green-800 font-sans font-medium rounded text-[10px] mb-1">
                    Valid Video ID: {extractedId}
                  </span>
                  <p className="text-gray-500">Thumbnail extracted from YouTube automatically.</p>
                </div>
              </div>
            )}
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-2">
              Video Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Building an AI-Powered Africa, by Africans for Africans"
              required
              className="w-full px-3.5 py-2.5 text-sm border border-gray-300 focus:outline-none focus:border-[#0B1F4D]"
            />
          </div>

          {/* Outlet & Year (2-column layout) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-2">
                Outlet / Event Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="outlet"
                value={outlet}
                onChange={(e) => setOutlet(e.target.value)}
                placeholder="e.g. ITWeb TV, CNN Africa"
                required
                className="w-full px-3.5 py-2.5 text-sm border border-gray-300 focus:outline-none focus:border-[#0B1F4D]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-2">
                Year (Optional)
              </label>
              <input
                type="text"
                name="year"
                defaultValue={item?.year || ''}
                placeholder="e.g. 2024"
                className="w-full px-3.5 py-2.5 text-sm border border-gray-300 focus:outline-none focus:border-[#0B1F4D]"
              />
            </div>
          </div>

          {/* Description with Character Counter */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700">
                Short Description
              </label>
              <span
                className={`text-xs font-sans font-medium ${
                  isOverLimit ? 'text-red-600 font-bold' : descCount > 100 ? 'text-amber-600' : 'text-gray-400'
                }`}
              >
                {descCount} / {MAX_DESCRIPTION_LENGTH} chars max
              </span>
            </div>
            <textarea
              name="description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="In-depth interview on shaping sovereign AI infrastructure, local talent development, and responsible governance."
              className={`w-full px-3.5 py-2.5 text-sm border ${
                isOverLimit ? 'border-red-500 focus:border-red-500 bg-red-50/20' : 'border-gray-300 focus:border-[#0B1F4D]'
              } focus:outline-none`}
            />
            {isOverLimit ? (
              <p className="text-[11px] text-red-600 mt-1 font-medium flex items-center gap-1">

                Description exceeds recommended length limit. Truncate text so card layout fits cleanly.
              </p>
            ) : (
              <p className="text-[11px] text-gray-400 mt-1">
                Keep description concise so all 3 video cards maintain uniform height on the public site.
              </p>
            )}
          </div>

          {/* External Link (Optional override) */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-2">
              Full Video Link (Optional)
            </label>
            <input
              type="text"
              name="link"
              defaultValue={item?.link || ''}
              placeholder="e.g. https://www.itweb.co.za/article/..."
              className="w-full px-3.5 py-2.5 text-sm border border-gray-300 focus:outline-none focus:border-[#0B1F4D]"
            />
            <p className="text-[11px] text-gray-400 mt-1">
              If left empty, YouTube URL will be used automatically.
            </p>
          </div>

          {/* Submit */}
          <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3">
            <Link
              href="/dashboard/speaking/videos"
              className="px-4 py-2 text-xs font-semibold uppercase tracking-wider text-gray-600 hover:text-gray-900 border border-gray-200 hover:border-gray-300 transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={pending}
              className="px-6 py-2 bg-[#0B1F4D] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#0B1F4D]/90 transition-colors disabled:opacity-50"
            >
              {pending ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Video Item'}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
