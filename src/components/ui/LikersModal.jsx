import { useEffect, useRef } from 'react';

/**
 * Displays a list of users who liked something.
 * @param {Array}    likers   - [{id, full_name, avatar}]
 * @param {Function} onClose
 */
export default function LikersModal({ likers, onClose }) {
  const ref = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div className="likers-modal-backdrop">
      <div className="likers-modal" ref={ref} role="dialog" aria-modal="true">
        <div className="likers-modal-header">
          <h3>People who liked this</h3>
          <button className="likers-modal-close" onClick={onClose} aria-label="Close">×</button>
        </div>
        {likers.length === 0 ? (
          <p className="likers-modal-empty">No likes yet.</p>
        ) : (
          <ul className="likers-list">
            {likers.map((u) => (
              <li key={u.id} className="likers-list-item">
                <img
                  src={u.avatar || '/assets/images/profile.png'}
                  alt=""
                  className="likers-list-avatar"
                />
                <span>{u.full_name}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
