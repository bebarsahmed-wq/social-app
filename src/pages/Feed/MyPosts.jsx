import { useState, useEffect, useContext } from 'react';
import Navbar from '../../components/Layout/Navbar';
import LeftSidebar from '../../components/Layout/LeftSidebar';
import Sidebar from '../../components/Layout/Sidebar';
import PostCard from '../../components/Posts/PostCard';
import { AuthContext } from '../../context/AuthContext';
import api from '../../api';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSpinner, faPenToSquare } from '@fortawesome/free-solid-svg-icons';
import toast from 'react-hot-toast';

export default function MyPosts() {
  const { user } = useContext(AuthContext);
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchMyPosts = async () => {
      try {
        const { data } = await api.get('/users/profile-data');
        const profileUser = data.data?.user || data.data || data.user || data;
        if (profileUser?._id) {
          const postsRes = await api.get(`/users/${profileUser._id}/posts`);
          const raw = postsRes.data.data || postsRes.data;
          const list = Array.isArray(raw.posts) ? raw.posts
            : Array.isArray(raw) ? raw
            : Array.isArray(postsRes.data.posts) ? postsRes.data.posts : [];
          setPosts(list);
        }
      } catch (err) {
        toast.error('Failed to load your posts');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchMyPosts();
  }, []);

  const handleLike = async (postId) => {
    try {
      await api.put(`/posts/${postId}/like`);
      setPosts(posts.map(p => (p._id === postId || p.id === postId)
        ? { ...p, isLiked: !p.isLiked } : p));
    } catch { toast.error('Failed to like post'); }
  };

  const handleDeletePost = (postId) => {
    setPosts(posts.filter(p => (p._id || p.id) !== postId));
  };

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
              <FontAwesomeIcon icon={faPenToSquare} className="text-purple-500" />
              <h1 className="text-xl font-bold text-gray-900">My Posts</h1>
            </div>
            {isLoading ? (
              <div className="flex justify-center py-12">
                <FontAwesomeIcon icon={faSpinner} spin size="2x" className="text-purple-400" />
              </div>
            ) : posts.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-gray-100 text-gray-400">
                <FontAwesomeIcon icon={faPenToSquare} size="3x" className="mb-3 opacity-30" />
                <p className="font-medium">You haven't posted anything yet.</p>
              </div>
            ) : (
              posts.map(post => (
                <PostCard key={post._id || post.id} post={post} onLike={handleLike} onDelete={handleDeletePost} />
              ))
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
