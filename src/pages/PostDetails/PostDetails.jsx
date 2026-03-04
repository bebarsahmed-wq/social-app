import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api';
import Navbar from '../../components/Layout/Navbar';
import PostCard from '../../components/Posts/PostCard';
import CommentCard from '../../components/Comments/CommentCard';
import { AuthContext } from '../../context/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSpinner, faPaperPlane, faComments } from '@fortawesome/free-solid-svg-icons';
import toast from 'react-hot-toast';

export default function PostDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchPostDetails = async () => {
      try {
        const [{ data: postData }, { data: commentsData }] = await Promise.all([
          api.get(`/posts/${id}`),
          api.get(`/posts/${id}/comments`)
        ]);
        // Handle nested response structure
        const rawPost = postData.data?.post || postData.data || postData.post || postData;
        setPost(rawPost);
        // Comments can be in various nested locations
        const rawComments = commentsData.data?.comments || commentsData.comments ||
                            (Array.isArray(commentsData.data) ? commentsData.data : []);
        setComments(Array.isArray(rawComments) ? rawComments : []);
      } catch (error) {
        toast.error('Failed to load post details');
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPostDetails();
  }, [id]);

  const handleCreateComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setIsSubmitting(true);
    try {
      const { data } = await api.post(`/posts/${id}/comments`, {
        content: newComment
      });
      // Try to get the new comment from response
      const createdComment = data.data?.comment || data.data || data.comment;
      if (createdComment && (createdComment._id || createdComment.id)) {
        setComments([createdComment, ...comments]);
      } else {
        // Fallback: refetch comments
        const res = await api.get(`/posts/${id}/comments`);
        const rawComments = res.data.data?.comments || res.data.comments ||
                            (Array.isArray(res.data.data) ? res.data.data : []);
        setComments(Array.isArray(rawComments) ? rawComments : []);
      }
      setNewComment('');
      toast.success('Comment added!');
    } catch {
      toast.error('Failed to post comment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteComment = (commentId) => {
    setComments(comments.filter(c => c._id !== commentId));
  };

  const handlePostDeleted = () => {
    navigate('/');
  };

  const handleLike = async (postId) => {
    try {
      await api.put(`/posts/${postId}/like`);
      setPost({ ...post, isLiked: !post.isLiked });
    } catch (error) {
      toast.error('Failed to like post');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20 pb-10 flex justify-center">
        <FontAwesomeIcon icon={faSpinner} spin size="2x" className="text-purple-500 mt-10" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-20 pb-10">
      <Navbar />
      
      <main className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        {post && (
          <PostCard 
            post={post} 
            onLike={handleLike} 
            onDelete={handlePostDeleted} 
          />
        )}

        {/* Comments Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
          <h3 className="font-semibold text-gray-800 mb-4">{comments.length} Comments</h3>
          
          {/* Add Comment */}
          <form onSubmit={handleCreateComment} className="flex space-x-3 mb-6">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 p-0.5 flex-shrink-0">
              <img
                src={user?.photo || 'https://placehold.co/32x32/7c3aed/white?text=U'}
                alt="You"
                className="w-full h-full object-cover rounded-full border border-white"
                onError={(e) => { e.target.src = 'https://placehold.co/32x32/7c3aed/white?text=U'; }}
              />
            </div>
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Write a comment..."
                value={newComment}
                onChange={e => setNewComment(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-full py-2 pl-4 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300 transition-all text-gray-800"
              />
              <button 
                type="submit"
                disabled={isSubmitting || !newComment.trim()}
                className="absolute inset-y-0 right-1 flex items-center justify-center w-8 h-8 my-auto text-purple-600 hover:bg-purple-50 rounded-full disabled:opacity-50 transition-colors"
              >
                {isSubmitting ? <FontAwesomeIcon icon={faSpinner} spin /> : <FontAwesomeIcon icon={faPaperPlane} />}
              </button>
            </div>
          </form>

          {/* Comments List */}
          <div className="space-y-1">
            {comments.length === 0 ? (
              <div className="text-center text-gray-400 py-6">
                <FontAwesomeIcon icon={faComments} size="2x" className="mb-2 opacity-30" />
                <p className="text-sm">No comments yet. Be the first!</p>
              </div>
            ) : (
              comments.map(comment => (
                <CommentCard
                  key={comment._id || comment.id}
                  comment={comment}
                  postId={id}
                  onDelete={handleDeleteComment}
                />
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
