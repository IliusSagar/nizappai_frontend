'use client';

import React, { useEffect, useState, useRef } from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { fetchWithCsrf } from '@/lib/api';
import { toast } from 'sonner';
import {
  ArrowLeft,
  Save,
  Clock,
  Sparkles,
  Upload,
  Link2,
  X,
  Check,
  AlertCircle,
  AlertTriangle,
  Calendar,
  RefreshCw,
  FileText,
  Image as ImageIcon,
  CheckCircle2,
  Trash2,
  ExternalLink,
  Smartphone,
  Eye,
  Send,
  HelpCircle,
  Heart,
  MessageCircle,
  Bookmark,
  Globe,
  ThumbsUp,
  MessageSquare,
  Share2,
  MoreHorizontal,
  Film,
  Video,
  Play,
  Repeat2,
} from 'lucide-react';
import { useHeaderStore } from '@/store/useHeaderStore';
import SimpleLoader from '@/components/ui/SimpleLoader';
import { DropdownSelect } from '@/components/ui/dropdown-select';
import { useRouter, Link } from '@/i18n/routing';
import { useTranslations } from 'next-intl';

interface Channel {
  id: number;
  name: string;
  channel_type: string;
  platform: 'instagram' | 'facebook' | 'tiktok' | 'linkedin';
  status: string;
  handle?: string;
}

export default function SocialPostComposerPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get('edit');

  const { setCustomHeader } = useHeaderStore();
  const t = useTranslations('SocialPosts');
  const tCommon = useTranslations('Common');

  const [initialLoading, setInitialLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [availableChannels, setAvailableChannels] = useState<Channel[]>([]);

  // Form Fields
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedChannelIds, setSelectedChannelIds] = useState<number[]>([]);
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [mediaInputUrl, setMediaInputUrl] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [postType, setPostType] = useState<'feed_post' | 'reel'>('feed_post');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Timing
  const [timingType, setTimingType] = useState<'immediate' | 'scheduled' | 'draft'>('immediate');
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('12:00');

  const getFormattedScheduleString = () => {
    if (!scheduleDate) return null;
    try {
      const dt = new Date(`${scheduleDate}T${scheduleTime || '00:00'}:00`);
      if (isNaN(dt.getTime())) return null;
      return dt.toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
    } catch {
      return null;
    }
  };

  // AI Post Metadata & Inline Title/Content Generator State (only updates title & content)
  const [aiPrompt, setAiPrompt] = useState<string | null>(null);
  const [aiModel, setAiModel] = useState<string | null>(null);
  const [showAiGenerator, setShowAiGenerator] = useState(false);
  const [aiTopicInput, setAiTopicInput] = useState('');
  const [generatingAi, setGeneratingAi] = useState(false);

  // Preview State
  const [activePreviewTab, setActivePreviewTab] = useState<'instagram' | 'facebook' | 'tiktok' | 'linkedin'>('instagram');

  // Helper to normalize media URLs (proxying /storage/ through Next.js rewrite)
  const resolveMediaUrl = (url: string | null | undefined) => {
    if (!url) return '';
    if (url.includes('/storage/')) {
      return url.substring(url.indexOf('/storage/'));
    }
    return url;
  };

  // Helper to determine whether media is a video / reel
  const isVideoMedia = (url: string | null | undefined, type?: string) => {
    if (type === 'reel') return true;
    if (!url) return false;
    return /\.(mp4|mov|m4v|webm|quicktime)(\?.*)?$/i.test(url);
  };

  // Fetch Channels & Post (if editing)
  useEffect(() => {
    const initData = async () => {
      setInitialLoading(true);
      try {
        const channelsRes = await fetchWithCsrf('/social-posts/channels');
        if (channelsRes.ok) {
          const chData = await channelsRes.json();
          const channelsList: Channel[] = chData.channels || [];
          setAvailableChannels(channelsList);

          // If not editing, default select all available channels
          if (!editId && channelsList.length > 0) {
            setSelectedChannelIds(channelsList.map((c) => c.id));
          }
        }

        // If editing, load post details
        if (editId) {
          const postRes = await fetchWithCsrf(`/social-posts/${editId}`);
          if (postRes.ok) {
            const postData = await postRes.json();
            const post = postData.post;
            if (post) {
              if (post.status === 'published' || post.status === 'partially_published') {
                toast.error(t('cannotEditPublished') || 'Published posts cannot be modified.');
                router.push('/social-posts');
                return;
              }
              setTitle(post.title || '');
              setContent(post.content || '');
              setMediaUrls(post.media_urls || []);
              setTimingType(post.timing_type || 'draft');
              setPostType(post.post_type === 'reel' ? 'reel' : 'feed_post');
              setSelectedChannelIds((post.channels || []).map((c: any) => c.id));

              if (post.scheduled_at) {
                const dt = new Date(post.scheduled_at);
                const year = dt.getFullYear();
                const month = String(dt.getMonth() + 1).padStart(2, '0');
                const day = String(dt.getDate()).padStart(2, '0');
                setScheduleDate(`${year}-${month}-${day}`);
                const hours = String(dt.getHours()).padStart(2, '0');
                const minutes = String(dt.getMinutes()).padStart(2, '0');
                setScheduleTime(`${hours}:${minutes}`);
              }
            }
          }
        } else {
          // Default schedule date to tomorrow at 10:00 AM
          const tomorrow = new Date();
          tomorrow.setDate(tomorrow.getDate() + 1);
          setScheduleDate(tomorrow.toISOString().split('T')[0]);
          setScheduleTime('10:00');

          // Check if post draft was generated via AI on Social Posts page
          if (typeof window !== 'undefined') {
            try {
              const rawDraft = sessionStorage.getItem('ai_draft_post');
              if (rawDraft) {
                const parsed = JSON.parse(rawDraft);
                sessionStorage.removeItem('ai_draft_post');

                const sanitizeText = (text: string) => {
                  if (!text) return '';
                  return text
                    .replace(/<think>[\s\S]*?<\/think>/gi, '')
                    .replace(/<think>[\s\S]*/gi, '')
                    .replace(/<\/?think>/gi, '')
                    .replace(/^Thinking Process:.*$/gim, '')
                    .trim();
                };

                // Defensive unwrap if content was stored as raw JSON object string
                if (parsed.content && typeof parsed.content === 'string' && parsed.content.trim().startsWith('{')) {
                  const contentTrimmed = parsed.content.trim();
                  try {
                    const inner = JSON.parse(contentTrimmed);
                    if (inner.title && (!parsed.title || parsed.title === '{' || parsed.title.startsWith('{'))) {
                      parsed.title = inner.title;
                    }
                    if (inner.caption) {
                      const tags = Array.isArray(inner.hashtags) && inner.hashtags.length > 0 ? `\n\n${inner.hashtags.join(' ')}` : '';
                      parsed.content = `${inner.caption}${tags}`;
                    }
                  } catch {
                    const tm = contentTrimmed.match(/"title"\s*:\s*"([^"]+)"/i);
                    if (tm && (!parsed.title || parsed.title === '{' || parsed.title.startsWith('{'))) {
                      parsed.title = tm[1];
                    }
                    const cm = contentTrimmed.match(/"caption"\s*:\s*"([\s\S]*?)"\s*,\s*"(?:hashtags|suggested_media_idea)/i);
                    if (cm) {
                      const tagsMatch = contentTrimmed.match(/"hashtags"\s*:\s*\[([\s\S]*?)\]/i);
                      const tags = tagsMatch ? (tagsMatch[1].match(/#[a-zA-Z0-9_]+/g) || []).join(' ') : '';
                      parsed.content = `${cm[1].replace(/\\n/g, '\n').replace(/\\r/g, '')}${tags ? `\n\n${tags}` : ''}`;
                    }
                  }
                }

                if (parsed.title) {
                  const cleanT = sanitizeText(parsed.title);
                  setTitle(cleanT && !cleanT.startsWith('{') && !['{', '}', 'null'].includes(cleanT) && !cleanT.toLowerCase().includes('think') ? cleanT : 'New Social Post');
                }
                if (parsed.content) {
                  const cleanC = sanitizeText(parsed.content);
                  setContent(cleanC.startsWith('{') ? 'Ready to share something exciting! Check the details below.' : cleanC);
                }
                if (parsed.ai_prompt) setAiPrompt(parsed.ai_prompt);
                if (parsed.ai_model) setAiModel(parsed.ai_model);
                toast.success(t('toastAiApplied') || 'AI draft applied to post!');
              }
            } catch {}
          }
        }
      } catch (err) {
        console.error('Failed to initialize composer data', err);
      } finally {
        setInitialLoading(false);
      }
    };

    initData();
  }, [editId]);

  // Generate ONLY Title & Content with AI
  const handleGenerateAiTitleContent = async () => {
    const promptValue = aiTopicInput.trim() || title.trim();
    if (!promptValue) {
      toast.error('Please enter a topic or prompt to generate title and content.');
      return;
    }

    setGeneratingAi(true);
    try {
      const selectedPlatforms = availableChannels
        .filter((ch) => selectedChannelIds.includes(ch.id))
        .map((ch) => ch.platform || ch.channel_type);

      const res = await fetchWithCsrf('/social-posts/generate-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptValue,
          platforms: selectedPlatforms,
          post_type: postType,
          fields: ['title', 'content'],
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.message || 'Failed to generate AI title and content.');
        return;
      }

      if (typeof data.title === 'string' && data.title.trim()) {
        setTitle(data.title.trim());
      }
      if (typeof data.content === 'string' && data.content.trim()) {
        setContent(data.content.trim());
      }

      setAiPrompt(promptValue);
      if (data.model) setAiModel(data.model);

      setShowAiGenerator(false);
      setAiTopicInput('');
      toast.success('AI title and content generated!');
    } catch {
      toast.error('Network error generating AI title and content.');
    } finally {
      setGeneratingAi(false);
    }
  };

  // Set Global Header
  useEffect(() => {
    setCustomHeader(
      <header className="h-16 border-b border-[#E8E8E6] px-8 flex items-center justify-between bg-white select-none shrink-0 w-full">
        <div className="flex items-center gap-3">
          <Link
            href="/social-posts"
            className="p-1 text-[#6B6B6B] hover:text-black transition-colors shrink-0 flex items-center justify-center cursor-pointer"
            title="Back to posts list"
          >
            <ArrowLeft className="h-4.5 w-4.5 stroke-[2.5]" />
          </Link>
          <h2 className="text-sm font-bold tracking-tight text-[#6B6B6B] uppercase truncate">
            {editId ? t('editPost') : t('composeNewPost')}
          </h2>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/social-posts"
            className="border border-[#E8E8E6] bg-white text-zinc-700 hover:text-black h-8 px-3.5 text-xs font-semibold rounded-[6px] transition-all cursor-pointer flex items-center justify-center shadow-3xs hover:bg-zinc-50"
          >
            {tCommon('cancel') || 'Cancel'}
          </Link>

          {/* Save Draft Action */}
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSubmit('draft')}
            className="border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700 hover:text-black h-8 px-3.5 text-xs font-semibold rounded-[6px] shadow-3xs transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
          >
            <Save className="h-3.5 w-3.5 text-zinc-500" />
            <span>{t('saveDraft')}</span>
          </button>

          {/* Primary Publish/Schedule Action */}
          <button
            type="button"
            disabled={saving || selectedChannelIds.length === 0 || !title.trim() || !content.trim()}
            onClick={() => handleSubmit(timingType)}
            className="bg-[#0A0A0A] hover:bg-zinc-900 text-white disabled:opacity-50 disabled:cursor-not-allowed h-8 px-4 text-xs font-semibold rounded-[6px] shadow-3xs transition-all cursor-pointer flex items-center gap-1.5 active:scale-99"
          >
            {saving ? (
              <>
                <RefreshCw className="h-3.5 w-3.5 animate-spin text-white" />
                <span>{t('saving')}</span>
              </>
            ) : timingType === 'scheduled' ? (
              <>
                <Clock className="h-3.5 w-3.5 text-amber-400" />
                <span>{t('schedulePost')}</span>
              </>
            ) : (
              <>
                <Send className="h-3.5 w-3.5" />
                <span>{t('postImmediately')}</span>
              </>
            )}
          </button>
        </div>
      </header>
    );

    return () => setCustomHeader(null);
  }, [setCustomHeader, saving, selectedChannelIds, title, content, timingType, editId, t, tCommon]);

  // Channel Selection Toggle
  const toggleChannel = (channelId: number) => {
    setSelectedChannelIds((prev) =>
      prev.includes(channelId) ? prev.filter((id) => id !== channelId) : [...prev, channelId]
    );
  };

  // Media File Upload Handler
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isVideo = file.type.startsWith('video/') || /\.(mp4|mov|m4v|webm|quicktime)$/i.test(file.name);

    // Validate size (<100MB for video, <10MB for image)
    const maxSize = isVideo ? 100 * 1024 * 1024 : 10 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error(isVideo ? 'Video size must be under 100MB' : 'Image size must be under 10MB');
      return;
    }

    setIsUploadingMedia(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetchWithCsrf('/social-posts/upload-media', {
        method: 'POST',
        body: formData,
      });
      if (res.ok) {
        const data = await res.json();
        const finalUrl = data.relative_url || data.url;
        if (finalUrl) {
          setMediaUrls([finalUrl]);
          if (isVideo || data.media_type === 'video') {
            setPostType('reel');
            toast.success(t('toastVideoAttached') || 'Video attached & switched to Reel/Video format');
          } else {
            toast.success(t('toastImageAttached') || 'Image attached successfully');
          }
        }
      } else {
        const err = await res.json();
        toast.error(err.message || t('toastMediaUploadFailed') || 'Failed to upload media');
      }
    } catch {
      toast.error(t('toastMediaUploadNetworkError') || 'Network error uploading media');
    } finally {
      setIsUploadingMedia(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Add Remote Media URL
  const handleAddMediaUrl = () => {
    if (!mediaInputUrl.trim()) return;
    try {
      new URL(mediaInputUrl.trim());
      const url = mediaInputUrl.trim();
      setMediaUrls([url]);
      if (isVideoMedia(url)) {
        setPostType('reel');
        toast.success(t('toastVideoUrlAttached') || 'Video URL attached & switched to Reel/Video format');
      } else {
        toast.success(t('toastMediaUrlAttached') || 'Media URL attached');
      }
      setMediaInputUrl('');
      setShowUrlInput(false);
    } catch {
      toast.error(t('toastInvalidMediaUrl') || 'Please enter a valid HTTP/HTTPS media URL');
    }
  };

  // Submit Handler (Draft, Scheduled, Immediate)
  const handleSubmit = async (targetTiming: 'immediate' | 'scheduled' | 'draft') => {
    if (!title.trim()) {
      toast.error(t('toastTitleRequired') || 'Please enter a post title');
      return;
    }
    if (!content.trim()) {
      toast.error(t('toastContentRequired') || 'Please write some post content or caption');
      return;
    }
    if (selectedChannelIds.length === 0) {
      toast.error(t('toastChannelsRequired') || 'Please select at least one social channel');
      return;
    }

    // TikTok Content Posting API requires at least one video attachment
    const hasTikTokSelected = selectedChannelIds.some((id) => {
      const ch = availableChannels.find((c) => c.id === id);
      return ch?.platform === 'tiktok' || ch?.channel_type === 'tiktok';
    });
    if (hasTikTokSelected) {
      const hasVideo = mediaUrls.some((u) => isVideoMedia(u, postType));
      if (!hasVideo) {
        toast.error(t('toastTikTokVideoRequired') || 'TikTok Content Posting API requires a video file (.mp4, .mov, etc.)');
        return;
      }
    }

    let calculatedScheduledAt: string | null = null;
    if (targetTiming === 'scheduled') {
      if (!scheduleDate || !scheduleTime) {
        toast.error(t('toastScheduleDateRequired') || 'Please choose a valid schedule date and time');
        return;
      }
      const localDate = new Date(`${scheduleDate}T${scheduleTime}:00`);
      if (isNaN(localDate.getTime()) || localDate.getTime() <= Date.now()) {
        toast.error(t('toastScheduleDateFuture') || 'Scheduled date and time must be in the future');
        return;
      }
      calculatedScheduledAt = localDate.toISOString();
    }

    setSaving(true);
    try {
      const payload: any = {
        title: title.trim(),
        content: content.trim(),
        channel_ids: selectedChannelIds,
        media_urls: mediaUrls,
        post_type: postType,
        timing_type: targetTiming,
        scheduled_at: calculatedScheduledAt,
        ai_prompt: aiPrompt ? aiPrompt.trim() : null,
        ai_model: aiModel || null,
      };

      const url = editId ? `/social-posts/${editId}` : '/social-posts';
      const method = editId ? 'PUT' : 'POST';

      const res = await fetchWithCsrf(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const data = await res.json();
        toast.success(
          data.message ||
            (targetTiming === 'scheduled'
              ? t('postScheduledSuccess') || 'Post scheduled successfully!'
              : t('postSavedSuccess') || 'Post saved successfully!')
        );
        router.push('/social-posts');
      } else {
        const err = await res.json();
        toast.error(err.message || t('toastSaveFailed') || 'Failed to save post');
      }
    } catch {
      toast.error(t('toastSaveNetworkError') || 'Network error saving social post');
    } finally {
      setSaving(false);
    }
  };

  if (initialLoading) {
    return <SimpleLoader message={t('loadingComposer') || 'Loading social post composer...'} />;
  }

  // Selected Channels Info for preview
  const primarySelectedChannel =
    availableChannels.find((c) => selectedChannelIds.includes(c.id)) || availableChannels[0];

  return (
    <div className="w-full bg-white font-sans text-zinc-950 select-none flex-1 overflow-y-auto animate-fade-in text-left">
      {/* Warning if no channels connected */}
      {availableChannels.length === 0 && (
        <div className="border-b border-amber-200/80 bg-amber-50/70 px-6 sm:px-8 py-4 flex items-start justify-between gap-4 select-none">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-amber-900">{t('noChannelsConnected')}</h4>
              <p className="text-[11.5px] text-amber-800 leading-relaxed font-medium">
                {t('connectChannelsPrompt')}
              </p>
            </div>
          </div>
          <Link
            href="/channels"
            className="h-8 px-4 bg-black hover:bg-neutral-800 text-white font-bold text-xs rounded-md shadow-sm flex items-center gap-1.5 shrink-0 transition-all cursor-pointer"
          >
            <span>{t('goToChannels')}</span>
            <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 w-full min-h-[calc(100vh-4rem)] items-stretch">
        {/* LEFT COLUMN: COMPOSER CONTROLS (7 Cols) - END-TO-END DIVIDER LAYOUT */}
        <div className="lg:col-span-7 divide-y divide-[#E8E8E6] lg:border-r border-[#E8E8E6]">
          {/* 1. CHANNEL SELECTION (Instagram, Facebook & TikTok) */}
          <div className="px-6 sm:px-8 py-7 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-zinc-955 uppercase tracking-wider">
                  {t('targetChannels')}
                </h3>
                <p className="text-[11px] text-zinc-400 font-medium mt-0.5">
                  {t('selectChannelsDesc')}
                </p>
              </div>
              <span className="text-[10.5px] font-bold text-zinc-600 bg-[#F5F5F5] px-2.5 py-1 rounded-[4px] border border-[#E8E8E6]">
                {selectedChannelIds.length} {tCommon('selected') || 'Selected'}
              </span>
            </div>

            {availableChannels.length === 0 ? (
              <div className="p-4 border border-dashed border-[#E8E8E6] rounded-lg text-center text-xs text-zinc-400 font-medium">
                {t('noChannelsConnected')}{' '}
                <Link href="/channels" className="text-black font-bold underline">
                  {t('goToChannels')}
                </Link>
                .
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {availableChannels.map((ch) => {
                  const isSelected = selectedChannelIds.includes(ch.id);
                  return (
                    <button
                      type="button"
                      key={ch.id}
                      onClick={() => toggleChannel(ch.id)}
                      className={`p-3 rounded-lg border text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-50/40 border-[#4AE54A] shadow-3xs'
                          : 'bg-white border-[#E8E8E6] hover:border-zinc-300'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {ch.channel_type === 'instagram' || ch.platform === 'instagram' ? (
                          <div className="h-8 w-8 rounded-lg bg-white border border-[#E8E8E6] p-1 flex items-center justify-center shrink-0 shadow-3xs">
                            <img src="/channels/instagram.svg" alt="Instagram" className="h-full w-full object-contain" />
                          </div>
                        ) : ch.channel_type === 'tiktok' || ch.platform === 'tiktok' ? (
                          <div className="h-8 w-8 rounded-lg bg-white border border-[#E8E8E6] p-1 flex items-center justify-center shrink-0 shadow-3xs">
                            <img src="/channels/tiktok.webp" alt="TikTok" className="h-full w-full object-contain" />
                          </div>
                        ) : ch.channel_type === 'linkedin' || ch.platform === 'linkedin' ? (
                          <div className="h-8 w-8 rounded-lg bg-white border border-[#E8E8E6] p-1.5 flex items-center justify-center shrink-0 shadow-3xs">
                            <img src="/channels/linkedin.png" alt="LinkedIn" className="h-full w-full object-contain" />
                          </div>
                        ) : (
                          <div className="h-8 w-8 rounded-lg bg-white border border-[#E8E8E6] flex items-center justify-center shrink-0 shadow-3xs overflow-hidden">
                            <img src="/channels/facebook.webp" alt="Facebook" className="h-full w-full object-cover scale-135" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-zinc-950 block truncate">{ch.name}</span>
                          <span className="text-[10px] text-zinc-400 font-medium truncate block">
                            {ch.handle
                              ? `@${ch.handle}`
                              : ch.channel_type === 'instagram'
                              ? 'Instagram Business'
                              : ch.channel_type === 'tiktok'
                              ? 'TikTok Account'
                              : ch.channel_type === 'linkedin'
                              ? 'LinkedIn Page/Profile'
                              : 'Facebook Page'}
                          </span>
                        </div>
                      </div>

                      <div
                        className={`h-4.5 w-4.5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                          isSelected
                            ? 'bg-[#0A0A0A] border-[#0A0A0A] text-white'
                            : 'border-zinc-300 bg-white'
                        }`}
                      >
                        {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 2. POST DETAILS (Title & Content + AI Title/Content Generator) */}
          <div className="px-6 sm:px-8 py-7 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold text-zinc-955 uppercase tracking-wider">
                  {t('postDetails')}
                </h3>
                <p className="text-[11px] text-zinc-400 font-medium mt-0.5">
                  Define reference title and public post caption
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowAiGenerator((prev) => !prev);
                    if (!aiTopicInput && title.trim()) {
                      setAiTopicInput(title.trim());
                    }
                  }}
                  className="h-7 px-2.5 rounded-[5px] border border-[#E8E8E6] bg-white hover:bg-[#F5F5F5] text-[10.5px] font-semibold text-zinc-700 hover:text-black transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Sparkles className="h-3 w-3" />
                  <span>AI Title & Content</span>
                </button>
                <span className="text-[10px] text-zinc-400 font-medium">
                  {content.length} characters (IG max: 2,200)
                </span>
              </div>
            </div>

            {showAiGenerator && (
              <div className="p-3 bg-[#F5F5F5] border border-[#E8E8E6] rounded-md space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                    Generate Post Title & Content with AI
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAiGenerator(false)}
                    className="p-0.5 text-zinc-400 hover:text-black cursor-pointer"
                    title="Close"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={aiTopicInput}
                    onChange={(e) => setAiTopicInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleGenerateAiTitleContent();
                      }
                    }}
                    placeholder="Enter topic or prompt for title & content..."
                    className="flex-1 h-8 px-2.5 bg-white border border-[#E8E8E6] rounded-md text-xs font-medium focus:outline-none focus:border-black text-black"
                  />
                  <button
                    type="button"
                    disabled={generatingAi}
                    onClick={handleGenerateAiTitleContent}
                    className="h-8 px-3 bg-[#0A0A0A] hover:bg-zinc-900 text-white disabled:opacity-50 text-xs font-semibold rounded-[6px] flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    {generatingAi ? (
                      <>
                        <RefreshCw className="h-3 w-3 animate-spin" />
                        <span>Generating...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-3 w-3" />
                        <span>Generate</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Title */}
            <div className="space-y-1.5">
              <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block">
                {t('postTitle')}
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t('postTitlePlaceholder')}
                className="w-full h-9 px-3 bg-[#F5F5F5] border border-[#E8E8E6] rounded-md text-xs font-semibold focus:outline-none focus:border-black text-black transition-colors"
              />
            </div>

            {/* Caption / Content */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block">
                  {t('postCaption')}
                </label>
                {/* Common hashtag quick pills */}
                <div className="flex items-center gap-1">
                  {['#WhatsOmni', '#Announcement', '#Sale'].map((tag) => (
                    <button
                      type="button"
                      key={tag}
                      onClick={() => setContent((prev) => (prev ? `${prev} ${tag}` : tag))}
                      className="text-[10px] font-semibold text-zinc-600 hover:text-black bg-zinc-100 hover:bg-zinc-200 px-2 py-0.5 rounded-[4px] border border-zinc-200/60 transition-colors cursor-pointer"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                rows={6}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={t('captionPlaceholder')}
                className="w-full p-3 bg-[#F5F5F5] border border-[#E8E8E6] rounded-md text-xs font-normal leading-relaxed focus:outline-none focus:border-black text-black resize-y transition-colors"
              />
            </div>
          </div>

          {/* 3. MEDIA ASSETS & FORMAT */}
          <div className="px-6 sm:px-8 py-7 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-zinc-955 uppercase tracking-wider">
                  {t('mediaAttachment')}
                </h3>
                <p className="text-[11px] text-zinc-400 font-medium mt-0.5">
                  {t('mediaDesc')}
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowUrlInput(!showUrlInput)}
                  className="h-7.5 px-3 rounded-[6px] border border-[#E8E8E6] bg-white hover:bg-zinc-50 text-xs font-semibold text-zinc-700 hover:text-black transition-all flex items-center gap-1.5 cursor-pointer shadow-3xs"
                >
                  <Link2 className="h-3.5 w-3.5" />
                  <span>{showUrlInput ? tCommon('cancel') || 'Cancel' : t('orPasteUrl')}</span>
                </button>
              </div>
            </div>

            {/* Post Format Selector */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setPostType('feed_post')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                  postType === 'feed_post'
                    ? 'bg-zinc-50/70 border-zinc-950 shadow-3xs ring-1 ring-zinc-950/10'
                    : 'bg-white border-[#E8E8E6] hover:border-zinc-300 hover:bg-[#FAFAFA]/50'
                }`}
              >
                <div
                  className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                    postType === 'feed_post' ? 'bg-zinc-950 text-white' : 'bg-zinc-100 text-zinc-600'
                  }`}
                >
                  <ImageIcon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-950 block truncate">
                      {t('postTypeFeed') || 'Feed Post'}
                    </span>
                    {postType === 'feed_post' && <Check className="h-3 w-3 text-zinc-950 stroke-[3]" />}
                  </div>
                  <span className="text-[10px] text-zinc-400 font-medium truncate block">
                    {t('postTypeFeedDesc') || 'Standard image or text'}
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPostType('reel')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                  postType === 'reel'
                    ? 'bg-zinc-50/70 border-zinc-950 shadow-3xs ring-1 ring-zinc-950/10'
                    : 'bg-white border-[#E8E8E6] hover:border-zinc-300 hover:bg-[#FAFAFA]/50'
                }`}
              >
                <div
                  className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                    postType === 'reel' ? 'bg-zinc-950 text-white' : 'bg-zinc-100 text-zinc-600'
                  }`}
                >
                  <Film className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-950 block truncate">
                      {t('postTypeReel') || 'Reel / Video'}
                    </span>
                    {postType === 'reel' && <Check className="h-3 w-3 text-zinc-950 stroke-[3]" />}
                  </div>
                  <span className="text-[10px] text-zinc-400 font-medium truncate block">
                    {t('postTypeReelDesc') || 'Instagram Reel, TikTok & Facebook Video'}
                  </span>
                </div>
              </button>
            </div>

            {/* Paste URL Bar */}
            {showUrlInput && (
              <div className="flex items-center gap-2 p-2 bg-[#FAFAFA] border border-[#E8E8E6] rounded-lg">
                <input
                  type="url"
                  value={mediaInputUrl}
                  onChange={(e) => setMediaInputUrl(e.target.value)}
                  placeholder={t('enterImageUrl')}
                  className="flex-1 h-8 px-2.5 bg-white border border-[#E8E8E6] rounded-md text-xs font-medium focus:outline-none focus:border-black text-black"
                />
                <button
                  type="button"
                  onClick={handleAddMediaUrl}
                  className="h-8 px-3 bg-black hover:bg-neutral-800 text-white text-xs font-bold rounded-md transition-colors cursor-pointer"
                >
                  Add
                </button>
              </div>
            )}

            {/* Media Upload Zone */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="image/*,video/*"
              className="hidden"
            />

            {mediaUrls.length === 0 ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-[#E8E8E6] hover:border-zinc-400 bg-[#FAFAFA] hover:bg-zinc-50 rounded-xl p-6 text-center cursor-pointer transition-all space-y-2 group"
              >
                <div className="h-10 w-10 rounded-full bg-white border border-[#E8E8E6] flex items-center justify-center mx-auto text-zinc-500 group-hover:text-black transition-colors shadow-3xs">
                  {isUploadingMedia ? <RefreshCw className="h-5 w-5 animate-spin" /> : <Upload className="h-5 w-5" />}
                </div>
                <div>
                  <p className="text-xs font-bold text-zinc-800">
                    {isUploadingMedia ? 'Uploading media file...' : 'Click to upload image or video'}
                  </p>
                  <p className="text-[10.5px] text-zinc-400 font-medium mt-0.5">
                    MP4, MOV, WebM (up to 100MB) or JPG, PNG, WebP (up to 10MB)
                  </p>
                </div>
              </div>
            ) : (
              <div className="relative rounded-xl border border-[#E8E8E6] overflow-hidden bg-zinc-950 aspect-video flex items-center justify-center">
                {isVideoMedia(mediaUrls[0], postType) ? (
                  <video src={resolveMediaUrl(mediaUrls[0])} controls className="max-h-full max-w-full object-contain" />
                ) : (
                  <img src={resolveMediaUrl(mediaUrls[0])} alt="Attached Media" className="max-h-full max-w-full object-contain" />
                )}
                <button
                  type="button"
                  onClick={() => setMediaUrls([])}
                  className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-black/70 hover:bg-black text-white backdrop-blur-xs transition-colors cursor-pointer"
                  title="Remove media"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          {/* 4. PUBLISHING OPTIONS */}
          <div className="px-6 sm:px-8 py-7 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-zinc-955 uppercase tracking-wider">
                Publishing Options
              </h3>
              {getFormattedScheduleString() && timingType === 'scheduled' && (
                <span className="text-[10.5px] font-semibold text-zinc-500">
                  {getFormattedScheduleString()}
                </span>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {[
                { id: 'immediate', title: 'Post Now', icon: Send },
                { id: 'scheduled', title: 'Schedule', icon: Clock },
                { id: 'draft', title: 'Save Draft', icon: Save },
              ].map((item) => {
                const Icon = item.icon;
                const isSel = timingType === item.id;
                return (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => setTimingType(item.id as 'immediate' | 'scheduled' | 'draft')}
                    className={`p-3 rounded-lg border text-center transition-all cursor-pointer flex flex-col items-center gap-1.5 ${
                      isSel
                        ? 'bg-zinc-950 border-zinc-950 text-white shadow-3xs'
                        : 'bg-white border-[#E8E8E6] text-zinc-700 hover:border-zinc-300'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="text-xs font-bold">{item.title}</span>
                  </button>
                );
              })}
            </div>

            {timingType === 'scheduled' && (
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="space-y-1">
                  <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block">Date</label>
                  <input
                    type="date"
                    value={scheduleDate}
                    onChange={(e) => setScheduleDate(e.target.value)}
                    className="w-full h-9 px-3 bg-[#F5F5F5] border border-[#E8E8E6] rounded-md text-xs font-semibold focus:outline-none focus:border-black"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block">Time</label>
                  <input
                    type="time"
                    value={scheduleTime}
                    onChange={(e) => setScheduleTime(e.target.value)}
                    className="w-full h-9 px-3 bg-[#F5F5F5] border border-[#E8E8E6] rounded-md text-xs font-semibold focus:outline-none focus:border-black"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: PREVIEW PANEL (5 Cols) */}
        <div className="lg:col-span-5 p-6 sm:p-8 bg-[#FAFAFA] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-zinc-955 uppercase tracking-wider flex items-center gap-2">
              <Eye className="h-4 w-4 text-zinc-600" />
              <span>Live Preview</span>
            </h3>
            <span className="text-[11px] font-medium text-zinc-400">
              {postType === 'reel' ? 'Reel / Video' : 'Feed Post'}
            </span>
          </div>

          <div className="grid grid-cols-4 border-b border-[#E8E8E6] bg-white rounded-t-lg">
            {(['instagram', 'facebook', 'tiktok', 'linkedin'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActivePreviewTab(tab)}
                className={`py-2.5 text-xs font-semibold capitalize transition-all cursor-pointer border-b-2 ${
                  activePreviewTab === tab
                    ? 'border-black text-black'
                    : 'border-transparent text-zinc-500 hover:text-black'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="bg-white border border-[#E8E8E6] rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-full bg-[#F5F5F5] border border-[#E8E8E6] flex items-center justify-center font-bold text-xs text-zinc-700 shrink-0">
                {primarySelectedChannel ? primarySelectedChannel.name.charAt(0).toLowerCase() : 'd'}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-zinc-950 truncate">
                  {primarySelectedChannel ? primarySelectedChannel.name : 'devSphere'}
                </p>
                <p className="text-[10.5px] text-zinc-400 font-medium capitalize">
                  {activePreviewTab} • Public
                </p>
              </div>
            </div>

            {title && <h4 className="text-xs font-bold text-zinc-950">{title}</h4>}
            <p className="text-xs text-zinc-600 leading-relaxed whitespace-pre-line">
              {content || 'Your caption preview will appear here as you type...'}
            </p>

            {mediaUrls.length > 0 && (
              <div className="rounded-lg overflow-hidden border border-[#E8E8E6] bg-black aspect-square flex items-center justify-center">
                {isVideoMedia(mediaUrls[0], postType) ? (
                  <video src={resolveMediaUrl(mediaUrls[0])} controls className="max-h-full max-w-full object-contain" />
                ) : (
                  <img src={resolveMediaUrl(mediaUrls[0])} alt="Preview" className="max-h-full max-w-full object-contain" />
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}