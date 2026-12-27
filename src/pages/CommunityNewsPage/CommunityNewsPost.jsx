import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { VideoIcon } from "../../assets/svg";
import Modal from "../../components/UI/Modal/Modal";
import LightboxVideo from "../../components/Videos/LightboxVideo/LightboxVideo";
import { createMarkup } from "../../utils/createMarkup";

const parish = { en: "Holy Trinity Parish", bg: "Храм „Света Троица“" };

function PostMedia({ media, title, language }) {
  const [active, setActive] = useState(null);
  const close = () => setActive(null);
  const bg = language === "bg";
  const imageCount = media.filter((item) => item.type === "image").length;
  let imageNumber = 0;

  return (
    <div className={`news-post__media news-post__media--remainder-${media.length % 3}`}>
      {media.map((item, index) => {
        const comment = item[`comment_${language}`]?.trim();
        const isImage = item.type === "image";
        if (isImage) imageNumber += 1;
        const position = bg
          ? `снимка ${imageNumber} от ${imageCount}`
          : `image ${imageNumber} of ${imageCount}`;
        const mediaTitle = isImage
          ? (imageCount > 1 ? `${title} — ${position}` : title)
          : comment || `${title} — ${bg ? "видео" : "video"} ${index + 1}`;
        const action = isImage ? (bg ? "Увеличи" : "Enlarge") : (bg ? "Пусни" : "Play");

        return (
          <figure key={index}>
            <button
              className="news-post__preview"
              type="button"
              aria-label={`${action} ${mediaTitle}`}
              aria-haspopup="dialog"
              onClick={() => setActive({ ...item, title: mediaTitle })}
            >
              <img
                src={isImage ? item.url : `https://img.youtube.com/vi/${item.youtube_video_id}/hqdefault.jpg`}
                alt={isImage ? mediaTitle : ""}
                loading="lazy"
              />
              {!isImage && <VideoIcon aria-hidden="true" />}
            </button>
            <figcaption aria-hidden={!comment}>{comment}</figcaption>
          </figure>
        );
      })}
      {active?.type === "image" && (
        <Modal media visible setVisible={close} label={active.title}>
          <img className="news-post__full-image" src={active.url} alt={active.title} />
        </Modal>
      )}
      {active?.type === "video" && (
        <LightboxVideo
          videoUrl={`https://www.youtube.com/embed/${active.youtube_video_id}`}
          title={active.title}
          visible
          setVisible={close}
        />
      )}
    </div>
  );
}

function PostShareBar({ path, title, language }) {
  const [result, setResult] = useState("");
  const url = new URL(path, window.location.origin).href;
  const bg = language === "bg";
  const facebook = bg ? "Сподели във Facebook" : "Share on Facebook";
  const email = bg ? "Сподели по имейл" : "Share by email";
  const copy = bg ? "Копирай връзката" : "Copy link";
  const copied = bg ? "Копирано!" : "Link copied!";

  useEffect(() => {
    if (result !== "copied") return;
    const timeout = setTimeout(() => setResult(""), 2500);
    return () => clearTimeout(timeout);
  }, [result]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setResult("copied");
    } catch {
      setResult("manual");
    }
  };

  return (
    <footer className="news-post__share" aria-label={bg ? "Споделяне" : "Share post"}>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={facebook}
        title={facebook}
      >
        <span className="news-post__facebook" aria-hidden="true" />
      </a>
      <a
        href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`}
        aria-label={email}
        title={email}
      >
        <span className="news-post__email" aria-hidden="true" />
      </a>
      <button type="button" onClick={copyLink} aria-label={copy} title={copy}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
          strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {result === "copied" ? (
            <path d="M4 12l5 5L20 6" />
          ) : (
            <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l2-2" />
          )}
        </svg>
      </button>
      <span className="news-post__share-status" role="status">
        {result === "copied" && copied}
      </span>
      {result === "manual" && (
        <input
          aria-label={copy}
          value={url}
          readOnly
          autoFocus
          onFocus={(event) => event.target.select()}
          onBlur={() => setResult("")}
        />
      )}
    </footer>
  );
}

function CommunityNewsPost({ post, language, selected = false }) {
  const title = post[`title_${language}`];
  const path = `/community-news/${post.slug}${language === "bg" ? "?lang=bg" : ""}`;
  const body = createMarkup(post[`body_${language}`] || "");
  const hasText = Boolean(body.__html.replace(/<[^>]*>|&nbsp;/g, "").trim());
  const hasMedia = post.media.length > 0;
  const date = new Date(post.publish_date).toLocaleDateString(
    language === "bg" ? "bg-BG" : "en-CA",
    { dateStyle: "long", timeZone: "America/Toronto" }
  );

  return (
    <article className="news-post">
      <h2>{selected ? title : <Link to={path}>{title}</Link>}</h2>
      <div className="news-post__meta">
        <time dateTime={post.publish_date}>{date}</time>
        <span>{post.author || parish[language]}</span>
      </div>
      {(hasText || hasMedia) && (
        <div className={`news-post__content${hasText && hasMedia ? " news-post__content--split" : ""}`}>
          {hasText && <div className="news-post__body" dangerouslySetInnerHTML={body} />}
          {hasMedia && <PostMedia media={post.media} title={title} language={language} />}
        </div>
      )}
      <PostShareBar key={path} path={path} title={title} language={language} />
    </article>
  );
}

export default CommunityNewsPost;
