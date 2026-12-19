import React, { useEffect, useState } from 'react';
import { Activity, Bike, Dumbbell, Footprints, PersonStanding, Play } from 'lucide-react';
import Modal from '../../shared/Modal';

export const GOAL_OPTIONS = [
  { value: 'weight_loss', label: 'Weight loss (4 sessions per plan)', short: 'Weight loss' },
  { value: 'muscle_gain', label: 'Muscle gain (4 sessions per plan)', short: 'Muscle gain' },
  { value: 'maintenance', label: 'Maintenance (3 sessions per plan)', short: 'Maintenance' },
];

export function formatGoalLabel(goal) {
  return GOAL_OPTIONS.find((opt) => opt.value === goal)?.short || goal.replace('_', ' ');
}

export function parseExerciseInstructions(raw) {
  if (!raw) {
    return { target: null, intensity: null, shortIntensity: null, body: '' };
  }
  const text = String(raw).trim();
  const match = text.match(/^\[([^\]]+)\]\s*\n?([\s\S]*)$/);
  if (!match) {
    return { target: null, intensity: null, shortIntensity: null, body: text };
  }

  let target = null;
  let intensity = null;
  for (const part of match[1].split('|')) {
    const clean = part.trim();
    const targetMatch = clean.match(/^Target:\s*(.+)$/i);
    if (targetMatch) {
      target = targetMatch[1].trim();
      continue;
    }
    const intensityMatch = clean.match(/^Intensity:\s*(.+)$/i);
    if (intensityMatch) {
      intensity = intensityMatch[1].trim();
    }
  }

  const shortIntensity = intensity ? intensity.split('(')[0].trim() : null;
  return {
    target,
    intensity,
    shortIntensity,
    body: match[2].trim(),
  };
}

function toYouTubeEmbedUrl(url) {
  if (!url) return null;
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtu.be')) {
      const id = u.pathname.split('/').filter(Boolean)[0];
      return id ? `https://www.youtube.com/embed/${id}?autoplay=1&rel=0` : null;
    }
    if (u.hostname.includes('youtube.com')) {
      if (u.pathname.startsWith('/embed/')) return url;
      if (u.pathname.startsWith('/shorts/')) {
        const id = u.pathname.split('/').filter(Boolean)[1];
        return id ? `https://www.youtube.com/embed/${id}?autoplay=1&rel=0` : null;
      }
      const id = u.searchParams.get('v');
      return id ? `https://www.youtube.com/embed/${id}?autoplay=1&rel=0` : null;
    }
  } catch {
    return null;
  }
  return null;
}

function isYouTubeUrl(url) {
  if (!url) return false;
  try {
    const host = new URL(url).hostname;
    return host.includes('youtube.com') || host.includes('youtu.be');
  } catch {
    return false;
  }
}

export function formatPrescription(item) {
  const volume =
    item.reps != null
      ? `${item.sets} sets × ${item.reps} reps`
      : `${item.sets} sets × ${item.duration_seconds}s`;
  return { volume, rest: `Rest ${item.rest_seconds}s` };
}

export function ExerciseIcon({ title }) {
  const Icon = /bike|cycl/i.test(title) ? Bike
    : /jump|bound|step|\brun|walk/i.test(title) ? Footprints
    : /stretch|squat|sit.up|plank|crunch/i.test(title) ? PersonStanding
    : /barbell|dumbbell|curl|press/i.test(title) ? Dumbbell : Activity;
  return <Icon aria-hidden="true" />;
}

export function ExerciseThumb({ src, alt, className, onClick, hasVideo }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const content =
    src && !failed ? (
      <img
        className="exercise-thumb-img"
        src={src}
        alt={alt}
        loading="lazy" referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
      />
    ) : (
      <div className="exercise-thumb-placeholder" aria-hidden="true">
        <ExerciseIcon title={alt} />
      </div>
    );

  if (!onClick) {
    return <div className={`exercise-thumb-wrap ${className || ''}`}>{content}</div>;
  }

  return (
    <button
      type="button"
      className={`exercise-thumb-btn ${className || ''}`}
      onClick={onClick}
      aria-label={`View ${alt} details`}
      title={`View ${alt}`}
    >
      {content}
      {hasVideo && <span className="thumb-play-badge" aria-hidden="true"><Play size={14} /></span>}
    </button>
  );
}

export function ExerciseModal({ item, initialTab, onClose }) {
  const hasVideo = Boolean(item?.video_url);
  const hasImage = Boolean(item?.image_url);
  const [mediaTab, setMediaTab] = useState(
    initialTab === 'video' && hasVideo ? 'video' : hasImage ? 'photo' : hasVideo ? 'video' : 'none'
  );
  const [photoFailed, setPhotoFailed] = useState(false);

  const parsed = parseExerciseInstructions(item.instructions);
  const embedUrl = toYouTubeEmbedUrl(item.video_url);
  const externalLabel = isYouTubeUrl(item.video_url) ? 'Open on YouTube ↗' : 'Open video in new tab ↗';

  return (
    <Modal className="exercise-modal" title={item.title} onClose={onClose}>
      {item.subtitle && <p className="metric-sub">{item.subtitle}</p>}
      <div className="chip-row modal-chips">
        {item.prescription && (
          <>
            <span className="meta-chip accent">{item.prescription.volume}</span>
            <span className="meta-chip">{item.prescription.rest}</span>
          </>
        )}
        {parsed.target && <span className="meta-chip">Target: {parsed.target}</span>}
        {parsed.intensity && <span className="meta-chip">Intensity: {parsed.intensity}</span>}
        {item.category && <span className="meta-chip">{item.category}</span>}
        {item.difficulty && <span className={`meta-chip difficulty-${item.difficulty}`}>{item.difficulty}</span>}
        {item.equipment && <span className="meta-chip">Equipment: {item.equipment}</span>}
        {(item.goal_tags || []).map((tag) => (
          <span key={tag} className="meta-chip subtle">{formatGoalLabel(tag)}</span>
        ))}
      </div>

      {hasImage && hasVideo && (
        <div className="tabs modal-media-tabs">
          <button
            type="button"
            className={mediaTab === 'video' ? 'tab active' : 'tab'}
            onClick={() => setMediaTab('video')}
          >
            <Play size={14} /> Video demo
          </button>
          <button
            type="button"
            className={mediaTab === 'photo' ? 'tab active' : 'tab'}
            onClick={() => setMediaTab('photo')}
          >
            Photo preview
          </button>
        </div>
      )}

      {mediaTab === 'video' && hasVideo && (
        <div className="modal-media-stage">
          {embedUrl ? (
            <div className="video-frame-wrap">
              <iframe
                src={embedUrl}
                title={item.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <video className="video-player" src={item.video_url} controls autoPlay />
          )}
          <div className="video-fallback-bar">
            <span className="metric-sub">
              Video unavailable in player? Some providers restrict embedding.
            </span>
            <a
              href={item.video_url}
              target="_blank"
              rel="noopener noreferrer"
              className="external-video-link"
            >
              {externalLabel}
            </a>
          </div>
        </div>
      )}

      {mediaTab === 'photo' && hasImage && (
        <div className="modal-photo-stage">
          {!photoFailed ? (
            <img
              src={item.image_url}
              alt={item.title}
              className="modal-photo"
              onError={() => setPhotoFailed(true)}
            />
          ) : (
            <p className="empty">Preview image could not be loaded.</p>
          )}
        </div>
      )}

      {parsed.body && (
        <div className="modal-instructions">
          <h4>How to perform</h4>
          <p>{parsed.body}</p>
        </div>
      )}
    </Modal>
  );
}
