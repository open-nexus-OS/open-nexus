import type * as React from 'react';
import styles from './styles.module.css';

type VideoEmbedProps = {
  /** YouTube video id — the `v=` part of the watch URL. */
  id: string;
  /** Describes the video for screen readers and as the iframe's accessible name. */
  title: string;
  /** Portrait 9:16 frame for YouTube Shorts; default is landscape 16:9. */
  vertical?: boolean;
};

/**
 * Responsive YouTube embed for blog posts.
 *
 * Uses youtube-nocookie.com so a reader who hasn't accepted analytics doesn't
 * pick up tracking cookies just by scrolling past the player.
 */
export default function VideoEmbed({ id, title, vertical = false }: VideoEmbedProps): React.JSX.Element {
  return (
    <div className={vertical ? `${styles.frame} ${styles.vertical}` : styles.frame}>
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${id}`}
        title={title}
        loading="lazy"
        allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
      />
    </div>
  );
}
