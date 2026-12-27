import axios from "axios";
import moment from 'moment';

//export const API_URL = "http://localhost:8080";
export const API_URL =
  "https://orca-app-gl9f4.ondigitalocean.app/holy-trinity-api";


const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  }
});

export const fetchBroadcasts = async () => {
  const { data } = await apiClient.get('/broadcasts');
  return data;
};

export const fetchLatestBroadcast = async () => {
  const currentDateTime = moment().format('YYYY-MM-DD HH:mm:ss');
  const { data } = await apiClient.get('/broadcasts/latest', {
    params: {
      datetime: currentDateTime
    }
  });
  return data;
};

const fetchUpcomingFeasts = async (limit) => {
  const currentDate = moment().format('YYYY-MM-DD');
  const { data } = await apiClient.get('/feasts/upcoming', {
    params: {
      date: currentDate,
      limit,
    }
  });
  return data;
};

export const fetchFeasts = () => fetchUpcomingFeasts(8);

export const fetchNextFeasts = async () => {
  return fetchUpcomingFeasts(3);
};

export const fetchAnnouncement = async () => {
  const { data } = await apiClient.get('/announcement/1');
  return data;
};

export const fetchVisibleMessage = async () => {
  const { data } = await apiClient.get('/messages/visible');
  return data;
};

export const fetchCalendar = async () => {
  const { data } = await apiClient.get('/calendar/byyear');
  return data;
};


export const fetchVideos = async () => {
  const { data } = await apiClient.get('/videos');
  return data;
};

const publishedNews = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "https://ourholytrinitymbc.com/holy-trinity-api",
});

export const isPublishedPost = (post) =>
  post.status === "published" && Date.parse(post.publish_date) <= Date.now();

export const fetchCommunityNews = async ({ pageParam = 1, signal }) => {
  const { data } = await publishedNews.get("/community-news/published", {
    params: { page: pageParam, limit: 10 },
    signal,
  });
  return data;
};

export const fetchCommunityNewsPost = async ({ queryKey, signal }) => {
  const [, slug] = queryKey;
  const { data } = await publishedNews.get(
    `/community-news/published/${encodeURIComponent(slug)}`,
    { signal }
  );
  return data.data;
};

