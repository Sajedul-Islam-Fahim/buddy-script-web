import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { createComment, deleteComment, getCommentLikers, toggleCommentLike } from '../../api/posts';
import LikersModal from '../ui/LikersModal';
import { formatRelativeTime } from '../../utils/time';

/**
 * Renders a comment or reply, and handles:
 *   - Like / unlike
 *   - "Show likes" modal
 *   - Reply form (one level deep only in UI, backend supports more)
 *   - Delete (own comments)
 */
export default function CommentItem({ comment, postId, isReply = false, onReplyAdded, onDeleted }) {
  const { user } = useAuth();

  const [liked, setLiked]           = useState(comment.is_liked);
  const [likesCount, setLikesCount] = useState(comment.likes_count);
  const [likers, setLikers]         = useState(null);

  const [showReply, setShowReply]   = useState(false);
  const [replyText, setReplyText]   = useState('');
  const [replyLoading, setReplyLoading] = useState(false);

  const avatar = comment.user?.avatar || '/assets/images/txt_img.png';

  const handleLike = async () => {
    const prev = { liked, likesCount };
    setLiked((l) => !l);
    setLikesCount((c) => (liked ? c - 1 : c + 1));
    try {
      const { data } = await toggleCommentLike(comment.id);
      setLiked(data.is_liked);
      setLikesCount(data.likes_count);
    } catch {
      setLiked(prev.liked);
      setLikesCount(prev.likesCount);
    }
  };

  const handleShowLikers = async () => {
    const { data } = await getCommentLikers(comment.id);
    setLikers(data.data);
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this comment?')) return;
    await deleteComment(comment.id);
    onDeleted?.(comment.id);
  };

  const handleReplySubmit = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    setReplyLoading(true);
    try {
      const { data } = await createComment(postId, {
        body: replyText.trim(),
        parent_id: comment.id,
      });
      onReplyAdded?.(comment.id, data.comment);
      setReplyText('');
      setShowReply(false);
    } catch (err) {
      console.error(err);
    } finally {
      setReplyLoading(false);
    }
  };

  return (
    <div className="_comment_main">
      <div className="_comment_image">
        <img src={avatar} alt="" className="_comment_img1" />
      </div>
      <div className="_comment_area">
        <div className="_comment_details">
          <div className="_comment_details_top">
            <div className="_comment_name">
              <h4 className="_comment_name_title">{comment.user?.full_name}</h4>
            </div>
          </div>
          <div className="_comment_status">
            <p className="_comment_status_text">
              <span>{comment.body}</span>
            </p>
          </div>

          {likesCount > 0 && (
            <div className="_total_reactions">
              <button type="button" className="_total_react" onClick={handleShowLikers} style={{ border: 'none', background: 'none', cursor: 'pointer' }}>
                <span className="_reaction_like">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path>
                  </svg>
                </span>
              </button>
              <span className="_total">{likesCount}</span>
            </div>
          )}

          <div className="_comment_reply">
            <div className="_comment_reply_num">
              <ul className="_comment_reply_list">
                <li>
                  <span
                    className={liked ? 'like-btn-active' : ''}
                    role="button"
                    onClick={handleLike}
                  >
                    {liked ? 'Liked.' : 'Like.'}
                  </span>
                </li>
                {!isReply && (
                  <li>
                    <span role="button" onClick={() => setShowReply((s) => !s)}>
                      Reply.
                    </span>
                  </li>
                )}
                <li><span>Share</span></li>
                <li><span className="_time_link">.{formatRelativeTime(comment.created_at)}</span></li>
                {user?.id === comment.user?.id && (
                  <li>
                    <span role="button" onClick={handleDelete}>
                      Delete
                    </span>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>

        {/* Reply form */}
        {showReply && (
          <div className="_feed_inner_comment_box">
            <form className="_feed_inner_comment_box_form" onSubmit={handleReplySubmit}>
              <div className="_feed_inner_comment_box_content">
                <div className="_feed_inner_comment_box_content_image">
                  <img src={user?.avatar || '/assets/images/comment_img.png'} alt="" className="_comment_img" />
                </div>
                <div className="_feed_inner_comment_box_content_txt">
                  <textarea
                    className="form-control _comment_textarea"
                    placeholder="Write a reply…"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    autoFocus
                  />
                </div>
              </div>
              <div className="_feed_inner_comment_box_icon">
                <button type="submit" className="_feed_inner_comment_box_icon_btn" disabled={replyLoading || !replyText.trim()}>
                  {replyLoading ? '…' : '➤'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Nested replies */}
        {!isReply && comment.replies?.length > 0 && (
          <div className="replies-list">
            {comment.replies.map((reply) => (
              <CommentItem
                key={reply.id}
                comment={reply}
                postId={postId}
                isReply
                onDeleted={(id) => onDeleted?.(id)}
              />
            ))}
          </div>
        )}
      </div>

      {likers && <LikersModal likers={likers} onClose={() => setLikers(null)} />}
    </div>
  );
}
