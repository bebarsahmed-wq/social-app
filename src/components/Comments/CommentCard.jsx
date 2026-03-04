import { useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEllipsisH, faEdit, faTrash } from '@fortawesome/free-solid-svg-icons';
import { formatDistanceToNow } from 'date-fns';
import api from '../../api';
import toast from 'react-hot-toast';

export default function CommentCard({ comment, postId, onDelete }) {
  const { user } = useContext(AuthContext);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editBody, setEditBody] = useState(comment.content || '');
  
  const isOwner = user?._id === (comment.commentCreator?._id || comment.user?._id) ||
                  user?.id === (comment.commentCreator?.id || comment.user?.id);

  const handleDelete = async () => {
    try {
      await api.delete(`/posts/${postId}/comments/${comment._id}`);
      toast.success('Comment deleted');
      if (onDelete) onDelete(comment._id);
    } catch {
      toast.error('Failed to delete comment');
    }
  };

  const handleUpdate = async () => {
    try {
      await api.put(`/posts/${postId}/comments/${comment._id}`, { content: editBody });
      toast.success('Comment updated');
      comment.content = editBody;
      setIsEditing(false);
    } catch {
      toast.error('Failed to update comment');
    }
  };

  return (
    <div className="flex space-x-3 mb-4 group relative">
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 p-0.5 flex-shrink-0">
        <img 
          src={(comment.commentCreator?.photo || comment.user?.photo) || 'https://placehold.co/32x32/7c3aed/white?text=U'} 
          alt={comment.commentCreator?.name || comment.user?.name || 'User'} 
          className="w-full h-full object-cover rounded-full border border-white"
          onError={(e) => { e.target.src = 'https://placehold.co/32x32/7c3aed/white?text=U'; }}
        />
      </div>
      <div className="flex-1 bg-gray-50 rounded-2xl rounded-tl-none p-3 relative">
        <div className="flex justify-between items-start mb-1">
          <div>
            <span className="font-semibold text-sm text-gray-900">{comment.commentCreator?.name || comment.user?.name || 'Unknown User'}</span>
            <span className="text-xs text-gray-400 ml-2">
              {comment.createdAt ? formatDistanceToNow(new Date(comment.createdAt), {addSuffix: true}) : 'Just now'}
            </span>
          </div>
          {isOwner && (
            <div className="relative">
              <button 
                onClick={() => setShowDropdown(!showDropdown)}
                className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-gray-600 focus:outline-none transition-opacity"
              >
                <FontAwesomeIcon icon={faEllipsisH} size="sm" />
              </button>
              {showDropdown && (
                <div className="absolute right-0 mt-1 w-28 bg-white rounded-xl shadow border border-gray-100 py-1 z-10">
                  <button onClick={() => { setIsEditing(true); setShowDropdown(false); }} className="w-full text-left px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-50">
                    <FontAwesomeIcon icon={faEdit} className="mr-2 text-gray-400" /> Edit
                  </button>
                  <button onClick={handleDelete} className="w-full text-left px-3 py-1.5 text-xs text-red-600 hover:bg-red-50">
                    <FontAwesomeIcon icon={faTrash} className="mr-2 text-red-400" /> Delete
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {isEditing ? (
          <div className="mt-2 space-y-2">
            <textarea 
              className="w-full p-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-300 resize-none"
              rows="2"
              value={editBody}
              onChange={e => setEditBody(e.target.value)}
            />
            <div className="flex justify-end space-x-2">
              <button onClick={() => setIsEditing(false)} className="px-2 py-1 text-xs text-gray-500 hover:bg-gray-200 rounded">Cancel</button>
              <button onClick={handleUpdate} className="px-2 py-1 text-xs text-white bg-purple-600 hover:bg-purple-700 rounded shadow-sm">Save</button>
            </div>
          </div>
        ) : (
          <p className="text-sm text-gray-800 whitespace-pre-wrap">{comment.content}</p>
        )}
      </div>
    </div>
  );
}
