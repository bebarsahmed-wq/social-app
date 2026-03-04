import { useState, useEffect } from 'react';
import api from '../../api';
import Navbar from '../../components/Layout/Navbar';
import PostCard from '../../components/Posts/PostCard';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSpinner, faBookmark } from '@fortawesome/free-solid-svg-icons';
import toast from 'react-hot-toast';

export default function Bookmarks() {
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchBookmarks = async () => {
      try {
        const { data } = await api.get('/users/bookmarks');
        // Handle nested response: data.data.bookmarks, data.bookmarks, or data.data as array
        const raw = data.data || data;
        const bookmarksList = Array.isArray(raw.bookmarks) ? raw.bookmarks :
                              Array.isArray(raw.posts) ? raw.posts :
                              Array.isArray(raw) ? raw :
                              Array.isArray(data.bookmarks) ? data.bookmarks : [];
        setPosts(bookmarksList);
      } catch (error) {
        toast.error('Failed to load bookmarks');
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBookmarks();
  }, []);

  const handleLike = async (postId) => {
    try {
      await api.put(`/posts/${postId}/like`);
      setPosts(posts.map(post => 
        post._id === postId || post.id === postId 
        ? { ...post, isLiked: !post.isLiked }
        : post
      ));
    } catch {
      toast.error('Failed to like post');
    }
  };

  const handleDeletePost = (postId) => {
    // If a post is deleted from bookmarks view, remove it from UI
    setPosts(posts.filter(post => (post._id || post.id) !== postId));
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-20 pb-10">
      <Navbar />
      
      <main className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="flex items-center space-x-3 mb-6 px-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white shadow-md">
            <FontAwesomeIcon icon={faBookmark} size="lg" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Saved Posts</h1>
            <p className="text-sm text-gray-500">Your collection of bookmarked content</p>
          </div>
        </div>

        {/* Posts Feed */}
        {isLoading ? (
          <div className="flex justify-center py-10">
            <FontAwesomeIcon icon={faSpinner} spin size="2x" className="text-purple-500" />
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center bg-white rounded-2xl border border-gray-100 py-16 px-4">
            <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center mx-auto mb-4">
              <FontAwesomeIcon icon={faBookmark} className="text-gray-300 text-2xl" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">No saved posts yet</h3>
            <p className="text-gray-500 text-sm">When you bookmark posts, they will show up here.</p>
          </div>
        ) : (
          posts.map(post => (
            <PostCard 
              key={post._id || post.id} 
              post={post} 
              onLike={handleLike} 
              onDelete={handleDeletePost} 
            />
          ))
        )}
      </main>
    </div>
  );
}
