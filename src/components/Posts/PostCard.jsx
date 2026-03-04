import { useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHeart, faComment, faShare, faEllipsisH, faTrash, faEdit, faBookmark } from '@fortawesome/free-solid-svg-icons';
import { formatDistanceToNow } from 'date-fns';
import { Link } from 'react-router-dom';
import api from '../../api';
import toast from 'react-hot-toast';

export default function PostCard({ post, onLike, onDelete }) {
  const { user } = useContext(AuthContext);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editBody, setEditBody] = useState(post.body || '');
  
  const isOwner = user?._id === post.user?._id || user?.id === post.user?.id;
  const isLiked = post.isLiked || false;

  const handleDelete = async () => {
    try {
      await api.delete(`/posts/${post._id || post.id}`);
      toast.success('Post deleted');
      if (onDelete) onDelete(post._id || post.id);
    } catch {
      toast.error('Failed to delete post');
    }
  };

  const handleUpdate = async () => {
    try {
      const formData = new FormData();
      formData.append('body', editBody);
      await api.put(`/posts/${post._id || post.id}`, formData);
      toast.success('Post updated');
      post.body = editBody;
      setIsEditing(false);
    } catch {
      toast.error('Failed to update post');
    }
  };

  const handleBookmark = async () => {
    try {
      await api.put(`/posts/${post._id || post.id}/bookmark`);
      toast.success('Post bookmark toggled');
    } catch {
      toast.error('Failed to bookmark post');
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6 hover:shadow-md transition-shadow relative">
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 p-0.5">
            <img 
              src={post.user?.photo || 'https://via.placeholder.com/150'} 
              alt={post.user?.name} 
              className="w-full h-full object-cover rounded-full border-2 border-white"
              onError={(e) => { e.target.src = 'https://via.placeholder.com/150' }}
            />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 leading-tight">{post.user?.name || 'Unknown User'}</h3>
            <p className="text-xs text-gray-500">{post.createdAt ? formatDistanceToNow(new Date(post.createdAt), {addSuffix: true}) : 'Just now'}</p>
          </div>
        </div>
        {isOwner && (
          <div className="relative">
            <button 
              onClick={() => setShowDropdown(!showDropdown)}
              className="text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-gray-50 focus:outline-none"
            >
              <FontAwesomeIcon icon={faEllipsisH} />
            </button>
            {showDropdown && (
              <div className="absolute right-0 mt-2 w-32 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-10">
                <button 
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center space-x-2"
                  onClick={() => { setIsEditing(true); setShowDropdown(false); }}
                >
                  <FontAwesomeIcon icon={faEdit} className="text-gray-400" />
                  <span>Edit</span>
                </button>
                <button 
                  className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2"
                  onClick={handleDelete}
                >
                  <FontAwesomeIcon icon={faTrash} className="text-red-400" />
                  <span>Delete</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="px-4 pb-3">
        {isEditing ? (
          <div className="space-y-3">
            <textarea 
              className="w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-300 resize-none"
              rows="3"
              value={editBody}
              onChange={e => setEditBody(e.target.value)}
            />
            <div className="flex justify-end space-x-2">
              <button onClick={() => setIsEditing(false)} className="px-3 py-1.5 text-sm text-gray-500 hover:bg-gray-100 rounded-lg">Cancel</button>
              <button onClick={handleUpdate} className="px-3 py-1.5 text-sm text-white bg-purple-600 hover:bg-purple-700 rounded-lg shadow-sm">Save</button>
            </div>
          </div>
        ) : (
          <p className="text-gray-800 whitespace-pre-wrap">{post.body}</p>
        )}
      </div>

      {post.image && (
        <div className="w-full max-h-96 bg-gray-100 overflow-hidden">
          <img src={post.image} alt="Post content" className="w-full h-full object-cover" />
        </div>
      )}

      <div className="px-4 py-3 border-t border-gray-50 flex items-center justify-between text-sm text-gray-500">
        <span>{post.likes?.length || post.likesCount || 0} Likes</span>
        <span>{post.comments?.length || post.commentsCount || 0} Comments</span>
      </div>

      <div className="px-2 py-2 border-t border-gray-100 flex items-center justify-between">
        <button 
          onClick={() => onLike(post._id || post.id)}
          className={`flex-1 flex items-center justify-center space-x-2 py-2 rounded-xl transition-colors ${isLiked ? 'text-pink-600 bg-pink-50' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          <FontAwesomeIcon icon={faHeart} />
          <span className="font-medium">Like</span>
        </button>
        <Link to={`/post/${post._id || post.id}`} className="flex-1 flex items-center justify-center space-x-2 py-2 rounded-xl text-gray-600 hover:bg-gray-50 transition-colors">
          <FontAwesomeIcon icon={faComment} />
          <span className="font-medium">Comment</span>
        </Link>
        <button onClick={handleBookmark} className="flex-1 flex items-center justify-center space-x-2 py-2 rounded-xl text-gray-600 hover:bg-gray-50 transition-colors">
          <FontAwesomeIcon icon={faBookmark} />
          <span className="font-medium">Save</span>
        </button>
        <button className="flex-1 flex items-center justify-center space-x-2 py-2 rounded-xl text-gray-600 hover:bg-gray-50 transition-colors">
          <FontAwesomeIcon icon={faShare} />
          <span className="font-medium hidden sm:inline">Share</span>
        </button>
      </div>
    </div>
  );
}
