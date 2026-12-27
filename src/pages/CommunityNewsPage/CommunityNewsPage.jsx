import { useEffect } from "react";
import { useInfiniteQuery, useQuery } from "react-query";
import { Link, useParams } from "react-router-dom";
import { PageTitle } from "../../components/UI";
import { fetchCommunityNews, fetchCommunityNewsPost, isPublishedPost } from "../../utils/api";
import { useLanguage } from "../../utils/LanguageContext";
import CommunityNewsPost from "./CommunityNewsPost";
import "./CommunityNewsPage.scss";

const labels = {
  en: {
    title: "Community News",
    all: "All community news",
    unavailable: "This post is unavailable.",
    postError: "We couldn’t load this post.",
    loading: "Loading community news…",
    empty: "There are no community news posts yet.",
    error: "We couldn’t load the news. Please try again.",
    retry: "Try again",
    more: "Load more posts",
  },
  bg: {
    title: "Новини от енорията",
    all: "Всички новини",
    unavailable: "Тази публикация не е достъпна.",
    postError: "Публикацията не се зареди.",
    loading: "Новините се зареждат…",
    empty: "Все още няма публикувани новини.",
    error: "Новините не се заредиха. Моля, опитайте отново.",
    retry: "Опитайте отново",
    more: "Още публикации",
  },
};

function CommunityNewsPage() {
  const { slug } = useParams();
  const language = useLanguage();
  const copy = labels[language];
  const { data, isLoading, isError, isFetching, refetch, fetchNextPage, hasNextPage } =
    useInfiniteQuery("community-news", fetchCommunityNews, {
      getNextPageParam: ({ pagination }) =>
        pagination.page < pagination.total_pages ? pagination.page + 1 : undefined,
      retry: 1,
    });

  // New publications can shift a post onto the next page while browsing.
  const posts = new Map();
  data?.pages.forEach((page) => {
    page.data.forEach((post) => {
      if (isPublishedPost(post)) {
        posts.set(post.slug, post);
      }
    });
  });

  // A shared link can refer to a post beyond the loaded pages.
  const feedPost = posts.get(slug);
  const linked = useQuery(["community-news-post", slug], fetchCommunityNewsPost, {
    enabled: Boolean(slug) && !feedPost,
    retry: (count, error) => error.response?.status !== 404 && count < 1,
  });
  const unavailable = linked.error?.response?.status === 404 ||
    (linked.data && !isPublishedPost(linked.data));
  const selected = feedPost || (unavailable ? null : linked.data);
  posts.delete(slug);
  const orderedPosts = selected ? [selected, ...posts.values()] : [...posts.values()];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  const title = selected ? selected[`title_${language}`] : copy.title;
  useEffect(() => {
    const previous = document.title;
    document.title = `${title} | Holy Trinity`;
    return () => { document.title = previous; };
  }, [title]);

  return (
    <main className="community-news" lang={language}>
      <PageTitle title={copy.title} />
      <div className="community-news__list">
        {slug && (
          <Link className="community-news__back" to="/community-news">
            ← {copy.all}
          </Link>
        )}
        {slug && !selected && linked.isLoading && <p role="status">{copy.loading}</p>}
        {slug && !selected && unavailable && <p role="status">{copy.unavailable}</p>}
        {slug && !selected && linked.isError && !unavailable && (
          <>
            <p role="alert">{copy.postError}</p>
            <button className="button" onClick={() => linked.refetch()}>{copy.retry}</button>
          </>
        )}
        {orderedPosts.map((post) => (
          <CommunityNewsPost
            key={post.id}
            post={post}
            language={language}
            selected={post.slug === slug}
          />
        ))}
        {isLoading && !linked.isLoading && <p role="status">{copy.loading}</p>}
        {!slug && !isLoading && !isError && posts.size === 0 && <p role="status">{copy.empty}</p>}
        {isError && <p role="alert">{copy.error}</p>}
        {(hasNextPage || isError) && (
          <button
            className="button"
            disabled={isFetching}
            onClick={() => (isError ? refetch() : fetchNextPage())}
          >
            {isFetching ? copy.loading : isError ? copy.retry : copy.more}
          </button>
        )}
      </div>
    </main>
  );
}

export default CommunityNewsPage;
