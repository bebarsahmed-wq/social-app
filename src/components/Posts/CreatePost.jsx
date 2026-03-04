import { useState, useContext, useRef } from 'react';
import { AuthContext } from '../../context/AuthContext';
import api from '../../api';
import toast from 'react-hot-toast';
import EmojiPicker from 'emoji-picker-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faImage, faFaceSmile, faPaperPlane, faSpinner, faGlobe, faLock, faUserFriends, faTimes } from '@fortawesome/free-solid-svg-icons';

const PRIVACY_OPTIONS = [
  { value: 'public', label: 'Public', icon: faGlobe },
  { value: 'friends', label: 'Friends', icon: faUserFriends },
  { value: 'private', label: 'Only me', icon: faLock },
];

export default function CreatePost({ onPostCreated }) {
  const { user } = useContext(AuthContext);
  const [content, setContent] = useState('');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [privacy, setPrivacy] = useState('public');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const fileRef = useRef();

  const onEmojiClick = (emojiData) => {
    setContent(prev => prev + emojiData.emoji);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    setImage(null);
    setImagePreview(null);
    fileRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim() && !image) return;

    setIsLoading(true);
    try {
      const formData = new FormData();
      if (content.trim()) formData.append('body', content);
      if (image) formData.append('image', image);

      const { data } = await api.post('/posts', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      toast.success('Post shared!');
      setContent('');
      setImage(null);
      setImagePreview(null);
      if (fileRef.current) fileRef.current.value = '';

      if (onPostCreated) {
        onPostCreated(data.data?.post || data.data || data.post);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create post');
    } finally {
      setIsLoading(false);
    }
  };

  const firstName = user?.name?.split(' ')[0] || 'there';

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 mb-6 overflow-hidden">
      <form onSubmit={handleSubmit}>
        {/* Header: Avatar + Name + Privacy */}
        <div className="flex items-center gap-3 px-5 pt-5 pb-3">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 p-0.5 flex-shrink-0">
            <img
              src={user?.photo || 'https://placehold.co/44x44/7c3aed/white?text=U'}
              alt={user?.name || 'You'}
              className="w-full h-full object-cover rounded-full border-2 border-white"
              onError={(e) => { e.target.src = 'https://placehold.co/44x44/7c3aed/white?text=U'; }}
            />
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-gray-900 text-base leading-tight">{user?.name || 'You'}</span>
            <select
              value={privacy}
              onChange={(e) => setPrivacy(e.target.value)}
              className="mt-1 text-xs font-medium text-gray-600 bg-gray-100 border border-gray-200 rounded-md px-2 py-0.5 focus:outline-none focus:ring-1 focus:ring-purple-300 cursor-pointer"
            >
              {PRIVACY_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Textarea */}
        <div className="px-5 pb-3">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={`What's on your mind, ${firstName}?`}
            rows={4}
            className="w-full bg-gray-50 text-gray-800 placeholder-gray-400 text-base resize-none border border-gray-200 rounded-xl p-4 focus:outline-none focus:ring-2 focus:ring-purple-200 focus:border-transparent transition-all"
          />
        </div>

        {/* Image Preview */}
        {imagePreview && (
          <div className="px-4 pb-3 relative">
            <div className="relative rounded-xl overflow-hidden border border-gray-200">
              <img src={imagePreview} alt="Preview" className="w-full max-h-60 object-cover" />
              <button
                type="button"
                onClick={removeImage}
                className="absolute top-2 right-2 bg-black/60 text-white rounded-full w-7 h-7 flex items-center justify-center hover:bg-black/80 transition"
              >
                <FontAwesomeIcon icon={faTimes} className="text-xs" />
              </button>
            </div>
          </div>
        )}

        {/* Footer buttons */}
        <div className="px-5 py-4 border-t border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-1">
            {/* Photo/Video */}
            <button
              type="button"
              onClick={() => fileRef.current.click()}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-green-600 hover:bg-green-50 transition-colors"
            >
              <FontAwesomeIcon icon={faImage} size="lg" />
              <span>Photo/video</span>
            </button>
            <input ref={fileRef} type="file" accept="image/*,video/*" className="hidden" onChange={handleImageChange} />



            {/* Feeling/Activity + Emoji Picker */}
            <div className="relative">
              {showEmojiPicker && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowEmojiPicker(false)} />
                  <div className="absolute bottom-full mb-2 right-0 z-50 shadow-2xl rounded-2xl overflow-hidden border border-gray-100">
                    <EmojiPicker
                      onEmojiClick={onEmojiClick}
                      width={320}
                      height={220
                        
                      }
                      searchDisabled={false}
                      searchPlaceholder="Search"
                      skinTonesDisabled
                      theme="light"
                      emojiStyle="native"
                      lazyLoadEmojis={true}
                      previewConfig={{ showPreview: false }}
                      categories={[
                        { name: 'Frequently used', category: 'suggested' },
                        { name: 'Smileys & People', category: 'smileys_people' },
                        { name: 'Animals & Nature', category: 'animals_nature' },
                        { name: 'Food & Drink', category: 'food_drink' },
                        { name: 'Activities', category: 'activities' },
                        { name: 'Travel & Places', category: 'travel_places' },
                        { name: 'Objects', category: 'objects' },
                        { name: 'Symbols', category: 'symbols' },
                        { name: 'Flags', category: 'flags' }
                      ]}
                      style={{
                        '--epr-search-input-bg-color': '#f0f2f5',
                        '--epr-search-input-border-radius': '20px',
                        '--epr-search-input-height': '36px',
                        '--epr-category-navigation-button-size': '24px',
                        '--epr-header-padding': '12px 16px',
                        '--epr-bg-color': '#ffffff',
                        '--epr-category-icon-active-color': '#1877f2',
                        '--epr-category-navigation-button-size': '20px',
                        borderRadius: '12px',
                        boxShadow: '0 12px 28px 0 rgba(0, 0, 0, 0.2), 0 2px 4px 0 rgba(0, 0, 0, 0.1)'
                      }}
                    />
                  </div>
                </>
              )}
              <button
                type="button"
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-yellow-500 hover:bg-yellow-50 transition-colors"
              >
                <FontAwesomeIcon icon={faFaceSmile} size="lg" />
                <span>Feeling/activity</span>
              </button>
            </div>
          </div>

          {/* Post Button */}
          <button
            type="submit"
            disabled={isLoading || (!content.trim() && !image)}
            className="flex items-center gap-2 px-5 py-2 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-bold rounded-xl transition-colors shadow-sm"
          >
            {isLoading
              ? <FontAwesomeIcon icon={faSpinner} spin />
              : <><span>Post</span><FontAwesomeIcon icon={faPaperPlane} /></>
            }
          </button>
        </div>
      </form>
    </div>
  );
}
