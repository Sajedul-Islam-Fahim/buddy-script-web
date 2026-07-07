import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import {
  createComment,
  deletePost,
  getComments,
  getPostLikers,
  togglePostLike,
} from '../../api/posts';
import CommentItem from './CommentItem';
import LikersModal from '../ui/LikersModal';
import { formatRelativeTime } from '../../utils/time';

export default function PostCard({ post, onDeleted, onUpdated }) {
  const { user } = useAuth();

  const [liked, setLiked]           = useState(post.is_liked);
  const [likesCount, setLikesCount] = useState(post.likes_count);
  const [likers, setLikers]         = useState(null);

  const [comments, setComments]       = useState([]);
  const [commentsLoaded, setCommentsLoaded] = useState(false);
  const [commentsOpen, setCommentsOpen]     = useState(false);
  const [commentText, setCommentText]       = useState('');
  const [commentLoading, setCommentLoading] = useState(false);
  const [menuOpen, setMenuOpen]             = useState(false);

  const authorAvatar = post.user?.avatar || '/assets/images/post_img.png';
  const viewerAvatar = user?.avatar || '/assets/images/comment_img.png';
  const isOwner = user?.id === post.user?.id;

  // ── Like ──────────────────────────────────────────────────────
  const handleLike = async () => {
    const prev = { liked, likesCount };
    setLiked((l) => !l);
    setLikesCount((c) => (liked ? c - 1 : c + 1));
    try {
      const { data } = await togglePostLike(post.id);
      setLiked(data.is_liked);
      setLikesCount(data.likes_count);
      onUpdated?.(post.id, { is_liked: data.is_liked, likes_count: data.likes_count });
    } catch {
      setLiked(prev.liked);
      setLikesCount(prev.likesCount);
    }
  };

  const handleShowLikers = async () => {
    const { data } = await getPostLikers(post.id);
    setLikers(data.data);
  };

  // ── Comments ──────────────────────────────────────────────────
  const toggleComments = async () => {
    if (!commentsLoaded) {
      const { data } = await getComments(post.id);
      setComments(data.data);
      setCommentsLoaded(true);
    }
    setCommentsOpen((o) => !o);
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setCommentLoading(true);
    try {
      const { data } = await createComment(post.id, { body: commentText.trim() });
      setComments((prev) => [...prev, data.comment]);
      setCommentText('');
      onUpdated?.(post.id, { comments_count: post.comments_count + 1 });
    } catch (err) {
      console.error(err);
    } finally {
      setCommentLoading(false);
    }
  };

  const handleReplyAdded = (parentId, reply) => {
    setComments((prev) =>
      prev.map((c) =>
        c.id === parentId
          ? { ...c, replies: [...(c.replies || []), reply] }
          : c,
      ),
    );
  };

  const handleCommentDeleted = (deletedId) => {
    setComments((prev) => {
      const withoutTop = prev.filter((c) => c.id !== deletedId);
      return withoutTop.map((c) => ({
        ...c,
        replies: c.replies?.filter((r) => r.id !== deletedId) || [],
      }));
    });
  };

  // ── Delete post ───────────────────────────────────────────────
  const handleDeletePost = async () => {
    setMenuOpen(false);
    if (!window.confirm('Delete this post?')) return;
    await deletePost(post.id);
    onDeleted?.(post.id);
  };

  return (
    <div className="_feed_inner_timeline_post_area _b_radious6 _padd_b24 _padd_t24 _mar_b16">
      <div className="_feed_inner_timeline_content _padd_r24 _padd_l24">
        <div className="_feed_inner_timeline_post_top">
          <div className="_feed_inner_timeline_post_box">
            <div className="_feed_inner_timeline_post_box_image">
              <img src={authorAvatar} alt="" className="_post_img" />
            </div>
            <div className="_feed_inner_timeline_post_box_txt">
              <h4 className="_feed_inner_timeline_post_box_title">{post.user?.full_name}</h4>
              <p className="_feed_inner_timeline_post_box_para">
                {formatRelativeTime(post.created_at)} .{' '}
                <span>{post.visibility === 'public' ? 'Public' : 'Private'}</span>
              </p>
            </div>
          </div>
          <div className="_feed_inner_timeline_post_box_dropdown">
            <div className="_feed_timeline_post_dropdown">
              <button
                type="button"
                className="_feed_timeline_post_dropdown_link"
                onClick={() => setMenuOpen((o) => !o)}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="4" height="17" fill="none" viewBox="0 0 4 17">
                  <circle cx="2" cy="2" r="2" fill="#C4C4C4" />
                  <circle cx="2" cy="8" r="2" fill="#C4C4C4" />
                  <circle cx="2" cy="15" r="2" fill="#C4C4C4" />
                </svg>
              </button>
            </div>
            <div className={`_feed_timeline_dropdown${menuOpen ? ' show' : ''}`}>
              <ul className="_feed_timeline_dropdown_list">
                <li className="_feed_timeline_dropdown_item">
                  <a href="#0" className="_feed_timeline_dropdown_link" onClick={(e) => e.preventDefault()}>
                    <span>
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 18 18">
                        <path stroke="#1890FF" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" d="M14.25 15.75L9 12l-5.25 3.75v-12a1.5 1.5 0 011.5-1.5h7.5a1.5 1.5 0 011.5 1.5v12z" />
                      </svg>
                    </span>
                    Save Post
                  </a>
                </li>
                <li className="_feed_timeline_dropdown_item">
                  <a href="#0" className="_feed_timeline_dropdown_link" onClick={(e) => e.preventDefault()}>
                    <span>
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="22" fill="none" viewBox="0 0 20 22">
                        <path fill="#377DFF" fillRule="evenodd" d="M7.547 19.55c.533.59 1.218.915 1.93.915.714 0 1.403-.324 1.938-.916a.777.777 0 011.09-.056c.318.284.344.77.058 1.084-.832.917-1.927 1.423-3.086 1.423h-.002c-1.155-.001-2.248-.506-3.077-1.424a.762.762 0 01.057-1.083.774.774 0 011.092.057zM9.527 0c4.58 0 7.657 3.543 7.657 6.85 0 1.702.436 2.424.899 3.19.457.754.976 1.612.976 3.233-.36 4.14-4.713 4.478-9.531 4.478-4.818 0-9.172-.337-9.528-4.413-.003-1.686.515-2.544.973-3.299l.161-.27c.398-.679.737-1.417.737-2.918C1.871 3.543 4.948 0 9.528 0z" clipRule="evenodd" />
                      </svg>
                    </span>
                    Turn On Notification
                  </a>
                </li>
                <li className="_feed_timeline_dropdown_item">
                  <a href="#0" className="_feed_timeline_dropdown_link" onClick={(e) => e.preventDefault()}>
                    <span>
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 18 18">
                        <path stroke="#1890FF" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" d="M14.25 2.25H3.75a1.5 1.5 0 00-1.5 1.5v10.5a1.5 1.5 0 001.5 1.5h10.5a1.5 1.5 0 001.5-1.5V3.75a1.5 1.5 0 00-1.5-1.5zM6.75 6.75l4.5 4.5M11.25 6.75l-4.5 4.5" />
                      </svg>
                    </span>
                    Hide
                  </a>
                </li>
                {isOwner && (
                  <li className="_feed_timeline_dropdown_item">
                    <a href="#0" className="_feed_timeline_dropdown_link" onClick={(e) => e.preventDefault()}>
                      <span>
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 18 18">
                          <path stroke="#1890FF" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" d="M8.25 3H3a1.5 1.5 0 00-1.5 1.5V15A1.5 1.5 0 003 16.5h10.5A1.5 1.5 0 0015 15V9.75" />
                          <path stroke="#1890FF" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" d="M13.875 1.875a1.591 1.591 0 112.25 2.25L9 11.25 6 12l.75-3 7.125-7.125z" />
                        </svg>
                      </span>
                      Edit Post
                    </a>
                  </li>
                )}
                {isOwner && (
                  <li className="_feed_timeline_dropdown_item">
                    <button
                      type="button"
                      className="_feed_timeline_dropdown_link"
                      onClick={handleDeletePost}
                    >
                      <span>
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 18 18">
                          <path stroke="#1890FF" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" d="M2.25 4.5h13.5M6 4.5V3a1.5 1.5 0 011.5-1.5h3A1.5 1.5 0 0112 3v1.5m2.25 0V15a1.5 1.5 0 01-1.5 1.5h-7.5a1.5 1.5 0 01-1.5-1.5V4.5h10.5zM7.5 8.25v4.5M10.5 8.25v4.5" />
                        </svg>
                      </span>
                      Delete Post
                    </button>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>
        <h4 className="_feed_inner_timeline_post_title">{post.body}</h4>
        {post.image && (
          <div className="_feed_inner_timeline_image">
            <img src={post.image} alt="" className="_time_img post-attachment-img" loading="lazy" />
          </div>
        )}
      </div>

      {(likesCount > 0 || post.comments_count > 0) && (
        <div className="_feed_inner_timeline_total_reacts _padd_r24 _padd_l24 _mar_b26">
          <div className="_feed_inner_timeline_total_reacts_txt">
            {likesCount > 0 && (
              <p className="_feed_inner_timeline_total_reacts_para1">
                <button type="button" className="count-btn" onClick={handleShowLikers}>
                  <span>{likesCount}</span> {likesCount === 1 ? 'Like' : 'Likes'}
                </button>
              </p>
            )}
            {post.comments_count > 0 && (
              <p className="_feed_inner_timeline_total_reacts_para2">
                <button type="button" className="count-btn" onClick={toggleComments}>
                  <span>{post.comments_count}</span> {post.comments_count === 1 ? 'Comment' : 'Comments'}
                </button>
              </p>
            )}
          </div>
        </div>
      )}

      <div className="_feed_inner_timeline_reaction">
        <button
          className={`_feed_inner_timeline_reaction_emoji _feed_reaction${liked ? ' _feed_reaction_active' : ''}`}
          onClick={handleLike}
        >
          <span className="_feed_inner_timeline_reaction_link">
            <span>
              <svg xmlns="http://www.w3.org/2000/svg" width="19" height="19" fill="none" viewBox="0 0 19 19">
                <path fill="#FFCC4D" d="M9.5 19a9.5 9.5 0 100-19 9.5 9.5 0 000 19z" />
                <path fill="#664500" d="M9.5 11.083c-1.912 0-3.181-.222-4.75-.527-.358-.07-1.056 0-1.056 1.055 0 2.111 2.425 4.75 5.806 4.75 3.38 0 5.805-2.639 5.805-4.75 0-1.055-.697-1.125-1.055-1.055-1.57.305-2.838.527-4.75.527z" />
                <path fill="#fff" d="M4.75 11.611s1.583.528 4.75.528 4.75-.528 4.75-.528-1.056 2.111-4.75 2.111-4.75-2.11-4.75-2.11z" />
                <path fill="#664500" d="M6.333 8.972c.729 0 1.32-.827 1.32-1.847s-.591-1.847-1.32-1.847c-.729 0-1.32.827-1.32 1.847s.591 1.847 1.32 1.847zM12.667 8.972c.729 0 1.32-.827 1.32-1.847s-.591-1.847-1.32-1.847c-.729 0-1.32.827-1.32 1.847s.591 1.847 1.32 1.847z" />
              </svg>
              {liked ? 'Liked' : 'Like'}
            </span>
          </span>
        </button>
        <button className="_feed_inner_timeline_reaction_comment _feed_reaction" onClick={toggleComments}>
          <span className="_feed_inner_timeline_reaction_link">
            <span>
              <svg className="_reaction_svg" xmlns="http://www.w3.org/2000/svg" width="21" height="21" fill="none" viewBox="0 0 21 21">
                <path stroke="#000" d="M1 10.5c0-.464 0-.696.009-.893A9 9 0 019.607 1.01C9.804 1 10.036 1 10.5 1v0c.464 0 .696 0 .893.009a9 9 0 018.598 8.598c.009.197.009.429.009.893v6.046c0 1.36 0 2.041-.317 2.535a2 2 0 01-.602.602c-.494.317-1.174.317-2.535.317H10.5c-.464 0-.696 0-.893-.009a9 9 0 01-8.598-8.598C1 11.196 1 10.964 1 10.5v0z" />
                <path stroke="#000" strokeLinecap="round" strokeLinejoin="round" d="M6.938 9.313h7.125M10.5 14.063h3.563" />
              </svg>
              Comment
            </span>
          </span>
        </button>
        <button className="_feed_inner_timeline_reaction_share _feed_reaction">
          <span className="_feed_inner_timeline_reaction_link">
            <span>
              <svg className="_reaction_svg" xmlns="http://www.w3.org/2000/svg" width="24" height="21" fill="none" viewBox="0 0 24 21">
                <path stroke="#000" strokeLinejoin="round" d="M23 10.5L12.917 1v5.429C3.267 6.429 1 13.258 1 20c2.785-3.52 5.248-5.429 11.917-5.429V20L23 10.5z" />
              </svg>
              Share
            </span>
          </span>
        </button>
      </div>

      {commentsOpen && (
        <div className="_feed_inner_timeline_cooment_area">
          <div className="_feed_inner_comment_box">
            <form className="_feed_inner_comment_box_form" onSubmit={handleCommentSubmit}>
              <div className="_feed_inner_comment_box_content">
                <div className="_feed_inner_comment_box_content_image">
                  <img src={viewerAvatar} alt="" className="_comment_img" />
                </div>
                <div className="_feed_inner_comment_box_content_txt">
                  <textarea
                    className="form-control _comment_textarea"
                    placeholder="Write a comment"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                  />
                </div>
              </div>
              <div className="_feed_inner_comment_box_icon">
                <button type="submit" className="_feed_inner_comment_box_icon_btn" disabled={commentLoading || !commentText.trim()}>
                  {commentLoading ? '…' : '➤'}
                </button>
              </div>
            </form>
          </div>

          <div className="_timline_comment_main">
            {comments.map((c) => (
              <CommentItem
                key={c.id}
                comment={c}
                postId={post.id}
                onReplyAdded={handleReplyAdded}
                onDeleted={handleCommentDeleted}
              />
            ))}
          </div>
        </div>
      )}

      {likers && <LikersModal likers={likers} onClose={() => setLikers(null)} />}
    </div>
  );
}
