import { useState, useEffect } from 'react';
import Navbar from '../../components/Layout/Navbar';
import LeftSidebar from '../../components/Layout/LeftSidebar';
import Sidebar from '../../components/Layout/Sidebar';
import PostCard from '../../components/Posts/PostCard';
import api from '../../api';
import InfiniteScroll from 'react-infinite-scroll-component';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSpinner, faGlobe } from '@fortawesome/free-solid-svg-icons';
import toast from 'react-hot-toast';

export default function Community() {
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchPosts = async () => {
    try {
      const { data } = await api.get(`/posts?page=1&limit=10`);
      const raw = data.data || data;
      const list = Array.isArray(raw.posts) ? raw.posts
        : Array.isArray(raw) ? raw
        : Array.isArray(data.posts) ? data.posts : [];
      setPosts(list);
      if (list.length < 10) setHasMore(false);
    } catch (err) {
      toast.error('Failed to load posts');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchMore = async () => {
    try {
      const nextPage = page + 1;
      const { data } = await api.get(`/posts?page=${nextPage}&limit=10`);
      const raw = data.data || data;
      const newPosts = Array.isArray(raw.posts) ? raw.posts
        : Array.isArray(raw) ? raw
        : Array.isArray(data.posts) ? data.posts : [];
      if (newPosts.length === 0) { setHasMore(false); }
      else { setPosts(prev => [...prev, ...newPosts]); setPage(nextPage); }
    } catch { setHasMore(false); }
  };

  useEffect(() => { fetchPosts(); }, []);

  const handleLike = async (postId) => {
    try {
      await api.put(`/posts/${postId}/like`);
      setPosts(posts.map(p => (p._id === postId || p.id === postId)
        ? { ...p, isLiked: !p.isLiked } : p));
    } catch { toast.error('Failed to like post'); }
  };

  const handleDeletePost = (postId) => setPosts(posts.filter(p => (p._id || p.id) !== postId));

  return (
    <div className="min-h-screen bg-gray-50 pt-20 pb-10">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="hidden lg:block w-52 flex-shrink-0">
            <LeftSidebar />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-4">
              <FontAwesomeIcon icon={faGlobe} className="text-purple-500" />
              <h1 className="text-xl font-bold text-gray-900">Community</h1>
            </div>
            {isLoading ? (
              <div className="flex justify-center py-12">
                <FontAwesomeIcon icon={faSpinner} spin size="2x" className="text-purple-400" />
              </div>
            ) : posts.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-gray-100 text-gray-400">
                No posts yet.
              </div>
            ) : (
              <InfiniteScroll
                dataLength={posts.length}
                next={fetchMore}
                hasMore={hasMore}
                loader={<div className="flex justify-center py-4"><FontAwesomeIcon icon={faSpinner} spin className="text-purple-400" /></div>}
                endMessage={<p className="text-center text-gray-400 text-sm py-4"><b>You've seen it all!</b></p>}
              >
                {posts.map(post => (
                  <PostCard key={post._id || post.id} post={post} onLike={handleLike} onDelete={handleDeletePost} />
                ))}
              </InfiniteScroll>
            )}
          </div>
          <div className="hidden lg:block w-72 flex-shrink-0">
            <Sidebar />
          </div>
        </div>
      </main>
    </div>
  );
}
