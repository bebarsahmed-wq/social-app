import { useState, useEffect } from 'react';
import api from '../../api';
import Navbar from '../../components/Layout/Navbar';
import PostCard from '../../components/Posts/PostCard';
import CreatePost from '../../components/Posts/CreatePost';
import Sidebar from '../../components/Layout/Sidebar';
import LeftSidebar from '../../components/Layout/LeftSidebar';
import InfiniteScroll from 'react-infinite-scroll-component';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSpinner } from '@fortawesome/free-solid-svg-icons';
import toast from 'react-hot-toast';

export default function HomeFeed() {
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchPosts = async () => {
    try {
      const { data } = await api.get(`/posts?page=1&limit=10`);
      // API wraps data in `data.data` or returns posts directly
      const raw = data.data || data;
      const fetchedPosts = Array.isArray(raw.posts) ? raw.posts : 
                           Array.isArray(raw) ? raw : 
                           Array.isArray(data.posts) ? data.posts : [];
      setPosts(fetchedPosts);
      if (fetchedPosts.length < 10) setHasMore(false);
    } catch (error) {
      toast.error('Failed to load posts');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchMorePosts = async () => {
    try {
      const nextPage = page + 1;
      const { data } = await api.get(`/posts?page=${nextPage}&limit=10`);
      const raw = data.data || data;
      const newPosts = Array.isArray(raw.posts) ? raw.posts :
                       Array.isArray(raw) ? raw :
                       Array.isArray(data.posts) ? data.posts : [];
      if (newPosts.length === 0) {
        setHasMore(false);
      } else {
        setPosts(prev => [...prev, ...newPosts]);
        setPage(nextPage);
      }
    } catch (error) {
      console.error("Error fetching more posts", error);
      setHasMore(false);
    }
  };
  useEffect(() => {
    fetchPosts();
  }, []);

  const handleLike = async (postId) => {
    try {
      await api.put(`/posts/${postId}/like`);
      setPosts(posts.map(post => 
        post._id === postId || post.id === postId 
        ? { ...post, isLiked: !post.isLiked } // toggle like status
        : post
      ));
    } catch (error) {
      toast.error('Failed to like post');
    }
  };

  const handleDeletePost = (postId) => {
    setPosts(posts.filter(post => (post._id || post.id) !== postId));
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-20 pb-10">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left Nav Sidebar */}
          <div className="hidden lg:block w-52 flex-shrink-0">
            <LeftSidebar />
          </div>

          {/* Main Feed Column */}
          <div className="flex-1 min-w-0">
            <CreatePost onPostCreated={(newPost) => setPosts([newPost, ...posts])} />

            {/* Posts Feed using Infinite Scroll */}
            {isLoading ? (
              <div className="flex justify-center py-10">
                <FontAwesomeIcon icon={faSpinner} spin size="2x" className="text-purple-500" />
              </div>
            ) : posts.length === 0 ? (
              <div className="text-center text-gray-500 py-10 bg-white rounded-2xl border border-gray-100">
                No posts found. Be the first to post!
              </div>
            ) : (
              <InfiniteScroll
                dataLength={posts.length}
                next={fetchMorePosts}
                hasMore={hasMore}
                loader={<div className="flex justify-center py-4"><FontAwesomeIcon icon={faSpinner} spin className="text-purple-400" /></div>}
                endMessage={
                  <p className="text-center text-gray-400 text-sm py-4">
                    <b>You have seen it all!</b>
                  </p>
                }
              >
                {posts.map(post => (
                  <PostCard 
                    key={post._id || post.id} 
                    post={post} 
                    onLike={handleLike} 
                    onDelete={handleDeletePost} 
                  />
                ))}
              </InfiniteScroll>
            )}
          </div>

          {/* Sidebar Column */}
          <div className="hidden lg:block w-80 flex-shrink-0">
            <Sidebar />
          </div>
        </div>
      </main>
    </div>
  );
}
